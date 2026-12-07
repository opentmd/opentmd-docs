# 更新日志

本文件记录 **opentmd-docs** 仓库（文档内容与站点）的变更，格式基于
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

CLI 的版本变更不在此文件记录，请查看
[opentmd CHANGELOG](https://github.com/opentmd/opentmd/blob/main/CHANGELOG.md)。

## [Unreleased]

### Added

- 版本 SSOT 由 `VERSION` 改为仓库根 `latest.json`（`version`/`commit`/`released_at`/`binaries`，格式对齐 AtomCode）；`--release` 构建写回各平台 sha256/size。

- 同步新增 15 个国内外模型预设、自定义 Provider 的 `headers` / `context_window` 字段及「接入任意模型」指南；新增原生 Anthropic 适配与 `api_type`。
- 同步 daemon 新端点 `/config/model|effort|mode`、`/usage`，`/config` 摘要新增 effort/mode/models/context_window；VS Code 扩展路径更正为 `extensions/vscode`。
- 同步状态栏新格式（模式 │ 模型 [强度] │ 目录 [分支] │ 上下文用量 │ cache │ 更新提示）与 `OPENTMD_NO_UPDATE_CHECK`。
- 同步状态栏显示推理强度 `[level]`。
- 同步 `opentmd version [--json]` 与构建时间 RFC 3339 本地时区显示。
- 同步选模型时设置推理强度：`/effort` 增加 `xhigh`/`max` 与选择器，新增配置 `default.reasoning_effort`。
- 同步 headless 审批失败关闭：`-p` 未加 `-y` 时拒绝需审批工具（permission、usage 页面）。
- 移除未接线的 `internal/updater`，升级仅保留 `internal/upgrade`，同步 overview、project-structure、testing 页面。
- 同步 `task isolation=worktree`（T-101）：agent 页面补充 worktree 隔离语义。
- 同步 `debug` 工具（T-206，DAP 接线）：dap、tools、permission 页面由「未接线」改为已接线说明。
- 同步并行子 agent（T-102）：`agent.max_parallel_subagents` 配置项、`task` 并发与统一取消说明（configuration、config、agent 页面）。
- 同步 CLI 新能力：`opentmd init` / `/init`、bash 凭据外泄闸、自动压缩（`agent.auto_compact*`）、Hooks 新事件（`Stop` / `SubagentStop` / `PreCompact` / `Notification`），涉及 commands、configuration、usage、quickstart、permission、hooks、compaction、config、agent 页面。
- 新增 `reference/competitive-gap.md`：竞品对标摘要与需求优先级，登记到站点导航。
- 新增快速上手、升级、常用工作流、故障排查、FAQ、环境变量、术语表与贡献概览页面。
- 专业设计系统：设计令牌、系统/浅色/深色三态主题、统一排版与布局、
  GitHub alert 提示框样式，以及 `contributing/design-system.md` 视觉规范。
- 文档首页改为任务导向布局：Hero、三步开始、按目标浏览、分组卡片与社区入口；
  README 继续作为 GitHub 仓库入口。
- 导航体验：侧边栏分组可折叠、当前组自动展开、支持文档筛选；移动端增加
  本页目录与回到顶部按钮。
- 文档质量工具链：markdownlint、根目录 `npm run lint` / `check` 脚本与
  EditorConfig；构建产物的本地链接校验 `npm run lint:site`。
- 开源协作文件：贡献指南、行为准则、安全政策、支持说明、Issue 与 PR 模板。
- 文档风格指南 `contributing/style-guide.md`，并登记到站点导航。
- 站点构建输出 `llms.txt` 与 `llms-full.txt`，便于大模型消费文档。
- 每周外部链接检查与 Dependabot 依赖更新。

### Changed

- 文档目录重整为「快速开始 / 使用指南 / 参考 / 核心架构 / 集成与运行时 / 贡献指南」，
  原有页面 slug 与线上 URL 保持不变。
- CLI 仓库与默认分支统一为 `opentmd/opentmd`、`main`；站点导航、README、CI 路径与
  源链接同步更新。
- README 重写为文档入口页，增加按任务组织的导航、质量命令与社区入口。
- 文档页与落地页统一主题系统：默认跟随系统，支持浅色/深色切换且无首屏闪烁；
  重构代码块、表格、搜索、侧边栏与目录组件。
- CI 增加 Markdown lint 任务，Pages 部署校验 `llms.txt` 产物。

### Fixed

- 修复代码块缺少语言标注、表格未转义的竖线、列表与标题空行等 Markdown 问题。
- 安装指南中的示例命令改为完整可复制，不再使用 `...` 省略地址。

## [2026-11-28]

### Added

- 建立公开文档源：用户指南、架构设计、开发指南与静态文档站点。
- GitHub Pages 自动部署、sitemap、robots、客户端搜索与 404 页面。
- 文档链接与站点导航完整性检查。

[Unreleased]: https://github.com/opentmd/opentmd-docs/commits/main
[2026-11-28]: https://github.com/opentmd/opentmd-docs/commits/main
