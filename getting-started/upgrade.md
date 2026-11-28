# 升级指南

OpenTMD 通过 GitHub Release 分发预编译二进制。`opentmd upgrade` 会下载匹配当前
操作系统与架构的资产，校验 `sha256` 后原子替换正在运行的二进制。

## 检查与升级

```bash
# 只检查是否有新版本
opentmd upgrade --check

# 升级到当前通道的最新版本
opentmd upgrade

# 安装指定版本
opentmd upgrade --version v0.2.0

# 已是最新版本时强制重装
opentmd upgrade --force
```

在 TUI 内可以使用 `/upgrade` 或 `/upgrade check`。

升级后会执行新二进制的 `opentmd --version` 进行验证。若升级失败，原二进制不会被
覆盖，可以继续使用或按下方步骤回滚。

## 发布通道

| 通道 | 用途 |
|------|------|
| `stable` | 默认；正式发布版本 |
| `beta` | 预发布版本，提前验证新功能 |
| `nightly` | 每日构建，可能不稳定 |

```bash
opentmd upgrade --channel beta
export OPENTMD_CHANNEL=nightly
opentmd upgrade
```

未显式指定时，CLI 会根据当前版本推断通道（例如预发布版本继续使用 beta）。

## 环境变量

| 变量 | 说明 |
|------|------|
| `OPENTMD_CHANNEL` | 默认发布通道：`stable`、`beta`、`nightly` |
| `OPENTMD_REPO` | 使用 fork 或其他仓库（`owner/name`） |
| `OPENTMD_UPGRADE_MANIFEST_URL` | 覆盖升级清单地址（镜像分发） |
| `OPENTMD_UPGRADE_RELEASE_BASE` | 覆盖 Release 资产下载基址（镜像分发） |

内网镜像场景需同时保证清单与资产地址可达，并保留 `.sha256` 资产用于校验。

## npm 安装的用户

npm 包 `@opentmd/cli` 通过 optionalDependencies 分发平台二进制：

```bash
npm install -g @opentmd/cli@latest
```

npm 会替换包内的二进制；`opentmd upgrade` 仍可用于检查版本，但升级 npm 安装时
建议使用上面的命令，避免包管理器状态不一致。

## 回滚

```bash
# 安装回上一个已知版本
opentmd upgrade --version v0.1.0

# 只检查版本，不安装
opentmd upgrade --version v0.1.0 --check
```

回滚同样会校验 `sha256` 并原子替换。若二进制已无法运行，使用安装脚本指定版本：

```bash
curl -fsSL https://www.opentmd.com/install.sh | bash -s -- --version v0.1.0
```

## 验证

```bash
opentmd --version
opentmd config test
```

升级后行为异常时，先查看 [故障排查](../guides/troubleshooting.md#升级后异常)，并附上
`opentmd --version`、操作系统与架构信息提交 Issue。

## 相关

- [安装指南](installation.md)
- [卸载指南](uninstall.md)
- [版本管理](../contributing/versioning.md)
