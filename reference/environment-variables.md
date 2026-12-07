# 环境变量

本页列出 OpenTMD 运行时、安装器与开发流程使用的环境变量。只在本机临时覆盖时使用
环境变量；需要长期生效的配置写入 `~/.opentmd/config.toml`。

## Provider API Key

| Provider | 环境变量（按优先级） |
|----------|----------------------|
| DeepSeek | `DEEPSEEK_API_KEY` |
| OpenAI | `OPENAI_API_KEY` |
| Claude（经 OpenRouter） | `OPENROUTER_API_KEY`、`ANTHROPIC_API_KEY` |
| 智谱 GLM | `GLM_API_KEY`、`ZHIPU_API_KEY` |
| 通义 Qwen | `DASHSCOPE_API_KEY`、`QWEN_API_KEY` |
| Anthropic | `ANTHROPIC_API_KEY` |
| Google Gemini | `GEMINI_API_KEY`、`GOOGLE_API_KEY` |
| xAI Grok | `XAI_API_KEY` |
| Mistral | `MISTRAL_API_KEY` |
| Groq | `GROQ_API_KEY` |
| Together AI | `TOGETHER_API_KEY` |
| Fireworks AI | `FIREWORKS_API_KEY` |
| 月之暗面 Kimi | `MOONSHOT_API_KEY`、`KIMI_API_KEY` |
| 字节豆包（火山方舟） | `ARK_API_KEY`、`VOLC_API_KEY` |
| 腾讯混元 | `HUNYUAN_API_KEY` |
| 百度千帆 | `QIANFAN_API_KEY` |
| MiniMax | `MINIMAX_API_KEY` |
| 阶跃星辰 | `STEPFUN_API_KEY` |
| 硅基流动 | `SILICONFLOW_API_KEY` |
| 零一万物 | `YI_API_KEY`、`LINGYI_API_KEY` |
| OpenRouter | `OPENROUTER_API_KEY` |

```bash
export DEEPSEEK_API_KEY="sk-..."
opentmd config test
```

行为说明：

- 环境变量中的 Key 只进入内存，不会写回 `config.toml`。
- 对应 Provider 在 `config.toml` 已有 `api_key` 时，以配置文件为准；环境变量只补位。
- 多个候选变量按表中顺序取第一个非空值。
- `opentmd login` 写入的 Key 持久化在 `~/.opentmd/config.toml`（权限 `0600`）。

## 运行时行为

| 变量 | 说明 |
|------|------|
| `OPENTMD_CHANNEL` | 升级通道：`stable`、`beta`、`nightly`；`opentmd upgrade` 使用 |
| `OPENTMD_REPO` | 覆盖升级 / 下载使用的 GitHub 仓库（`owner/name`） |
| `OPENTMD_UPGRADE_MANIFEST_URL` | 覆盖升级清单地址（镜像分发） |
| `OPENTMD_UPGRADE_RELEASE_BASE` | 覆盖 Release 资产下载基址（镜像分发） |
| `OPENTMD_SKIP_TRUST` | 设为 `1` 跳过工作区信任提示（仅限可信环境） |
| `OPENTMD_TURN_MAX_ROUNDS` | 每回合工具轮次的固定上限；`0` 表示不限制 |
| `OPENTMD_WIRE_DUMP` | 设为 `1` 把请求体写入 `~/.opentmd/wire-dump/`（含敏感数据，慎用） |
| `OPENTMD_LANG` | CLI 文案语言：`zh`、`en`；优先级高于 `LC_ALL` / `LANG` |
| `OPENTMD_SHELL` | 指定 `bash` 工具使用的 shell（Unix） |
| `OPENTMD_TELEMETRY` | `0` 关闭、`1` 开启匿名遥测 |
| `OPENTMD_TELEMETRY_ENDPOINT` | 遥测上传端点；未设置时只本地排队、不上传 |

`OPENTMD_TURN_MAX_ROUNDS` 设置后覆盖 `[agent] max_iterations` 与按编辑文件数增长的预算；
不设置时 `max_iterations = 0` 表示不限制，但仍受循环守卫约束。

## TUI 与终端

| 变量 | 说明 |
|------|------|
| `OPENTMD_NO_ALT_SCREEN` | `1` 禁用备用屏幕，保留终端滚动缓冲 |
| `OPENTMD_ALT_SCREEN` | `1` 强制启用备用屏幕 |
| `OPENTMD_MOUSE` | `1` 启用滚轮捕获；`0` 使用选择模式 |
| `OPENTMD_NO_MOUSE` | `1` 强制选择模式（默认） |
| `OPENTMD_ASCII` | `1` 强制 ASCII 符号，适配经典 Windows CMD |
| `NO_COLOR` | 禁用彩色输出 |
| `TERM` | `dumb` 时自动进入 ASCII 模式 |
| `SSH_CONNECTION` / `DISPLAY` / `WAYLAND_DISPLAY` | 无图形转发的 SSH 会话默认禁用备用屏幕 |

TUI 内的 `/mouse`、`/theme` 等命令会即时覆盖显示行为；环境变量只影响启动默认值。

## 遥测与隐私

| 变量 | 说明 |
|------|------|
| `DO_NOT_TRACK` | `1` 时强制关闭遥测（优先级最高） |
| `OPENTMD_TELEMETRY` | `0` 关闭、`1` 开启 |
| `OPENTMD_TELEMETRY_ENDPOINT` | 上传端点；未设置时事件只留在本地队列 |

优先级：`DO_NOT_TRACK=1` → `OPENTMD_TELEMETRY=0` → `OPENTMD_TELEMETRY=1` → 本地
`telemetry/enabled` 标记。详见 [遥测](../architecture/telemetry.md)。

## 安装器

| 变量 | 说明 |
|------|------|
| `OPENTMD_VERSION` | 安装指定 Release tag（默认自动检测 latest） |
| `OPENTMD_REPO` | 安装 / 升级使用的仓库（默认 `opentmd/opentmd`） |
| `OPENTMD_INSTALL_DIR` | 安装目录（默认自动选择 `~/.local/bin` 或 `/usr/local/bin`） |
| `OPENTMD_NO_PATH_EDIT` | `1` 时跳过 shell rc 的 PATH 写入 |
| `OPENTMD_SKIP_VERIFY` | `1` 时跳过 sha256 校验（不推荐） |
| `OPENTMD_RELEASE_WEB` | 覆盖 Release 页面基址（内网镜像） |
| `OPENTMD_RELEASE_BASE` | 覆盖 Release 资产下载基址（内网镜像） |
| `OPENTMD_DATA_DIR` | 卸载脚本使用的数据目录（默认 `~/.opentmd`） |
| `USE_CN_MIRROR` | 源码编译时启用国内 Go / npm 代理；`0` 关闭 |
| `OPENTMD_KEEP_GOSUMDB` | 源码编译时保留默认 `GOSUMDB` |
| `OPENTMD_GOPROXY_DEFAULT` | 覆盖默认 `GOPROXY` |
| `OPENTMD_NPM_REGISTRY_DEFAULT` | 覆盖默认 npm registry |

安装器变量的完整行为见 [脚本参考](../contributing/scripts.md)。

## 开发与文档

| 变量 | 说明 |
|------|------|
| `OPENTMD_SRC_ROOT` | 文档站点构建时使用本地 CLI 源码，避免联网获取 `install.sh` |
| `OPENTMD_DOCS_ROOT` | CLI 仓库脚本检查内部文档时的文档根目录 |
| `UPDATE_GOLDEN` | `1` 时更新 golden 测试快照 |
| `GITHUB_TOKEN` | CI 中用于 GitHub API（外部链接检查、发布） |

## 优先级与排障

- 命令行标志（`--provider`、`--model`、`--dir` 等）只覆盖当前进程。
- Provider API Key：`config.toml` 优先，环境变量只补空位。
- 代理：`HTTP_PROXY` / `HTTPS_PROXY` 显式值优先于 `[network] proxy`。
- 遥测：`DO_NOT_TRACK` 优先于其他开关。

查看当前生效配置：

```bash
opentmd config
opentmd config test
```

更多问题见 [故障排查](../guides/troubleshooting.md)。
