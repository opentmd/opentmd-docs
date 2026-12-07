# 术语表

本页解释文档与 CLI 输出中的核心术语。首次接触 OpenTMD 时建议先读
[快速上手](../getting-started/quickstart.md)。

## 产品与仓库

| 术语 | 含义 |
|------|------|
| **OpenTMD** | 产品名；开源终端 AI 编码助手 |
| **OpenTMD-Cli** | 完整项目名，用于仓库标题等正式场合 |
| **`opentmd`** | 可执行文件与命令名 |
| **`opentmd/opentmd`** | CLI 源码仓库（代码、Issue、Release） |
| **`opentmd-docs`** | 本仓库；公开文档源与文档站点 |

## 会话与模型

| 术语 | 含义 |
|------|------|
| **Agent** | 编排器：接收输入、构建提示、调用模型、执行工具并汇总回复 |
| **Turn / 回合** | 一次用户输入到最终回复的完整过程，可能包含多轮工具调用 |
| **Session / 会话** | 持久化的多轮对话；由追加式事件日志与提交点组成 |
| **Provider** | 模型服务提供方；通过 OpenAI 兼容 API 接入 |
| **Model / 模型** | Provider 提供的具体模型名，例如 `deepseek-chat` |
| **Prompt / 提示词** | 发给模型的系统提示与消息序列 |
| **PromptFragment** | 系统提示的组成片段，按优先级与名称稳定排序 |
| **Streaming / 流式** | 模型逐块返回内容，TUI 实时渲染 |
| **Headless** | 非交互模式，用 `-p` / `--prompt-file` 输出到 stdout |
| **Compaction / 压缩** | 用 `/compact` 把较早消息合并为摘要，降低上下文占用 |

## 工具与扩展

| 术语 | 含义 |
|------|------|
| **Tool / 工具** | 模型可调用的能力，如读文件、搜索、执行 shell、调用 MCP |
| **Tool Call** | 模型请求调用某个工具及其参数 |
| **Skill** | `SKILL.md` 模板；通过 `/skills` 或 `$name` 加载 |
| **Agent 定义** | `agents/*.md` 中的自定义子 Agent，由 `task` 工具的 `agent=<name>` 调用 |
| **Rule** | `rules/**/*.md` 中的项目规则，每轮注入系统提示 |
| **Spec** | 通过 `/spec pin` 固定的规格文档，注入系统提示 |
| **Plugin** | 声明 skills / agents / rules 的插件包（`plugin.json`） |
| **Hook** | 在工具调用或用户提交前后执行的外部命令 |
| **MCP** | Model Context Protocol；通过 stdio 连接外部工具服务器 |
| **LSP** | Language Server Protocol；提供实时诊断 |
| **DAP** | Debug Adapter Protocol；调试客户端（当前未接线） |

## 运行模式与界面

| 术语 | 含义 |
|------|------|
| **TUI** | 终端交互界面（Bubble Tea），默认运行模式 |
| **Daemon** | 常驻 HTTP/SSE 服务，供 IDE、WebUI 与脚本调用 |
| **WebUI** | daemon 内置的单页浏览器工作台 |
| **IDE 扩展** | VS Code 扩展；通过 daemon 的 HTTP/SSE 接口通信 |
| **Plan 模式** | 只读探索：可以读取与搜索，不执行写操作 |
| **Build / Edits 模式** | 允许修改文件，写操作仍受审批约束 |
| **Auto 模式** | `/auto-run`；自动执行工具调用 |
| **Bypass** | `-y` 触发的自动批准状态，TUI 显示 `⚠ BYPASS` |

## 安全与数据

| 术语 | 含义 |
|------|------|
| **Trust / 信任** | 是否允许 Agent 在当前工作区运行；一次确认 |
| **Permission / 权限** | 每次工具调用是否自动允许或需要审批 |
| **AutoApprove** | 只读工具默认自动执行 |
| **RequireApproval** | 写操作与高危命令需要用户确认 |
| **Allow / Deny 规则** | `[permissions]` 中的 `工具名(模式)` 规则 |
| **Memory / 记忆** | 跨会话保留的事实与偏好，分全局 / 项目 / 本机三层 |
| **Telemetry / 遥测** | 可选匿名事件；默认关闭，脱敏后本地排队 |
| **Wire dump** | `OPENTMD_WIRE_DUMP=1` 时保存的请求体，仅用于排障 |

## 开发与发布

| 术语 | 含义 |
|------|------|
| **Golden 测试** | 用固定快照校验线格式或界面输出 |
| **Channel / 通道** | 发布通道：`stable`、`beta`、`nightly` |
| **latest.json** | CLI 仓库根目录的版本唯一来源与发布清单（`version`、`commit`、`released_at`、`binaries`） |
| **Release** | GitHub Release 中的预编译二进制与校验文件 |
| **Docs-as-code** | 文档与代码一起评审、校验与发布 |
| **llms.txt** | 面向大模型的文档索引，站点构建时生成 |

## 命名约定

- 正文统一使用 **OpenTMD**；完整项目名 **OpenTMD-Cli** 仅用于正式名称。
- 命令、路径、配置键使用反引号，例如 `opentmd login`、`~/.opentmd/config.toml`。
- 不要混用 `OpenTMD Cli`、`OpenTMD-CLI`、`opentmd cli` 等写法。
