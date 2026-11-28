# OpenTMD-Cli 文档中心

> 开源终端 AI 编码助手 — Go 单二进制部署。

**在线文档**: [www.opentmd.com](https://www.opentmd.com) · [opentmd.com](https://opentmd.com)

本仓库是 OpenTMD 的**对外文档源**（用户手册、架构、开发指南与文档站点）。

[贡献指南](CONTRIBUTING.md) · [文档风格指南](development/style-guide.md) ·
[行为准则](CODE_OF_CONDUCT.md) · [安全政策](SECURITY.md) ·
[获取帮助](SUPPORT.md) · [更新日志](CHANGELOG.md) · [MIT License](LICENSE)

本地校验与预览：

```bash
npm ci && npm --prefix site ci   # 安装 lint 与站点构建依赖
npm run check                    # markdownlint + 链接检查 + 站点构建
npm run serve                    # http://localhost:4173
```

域名与 DNS 配置见 [site/DNS.md](site/DNS.md)。

## 快速导航

| 场景 | 文档 |
|------|------|
| 安装 | [安装指南](user-guide/installation.md) |
| 卸载 | [卸载指南](user-guide/uninstall.md) |
| 日常使用 | [使用指南](user-guide/usage.md) |
| CLI 参考 | [命令参考](user-guide/commands.md) |
| 配置 | [配置指南](user-guide/configuration.md) |
| 构建发布 | [构建指南](development/build.md) · [版本管理](development/versioning.md) · [脚本参考](development/scripts.md) · [发布指南](development/release.md) |
| 贡献文档 | [贡献指南](CONTRIBUTING.md) · [文档风格指南](development/style-guide.md) |

## 用户指南

| 文档 | 说明 |
|------|------|
| [README][project-readme] | 项目概览、快速开始（源码仓库） |
| [安装指南](user-guide/installation.md) | curl / npm / 源码安装 |
| [卸载指南](user-guide/uninstall.md) | 分组卸载、备份与回滚 |
| [使用指南](user-guide/usage.md) | TUI、Headless、记忆、压缩 |
| [命令参考](user-guide/commands.md) | CLI 参数与子命令 |
| [配置指南](user-guide/configuration.md) | config.toml、LSP、Provider |
| [Docker 部署][docker-readme] | Daemon 容器化（源码仓库） |

## 架构设计

| 文档 | 说明 |
|------|------|
| [架构概览](architecture/overview.md) | 模块划分与数据流 |
| [Agent 编排](architecture/agent.md) | 多步循环、工具调度 |
| [配置系统](architecture/config.md) | TOML、Provider 预设 |
| [Provider 系统](architecture/provider.md) | LLM Provider 接口 |
| [工具系统](architecture/tools.md) | 工具注册与执行 |
| [TUI 终端界面](architecture/tui.md) | Bubble Tea、斜杠命令 |
| [会话管理](architecture/session.md) | 追加式 events 日志 + index 提交点 |
| [持久记忆](architecture/memory.md) | 本机 / 项目 / 全局三层 memory.md |
| [对话压缩](architecture/compaction.md) | `/compact` 摘要策略 |
| [Hooks 系统](architecture/hooks.md) | Pre/Post ToolUse |
| [权限模型](architecture/permission.md) | 审批流 |
| [工作区信任](architecture/trust.md) | trust 状态、`--trust`、与审批的边界 |
| [质量检查](architecture/quality.md) | `/quality` 命令来源与结果证据 |
| [MCP 协议](architecture/mcp.md) | 外部工具集成 |
| [LSP 诊断](architecture/lsp.md) | 语言服务器客户端 |
| [DAP 调试](architecture/dap.md) | Debug Adapter Protocol 客户端（未接线） |
| [Daemon 服务](architecture/daemon.md) | HTTP SSE API |
| [WebUI](architecture/webui.md) | 内置浏览器工作台（聊天 + 审批弹窗） |
| [IDE 扩展](architecture/ide-extensions.md) | VS Code 扩展与 daemon 契约 |
| [语义分析](architecture/semantic.md) | tree-sitter 索引 |
| [Shell 执行](architecture/shell-exec.md) | 命令引擎 |
| [文件 I/O](architecture/fileio.md) | 读写与编辑 |
| [设置向导](architecture/setup-wizard.md) | 首次启动 |
| [扩展体系](architecture/extensions.md) | 插件 / Spec / 迁移 / 定时任务 / worktree |
| [i18n](architecture/i18n.md) | CLI zh/en 文案（MsgID 穷尽检查） |
| [遥测](architecture/telemetry.md) | 可选匿名遥测（默认关闭） |

## 开发指南

| 文档 | 说明 |
|------|------|
| [项目结构](development/project-structure.md) | 目录布局 |
| [构建指南](development/build.md) | 编译与部署 |
| [脚本参考](development/scripts.md) | install / build / deploy / uninstall 等脚本用法 |
| [版本管理](development/versioning.md) | SemVer / CHANGELOG / 通道 / release.sh |
| [发布指南](development/release.md) | GitHub Release + npm |
| [测试指南](development/testing.md) | 测试方法 |
| [文档风格指南](development/style-guide.md) | 写作规范、术语表、示例与审阅清单 |
| [文档站点][site-readme] | 本站点构建与部署维护 |
| [npm 包][npm-readme] | `@opentmd/cli` 发布说明（源码仓库） |
| [项目指令][opentmd-md] | 技术栈、目录结构、规范（`OPENTMD.md`，源码仓库） |

## 源码仓库与社区

| 文档 | 说明 |
|------|------|
| [opentmd-cli][cli-repo] | 代码、Issue、Release（CLI 版本变更见其 CHANGELOG） |
| [CONTRIBUTING](CONTRIBUTING.md) | 文档贡献流程、提交规范与本地校验 |
| [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md) | 社区行为准则 |
| [SECURITY](SECURITY.md) | 漏洞私密报告与安全边界 |
| [SUPPORT](SUPPORT.md) | 获取帮助的渠道 |
| [CHANGELOG](CHANGELOG.md) | 本仓库文档与站点变更记录 |

## 质量与构建

| 命令 | 说明 |
|------|------|
| `npm ci && npm --prefix site ci` | 安装 markdownlint 与站点构建依赖（Node.js ≥ 18） |
| `npm run lint` | markdownlint + 相对链接与 `nav.json` 完整性检查 |
| `npm run build` | 构建 `site/dist/`（页面、搜索索引、sitemap、`llms.txt`） |
| `npm run lint:site` | 校验构建产物中的本地链接（需先 build） |
| `npm run serve` | 本地预览 <http://localhost:4173> |
| `npm run check` | lint + 构建 + 产物链接检查，提交前推荐 |

CI 在 Pull Request 上运行 Markdown lint、链接检查与站点构建；外部链接由 lychee
每周检查，依赖由 Dependabot 每周更新。

## 文档维护约定

- 本仓库是唯一公开文档源；行为/命令/配置变更时同步更新 `README.md`、
  `user-guide/`、`architecture/`、`development/`。
- 新增文档必须登记到本页与 `site/nav.json`；否则 `scripts/check-docs-links.sh` 失败。
- 写作遵循 [文档风格指南](development/style-guide.md)；提交前运行 `npm run check`。
- 站点构建：`npm run build`；部署由 `.github/workflows/pages.yml` 完成。
- `site/dist/llms.txt` 与 `llms-full.txt` 由构建自动生成，请勿手动编辑。
- 代码仓库 `opentmd-cli` 只保留内部资料（PRD、任务、联调笔记、参考实现解读）。
- 文档中的 `file:line` 只写稳定位置；代码改动后更新或删除，不留错误行号。

## 许可证

[MIT License](LICENSE) © OpenTMD contributors

[docker-readme]: https://github.com/opentmd/opentmd-cli/blob/master/docker/README.md
[site-readme]: site/README.md
[npm-readme]: https://github.com/opentmd/opentmd-cli/blob/master/packages/npm/README.md
[opentmd-md]: https://github.com/opentmd/opentmd-cli/blob/master/OPENTMD.md
[project-readme]: https://github.com/opentmd/opentmd-cli/blob/master/README.md
[cli-repo]: https://github.com/opentmd/opentmd-cli
