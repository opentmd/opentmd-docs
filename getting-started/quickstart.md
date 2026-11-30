# 快速上手

用大约 5 分钟完成安装、模型配置、第一次会话与验证。需要更细的安装选项时，转到
[安装指南](installation.md)。

## 前置条件

| 项目 | 要求 |
|------|------|
| 终端 | Linux、macOS，或 Windows 的 PowerShell / Git Bash |
| 模型访问 | 任一 OpenAI 兼容服务的 API Key，或本地 [Ollama](https://ollama.com) |
| Node.js | 仅在 npm 安装或本地构建文档站点时需要（≥ 18） |

## 1. 安装

Linux / macOS 推荐 curl 一键安装：

```bash
curl -fsSL https://www.opentmd.com/install.sh | bash
```

也可以使用 npm（全平台）：

```bash
npm install -g @opentmd/cli
```

验证二进制可用：

```bash
opentmd --version
```

输出形如 `0.1.0+<commit> (<date>)`。如果命令不存在，检查安装目录是否在 `PATH` 中，
或参考 [故障排查](../guides/troubleshooting.md#安装失败或命令不存在)。

## 2. 配置 Provider

首次运行 `opentmd` 会进入三步向导：选择 Provider → 输入 API Key → 确认模型。
也可以直接运行：

```bash
opentmd login
```

进入项目后可运行 `opentmd init` 生成 `OPENTMD.md` 项目指令草稿。

内置 Provider 预设：

| Provider | 默认模型 | API Key 环境变量 |
|----------|----------|------------------|
| DeepSeek（默认） | `deepseek-chat` | `DEEPSEEK_API_KEY` |
| OpenAI | `gpt-4o` | `OPENAI_API_KEY` |
| Claude（经 OpenRouter） | `anthropic/claude-sonnet-4` | `OPENROUTER_API_KEY` |
| 智谱 GLM | `glm-4-plus` | `GLM_API_KEY` / `ZHIPU_API_KEY` |
| 通义 Qwen | `qwen-max` | `DASHSCOPE_API_KEY` / `QWEN_API_KEY` |
| Ollama（本地） | `llama3.2` | 不需要 |

只在本机临时使用某个 Key 时，可以直接设置环境变量，CLI 不会把它写回
`config.toml`：

```bash
export DEEPSEEK_API_KEY="sk-..."
opentmd config test
```

完整列表见 [环境变量](../reference/environment-variables.md) 与
[配置指南](../guides/configuration.md)。

## 3. 第一次会话

进入你的项目目录并启动 TUI：

```bash
cd your-project
opentmd
```

首次进入某个工作区时，CLI 会询问是否信任该目录。信任只表示允许 Agent 在该目录
读取与执行；单次工具调用仍受 [权限模型](../architecture/permission.md) 约束。

在输入框里提出一个具体任务，例如：

```text
阅读这个仓库的结构，告诉我入口文件、主要模块和测试怎么跑。
```

常用操作：

| 操作 | 说明 |
|------|------|
| `Enter` | 发送消息 |
| `Ctrl+C` | 取消当前输出 |
| `/help` | 查看全部斜杠命令 |
| `/plan` | 只读探索模式 |
| `/build` | 可执行修改模式 |
| `/quit` | 退出 |

## 4. 无交互运行（Headless）

CI、脚本或评测场景使用 prompt 模式：

```bash
# 在指定目录执行一次任务，结果输出到 stdout
opentmd -C ./my-project -p "运行 go test 并总结失败原因"

# 从文件读取 prompt，并显示工具调用
opentmd --prompt-file task.txt -v

# 继续最近一次会话
opentmd -c
```

自动批准所有工具调用（仅用于可信的 CI / 沙箱）：

```bash
opentmd -y -C ./my-project -p "运行全部测试"
```

## 5. 验证安装

```bash
opentmd --version
opentmd config          # 显示当前 Provider、模型与配置路径
opentmd config test     # 探测当前 Provider 端点与 API Key
```

`config test` 会输出 `reachable`、`key_rejected`、`payment_required`、
`model_missing`、`wrong_path`、`rate_limited` 或 `unreachable` 之一。非
`reachable` 时按 [故障排查](../guides/troubleshooting.md#provider-或模型报错) 处理。

## 下一步

| 目标 | 文档 |
|------|------|
| 熟悉 TUI、记忆、Skills 与压缩 | [日常使用](../guides/usage.md) |
| 完成代码审查、测试修复、重构 | [常用工作流](../guides/workflows.md) |
| 调整模型、LSP、代理与权限 | [配置指南](../guides/configuration.md) |
| 升级或回滚版本 | [升级指南](upgrade.md) |
| 查全部命令与参数 | [命令参考](../reference/commands.md) |
