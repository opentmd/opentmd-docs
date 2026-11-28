# OpenTMD 文档站点

GitHub Pages 静态站点：源文件为本仓库根目录的 `README.md`、`getting-started/`、
`guides/`、`reference/`、`architecture/`、`contributing/`，构建输出到 `site/dist/`。
零运行时依赖（仅构建期使用 `marked`），无外部 CDN、无分析脚本。

## 本地开发

```bash
cd site
../scripts/fetch-install.sh   # 从 opentmd/opentmd 获取 install.sh
npm ci
npm run build
npm run serve   # http://localhost:4173
```

Node.js **18+**。`OPENTMD_SRC_ROOT=/path/to/opentmd` 可让 `fetch-install.sh`
直接使用本地 CLI 仓库，避免联网。

## 产出

| 文件 | 说明 |
|---|---|
| `dist/index.html` | 产品落地页（hero / 能力 / 快速开始 / 前端 / 页脚） |
| `dist/zh/*.html` | 文档页面（按 `nav.json` 生成；首页为任务导向布局） |
| `dist/assets/` | CSS / JS / favicon / social card |
| `dist/search-index.zh.json` | 客户端搜索索引（标题、分组、正文、标题锚点） |
| `dist/llms.txt` | 面向大模型的文档索引（[llms.txt](https://llmstxt.org) 约定） |
| `dist/llms-full.txt` | 全部文档正文合并版，供长上下文模型一次性读取 |
| `dist/sitemap.xml` | 全站 sitemap（含 lastmod） |
| `dist/robots.txt` | 允许抓取并指向 sitemap |
| `dist/404.html` | 品牌化 404 |
| `dist/install.sh` | 一键安装脚本（来自 `opentmd/opentmd`，见 `scripts/fetch-install.sh`） |
| `dist/.well-known/security.txt` | 安全联系与研究政策 |
| `dist/CNAME` | `www.opentmd.com`（单域名，GitHub Pages 要求一行） |

## 站点能力

- 文档页面：侧边栏、面包屑、本页目录、上一页/下一页、编辑此页/报告问题、
  更新时间、阅读时长、标题锚点、代码复制按钮、表格横向滚动
- 搜索：`⌘K` / `Ctrl+K` / `/` 打开；标题、分组、正文与标题锚点加权；
  结果摘要高亮；↑↓/Enter/Esc 键盘操作
- 导航：分组可折叠、当前组自动展开、侧边栏筛选；移动端抽屉与本页目录
- 阅读辅助：回到顶部按钮、代码复制、表格横向滚动
- 主题：跟随系统 / 浅色 / 深色三态切换，`localStorage` 记忆，首屏无闪烁
- 设计系统：`assets/docs.css` 中的颜色、字体、间距与布局令牌；规范见
  [视觉设计规范](../contributing/design-system.md)
- 提示框：支持 GitHub alert 语法（`> [!NOTE]` / `TIP` / `IMPORTANT` / `WARNING` / `CAUTION`）
- 可访问性：skip link、`aria-*`、可见焦点、移动端目录抽屉与遮罩、
  `prefers-reduced-motion`、打印样式
- SEO：canonical、OG/Twitter card、JSON-LD、sitemap、robots、social card
- LLM 友好：构建时生成 `llms.txt` 与 `llms-full.txt`
- 安全：CSP meta、`rel="noopener noreferrer"`、无第三方脚本

## 目录

```text
site/
├── nav.json          # 站点元数据 + 导航/源文件映射
├── build.mjs         # Markdown → HTML / sitemap / search index
├── landing.html      # 落地页模板（{{SITE_NAME}} 等占位）
├── assets/
│   ├── docs.css / docs.js       # 文档页
│   ├── theme.js                 # 系统 / 浅色 / 深色三态主题
│   ├── landing.css / landing.js # 落地页
│   ├── favicon.svg / favicon.png
│   └── social-card.png          # 1200×630 OG 图
├── CNAME
├── DNS.md
└── dist/             # 构建产物（不提交）
```

文档源位于仓库根目录：`README.md`（GitHub 仓库入口）、`getting-started/`、
`guides/`、`reference/`、`architecture/`、`contributing/`。站点首页由
`build.mjs` 根据 `nav.json` 的分组、标题与描述生成。

## 添加/修改文档

1. 在仓库根目录编辑或新增 markdown
2. 在 `nav.json` 的 `groups[].items` 注册 `slug`、`title`、`src`（可选 `description`）
3. 运行 `npm run build`
4. 提交前在仓库根执行：

```bash
./scripts/check-docs-links.sh   # 相对链接 + nav 完整性
```

未在 `nav.json` 注册的 markdown 链接会指向本仓库的 GitHub 源文件；未注册的文档不会被构建。

## 部署

推送到 `main` 且文档或站点文件变化时，`.github/workflows/pages.yml`：

1. 检出本仓库与 `opentmd/opentmd`（获取 `install.sh`）
2. `actions/configure-pages`
3. `scripts/fetch-install.sh && npm ci && npm run build`
4. 校验关键产物存在
5. `upload-pages-artifact` + `deploy-pages`

工作流使用 `fetch-depth: 0`，页面“更新于”取 `git log -1 --format=%cs`。

自定义域名/DNS 见 [DNS.md](DNS.md)。
