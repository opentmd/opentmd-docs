# 贡献概览

本仓库维护 OpenTMD 的公开文档与文档站点。代码、运行时与 Release 在
[opentmd/opentmd](https://github.com/opentmd/opentmd) 仓库。

## 贡献路径

| 我想… | 从这里开始 |
|-------|------------|
| 修正文档错误或过时内容 | [贡献指南](../CONTRIBUTING.md) → [文档风格指南](style-guide.md) |
| 新增一篇使用指南 | [文档风格指南](style-guide.md) 的页面结构 |
| 修改站点构建、样式或搜索 | [视觉设计规范](design-system.md) · [站点维护](../site/README.md) |
| 修改 CLI 代码或运行时 | [opentmd/opentmd](https://github.com/opentmd/opentmd) 的 CONTRIBUTING |
| 报告安全漏洞 | [安全政策](../SECURITY.md)（私密报告） |
| 参与构建、测试与发布 | [项目结构](project-structure.md) → [构建](build.md) → [测试](testing.md) |

## 本地环境

需要 Node.js **18+** 与 Git：

```bash
git clone https://github.com/opentmd/opentmd-docs.git
cd opentmd-docs
npm ci
npm --prefix site ci

npm run check   # markdownlint + 链接检查 + 站点构建 + 产物链接校验
npm run serve   # http://localhost:4173
```

## 修改文档的流程

1. 确认内容属于哪个区域：快速开始、使用指南、参考、架构或贡献。
2. 编辑 Markdown，遵循 [文档风格指南](style-guide.md)。
3. 新增页面时登记 `site/nav.json` 与 `README.md`。
4. 运行 `npm run check`，确保 lint、链接与构建全部通过。
5. 提交 PR，按模板填写变更说明与自检结果。

行为、命令、默认值或配置变更必须同步更新 [命令参考](../reference/commands.md)、
[配置指南](../guides/configuration.md) 与相关架构页面。

## 评审标准

- 事实与当前 CLI 行为一致，示例可复制运行。
- 读者能按步骤完成任务，失败时能找到原因。
- 术语、标题层级与语气一致。
- 链接、导航与 README 同步。
- 不包含密钥、Token、内部地址或未公开数据。

## 发布

文档站由 `.github/workflows/pages.yml` 在合并到 `main` 后自动构建并发布到
<https://www.opentmd.com>。构建产物（`site/dist/`）不提交。

## 相关

- [贡献指南](../CONTRIBUTING.md)
- [文档风格指南](style-guide.md)
- [视觉设计规范](design-system.md)
- [项目结构](project-structure.md)
- [构建指南](build.md)
- [测试指南](testing.md)
