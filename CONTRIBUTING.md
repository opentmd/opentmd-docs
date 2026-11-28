# 贡献指南

感谢你帮助改进 OpenTMD 文档。本仓库是 OpenTMD 的公开文档源，包含快速开始、使用指南、参考、
架构设计与贡献指南，以及基于这些 Markdown 构建的静态文档站点。

参与贡献即表示你同意遵守 [行为准则](CODE_OF_CONDUCT.md)。安全问题请按
[安全政策](SECURITY.md) 私密报告，不要提交公开 Issue。

## 可以贡献什么

- **修正错误**：命令、参数、配置项、链接、截图与版本信息过时。
- **改进可读性**：补充前置条件、验证步骤、排障说明与示例。
- **新增文档**：新的功能说明、架构设计、迁移指南或常见问题。
- **改进站点**：构建脚本、样式、搜索、可访问性与 SEO（`site/`）。
- **工具链**：文档 lint、链接检查、CI 与部署流程。

产品代码、Issue 与 Release 属于 [opentmd][cli-repo] 仓库；本仓库不接受
CLI 代码变更。

## 仓库结构

| 路径 | 内容 |
|------|------|
| `README.md` | 文档首页（同时是站点首页内容） |
| `getting-started/` | 快速上手、安装、升级与卸载 |
| `guides/` | 日常使用、配置、常见工作流、故障排查与 FAQ |
| `reference/` | 命令、环境变量与术语表 |
| `architecture/` | 架构与模块设计 |
| `contributing/` | 贡献概览、构建、测试、版本、发布、脚本与文档风格 |
| `site/` | 静态站点生成器、样式、导航与部署配置 |
| `scripts/` | 链接检查与安装脚本获取 |
| `.github/` | CI、Issue/PR 模板与依赖更新 |

## 环境准备

需要 Node.js **18 及以上** 与 Git：

```bash
git clone https://github.com/opentmd/opentmd-docs.git
cd opentmd-docs

# 根目录：文档 lint 工具
npm ci

# site/：站点构建工具（marked）
npm --prefix site ci
```

常用命令：

| 命令 | 说明 |
|------|------|
| `npm run lint` | Markdown lint + 相对链接与导航完整性检查 |
| `npm run lint:md` | 仅运行 markdownlint |
| `npm run lint:links` | 仅运行 `scripts/check-docs-links.sh` |
| `npm run build` | 构建静态站点到 `site/dist/` |
| `npm run lint:site` | 校验构建产物中的本地链接（需先 build） |
| `npm run serve` | 本地预览 <http://localhost:4173> |
| `npm run check` | lint + 构建 + 产物链接检查（提交前推荐） |

站点构建时会尝试把 CLI 仓库的 `install.sh` 复制到产物根目录。离线环境可先运行：

```bash
OPENTMD_SRC_ROOT=/path/to/opentmd ./scripts/fetch-install.sh
```

## 修改文档

1. 在对应目录编辑 Markdown，遵循 [文档风格指南](contributing/style-guide.md)。
2. 新增页面时，在 `site/nav.json` 的 `groups[].items` 中登记 `slug`、`title`、
   `src`，并确认顺序合理。
3. 运行 `npm run check`，确认 lint、链接检查和站点构建全部通过。
4. 提交 Pull Request，并按模板填写变更说明与自检结果。

未登记到 `site/nav.json` 的 `getting-started/`、`guides/`、`reference/`、`architecture/`、`contributing/` 文档
不会出现在站点上，且链接检查会失败。

### 内容要求

- 命令与配置示例必须**完整、可复制、可运行**，不要用 `...` 省略关键参数。
- 行为、默认值、环境变量与文件路径必须与 CLI 仓库的实现一致。
- 引用源码位置时使用稳定的 `file:line`；代码变更后及时更新或删除。
- 新增或修改用户可见行为时，同步检查 README、用户指南与架构文档。
- 不提交密钥、Token、内部地址或未公开的客户信息。

## 提交信息

使用 [Conventional Commits][conventional]：

```text
<type>(<scope>): <subject>
```

常用类型与范围：

| 示例 | 说明 |
|------|------|
| `docs(usage): document /loop stop` | 文档内容变更 |
| `docs(architecture): clarify session replay` | 架构说明变更 |
| `site: add llms.txt output` | 站点构建或样式变更 |
| `ci: run markdownlint on pull requests` | CI / 工具链变更 |
| `chore: update dev dependencies` | 依赖或杂项 |

一个提交只做一件事；格式化与内容变更尽量分开，便于评审。

## Pull Request

- 从 `main` 创建分支，保持 PR 聚焦。
- 说明**改了什么、为什么改、如何验证**；关联相关 Issue。
- 站点或样式变更请附截图或录屏。
- 确保 CI（markdownlint、链接检查、站点构建）全部通过。
- 评审通过后由维护者合并；文档站会在合并到 `main` 后自动部署。

## 发布

文档站由 `.github/workflows/pages.yml` 在 `main` 更新时自动构建并发布到
<https://www.opentmd.com>。无需手动提交 `site/dist/`。

## 许可

提交贡献即表示你同意以本仓库的 [MIT License](LICENSE) 授权你的贡献。

[cli-repo]: https://github.com/opentmd/opentmd
[conventional]: https://www.conventionalcommits.org/zh-hans/
