# 常见问题

## OpenTMD 是免费的吗？

OpenTMD 本身以 [MIT License](../LICENSE) 开源，可以免费使用、修改与分发。模型调用
费用由你选择的 Provider 收取，CLI 不代收费用；Ollama 等本地模型没有 API 费用。

## 支持哪些模型和 Provider？

任何 OpenAI 兼容 API 都可以通过 `base_url` + `api_key` 接入。内置预设：

| Provider | 默认模型 |
|----------|----------|
| DeepSeek | `deepseek-chat` |
| OpenAI | `gpt-4o` |
| Claude（经 OpenRouter） | `anthropic/claude-sonnet-4` |
| 智谱 GLM | `glm-4-plus` |
| 通义 Qwen | `qwen-max` |
| Ollama（本地） | `llama3.2` |

自定义服务示例：

```toml
[default]
provider = "my-gateway"
model = "my-model"

[providers.my-gateway]
base_url = "https://gateway.example.com/v1"
api_key = "sk-..."
```

配置字段与优先级见 [配置指南](configuration.md)。

## 我的代码和数据会被上传吗？

- 配置文件、会话与记忆默认保存在本机 `~/.opentmd/` 和项目 `.opentmd/`。
- 对话内容会发送给你配置的 Provider（以及你启用的 MCP / Web 工具服务）。
- 匿名遥测**默认关闭**；开启后会脱敏并写入本地队列，只有显式配置端点后才上传。
- 不要把 API Key、客户数据或未公开代码放进 Issue / 日志。

详见 [遥测](../architecture/telemetry.md) 与 [安全政策](../SECURITY.md)。

## 可以离线使用吗？

接入 Ollama 或其他本地 OpenAI 兼容服务时可以离线推理：

```bash
# 先启动 Ollama，并准备本地模型
ollama pull llama3.2
opentmd login --provider ollama
opentmd config test
```

安装、升级、Web 搜索、Web fetch 与远程 MCP 服务仍需要网络。

## Windows 支持情况？

- npm 安装与 Go 源码编译支持 Windows x64。
- curl 一键安装仅支持 Linux / macOS。
- 推荐使用 Windows Terminal 或 PowerShell 7；经典 CMD 可能需要
  `OPENTMD_ASCII=1`。
- 部分终端能力（鼠标、备用屏幕、剪贴板）随终端不同而不同，见
  [TUI 界面](../architecture/tui.md)。

## 配置文件在哪里？

| 作用域 | 路径 |
|--------|------|
| 用户配置 | `~/.opentmd/config.toml` |
| 用户状态 | `~/.opentmd/`（sessions、skills、memory 等） |
| 项目配置 | `<project>/.opentmd/`（memory、mcp、rules、agents 等） |
| 项目指令 | `<project>/OPENTMD.md` |

优先级：命令行标志只覆盖当前进程；`OPENTMD_*` 覆盖对应运行时行为；持久设置写入
`config.toml`；Provider API Key 以 `config.toml` 为准，环境变量仅补位。详见
[配置指南](configuration.md)。

## 如何在多个项目之间共享配置？

用户级 `~/.opentmd/config.toml` 对所有项目生效；项目级 `.opentmd/` 只影响当前项目。
全局记忆跨项目共享，项目记忆跟随仓库，本机记忆不提交。建议把 Provider 与模型放在
用户配置，把项目约定放进 `<project>/.opentmd/` 或 `OPENTMD.md`。

## 如何自动批准工具调用？

- TUI：`/auto-run on`（别名 `/auto`）。
- 命令行：`opentmd -y` 或 `--dangerously-skip-permissions`。
- 更细粒度：在 `config.toml` 用 `[permissions] allow/deny` 规则。

自动批准会跳过所有确认，包括高危 shell 与文件写入；仅在隔离、可信环境使用。详见
[权限模型](../architecture/permission.md)。

## 和编辑器里的 AI 助手有什么区别？

OpenTMD 是终端优先的编码 Agent：单个 Go 二进制，支持 TUI、Headless、Daemon 与
WebUI，可通过 MCP / LSP / Skills / Hooks 扩展，也提供 VS Code 扩展。选择哪种工具
取决于你的工作流；OpenTMD 的重点是可脚本化、可本地部署与 Provider 可替换。

## 如何升级或回滚？

```bash
opentmd upgrade --check
opentmd upgrade
opentmd upgrade --version v0.1.0
```

详见 [升级指南](../getting-started/upgrade.md)。

## 如何参与贡献？

- 文档：从 [贡献指南](../CONTRIBUTING.md) 开始，遵循
  [文档风格指南](../contributing/style-guide.md)。
- 代码：在 [opentmd/opentmd](https://github.com/opentmd/opentmd) 提交 Issue / PR。
- 安全问题：按 [安全政策](../SECURITY.md) 私密报告。

## 文档有错误怎么办？

使用 [文档问题模板](https://github.com/opentmd/opentmd-docs/issues/new?template=doc_issue.yml)
提交页面链接、期望内容与实际内容。小的修正也欢迎直接提 PR。

## 相关

- [快速上手](../getting-started/quickstart.md)
- [故障排查](troubleshooting.md)
- [术语表](../reference/glossary.md)
