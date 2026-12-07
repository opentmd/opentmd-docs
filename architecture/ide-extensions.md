# IDE / 浏览器扩展（VS Code、Chrome）

`extensions/vscode/` 与 `extensions/chrome/` 都是 daemon 的轻量前端，只通过 HTTP/SSE 与宿主通信，
不导入 Go provider 内部；模型请求与权限判定全部留在 daemon 侧。

| 前端 | 形态 | 目录 |
|---|---|---|
| VS Code | 扩展 + Webview 聊天面板 / LSP / MCP 面板 | `extensions/vscode/` |
| Chrome | MV3 Side Panel（浏览器侧边栏） | `extensions/chrome/` |

## 依赖的 daemon 接口

| 接口 | 用途 |
|---|---|
| `GET /health` | 启动探测 |
| `POST /chat` | 聊天 SSE |
| `POST /sessions/new` | 新会话 |
| `GET /config` | provider/model 摘要 |
| `GET/POST /lsp/status`、`/lsp/reload` | LSP 面板 |
| `GET/POST /mcp/status`、`/mcp/reload` | MCP 面板 |
| `POST /permission/respond` | 审批答复 |

## SSE 事件

| 事件 | 扩展处理 |
|---|---|
| `session` | 记录 session id（Chrome 写入 `chrome.storage.local`） |
| `text` | 追加到聊天视图 / 侧边栏气泡 |
| `tool_start` | 状态行 |
| `tool_call` | 新建工具块（名称 + 参数摘要） |
| `tool_result` | 填充工具块输出，`is_error` 时标红并展开 |
| `lsp_connect` | LSP 日志 |
| `permission_request` | 弹 modal / 审批卡片；读取 `approval_id`（兼容 `request_id`），回传 `approval_id` + `request_id` |
| `error` | 错误状态 |
| `done` | 读取 `stop_reason`：`complete` 清空状态，其余显示结束原因 |

审批关联语义与 `docs/architecture/daemon.md` / `permission.md` 一致：服务端只认领一次，过期/重复响应返回 404。

## LSP 面板

`GET /lsp/status` 的 `servers[].unavailable` 会显示为 `unavailable`（红色错误图标），提示执行 `OpenTMD: Reload LSP`。

## 构建

```bash
cd extensions/vscode
npm run compile     # tsc -p . → out/
```

`out/` 随源码提交；修改 `src/*.ts` 后必须重新编译，避免发布产物与源码不一致。

## Chrome 侧边栏扩展

`extensions/chrome/` 不打包、不需要构建，`chrome://extensions` 里「加载已解压的扩展程序」即可。

| 文件 | 作用 |
|---|---|
| `manifest.json` | MV3：`side_panel`、`action`、`options_page`；`host_permissions` 仅回环 daemon；`optional_host_permissions` 用于按站点申请读取选区 |
| `src/background.js` | 点击图标打开侧边栏（`chrome.sidePanel`） |
| `src/daemon.mjs` | 协议客户端：URL 规范化、Bearer 头、SSE 增量解析、`/chat` 流、`/permission/respond`、`/health` `/config` `/sessions` |
| `src/settings.mjs` | `chrome.storage.local` 设置（地址/令牌/工作目录/审批人/sessionId） |
| `src/sidepanel.*` | 对话流、工具块、审批卡片、页面上下文、停止/新会话 |
| `src/options.*` | 设置与连接测试 |

权限与数据边界：

- 只对 `http(s)://127.0.0.1/*`、`http(s)://localhost/*` 有静态 host 权限；不申请 `<all_urls>`。
- 「附加页面」只在用户点击时读取当前标签页标题与 URL；选区需要按站点授予一次性权限
  （`chrome.permissions.request` + `chrome.scripting.executeScript`），不常驻注入 content script。
- 令牌存 `chrome.storage.local`，仅发给 daemon；扩展不接触 provider API Key。

测试：`cd extensions/chrome && node --test tests/`（CI 的 `chrome` job 跑同一命令）。
纯逻辑在 `daemon.mjs`，DOM 之外的部分都可在 node 下覆盖：SSE 跨分片、多事件、注释行、
`normalizeBaseURL`、401/网络错误、审批请求体。

## 契约测试

daemon 侧的 SSE 线格式由 `tests/internal/daemon/testdata/chat_sse*.golden` 固定；
扩展的解码改动应先对照这些 golden，再更新 `daemonClient.ts`。
