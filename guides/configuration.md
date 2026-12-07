# 配置指南

本文说明 `~/.opentmd/config.toml` 的字段、Provider 预设、LSP、权限与网络设置。
所有示例都可以直接复制；修改后可在 TUI 内用 `/reload` 热重载。

## 配置文件

路径: `~/.opentmd/config.toml`（首次运行自动创建）

配置优先级（从高到低）：

1. 命令行标志：`--provider` / `--model` / `-C`（仅当前进程）
2. 运行时环境变量：`OPENTMD_*` 覆盖对应行为（如通道、信任、TUI 模式）
3. `~/.opentmd/config.toml`
4. 内置默认值

Provider API Key 是例外：`config.toml` 中已有值优先，`DEEPSEEK_API_KEY` 等环境变量只在
配置为空时补位，并且**不会**写回配置文件。

修改后可在 TUI 内 `/reload` 热重载，无需重启。

### 完整配置

```toml
[default]
provider = "deepseek"
model = "deepseek-chat"
# reasoning_effort = "high"   # 可选：low|medium|high|xhigh|max，留空由服务端决定

[providers.deepseek]
base_url = "https://api.deepseek.com"
api_key = "sk-..."

[providers.openai]
base_url = "https://api.openai.com/v1"
api_key = "sk-..."

[providers.claude]
base_url = "https://openrouter.ai/api/v1"
api_key = "sk-..."

[providers.glm]
base_url = "https://open.bigmodel.cn/api/paas/v4"
api_key = ""

[providers.qwen]
base_url = "https://dashscope.aliyuncs.com/compatible-mode/v1"
api_key = ""

[providers.ollama]
base_url = "http://127.0.0.1:11434"
api_key = "ollama"

[session]
persist = true

[tui]
theme = "dark"          # dark | light
stream = true           # 流式输出
language = ""           # "" 跟随用户 | "zh" | "en"

[agent]
max_iterations = 0          # 0 = 不限制
repeat_stop_rounds = 6      # 相同工具调用重复多少次后循环守卫强制停止
max_parallel_subagents = 4  # 同回合并发的只读子 agent 上限
auto_compact = true         # 接近上下文窗口时自动压缩
auto_compact_threshold = 0.85

[permissions]
allow = ["bash(git status*)", "write_file(docs/*)"]
deny  = ["bash(rm -rf *)", "write_file(*.env)"]   # deny 优先于 allow

[quality]
commands = ["go build ./...", "go vet ./..."]      # 空则自动检测

[network]
proxy = ""              # 非空时导出为 HTTP_PROXY / HTTPS_PROXY

default_workdir = ""    # 自动写入：最近一次启动使用的工作目录（无需手改）

[lsp]
enabled = true
auto_detect = true
diagnostics_settle_delay_ms = 300
warmup_file_limit = 40

# 可选：按扩展名覆盖内置语言服务器
# [lsp.servers.go]
# command = "gopls"
# args = ["serve"]
```

## LSP 语言服务器

OpenTMD 内置 LSP 客户端，供 `diagnostics` 工具与写文件后自动同步使用。需在 PATH 中安装对应语言服务器（如 `gopls`、`rust-analyzer`）。

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `lsp.enabled` | 启用 LSP 诊断 | `true` |
| `lsp.auto_detect` | 自动注册内置语言服务器 | `true` |
| `lsp.diagnostics_settle_delay_ms` | 文件同步后等待诊断的毫秒数 | `300` |
| `lsp.warmup_file_limit` | 项目级诊断预热文件数上限 | `40` |
| `lsp.servers.<ext>` | 按扩展名自定义 command/args | — |

- `auto_detect = false` 且未配置 `servers` 时，不会自动启动任何 LSP
- TUI 中 `/lsp` 查看状态，`/lsp reload` 重启 LSP 客户端
- Daemon：`GET /lsp/status`（JSON）、`POST /lsp/reload`

内置映射：`.go` → gopls，`.rs` → rust-analyzer，`.ts/.js` → typescript-language-server，`.py` → pylsp，`.java` → jdtls

## 支持的 Provider

| Provider | 端点 | 需 API Key |
|----------|------|-----------|
| **DeepSeek** | `https://api.deepseek.com` | ✅ |
| **OpenAI** | `https://api.openai.com/v1` | ✅ |
| **Claude** (via OpenRouter) | `https://openrouter.ai/api/v1` | ✅ |
| **GLM (智谱)** | `https://open.bigmodel.cn/api/paas/v4` | ✅ |
| **Qwen (通义千问)** | `https://dashscope.aliyuncs.com/compatible-mode/v1` | ✅ |
| **Ollama (本地)** | `http://127.0.0.1:11434` | ❌ |

所有 Provider 使用 OpenAI 兼容 API 接口。

## 配置方式

### 方式一：首次启动向导

首次运行 `opentmd` 自动进入 3 步配置向导。

### 方式二：登录命令

```bash
opentmd login                     # 交互式选择
opentmd login --provider deepseek # 直接指定
opentmd login --oauth             # OAuth（即将上线）
```

### 方式三：手动编辑

直接编辑 `~/.opentmd/config.toml`。

## 配置项说明

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| `default.provider` | 默认 Provider | deepseek |
| `default.model` | 默认模型 | deepseek-chat |
| `providers.<name>.base_url` | Provider 端点（OpenAI 兼容） | 见预设 |
| `providers.<name>.api_key` | Provider API Key；配置文件优先，环境变量仅补位且不回写 | 空 |
| `providers.<name>.models` | 该 Provider 可在 `/model` 切换的模型列表 | 空 |
| `providers.<name>.api_type` | 协议：`openai`（默认）或 `anthropic` | 按预设 |
| `providers.<name>.headers` | 自定义网关额外请求头（不能覆盖 `Authorization`/`Content-Type`） | 空 |
| `providers.<name>.context_window` | 覆盖按模型名推断的上下文窗口（tokens），0=自动 | 0 |
| `session.persist` | 会话持久化 | true |
| `tui.theme` | 界面主题（`dark` / `light`） | dark |
| `tui.stream` | 流式输出 | true |
| `tui.language` | 回复语言提示，空 = 跟随用户；由 `/language` 写入 | 空 |
| `agent.max_iterations` | 单回合最大推理轮次；`0` = 不限制 | 0 |
| `agent.repeat_stop_rounds` | 相同工具调用重复多少次后循环守卫强制停止 | 6 |
| `agent.max_parallel_subagents` | 同一回合内并发运行的子 agent（`task`）上限 | 4 |
| `agent.auto_compact` | 回合开始前会话达到模型窗口阈值时自动 `/compact` | true |
| `agent.auto_compact_threshold` | 自动压缩触发占比，取值 (0, 1]，非法值回落默认 | 0.85 |
| `quality.commands` | `/quality` 依次运行的检查命令，首个失败即停止；空则按 go.mod / Cargo.toml / package.json 自动检测 | 空 |
| `permissions.allow` | 免审批规则，如 `["bash(git status*)", "write_file(docs/*)"]` | 空 |
| `permissions.deny` | 直接拒绝规则（优先于 allow），如 `["bash(rm -rf *)", "write_file(*.env)"]` | 空 |
| `lsp.enabled` | 启用 LSP 诊断 | true |
| `lsp.auto_detect` | 自动检测语言服务器 | true |
| `lsp.diagnostics_settle_delay_ms` | 诊断 settle 延迟 (ms) | 300 |
| `lsp.warmup_file_limit` | 项目预热文件数 | 40 |
| `lsp.servers.<ext>` | 按扩展名覆盖内置语言服务器（`command` / `args`） | 内置映射 |
| `network.proxy` | HTTP 代理，非空时导出为 `HTTP_PROXY` / `HTTPS_PROXY`（已设置的环境变量优先） | 空 |
| `default_workdir` | **自动写入**：最近一次启动的绝对工作目录，供 `opentmd config` 展示与 IDE 侧参考；由程序覆盖，无需手改 | 空 |
| `setup.completed` | 首次启动向导是否已完成（由向导写入，一般不用手改） | false |

## 环境变量

环境变量分三类：**运行时行为**（TUI / 回合）、**凭据与网络**、**诊断**。

### 运行时行为

| 变量 | 说明 |
|------|------|
| `OPENTMD_TURN_MAX_ROUNDS` | 覆盖单回合轮次上限；`0` = 不限制（优先于 `agent.max_iterations`） |
| `OPENTMD_SKIP_TRUST` | 设为 `1` 跳过工作区信任检查（等价于始终信任，无需 `--trust`） |
| `OPENTMD_NO_ALT_SCREEN` | 设为 `1` 禁用备用屏幕，保留终端 scrollback（SSH 无显示环境会自动禁用） |
| `OPENTMD_ALT_SCREEN` | 设为 `1` 强制启用备用屏幕（覆盖自动判断） |
| `OPENTMD_MOUSE` | 设为 `1` 启动即捕获鼠标（滚轮滚动）；`0` 强制选择模式 |
| `OPENTMD_NO_MOUSE` | 设为 `1` 强制选择模式（不捕获鼠标，可直接拖拽复制）；运行时 `F2` 切换 |
| `OPENTMD_ASCII` | 设为 `1` 强制 ASCII 符号（老式 Windows CMD、`TERM=dumb` 会自动启用） |
| `OPENTMD_SHELL` | 覆盖 `bash` 工具 / 后台任务 / Hooks 使用的解释器（仅 Unix；须在 PATH 中，`fish` / `csh` 被忽略）。未设置时依次尝试 `$SHELL` → `bash` → `sh`；Windows 优先 `pwsh` → `powershell` → `cmd` |

> **鼠标默认是选择模式**（不捕获鼠标），以便终端原生拖拽 / 右键复制粘贴开箱可用；
> 需要滚轮滚动时按 `F2` 或设 `OPENTMD_MOUSE=1`。`OPENTMD_MOUSE` 优先于 `OPENTMD_NO_MOUSE`。
>
> `OPENTMD_NO_ALT_SCREEN` / `OPENTMD_ALT_SCREEN` 同时设置时，`NO_ALT_SCREEN` 优先；
> 两者都接受 `1` / `true` / `yes`（关闭类变量还接受 `0` / `false` / `no` 显式反向覆盖）。

### 凭据与网络

| 变量 | 说明 |
|------|------|
| `DEEPSEEK_API_KEY` / `OPENAI_API_KEY` / `OPENROUTER_API_KEY` / `GLM_API_KEY` / `DASHSCOPE_API_KEY` | Provider API Key；仅合并到内存，**不会**写回 config.toml |
| `HTTP_PROXY` / `HTTPS_PROXY` | 标准代理变量；`[network] proxy` 在启动时导出到这两个（含小写形式），**已显式设置的变量优先** |

### 诊断

| 变量 | 说明 |
|------|------|
| `OPENTMD_WIRE_DUMP` | 设为 `1` 将每次 provider 请求体写入 `~/.opentmd/wire-dump/`，排查网关/前缀缓存问题 |
| `OPENTMD_REPO` | 覆盖升级与安装使用的 GitHub 仓库（`owner/name`），用于 fork |
| `OPENTMD_UPGRADE_MANIFEST_URL` | 覆盖升级清单 URL（私有镜像/内网分发） |
| `OPENTMD_UPGRADE_RELEASE_BASE` | 覆盖升级资产基址（与上者配合） |

### 遥测（默认关闭）

| 变量 | 说明 |
|------|------|
| `OPENTMD_TELEMETRY` | `1` 开启、`0` 关闭 |
| `DO_NOT_TRACK` | `1` 强制关闭，优先于 `OPENTMD_TELEMETRY` |
| `OPENTMD_TELEMETRY_ENDPOINT` | 上报端点；为空时事件只保留在本地队列，不上传 |

事件序列化前会丢弃 prompt/content/path/token 等字段；详见 [架构 — 遥测](../architecture/telemetry.md)。

### CLI 文案语言

`internal/i18n` 只影响 CLI 面向人的固定文案（`config test` 状态、`telemetry` 提示），
不改变模型回复语言（后者由 `[tui] language` 与 `/language` 控制）。

| 变量 | 说明 |
|------|------|
| `OPENTMD_LANG` | `zh` / `en`，最高优先级 |
| `LC_ALL` → `LC_MESSAGES` → `LANG` | 依次回退；以 `zh*` / `en*` 前缀匹配 |

全部未设置或无法识别时使用英文。详见 [架构 — i18n](../architecture/i18n.md)。

### Hooks 注入（只读）

Hooks 子进程会收到以下变量，Hook 脚本可直接读取：

| 变量 | 说明 |
|------|------|
| `OPENTMD_HOOK_EVENT` | 事件名：`PreToolUse` / `PostToolUse` / `UserPromptSubmit` |
| `OPENTMD_TOOL_NAME` | 工具名（`PreToolUse` / `PostToolUse`） |
| `OPENTMD_HOOK_CONTEXT` | 工具入参 JSON（`PreToolUse`） |

完整 payload 同时通过 stdin 传入，详见 [架构 — Hooks](../architecture/hooks.md)。

`opentmd config test` 可探测当前 provider 的端点、Key、模型与 `/v1` 路径。完整环境变量
列表见 [环境变量](../reference/environment-variables.md)。

## 项目指令（OPENTMD.md）

与 Claude 的 `CLAUDE.md` 相同，可在项目根目录放置 `OPENTMD.md`，OpenTMD 启动时自动注入 system prompt。

- **文件名**：`OPENTMD.md`（大小写不敏感，如 `opentmd.md` 也可）
- **可选**：没有该文件时跳过，不会自动创建
- **兼容**：若不存在 `OPENTMD.md`，会回退读取 `CLAUDE.md`
- **全局**：`~/.opentmd/OPENTMD.md` 对所有项目生效（同样可选）
- **个人**：`.opentmd.user.md` 仅本地生效（已 gitignore）

示例内容：技术栈、目录结构、代码风格、常用构建命令等。

## 数据目录

`~/.opentmd/` 结构见 [项目结构 — 配置与数据目录](../contributing/project-structure.md#配置与数据目录)。

## 下一步

- [日常使用](usage.md)：TUI、Headless、记忆与压缩
- [环境变量](../reference/environment-variables.md)：完整变量与优先级
- [故障排查](troubleshooting.md#provider-或模型报错)：Provider 与模型错误
- [权限模型](../architecture/permission.md)：allow / deny 规则的匹配方式

## 接入任意 / 自定义模型

内置预设覆盖 DeepSeek、OpenAI、Anthropic、Gemini、xAI、Mistral、Groq、Together、Fireworks、OpenRouter、通义 Qwen、智谱 GLM、月之暗面 Kimi、豆包、混元、千帆、MiniMax、StepFun、硅基流动、零一万物，以及本地 Ollama / LM Studio / vLLM（均走 OpenAI 兼容协议）。

任何 OpenAI 兼容端点（自建网关、企业代理、Azure 等）都可用自定义名称接入：

```toml
[default]
provider = "corp"
model = "my-model"

[providers.corp]
base_url = "https://llm.example.com/v1"
api_key_env = "CORP_LLM_KEY"      # 或 api_key_file / api_key_command
models = ["my-model", "my-model-mini"]
context_window = 64000
[providers.corp.headers]
X-Tenant = "team-a"
```

之后 `/model` 即可切换，`opentmd config test` 可探测连通性。`anthropic` 预设使用 Anthropic 原生 Messages API（`api_type = "anthropic"`，含流式与工具调用）；自定义 Provider 也可设置 `api_type = "anthropic"` 接入同协议网关。原生 Anthropic 暂不映射推理强度（扩展思考需跨轮回放 thinking 块）。Bedrock 暂未内置，请经 OpenRouter 或兼容网关接入。
