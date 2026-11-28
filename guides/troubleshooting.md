# 故障排查

按症状定位问题。每节都给出可复制的诊断命令；仍未解决时，按[收集诊断信息](#收集诊断信息)
准备材料再提交 Issue。

## 安装失败或命令不存在

```bash
opentmd --version
command -v opentmd
echo "$PATH"
```

常见原因：

| 症状 | 处理 |
|------|------|
| `command not found` | 安装目录未加入 `PATH`；重新登录 shell 或手动 `export PATH="$HOME/.local/bin:$PATH"` |
| 下载失败 | 检查网络、代理或镜像；`OPENTMD_RELEASE_WEB` / `OPENTMD_RELEASE_BASE` 可指向内网镜像 |
| sha256 校验失败 | 不要使用 `--skip-verify` 绕过；重新下载或检查镜像完整性 |
| Windows 无 curl 安装 | 使用 `npm install -g @opentmd/cli` 或 Go 源码编译 |
| npm 安装后仍指向旧版本 | `npm prefix -g` 检查全局前缀，确认 `opentmd` 指向 npm 的 bin 目录 |

安装选项与环境变量见 [安装指南](../getting-started/installation.md)。

## Provider 或模型报错

先运行：

```bash
opentmd config
opentmd config test
```

`config test` 的结果：

| 结果 | 含义 | 处理 |
|------|------|------|
| `reachable` | 端点与 Key 可用 | 检查模型名是否符合 Provider 要求 |
| `key_rejected` | Key 无效或被撤销 | 重新 `opentmd login` 或更新环境变量 |
| `payment_required` | 账户余额 / 配额不足 | 在 Provider 控制台充值 |
| `model_missing` | 模型不存在或无权限 | 换用该 Provider 支持的模型 |
| `wrong_path` | Base URL 路径不正确 | 检查 `base_url`，OpenAI 兼容服务通常以 `/v1` 结尾 |
| `rate_limited` | 触发限流 | 降低并发、稍后重试或升级配额 |
| `unreachable` | 网络不可达 | 检查代理、DNS、防火墙与内网镜像 |

只在本机临时使用 Key：

```bash
export DEEPSEEK_API_KEY="sk-..."
opentmd config test
```

环境变量中的 Key 只进入内存，不会写回 `config.toml`。完整列表见
[环境变量](../reference/environment-variables.md)。

## 认证与登录

```bash
opentmd login                 # 交互式配置
opentmd login --provider openai
```

清除已保存的 Key：在 TUI 内使用 `/logout`。`opentmd login --oauth` 目前是预留入口，
尚未开放；请使用 API Key 登录。无图形界面的服务器请使用环境变量配置 Key。

## 网络与代理

```bash
opentmd config          # 查看当前配置路径
```

```text
/proxy http://127.0.0.1:7890   # TUI 内设置并持久化
/proxy off
```

`[network] proxy` 会导出到 `HTTP_PROXY` / `HTTPS_PROXY`；显式环境变量优先。企业代理
需要证书时，请把 CA 加入系统信任链。

## MCP 服务器

```bash
opentmd mcp list
opentmd mcp show
```

TUI 内：

```text
/mcp            # 查看状态
/mcp reload     # 重新连接
```

排查要点：

- 项目级配置在 `<project>/.opentmd/mcp.json` 或 `.mcp.json`，用户级在
  `~/.opentmd/mcp.json`。
- `command` 必须能在当前 `PATH` 中找到；`npx` 方案首次启动较慢。
- 服务器崩溃会表现为工具不可用；查看 `/mcp` 状态与 stderr。
- `annotations.readOnlyHint=true` 的 MCP 工具可在 plan 模式使用。

## LSP 无诊断

```text
/lsp
/lsp reload
```

- 语言服务器必须在 `PATH` 中（如 `gopls`、`rust-analyzer`、
  `typescript-language-server`、`pylsp`）。
- 首次启动会索引项目，诊断可能延迟；`diagnostics_settle_delay_ms` 默认 300 ms。
- 可在 `config.toml` 的 `[lsp.servers.*]` 覆盖命令、参数与根标记。
- 禁用 LSP：`[lsp] enabled = false`。

## 权限与信任

| 现象 | 原因 | 处理 |
|------|------|------|
| 每次工具调用都询问 | 默认审批策略 | 用 `[permissions] allow/deny` 规则或 `/auto-run`（谨慎） |
| 工作区被拒绝 | 未信任 | 确认目录后输入 `y`，或使用 `--trust` |
| 想跳过信任提示 | CI / 受控环境 | `OPENTMD_SKIP_TRUST=1`（仅限可信环境） |
| 自动批准所有操作 | `-y` / `/auto-run` | 仅在隔离环境使用；TUI 会显示 `⚠ BYPASS` |

`--trust` 只跳过“工作区是否可信”，不会跳过每次工具审批。两者边界见
[工作区信任](../architecture/trust.md) 与 [权限模型](../architecture/permission.md)。

## 会话与记忆

```text
/resume          # 恢复历史会话
/compact         # 压缩上下文
/rewind 1        # 回退一轮
/recall 关键词   # 在历史会话中检索
/memory          # 查看记忆
```

- 会话存储在 `~/.opentmd/sessions/`；删除前先确认没有需要恢复的对话。
- 记忆分全局 / 项目 / 本机三层；项目记忆在 `<project>/.opentmd/memory.md`。
- 上下文过长时使用 `/compact`，或在新会话中继续任务。

## TUI 显示异常

| 现象 | 处理 |
|------|------|
| 备用屏幕导致滚轮不可用 | `OPENTMD_NO_ALT_SCREEN=1` 或 `/mouse on` |
| 鼠标选中行为异常 | `/mouse off`（默认选择模式） |
| 图标 / ASCII 艺术乱码 | `OPENTMD_ASCII=1`，确认终端为 UTF-8 |
| 颜色不适配 | `/theme light` 或 `NO_COLOR=1` |
| Windows 控制台异常 | 使用 Windows Terminal / PowerShell 7 |

## 升级后异常

```bash
opentmd --version
opentmd upgrade --check
opentmd upgrade --version v0.1.0   # 回滚到已知版本
```

npm 用户：

```bash
npm install -g @opentmd/cli@latest
```

若新版本无法启动，使用安装脚本固定版本：

```bash
curl -fsSL https://www.opentmd.com/install.sh | bash -s -- --version v0.1.0
```

## 收集诊断信息

提交 Issue 前请附上：

```bash
opentmd --version
opentmd config
opentmd config test
uname -a            # Windows: winver / [System.Environment]::OSVersion
```

TUI 内可用：

```text
/onboarding      # 环境检查清单
/status          # provider / 目录 / session
/showinject      # 本轮实际注入的系统提示
```

需要抓取请求体时，仅在本地临时设置 `OPENTMD_WIRE_DUMP=1`，并在提交前脱敏。请不要
上传 API Key、完整对话或包含客户数据的日志。

## 仍未解决？

- 文档问题：[提交文档 Issue](https://github.com/opentmd/opentmd-docs/issues/new?template=doc_issue.yml)
- CLI 安装、模型或命令问题：[opentmd/opentmd Issues](https://github.com/opentmd/opentmd/issues)
- 安全漏洞：按 [安全政策](../SECURITY.md) 私密报告

## 相关

- [常见问题](faq.md)
- [配置指南](configuration.md)
- [命令参考](../reference/commands.md)
