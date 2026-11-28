#!/usr/bin/env node
/**
 * Build the OpenTMD documentation site from the repo's markdown files
 * (README.md / getting-started / guides / reference / architecture / contributing).
 *
 * Output: site/dist/
 *   index.html             landing page
 *   zh/index.html          generated docs home (hero, quick start, cards)
 *   zh/*.html              documentation pages
 *   assets/*               CSS / JS / images
 *   404.html robots.txt sitemap.xml
 *   search-index.zh.json
 */
import { promises as fs } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// This repo is the documentation source: getting-started / guides / reference /
// architecture / contributing live at the repo root, next to site/.
const DOCS_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = DOCS_ROOT;
const DIST = path.join(__dirname, 'dist');
const ASSETS = path.join(__dirname, 'assets');

const nav = JSON.parse(await fs.readFile(path.join(__dirname, 'nav.json'), 'utf8'));
const SITE_URL = (nav.siteUrl || 'https://www.opentmd.com').replace(/\/+$/, '');
const REPO_URL = nav.repoUrl || 'https://github.com/opentmd/opentmd';
const BRANCH = nav.branch || 'main';
// Source links ("edit this page", issues) point at this docs repo; project
// links (README, CHANGELOG, npm, releases) keep pointing at the CLI repo.
const DOCS_REPO_URL = (nav.docsRepoUrl || REPO_URL).replace(/\/+$/, '');
const DOCS_BRANCH = nav.docsBranch || BRANCH;
const SITE_NAME = nav.siteName || 'OpenTMD';
const LANG = nav.lang || 'zh-CN';
const SITE_DESC =
  nav.description ||
  'OpenTMD — 开源终端 AI 编码助手：Go 单二进制、多 Provider、TUI / Headless / Daemon / WebUI。';

marked.setOptions({ gfm: true, breaks: false });

const ITEMS = nav.groups.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.title, groupId: g.id })),
);
const SRC_TO_ITEM = new Map(ITEMS.map((i) => [path.posix.normalize(i.src), i]));

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const escapeAttr = escapeHtml;

const decodeEntities = (s) =>
  String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

function slugify(text, used) {
  let base = decodeEntities(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (!base) base = 'section';
  let slug = base;
  let n = 2;
  while (used.has(slug)) slug = `${base}-${n++}`;
  used.add(slug);
  return slug;
}

function isAbsolute(href) {
  return /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//') || href.startsWith('#');
}

function gitLastUpdated(src) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', src], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

async function fileDate(absPath) {
  try {
    const st = await fs.stat(absPath);
    return st.mtime.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

const assetJobs = new Map(); // dist-relative target -> absolute source

/**
 * Rewrite one markdown link for the static site.
 * pageSrc is relative to the repo root (e.g. guides/usage.md).
 */
function rewriteLink(href, pageSrc) {
  if (isAbsolute(href)) return null;
  const hashIdx = href.indexOf('#');
  const rawPath = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';
  if (rawPath === '') return null;

  let pathPart;
  try {
    pathPart = decodeURI(rawPath);
  } catch {
    pathPart = rawPath;
  }
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(pageSrc), pathPart));

  if (/\.mdx?$/i.test(pathPart)) {
    const item = SRC_TO_ITEM.get(target);
    if (item) return `href="./${item.slug}.html${hash}"`;
    const abs = path.resolve(DOCS_ROOT, target);
    const repoRel = path.relative(REPO_ROOT, abs).split(path.sep).join('/');
    if (repoRel.startsWith('..')) return `href="${REPO_URL}${hash}"`;
    return `href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/${encodeURI(repoRel)}${hash}"`;
  }

  if (target.startsWith('..')) {
    // Escapes this docs repo; fall back to the CLI repo landing page.
    return `href="${REPO_URL}${hash}"`;
  }

  const distRel = target.split(path.sep).join('/');
  assetJobs.set(distRel, path.resolve(DOCS_ROOT, target));
  return `href="./${distRel}${hash}"`;
}

function rewriteImage(src, pageSrc) {
  if (isAbsolute(src) || src.startsWith('data:')) return null;
  let pathPart;
  try {
    pathPart = decodeURI(src);
  } catch {
    pathPart = src;
  }
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(pageSrc), pathPart));
  if (target.startsWith('..')) return null;
  assetJobs.set(target.split(path.sep).join('/'), path.resolve(DOCS_ROOT, target));
  return `src="./${target.split(path.sep).join('/')}"`;
}

const CALLOUT_LABELS = {
  NOTE: '注意',
  TIP: '提示',
  IMPORTANT: '重要',
  WARNING: '警告',
  CAUTION: '谨慎',
};

/** GitHub-style alerts: > [!NOTE] ... */
function transformCallouts(html) {
  return html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*<br\s*\/?>)?\s*([\s\S]*?)<\/p>([\s\S]*?)<\/blockquote>/g,
    (m, type, first, rest) => {
      const body = `${first.trim() ? `<p>${first.trim()}</p>` : ''}${rest}`;
      return (
        `<div class="callout callout-${type.toLowerCase()}" role="note">` +
        `<p class="callout-title">${CALLOUT_LABELS[type]}</p>` +
        `<div class="callout-body">${body}</div></div>`
      );
    },
  );
}

function mdToHtml(md, pageSrc) {
  let html = marked.parse(md);
  html = transformCallouts(html);

  html = html.replace(/href="([^"]*)"/g, (m, href) => {
    const out = rewriteLink(href, pageSrc);
    return out === null ? m : out;
  });
  html = html.replace(/src="([^"]*)"/g, (m, src) => {
    const out = rewriteImage(src, pageSrc);
    return out === null ? m : out;
  });

  const headings = [];
  const used = new Set();
  html = html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (m, level, inner) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, '')).trim();
    const id = slugify(text, used);
    const depth = Number(level);
    if (depth === 2 || depth === 3) headings.push({ depth, id, text });
    return `<h${level} id="${escapeAttr(id)}">${inner}<a class="anchor" href="#${escapeAttr(id)}" aria-hidden="true" tabindex="-1">#</a></h${level}>`;
  });

  html = html.replace(
    /<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g,
    (m, lang, code) => {
      const label = lang || 'text';
      return (
        `<div class="code-block" data-lang="${escapeAttr(label)}">` +
        `<div class="code-block-head"><span class="code-lang">${escapeHtml(label)}</span>` +
        `<button class="copy-btn" type="button" aria-label="复制代码">复制</button></div>` +
        `<pre tabindex="0"><code${lang ? ` class="language-${escapeAttr(lang)}"` : ''}>${code}</code></pre></div>`
      );
    },
  );

  html = html.replace(/<table>[\s\S]*?<\/table>/g, (m) => `<div class="table-wrap">${m}</div>`);

  html = html.replace(/<a href="(https?:[^"]+)"([^>]*)>/g, (m, href, rest) => {
    if (/target=/.test(rest)) return m;
    return `<a href="${href}"${rest} target="_blank" rel="noopener noreferrer">`;
  });

  return { html, headings };
}

function plainText(html) {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<a class="anchor"[\s\S]*?<\/a>/g, ' ')
    .replace(/<button[\s\S]*?<\/button>/g, ' ')
    .replace(/<h1[\s\S]*?<\/h1>/g, ' ');
  return decodeEntities(cleaned.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function renderSidebar(activeSlug) {
  return nav.groups
    .map((g) => {
      const activeGroup = g.items.some((item) => item.slug === activeSlug);
      const links = g.items
        .map((item) => {
          const active = item.slug === activeSlug;
          return `<a class="dside-link${active ? ' active' : ''}" href="./${item.slug}.html" data-slug="${item.slug}"${active ? ' aria-current="page"' : ''}>${escapeHtml(item.title)}</a>`;
        })
        .join('\n');
      return `<details class="dside-group"${activeGroup ? ' open data-active="true"' : ''}>
  <summary class="dside-group-t"><span>${escapeHtml(g.title)}</span><span class="dside-count">${g.items.length}</span></summary>
  ${links}
</details>`;
    })
    .join('\n');
}

function renderTocLinks(headings) {
  return headings
    .map(
      (h) =>
        `<a class="toc-link toc-l${h.depth}" href="#${escapeAttr(h.id)}">${escapeHtml(h.text)}</a>`,
    )
    .join('\n');
}

function renderToc(headings) {
  if (!headings.length) return '';
  return `<div class="dtoc-title">本页目录</div>\n${renderTocLinks(headings)}`;
}

function renderMobileToc(headings) {
  if (!headings.length) return '';
  return `<details class="mobile-toc">
  <summary>本页目录</summary>
  <nav aria-label="本页目录">${renderTocLinks(headings)}</nav>
</details>`;
}

function renderPrevNext(item) {
  const idx = ITEMS.findIndex((i) => i.slug === item.slug);
  const prev = idx > 0 ? ITEMS[idx - 1] : null;
  const next = idx >= 0 && idx < ITEMS.length - 1 ? ITEMS[idx + 1] : null;
  if (!prev && !next) return '';
  const link = (i, dir) =>
    `<a class="page-nav-link ${dir}" href="./${i.slug}.html"><span>${dir === 'prev' ? '上一页' : '下一页'}</span><strong>${escapeHtml(i.title)}</strong></a>`;
  return `<nav class="page-nav" aria-label="上一页 / 下一页">${prev ? link(prev, 'prev') : '<span></span>'}${next ? link(next, 'next') : ''}</nav>`;
}

function renderBreadcrumb(item) {
  if (item.slug === 'index') {
    return `<nav class="breadcrumb" aria-label="面包屑"><b>文档首页</b></nav>`;
  }
  return `<nav class="breadcrumb" aria-label="面包屑"><a href="./index.html">文档</a><span aria-hidden="true">/</span><span>${escapeHtml(item.group)}</span><span aria-hidden="true">/</span><b>${escapeHtml(item.title)}</b></nav>`;
}

const HOME_BY_SLUG = new Map(ITEMS.map((item) => [item.slug, item]));

const HOME_PATHS = [
  {
    n: '01',
    title: '第一次使用',
    desc: '安装、配置 Provider，完成第一次会话。',
    links: ['quickstart', 'installation', 'upgrade', 'uninstall'],
  },
  {
    n: '02',
    title: '完成日常任务',
    desc: '代码审查、测试修复、重构、配置与排障。',
    links: ['workflows', 'usage', 'configuration', 'troubleshooting'],
  },
  {
    n: '03',
    title: '理解与扩展',
    desc: '架构、命令、环境变量与 MCP / LSP 集成。',
    links: ['overview', 'commands', 'environment-variables', 'mcp'],
  },
];

const HOME_STEPS = [
  {
    n: '01',
    title: '安装',
    code: 'curl -fsSL \\\n  https://www.opentmd.com/install.sh \\\n  | bash',
    desc: 'Linux / macOS 一键安装；Windows 使用 npm 或源码编译。',
    link: 'installation',
    linkLabel: '安装选项',
  },
  {
    n: '02',
    title: '配置模型',
    code: 'opentmd login',
    desc: '选择 Provider 并保存 API Key。',
    link: 'quickstart',
    linkLabel: '配置说明',
  },
  {
    n: '03',
    title: '开始工作',
    code: 'cd your-project && opentmd',
    desc: '在项目目录启动 TUI。',
    link: 'usage',
    linkLabel: '日常使用',
  },
];

const HOME_GROUP_FEATURED = {
  start: ['quickstart', 'installation', 'upgrade', 'uninstall'],
  guides: ['usage', 'configuration', 'workflows', 'troubleshooting'],
  reference: ['commands', 'environment-variables', 'glossary'],
  'architecture-core': ['overview', 'agent', 'tools', 'permission'],
  'architecture-integrations': ['mcp', 'lsp', 'daemon', 'webui'],
  contributing: ['contributing', 'build', 'testing', 'style-guide'],
};

function homeLink(slug, label) {
  const item = HOME_BY_SLUG.get(slug);
  if (!item) return '';
  return `<li><a href="./${item.slug}.html">${escapeHtml(label || item.title)}</a></li>`;
}

function renderDocsHome() {
  const pageCount = ITEMS.length;
  const steps = HOME_STEPS.map(
    (step) => `<article class="home-step">
      <span class="home-step-n">${step.n}</span>
      <h3>${escapeHtml(step.title)}</h3>
      <code class="home-code" tabindex="0">${escapeHtml(step.code)}</code>
      <p>${escapeHtml(step.desc)}</p>
      <a class="home-step-link" href="./${step.link}.html">${escapeHtml(step.linkLabel)} →</a>
    </article>`,
  ).join('\n');

  const paths = HOME_PATHS.map(
    (path) => `<article class="home-path">
      <span class="home-path-kicker">${path.n}</span>
      <h3>${escapeHtml(path.title)}</h3>
      <p>${escapeHtml(path.desc)}</p>
      <ul>${path.links.map((slug) => homeLink(slug)).join('')}</ul>
    </article>`,
  ).join('\n');

  const groups = nav.groups
    .map((group) => {
      const featured = HOME_GROUP_FEATURED[group.id] || group.items.slice(0, 4).map((i) => i.slug);
      return `<article class="home-group">
        <div class="home-group-head"><h3>${escapeHtml(group.title)}</h3><span class="home-group-count">${group.items.length} 篇</span></div>
        <p>${escapeHtml(group.description || '')}</p>
        <ul>${featured.map((slug) => homeLink(slug)).join('')}</ul>
      </article>`;
    })
    .join('\n');

  return `<section class="doc-home-hero" aria-labelledby="home-title">
  <div class="home-eyebrow">OPEN SOURCE · GO · MIT</div>
  <h1 id="home-title">OpenTMD 文档</h1>
  <p>从安装、日常使用到架构与贡献，按任务组织的 OpenTMD 文档。共 ${pageCount} 篇页面，支持全文搜索与深浅色主题。</p>
  <div class="home-actions">
    <a class="home-btn primary" href="./quickstart.html">快速上手</a>
    <a class="home-btn" href="./installation.html">安装指南</a>
    <a class="home-btn" href="./commands.html">命令参考</a>
    <a class="home-btn" href="#home-browse">全部文档</a>
    <a class="home-btn" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
  </div>
  <button class="home-search" type="button" data-open-search>
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <span>搜索 ${pageCount} 篇文档…</span><span class="kbd">Ctrl K</span>
  </button>
  <div class="home-meta">
    <span>Go 单二进制</span><span>任意 OpenAI 兼容模型</span><span>TUI / Headless / Daemon / WebUI</span>
  </div>
</section>

<section class="home-section" aria-labelledby="home-start">
  <div class="home-section-head">
    <div><div class="home-kicker">START</div><h2 id="home-start">三步开始</h2><p>安装、配置模型，然后在项目里启动。</p></div>
    <a class="home-more" href="./quickstart.html">完整快速上手 →</a>
  </div>
  <div class="home-steps">${steps}</div>
</section>

<section class="home-section" aria-labelledby="home-paths">
  <div class="home-section-head">
    <div><div class="home-kicker">PATHS</div><h2 id="home-paths">按目标浏览</h2><p>不知道从哪开始？按你的目标选择。</p></div>
  </div>
  <div class="home-paths">${paths}</div>
</section>

<section class="home-section" aria-labelledby="home-browse">
  <div class="home-section-head">
    <div><div class="home-kicker">BROWSE</div><h2 id="home-browse">全部文档</h2><p>按主题分组；侧边栏可查看完整目录。</p></div>
  </div>
  <div class="home-groups">${groups}</div>
</section>

<section class="home-section home-community" aria-labelledby="home-community">
  <div class="home-section-head">
    <div><div class="home-kicker">COMMUNITY</div><h2 id="home-community">参与与支持</h2><p>问题、贡献、更新与设计规范。</p></div>
  </div>
  <div class="home-community-links">
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">贡献指南</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/CODE_OF_CONDUCT.md" target="_blank" rel="noopener noreferrer">行为准则</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/SECURITY.md" target="_blank" rel="noopener noreferrer">安全政策</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/CHANGELOG.md" target="_blank" rel="noopener noreferrer">更新日志</a>
    <a href="./design-system.html">视觉设计规范</a>
    <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="https://www.npmjs.com/package/@opentmd/cli" target="_blank" rel="noopener noreferrer">npm</a>
  </div>
</section>`;
}

function jsonLd({ title, description, canonical, updated }) {
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url: canonical,
    inLanguage: LANG,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
  };
  if (updated) obj.dateModified = updated;
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function renderPage({ item, body, headings, description, updated, readingMinutes }) {
  const title = item.title;
  const isHome = item.slug === 'index';
  const canonical = `${SITE_URL}/zh/${item.slug}.html`;
  const desc = escapeAttr(description || `${title} — ${SITE_NAME} 文档`);
  const toc = renderToc(headings);
  const editUrl = `${DOCS_REPO_URL}/edit/${DOCS_BRANCH}/${item.src}`;
  const issueUrl = `${DOCS_REPO_URL}/issues/new?title=${encodeURIComponent(`[docs] ${title}`)}`;
  const articleBody = body;
  const pageTitle = isHome ? `${SITE_NAME} 文档` : `${title} · ${SITE_NAME} 文档`;
  const meta = isHome
    ? ''
    : `<div class="doc-meta">
      <span>${escapeHtml(item.group)}</span>
      ${updated ? `<span>更新于 <time datetime="${escapeAttr(updated)}">${escapeHtml(updated)}</time></span>` : ''}
      <span>约 ${readingMinutes} 分钟阅读</span>
    </div>`;
  const actions = isHome
    ? ''
    : `<div class="page-actions">
      <a href="${editUrl}" target="_blank" rel="noopener noreferrer">编辑此页 ↗</a>
      <a href="${issueUrl}" target="_blank" rel="noopener noreferrer">报告问题 ↗</a>
    </div>`;
  const prevNext = isHome ? '' : renderPrevNext(item);
  return `<!doctype html>
<html lang="${LANG}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index,follow">
<meta name="author" content="${SITE_NAME} contributors">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0d1117">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../assets/favicon.png">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<script src="../assets/theme.js"></script>
<link rel="stylesheet" href="../assets/docs.css">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:title" content="${escapeAttr(pageTitle)}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE_URL}/assets/social-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="zh_CN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeAttr(pageTitle)}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${SITE_URL}/assets/social-card.png">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'self'">
<script type="application/ld+json">${jsonLd({ title: pageTitle, description: decodeEntities(desc), canonical, updated })}</script>
</head>
<body data-page="${escapeAttr(item.slug)}">
<a class="skip-link" href="#doc-main">跳到正文</a>
<header class="dhdr">
  <a class="dhdr-logo" href="./index.html" aria-label="${SITE_NAME} 文档首页">
    <img class="dhdr-mark" src="../assets/favicon.svg" alt="" width="22" height="22">
    <span>${SITE_NAME}</span>
    <span class="dhdr-badge">DOCS</span>
  </a>
  <div class="dhdr-right">
    <button class="search-trigger" type="button" data-open-search aria-label="搜索文档">
      <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <span class="search-label">搜索文档…</span><span class="kbd">Ctrl K</span>
    </button>
    <button class="icon-btn" id="themeBtn" type="button" data-theme-toggle aria-label="切换主题"></button>
    <a class="dhdr-link" href="../index.html" aria-label="项目首页">首页</a>
    <a class="dhdr-link" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    <button class="icon-btn sb-toggle" id="sbToggle" aria-label="打开目录" aria-controls="dside" aria-expanded="false">☰</button>
  </div>
</header>
<div class="dlayout${toc ? '' : ' no-toc'}">
  <div class="sidebar-backdrop" id="sbBackdrop" hidden></div>
  <aside class="dside" id="dside" aria-label="文档导航">
    <div class="dside-top"><span>文档</span><span class="dside-ver">v0.x</span></div>
    <label class="dside-filter">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="navFilter" type="search" placeholder="筛选文档…" autocomplete="off" aria-label="筛选文档">
    </label>
    <nav>${renderSidebar(item.slug)}</nav>
    <div class="dside-foot">
      <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="${DOCS_REPO_URL}/issues" target="_blank" rel="noopener noreferrer">Issues</a>
      <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/CHANGELOG.md" target="_blank" rel="noopener noreferrer">CHANGELOG</a>
    </div>
  </aside>
  <main class="dmain" id="doc-main">
    ${renderBreadcrumb(item)}
    ${meta}
    ${renderMobileToc(headings)}
    <article class="prose-docs">${articleBody}</article>
    ${actions}
    ${prevNext}
  </main>
  ${toc ? `<aside class="dtoc" aria-label="本页目录">${toc}</aside>` : ''}
</div>
<button class="back-top" id="backTop" type="button" aria-label="回到顶部" hidden>↑</button>
<footer class="dfoot">
  <div class="dfoot-brand"><img src="../assets/favicon.svg" alt="" width="18" height="18"> ${SITE_NAME}</div>
  <div class="dfoot-links">
    <a href="./index.html">文档</a>
    <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="${DOCS_REPO_URL}/issues" target="_blank" rel="noopener noreferrer">问题反馈</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">贡献</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/SECURITY.md" target="_blank" rel="noopener noreferrer">安全</a>
    <a href="https://www.npmjs.com/package/@opentmd/cli" target="_blank" rel="noopener noreferrer">npm</a>
    <a href="${DOCS_REPO_URL}/blob/${DOCS_BRANCH}/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>
  </div>
  <div class="dfoot-copy">© ${new Date().getFullYear()} ${SITE_NAME} contributors</div>
</footer>
<div class="search-modal" id="searchModal" role="dialog" aria-modal="true" aria-label="搜索文档" aria-hidden="true">
  <div class="search-modal-bg"></div>
  <div class="search-panel">
    <div class="search-box"><span aria-hidden="true">⌕</span><input id="searchInput" type="search" placeholder="搜索文档标题、正文…" autocomplete="off" aria-label="搜索文档"></div>
    <div id="searchResults" class="search-results" role="listbox" aria-label="搜索结果" aria-live="polite"></div>
    <div class="search-hint"><span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></div>
  </div>
</div>
<script src="../assets/docs.js" defer></script>
</body>
</html>`;
}

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else await fs.copyFile(s, d);
  }
}

async function writeText(rel, text) {
  const out = path.join(DIST, rel);
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, text);
}

async function buildLanding() {
  let tpl = await fs.readFile(path.join(__dirname, 'landing.html'), 'utf8');
  const replacements = {
    '{{SITE_NAME}}': SITE_NAME,
    '{{SITE_URL}}': SITE_URL,
    '{{REPO_URL}}': REPO_URL,
    '{{DOCS_REPO_URL}}': DOCS_REPO_URL,
    '{{DOCS_BRANCH}}': DOCS_BRANCH,
    '{{DOCS_URL}}': '/zh/index.html',
    '{{YEAR}}': String(new Date().getFullYear()),
    '{{DESCRIPTION}}': SITE_DESC,
  };
  for (const [k, v] of Object.entries(replacements)) tpl = tpl.split(k).join(v);
  await writeText('index.html', tpl);
}

async function build404() {
  const html = `<!doctype html>
<html lang="${LANG}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>404 · ${SITE_NAME}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<script src="/assets/theme.js"></script>
<link rel="stylesheet" href="/assets/docs.css">
</head><body class="err-page">
<main class="err-box">
  <img src="/assets/favicon.svg" alt="" width="56" height="56">
  <h1>404</h1>
  <p>页面不存在或已移动。</p>
  <div class="err-actions">
    <a class="btn-primary" href="/zh/index.html">返回文档</a>
    <a class="btn" href="/">项目首页</a>
  </div>
</main>
</body></html>`;
  await writeText('404.html', html);
}

async function buildSecurityTxt() {
  await writeText(
    '.well-known/security.txt',
    [
      'Contact: https://github.com/opentmd/opentmd/security/advisories/new',
      'Expires: 2027-12-31T23:59:59.000Z',
      'Preferred-Languages: zh, en',
      `Canonical: ${SITE_URL}/.well-known/security.txt`,
      'Policy: https://github.com/opentmd/opentmd/blob/main/SECURITY.md',
      '',
    ].join('\n'),
  );
}

async function buildRobotsSitemap(entries) {
  await writeText('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  const urls = [
    `<url><loc>${SITE_URL}/</loc></url>`,
    ...entries.map(
      (e) =>
        `<url><loc>${SITE_URL}/zh/${e.slug}.html</loc>${e.updated ? `<lastmod>${e.updated}</lastmod>` : ''}</url>`,
    ),
  ];
  await writeText(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
}

function llmsPageUrl(item) {
  return `${SITE_URL}/zh/${item.slug}.html`;
}

function stripInlineMarkdown(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    // Strip emphasis but keep underscores: they are common in env var names.
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** First genuine prose paragraph, skipping headings, tables, lists and code. */
function mdSummary(md) {
  const lines = md.split('\n');
  let inFence = false;
  let buffer = [];
  const flush = () => {
    const text = stripInlineMarkdown(buffer.join(' '));
    buffer = [];
    return text.length >= 20 ? text : '';
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence;
      buffer = [];
      continue;
    }
    if (inFence) continue;
    if (!trimmed) {
      const text = flush();
      if (text) return text;
      continue;
    }
    if (/^(#{1,6}\s|>|\||[-*+]\s|\d+\.\s|!\[|\[[^\]]+\]:|<)/.test(trimmed)) {
      buffer = [];
      continue;
    }
    buffer.push(trimmed);
  }
  return flush();
}

function truncateSummary(text, max = 120) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('；'), cut.lastIndexOf('！'));
  if (end >= 40) return cut.slice(0, end + 1);
  return `${cut.slice(0, max - 1).trim()}…`;
}

function llmsExcerpt(entry) {
  if (entry.item.description) return entry.item.description.trim();
  return truncateSummary(mdSummary(entry.md)).replace(/[:：,，;；]\s*$/, '…');
}

/**
 * llms.txt (https://llmstxt.org): a compact, link-first index for LLMs.
 */
async function buildLlmsTxt(entries) {
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESC}`,
    '',
    'OpenTMD 文档中心：安装与配置、TUI / Headless / Daemon / WebUI、Provider、工具、' +
      '会话、安全边界与架构设计。',
    '',
    `- 在线文档：${SITE_URL}/zh/index.html`,
    `- 源码仓库：${REPO_URL}`,
    `- 文档仓库：${DOCS_REPO_URL}`,
    '- 许可：MIT',
    '',
  ];

  for (const group of nav.groups) {
    lines.push(`## ${group.title}`, '');
    for (const entry of entries.filter((e) => e.item.groupId === group.id)) {
      const excerpt = llmsExcerpt(entry);
      lines.push(
        `- [${entry.item.title}](${llmsPageUrl(entry.item)})${excerpt ? `: ${excerpt}` : ''}`,
      );
    }
    lines.push('');
  }

  lines.push(
    '## 可选',
    '',
    `- [完整文档](${SITE_URL}/llms-full.txt): 所有页面正文合并为单个 Markdown 文件`,
    `- [站点地图](${SITE_URL}/sitemap.xml)`,
    `- [搜索索引](${SITE_URL}/search-index.zh.json)`,
    '',
  );

  await writeText('llms.txt', lines.join('\n'));
}

/**
 * llms-full.txt: the whole documentation set in one Markdown file for models
 * that can ingest a long context in a single request.
 */
async function buildLlmsFull(entries) {
  const parts = [
    `# ${SITE_NAME} 文档（完整版）`,
    '',
    `> ${SITE_DESC}`,
    '',
    `本文件汇总 ${SITE_URL}/llms.txt 列出的全部页面。每个页面以分隔线开始，` +
      `正文保留源 Markdown，链接为相对路径（相对于 ${SITE_URL}/zh/ 或源文件位置）。`,
    '',
  ];

  for (const entry of entries) {
    parts.push(
      '---',
      '',
      entry.md.trim(),
      '',
      `<!-- 来源：${llmsPageUrl(entry.item)}${entry.updated ? ` · 更新于 ${entry.updated}` : ''} -->`,
      '',
    );
  }

  await writeText('llms-full.txt', parts.join('\n'));
}

const searchIndex = [];
const sitemapEntries = [];
const llmsEntries = [];
const zhOut = path.join(DIST, 'zh');

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(zhOut, { recursive: true });
await copyDir(ASSETS, path.join(DIST, 'assets'));
await fs.copyFile(path.join(__dirname, 'CNAME'), path.join(DIST, 'CNAME'));
// Serve the installer from the canonical domain so the quickstart URL is short.
try {
  await fs.copyFile(path.join(REPO_ROOT, 'scripts', 'install.sh'), path.join(DIST, 'install.sh'));
} catch (err) {
  console.warn(`  ! install script not copied: ${err.message}`);
}

await buildLanding();
await build404();
await buildSecurityTxt();

for (const item of ITEMS) {
  const abs = path.join(DOCS_ROOT, item.src);
  const md = await fs.readFile(abs, 'utf8');
  let { html, headings } = mdToHtml(md, item.src);
  if (item.slug === 'index') {
    html = renderDocsHome();
    headings = [];
  }
  const text = plainText(html);
  const updated = gitLastUpdated(item.src) || (await fileDate(abs));
  const readingMinutes = Math.max(1, Math.round(text.length / 400));
  const description =
    item.description ||
    (text.length > 160 ? `${text.slice(0, 150).trim()}…` : text) ||
    `${item.title} — ${SITE_NAME} 文档`;

  const page = renderPage({
    item,
    body: html,
    headings,
    description,
    updated,
    readingMinutes,
  });
  await writeText(path.join('zh', `${item.slug}.html`), page);

  searchIndex.push({
    slug: item.slug,
    title: item.title,
    group: item.group,
    url: `./${item.slug}.html`,
    headings: headings.map((h) => h.text),
    body: text.slice(0, 1600),
  });
  llmsEntries.push({ item, md, text, updated });
  sitemapEntries.push({ slug: item.slug, updated });
  console.log(`  ✓ zh/${item.slug}.html ← ${item.src}`);
}

for (const [rel, abs] of assetJobs) {
  try {
    const out = path.join(zhOut, rel);
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.copyFile(abs, out);
  } catch (err) {
    console.warn(`  ! asset missing: ${rel} (${err.message})`);
  }
}

await fs.writeFile(
  path.join(DIST, 'search-index.zh.json'),
  JSON.stringify({ pages: searchIndex }, null, 0),
);
await buildRobotsSitemap(sitemapEntries);
await buildLlmsTxt(llmsEntries);
await buildLlmsFull(llmsEntries);

console.log(`\nBuilt ${searchIndex.length} pages + landing + llms.txt → ${DIST}`);
