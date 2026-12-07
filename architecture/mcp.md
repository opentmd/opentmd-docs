# MCP 协议集成

MCP (Model Context Protocol) 允许 OpenTMD 连接外部工具服务器。传输有两种：

- **stdio** — 起本地子进程，每行一个 JSON-RPC；
- **Streamable HTTP** — 直接 `POST` 到远程 `url`（规范 2025-03-26），响应可以是
  `application/json`，也可以是 `text/event-stream`（SSE），并支持 `Mcp-Session-Id` 会话头。

`internal/mcp` 把两者收敛为同一个 `transport` 接口（`listTools` / `callTool` / `Close`），
上面的工具注册、名称清洗、审批、状态报告对传输无感知。

## 配置

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"],
      "disabled": false
    },
    "internal-docs": {
      "url": "https://mcp.example.com/mcp",
      "timeout_ms": 60000,
      "auth": {
        "type": "oauth",
        "authorization_url": "https://auth.example.com/authorize",
        "token_url": "https://auth.example.com/token",
        "scopes": ["mcp.read"],
        "client_id": "opentmd",
        "client_secret_env": "OPENTMD_MCP_INTERNAL_DOCS_CLIENT_SECRET"
      }
    }
  }
}
```

`auth.type` 取值：

| 值 | 凭据来源 | 说明 |
|---|---|---|
| `oauth` | `<data-root>/mcp/tokens/<server>.json` | Authorization Code + PKCE，`opentmd mcp login <name>` 授权，`logout` 吊销 |
| `bearer` | `auth.token_env`（优先）或 `auth.token` | 静态令牌；推荐环境变量，避免明文进 `mcp.json` |
| 省略 / `none` | 无 | 仅建议用于内网或本机服务 |

`client_secret` 不写进配置：用 `auth.client_secret_env` 指向环境变量（与 T-403 的
「密钥不落盘」一致）。

加载路径：

- `~/.opentmd/mcp.json` — 全局
- `<project>/.opentmd/mcp.json` / `.mcp.json` — 项目级

## 工具命名

MCP 工具以 `mcp__<server>__<tool>` 格式注册：

```text
mcp__filesystem__read_file
mcp__filesystem__write_file
mcp__github__create_issue
```

OpenAI 兼容接口只接受 `^[a-zA-Z0-9_-]{1,64}$`。超长或含非法字符的名称会清洗为：

```text
mcp__<sanitized-base>__<sha256(len:server:len:tool)[:32]>
```

`ToolInfo` 保留原始 server/tool 名用于实际调用，清洗只影响模型可见的工具名；同一输入的键稳定，不同工具不会碰撞。

## annotations 与 plan 模式

`tools/list` 的 `annotations.readOnlyHint` / `destructiveHint` 会保存在 `ToolInfo`：

- `readOnlyHint=true && destructiveHint!=true`：plan 模式可用、无需审批、可与其他只读工具并行
- 其余 MCP 工具：plan 模式阻止，执行前需审批
- 缺失 annotations 视为不可读，保守处理

## CLI

```bash
opentmd mcp add myserver --command npx --args @modelcontextprotocol/server-filesystem,/path
opentmd mcp list
opentmd mcp show myserver
opentmd mcp login internal-docs    # 远程 OAuth：打印授权地址并等待回环回调
opentmd mcp logout internal-docs   # 删除本地令牌
```

`mcp list` 对远程服务器显示 `url` 与 `auth` 类型；`/mcp` 状态报告新增 `transport`
（`stdio` / `http`）与 `auth` 字段，令牌缺失或过期显示为 `needs_auth`
（而不是笼统的连接失败）。

## 工具注册与热重载

`Runtime.registerMCPTools(reg)` 以**可逆方式**挂载 MCP 工具集：

1. 先校验新工具名是否与已存在的非 MCP 工具冲突（服务槽冲突即报错，且不改变当前已挂载的工具）；
2. 校验通过后先卸载上一次挂载的全部 `mcp__*` 工具，再挂载新集合；
3. 工具闭包捕获本次的 `mcp.Registry`，重载后不会把旧 handler 指向新连接；
4. `/mcp reload` 或 daemon `POST /mcp/reload` 走同一条路径；配置中删除的 server 会随之消失。

`mcp.Registry.Definitions()` 按工具名排序，保证系统提示词中的工具顺序稳定。

## 超时与取消

- `Connect` 对每个 server 的 `initialize + tools/list` 设 15s 上限，避免启动被挂起的 MCP 进程卡死
- `Registry.Execute` 的单次调用默认 60s 上限；调用方已有 deadline 时沿用；远程服务器可用
  `timeout_ms` 覆盖 HTTP 客户端超时
- stdio 读取 `Scan` 放进协程，`ctx.Done()` 先到则关闭客户端并杀掉进程，返回 `context.DeadlineExceeded` / `Canceled`；同一客户端取消后不复用
- HTTP 请求带 `ctx`，响应体上限 16 MiB；SSE 采用逐行扫描，分片到达的半行会等到换行再解析，
  心跳注释（`:` 开头）与非本请求 id 的通知事件被忽略

## 安全边界（远程 MCP）

- `url`、`auth.authorization_url`、`auth.token_url` 默认必须 **https**；`http` 只有在
  `allow_insecure = true` **且** 主机是回环地址时才被接受（本机测试/自建服务）。
- 公网目标走 `internal/web` 的 SSRF 校验：解析到的地址不能是回环/私网/链路本地/组播/云元数据，
  并在 dial 时二次校验（防 DNS rebinding）。
- 令牌只写 `<data-root>/mcp/tokens/<server>.json`（0600，目录 0700），不进日志、不进 `mcp.json`、
  不进 `describe_self` 与审计行；401/403 只提示重新 `opentmd mcp login`。
- 不跟随重定向（避免把 `Authorization` 带给别的主机）。
- 审批指纹包含 `url`、`auth.type`、`scopes`、授权/令牌端点、`client_id` 与 `allow_insecure`：
  换授权范围或改端点都必须重新 `opentmd mcp approve`。
- OAuth 流程：Authorization Code + PKCE（S256）+ `state` 校验 + `127.0.0.1` 随机端口回调；
  令牌过期前 60s 自动刷新，刷新失败要求重新授权（`mcp.ErrAuthRequired`）。

## 实现

- `internal/mcp/mcp.go` — MCP 连接管理、`transport` 接口与 `dialClient`
- `internal/mcp/client_stdio.go` — stdio 传输客户端
- `internal/mcp/client_http.go` — Streamable HTTP 传输（JSON / SSE 解析、会话头、超时）
- `internal/mcp/oauth.go` — PKCE 授权、令牌存取与刷新
- `internal/mcp/status.go` — 状态报告（含 `transport` / `auth` / `needs_auth`）
- `internal/web/guard.go` — 远程目标的 SSRF 校验与受保护 HTTP 客户端
- `internal/tool/runtime.go` — MCP 工具挂载 / 可逆重载
