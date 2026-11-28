# 更新日志

本文件记录 **opentmd-docs** 仓库（文档内容与站点）的变更，格式基于
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

CLI 的版本变更不在此文件记录，请查看
[opentmd-cli CHANGELOG](https://github.com/opentmd/opentmd-cli/blob/master/CHANGELOG.md)。

## [Unreleased]

### Added

- 文档质量工具链：markdownlint、根目录 `npm run lint` / `check` 脚本与
  EditorConfig；构建产物的本地链接校验 `npm run lint:site`。
- 开源协作文件：贡献指南、行为准则、安全政策、支持说明、Issue 与 PR 模板。
- 文档风格指南 `development/style-guide.md`，并登记到站点导航。
- 站点构建输出 `llms.txt` 与 `llms-full.txt`，便于大模型消费文档。
- 每周外部链接检查与 Dependabot 依赖更新。

### Changed

- README 增加协作入口、质量校验命令与站点产物说明。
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
