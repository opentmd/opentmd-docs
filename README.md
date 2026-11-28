# OpenTMD 文档

> 开源终端 AI 编码助手 — Go 单二进制，接入任意 OpenAI 兼容模型。

**在线文档**：<https://www.opentmd.com> ·
**源码仓库**：<https://github.com/opentmd/opentmd> ·
**npm**：<https://www.npmjs.com/package/@opentmd/cli>

本仓库是 OpenTMD 的公开文档源，包含快速开始、使用指南、参考、架构设计与贡献指南，
以及基于这些 Markdown 构建的静态文档站点。

## 从这里开始

| 我想… | 去看 |
|-------|------|
| 5 分钟内跑起来 | [快速上手](getting-started/quickstart.md) |
| 安装、升级或卸载 | [安装指南](getting-started/installation.md) · [升级指南](getting-started/upgrade.md) · [卸载指南](getting-started/uninstall.md) |
| 日常使用 TUI / Headless | [日常使用](guides/usage.md) · [常用工作流](guides/workflows.md) |
| 查命令、配置或环境变量 | [命令参考](reference/commands.md) · [配置指南](guides/configuration.md) · [环境变量](reference/environment-variables.md) |
| 理解内部设计 | [架构概览](architecture/overview.md) |
| 参与贡献 | [贡献概览](contributing/index.md) · [文档风格指南](contributing/style-guide.md) |

## 文档地图

### 快速开始

| 文档 | 说明 |
|------|------|
| [快速上手](getting-started/quickstart.md) | 安装 → 配置 → 首次会话 → 验证 |
| [安装指南](getting-started/installation.md) | curl / npm / 源码 / Go 编译安装 |
| [升级指南](getting-started/upgrade.md) | 升级、发布通道、版本固定与回滚 |
| [卸载指南](getting-started/uninstall.md) | 分组卸载、配置清理、备份与回滚 |

### 使用指南

| 文档 | 说明 |
|------|------|
| [日常使用](guides/usage.md) | TUI、Headless、记忆、压缩、Skills / Agents / Rules |
| [配置指南](guides/configuration.md) | config.toml、Provider 预设、LSP 与环境变量 |
| [常用工作流](guides/workflows.md) | 代码审查、测试修复、重构、CI 与 IDE 集成 |
| [故障排查](guides/troubleshooting.md) | 安装、Provider、模型、MCP、LSP、权限与升级问题 |
| [常见问题](guides/faq.md) | 费用、隐私、离线、多项目与平台支持 |

### 参考

| 文档 | 说明 |
|------|------|
| [命令参考](reference/commands.md) | CLI 全局参数、子命令与 TUI 斜杠命令 |
| [环境变量](reference/environment-variables.md) | 运行时、安装器与 Provider API Key |
| [术语表](reference/glossary.md) | Agent、Session、Turn、Tool、MCP、LSP 等术语 |

### 核心架构

| 文档 | 说明 |
|------|------|
| [架构概览](architecture/overview.md) | 模块划分、数据流与设计约束 |
| [Agent 编排](architecture/agent.md) | 多步循环、PromptFragment、工具调度 |
| [工具系统](architecture/tools.md) | 工具注册、执行中间件与权限 |
| [会话管理](architecture/session.md) | 追加式 events 日志与 index 提交点 |
| [持久记忆](architecture/memory.md) | 本机 / 项目 / 全局三层 memory.md |
| [对话压缩](architecture/compaction.md) | `/compact` 摘要策略 |
| [配置系统](architecture/config.md) | TOML 配置、Provider 预设与目录布局 |
| [Provider](architecture/provider.md) | 统一 LLM 接口与 OpenAI 兼容实现 |
| [TUI 界面](architecture/tui.md) | Bubble Tea、斜杠命令与弹窗 |
| [权限模型](architecture/permission.md) | AutoApprove / RequireApproval 审批流 |
| [工作区信任](architecture/trust.md) | trust 状态、`--trust` 与审批边界 |
| [质量检查](architecture/quality.md) | `/quality` 命令来源与失败证据 |
| [Hooks](architecture/hooks.md) | Pre/Post ToolUse 与 UserPromptSubmit |

### 集成与运行时

| 文档 | 说明 |
|------|------|
| [MCP](architecture/mcp.md) | stdio MCP 客户端与工具命名 |
| [LSP](architecture/lsp.md) | 语言服务器客户端与实时诊断 |
| [DAP 调试](architecture/dap.md) | Debug Adapter Protocol 客户端（未接线） |
| [Daemon](architecture/daemon.md) | HTTP SSE API、会话与审批端点 |
| [WebUI](architecture/webui.md) | 内置浏览器工作台 |
| [IDE 扩展](architecture/ide-extensions.md) | VS Code 扩展与 daemon 契约 |
| [语义分析](architecture/semantic.md) | tree-sitter 符号与调用分析 |
| [Shell 执行](architecture/shell-exec.md) | 命令执行、超时与安全拦截 |
| [文件 I/O](architecture/fileio.md) | 读写、大文件截断 |
| [设置向导](architecture/setup-wizard.md) | 首次启动的三步配置 |
| [扩展体系](architecture/extensions.md) | 插件、Spec、迁移、定时任务、worktree |
| [i18n](architecture/i18n.md) | CLI zh/en 文案 |
| [遥测](architecture/telemetry.md) | 可选匿名遥测（默认关闭） |

### 贡献指南

| 文档 | 说明 |
|------|------|
| [贡献概览](contributing/index.md) | 贡献路径、评审标准与发布流程 |
| [视觉设计规范](contributing/design-system.md) | 设计令牌、排版、组件与可访问性 |
| [项目结构](contributing/project-structure.md) | 仓库目录布局与依赖关系 |
| [构建指南](contributing/build.md) | 本地编译、交叉构建与部署 |
| [测试指南](contributing/testing.md) | 测试布局、运行方式与覆盖率 |
| [版本管理](contributing/versioning.md) | SemVer、CHANGELOG、通道与 release.sh |
| [发布指南](contributing/release.md) | GitHub Release、npm 与质量门禁 |
| [脚本参考](contributing/scripts.md) | install / build / deploy / uninstall |
| [文档风格指南](contributing/style-guide.md) | 写作规范、术语与审阅清单 |

## 本地校验与预览

需要 Node.js **18+**：

```bash
npm ci && npm --prefix site ci   # 安装 lint 与站点构建依赖
npm run check                    # markdownlint + 链接检查 + 站点构建 + 产物链接校验
npm run serve                    # http://localhost:4173
```

维护约定与目录说明见 [贡献指南](CONTRIBUTING.md) 和 [站点维护](site/README.md)。

## 社区与支持

| 渠道 | 用途 |
|------|------|
| [贡献指南](CONTRIBUTING.md) | 文档贡献流程、提交规范与本地校验 |
| [行为准则](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [安全政策](SECURITY.md) | 漏洞私密报告与安全边界 |
| [获取帮助](SUPPORT.md) | 文档问题、CLI 问题与安全问题的分流 |
| [更新日志](CHANGELOG.md) | 本仓库文档与站点变更 |

CLI 代码、Issue 与 Release 在 [opentmd/opentmd][cli-repo] 仓库；CLI 版本变更见其
[CHANGELOG][cli-changelog]。

## 文档维护约定

- 本仓库是唯一公开文档源；行为、命令或配置变更时同步更新对应页面与
  [命令参考](reference/commands.md)、[配置指南](guides/configuration.md)。
- 新增页面必须登记到本页与 `site/nav.json`；否则 `npm run lint` 会失败。
- 写作遵循 [文档风格指南](contributing/style-guide.md)；提交前运行 `npm run check`。
- `site/dist/llms.txt` 与 `site/dist/llms-full.txt` 由构建自动生成，请勿手动编辑。
- 文档中的 `file:line` 只写稳定位置；代码改动后更新或删除。

## 许可证

[MIT License](LICENSE) © OpenTMD contributors

[cli-repo]: https://github.com/opentmd/opentmd
[cli-changelog]: https://github.com/opentmd/opentmd/blob/main/CHANGELOG.md
