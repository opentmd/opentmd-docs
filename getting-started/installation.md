# 安装指南

本文介绍 OpenTMD 的所有安装方式、平台要求与验证步骤。第一次使用建议先读
[快速上手](quickstart.md)；只想升级现有安装时见 [升级指南](upgrade.md)。

## 系统要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Linux / macOS / Windows |
| 架构 | amd64 / arm64（Windows 仅 x64） |
| Node.js | ≥ 18（仅 npm 安装时需要） |
| Go | ≥ 1.22（仅源码编译时需要） |

安装脚本需要 `bash`、`curl` 或 `wget`，以及 `tar` / `unzip` 之一。

## 安装方式

### 方式一：curl 一键安装（推荐，Linux / macOS）

无需预先安装 Go 或 Node.js，自动检测平台并下载 GitHub Release 预编译二进制：

> [!NOTE]
> Windows 用户请使用下方的 **npm 全局安装** 或 **Go 直接编译**。
>
> 执行远程脚本前请先阅读脚本内容，确认与你信任的仓库地址一致。

```bash
# 推荐：文档站托管的短链接
curl -fsSL https://www.opentmd.com/install.sh | bash

# 或直接使用 GitHub 源
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/install.sh | bash
```

指定版本或安装目录：

```bash
# 指定版本
curl -fsSL https://www.opentmd.com/install.sh | bash -s -- --version v0.1.0

# 指定安装目录（远程脚本）
curl -fsSL https://www.opentmd.com/install.sh | OPENTMD_INSTALL_DIR=~/.local/bin bash

# 指定安装目录（本地源码）
OPENTMD_INSTALL_DIR=~/.local/bin ./scripts/install.sh
```

安装脚本选项：

| 选项 | 说明 |
|------|------|
| `--version TAG` | 安装指定 release（`v0.1.0` 或 `0.1.0` 均可） |
| `--dir DIR` | 安装目录（等价 `OPENTMD_INSTALL_DIR`） |
| `--source` | 跳过 release，直接从当前源码目录编译 |
| `--skip-verify` | 不校验下载文件 sha256（不推荐） |

安装脚本会：

1. 从 GitHub API 自动检测 latest release（可用 `OPENTMD_VERSION` 覆盖）；
   API 不可用时回退解析 `releases/latest` 重定向。
2. 使用 `curl` 或 `wget` 下载对应平台二进制，有 `.sha256` 资产时校验完整性。
3. 原子安装到 `/usr/local/bin` 或 `~/.local/bin`（同目录临时文件 + rename，
   可安全覆盖运行中的旧版本）。
4. 自动将安装目录追加到 `~/.bashrc` / `~/.zshrc`；设置
   `OPENTMD_NO_PATH_EDIT=1` 可跳过。
5. 执行 `opentmd --version` 验证安装。

下载失败时，若在源码目录内运行，会自动回退为 `go build` 编译安装（版本号取自
`git describe`）。

### 方式二：npm 全局安装

```bash
npm install -g @opentmd/cli
```

npm 会根据 `process.platform` + `process.arch` 自动下载匹配平台的预编译二进制
（通过 optionalDependencies 平台包）。支持 **Windows x64**、macOS（arm64/x64）、
Linux（arm64/x64）。

要求 Node.js ≥ 18。在 Git Bash、PowerShell 或 CMD 中均可使用：

```powershell
npm install -g @opentmd/cli
```

安装后直接使用：

```bash
opentmd
opentmd --version
```

### 方式三：本地源码安装

```bash
git clone https://github.com/opentmd/opentmd.git
cd opentmd
./scripts/install.sh
```

### 方式四：手动编译

```bash
./scripts/build.sh
# 输出: bin/opentmd

# 或仓库内快捷启动（缺失时自动 build）
./opentmd --help
```

### 方式五：Go 直接编译

```bash
CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X main.Version=dev" -o bin/opentmd ./cmd/opentmd/
```

## 安装器环境变量

| 变量 | 说明 |
|------|------|
| `OPENTMD_VERSION` | 指定 Release tag；默认自动检测 latest |
| `OPENTMD_REPO` | 安装 / 升级使用的仓库（默认 `opentmd/opentmd`） |
| `OPENTMD_INSTALL_DIR` | 安装目录 |
| `OPENTMD_NO_PATH_EDIT` | `1` 跳过 shell rc 的 PATH 写入 |
| `OPENTMD_SKIP_VERIFY` | `1` 跳过 sha256 校验（不推荐） |
| `OPENTMD_RELEASE_WEB` / `OPENTMD_RELEASE_BASE` | 覆盖 Release 页面 / 资产基址（内网镜像） |
| `USE_CN_MIRROR` | 源码编译时启用国内代理；`0` 关闭 |

完整列表与优先级见 [环境变量](../reference/environment-variables.md)。

## 验证安装

```bash
opentmd --version
opentmd --help
opentmd config          # 显示 Provider、模型与配置路径
opentmd config test     # 探测 Provider 端点与 API Key（需先配置）
```

`opentmd --version` 输出形如 `0.1.0+<commit> (<date>)`。如果命令不存在，见
[故障排查 — 安装失败或命令不存在](../guides/troubleshooting.md#安装失败或命令不存在)。

## 升级

```bash
opentmd upgrade --check
opentmd upgrade
```

发布通道、版本固定与回滚见 [升级指南](upgrade.md)。

## 卸载

```bash
# 预览将删除的内容
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --dry-run

# 交互式卸载
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash

# npm 安装的用户
npm uninstall -g @opentmd/cli
```

完整说明见 [卸载指南](uninstall.md)。

## 下一步

| 目标 | 文档 |
|------|------|
| 完成首次配置与会话 | [快速上手](quickstart.md) |
| 升级现有安装 | [升级指南](upgrade.md) |
| 查命令与参数 | [命令参考](../reference/commands.md) |
| 配置 Provider / LSP / 代理 | [配置指南](../guides/configuration.md) |
