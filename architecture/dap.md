# DAP 调试适配器（内部包）

`internal/dap` 是一个**最小实现的 Debug Adapter Protocol 客户端**：用带
`Content-Length` 头的 JSON 帧在任意双向连接上收发 DAP 消息，提供请求/响应关联与事件分发。

> **当前状态**：已通过 `debug` 工具接线（`internal/tool/debug.go`）。模型用 `action=start|request|events|stop`
> 驱动适配器；`request` 透传任意 DAP 命令。`start`/`request` 需审批（适配器命令含危险模式时 Always），
> plan 模式禁用，`[sandbox]` 开启时失败关闭（适配器进程不在沙箱内）。

## 定位

| 对比项 | `internal/lsp` | `internal/dap` |
|---|---|---|
| 协议 | LSP（JSON-RPC 2.0） | DAP（自定义 `Content-Length` 帧） |
| 用途 | 诊断、符号、编辑 | 启动/附加调试器、断点、单步、栈帧、变量、表达式求值 |
| 传输 | stdio | stdio（启动适配器进程）或 TCP（附加到已监听端口） |
| 接线 | `diagnostics` 工具 + `/lsp` | `debug` 工具 |

两者都遵循同一原则：**只做客户端**，不实现语言/运行时后端，实际调试能力由外部适配器
（`dlv dap`、`debugpy`、`node --inspect` 的 DAP 适配器、`rust-gdb` 等）提供。

## 消息模型

```go
type Message struct {
    Seq        int             `json:"seq"`
    Type       string          `json:"type"`          // request | response | event
    Command    string          `json:"command,omitempty"`
    Arguments  json.RawMessage `json:"arguments,omitempty"`
    RequestSeq int             `json:"request_seq,omitempty"`
    Success    bool            `json:"success,omitempty"`
    Message    string          `json:"message,omitempty"`
    Body       json.RawMessage `json:"body,omitempty"`
    Event      string          `json:"event,omitempty"`
}
```

同一个结构体覆盖三类消息，`Body` / `Arguments` 保持原始 JSON，由调用方按需解码，
避免为每个 DAP 请求定义强类型（DAP 有上百个 request，强类型化成本极高）。

## 传输与生命周期

| 构造 | 说明 |
|---|---|
| `New(rw io.ReadWriteCloser)` | 包装已有连接（管道、socket、测试用的 `net.Pipe`），立即启动读协程 |
| `Dial(ctx, address)` | 以 10s 超时拨打 TCP 地址，用于「附加」到已在监听的适配器 |
| `StartStdio(command)` | 按空格切分命令，`exec.Command` 启动适配器，通过 stdin/stdout 通信；`procConn.Close` 先 `Kill` 再 `Wait`，不留僵尸进程 |

读协程 `readLoop` 按 `Type` 分派：

- `response` → 按 `RequestSeq` 找到等待中的 channel，删除并投递（**一次性**，重复响应被丢弃）。
- `event` → 投递到容量 64 的 `events` channel；队列满时阻塞读协程形成背压，
  `done` 关闭后立即退出，不会泄漏协程。
- `request`（反向请求，如 `runInTerminal`、`startDebugging`）→ **不支持**，回一条
  `success: false, message: "reverse requests are not supported by opentmd"`，
  让适配器继续工作而不是挂死。

连接出错时 `fail(err)` 统一收尾：标记 `closed`、记录首个错误、清空 `pending` 并关闭
所有等待 channel、关闭 `done`。此后的 `Call` 立即返回 `dap: connection closed: …`，
不会阻塞到超时。

## 请求与事件

```go
// 请求：发送并解码 body（out 可为 nil）
err := c.Call(ctx, "stackTrace", map[string]any{"threadId": 1}, &traceOut)

// 事件：等待下一个指定名称的事件（names 为空表示任意事件）
ev, err := c.WaitEvent(ctx, "stopped", "terminated")

// 非阻塞取出已排队事件
evs := c.DrainEvents()
```

- `Call` 的三种结束方式：拿到响应（`Success=false` 时转成 `dap: <command>: <message>` 错误）、
  `ctx` 取消（同时从 `pending` 移除，避免泄漏表项）、连接关闭。
- 写消息在 `writeMu` 下串行化，`Seq` 由 `nextSeq()` 在 `mu` 保护下自增，
  因此并发调用 `Call` 是安全的。
- `WaitEvent` 会**丢弃**不匹配的事件；需要全量事件流的调用方应直接消费 `Events()`。

## 帧格式与防御

`readMessage` 手工解析头部：

- 逐行读取直到空行；只认 `Content-Length`（大小写不敏感），其余头忽略。
- 缺失 `Content-Length` → `dap: message without Content-Length`。
- `Content-Length` 非数字或 **超过 64 MiB** → 直接报错，不分配缓冲区。
- body 必须是合法 JSON，否则 `dap: decode message: …`。

`Frame(m)` 是同一格式的编码函数，供测试与基于本包实现的适配器使用
（`Content-Length: N\r\n\r\n` + payload）。

## 并发与资源约束

| 项 | 约束 |
|---|---|
| 事件队列 | 容量 64；消费不及时会阻塞读协程 |
| `Call` 超时 | 由调用方 `ctx` 决定，包内不设默认超时 |
| `Dial` 超时 | 固定 10s |
| `StartStdio` 命令解析 | 按空格切分，**不支持引号与转义**；路径含空格时请先 `Dial` 或自行 `New` 包装 |
| 进程回收 | `Close` → `procConn.Close` → `Kill` + `Wait` |
| 关闭幂等 | 重复 `Close` 返回底层错误，不会重复 `fail` |

## 现状与后续

已完成（可用）：

- 帧编解码、`Call` / `WaitEvent` / `DrainEvents`、stdin 与 TCP 两种传输、
  连接关闭与错误传播、反向请求的显式拒绝。

已接线：

| 项 | 状态 |
|---|---|
| `debug` 工具（start / request / events / stop） | ✅ `internal/tool/debug.go`，会话内单例，Runtime 关闭时自动停止 |
| 权限与 plan 模式 | ✅ `start`/`request` 需审批，`events`/`stop` 免审批；plan 禁用 |
| 测试 | ✅ `tests/internal/tool/debug_test.go`（注册、分级、plan 阻断、无会话报错）；`client_test.go` 覆盖帧与回环 |

未做：`[debug] adapter` 配置预设、断点/单步的高层封装（目前由模型组合原始 DAP 请求）、TUI `/debug` 命令。

## 相关文档

- [工具系统](tools.md) — 工具注册、中间件链与审批
- [LSP 诊断](lsp.md) — 同类的外部语言服务客户端
- [权限模型](permission.md) — 工具分类与 plan 模式限制
