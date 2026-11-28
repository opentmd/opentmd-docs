# 卸载指南

OpenTMD 的安装由二进制、配置与运行时状态三部分组成。卸载脚本默认只删除二进制与
状态，保留凭据配置并自动备份；需要彻底清除时使用 `--purge`。

## 卸载前准备

- 退出正在运行的 `opentmd` / daemon / WebUI。
- 备份需要保留的会话与配置：

```bash
cp -a ~/.opentmd ~/.opentmd.backup
```

- 先预览删除计划：

```bash
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --dry-run
```

## 资源分组

卸载脚本按三组资源分类处理：

| 分组 | 内容 | 默认行为 |
|------|------|----------|
| **G1 — 二进制** | `opentmd` 可执行文件、shell rc PATH 行、遗留 `tmd` 软链 | 删除 |
| **G2 — credentials** | `config.toml`、`mcp.json`、`hooks.json` | 保留（删除前自动备份） |
| **G3 — 状态** | `sessions/`、`skills/`、`memory.md` 等 | 删除 |

## 非交互标志

| 标志 | 说明 |
|------|------|
| `--yes` | 跳过交互（G1=yes, G2=no, G3=yes） |
| `--purge` | 删除全部数据（含 credentials） |
| `--keep-data` | 仅删除二进制与 PATH 配置 |
| `--dry-run` | 仅显示计划，不执行 |
| `--dir DIR` | 指定二进制所在目录（等价 `OPENTMD_INSTALL_DIR`） |

可通过 `OPENTMD_DATA_DIR` 覆盖数据目录（默认 `~/.opentmd`）。

示例：

```bash
# 仅删除二进制，保留所有配置和数据
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --keep-data --yes

# 完全清除
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --purge --yes

# 预览将删除的内容
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --dry-run
```

## shell rc 回滚

若安装时写入了 PATH，卸载脚本会精确删除 `# Added by opentmd-cli installer` 标记行
及其下一行 `export PATH=...`（连同标记前的那个空行），不会误删文件中其他空行；
原文件备份为 `~/.bashrc.opentmd-uninstall.bak`。

## npm 安装的用户

```bash
npm uninstall -g @opentmd/cli
```

npm 卸载仅移除 CLI 二进制与 Node shim，**不会**删除 `~/.opentmd/` 配置目录。如需
清除配置，请额外运行卸载脚本：

```bash
curl -fsSL https://raw.githubusercontent.com/opentmd/opentmd/main/scripts/uninstall.sh | bash -s -- --purge --yes
```

## 手动卸载

```bash
rm -f ~/.local/bin/opentmd   # 或 /usr/local/bin/opentmd
rm -f ~/.local/bin/tmd       # 遗留短名软链（如有）
rm -rf ~/.opentmd            # 可选：删除全部配置（谨慎）
```

手动删除后，检查 `~/.bashrc` / `~/.zshrc` 是否仍有 `opentmd` 的 PATH 行。

## 验证卸载

```bash
command -v opentmd        # 应无输出
ls ~/.opentmd 2>/dev/null || echo "data removed"
```

若仍能执行 `opentmd`，通常是另一个安装目录或 npm 全局包残留：

```bash
type -a opentmd
npm ls -g @opentmd/cli
```

## 相关

- [安装指南](installation.md)
- [升级指南](upgrade.md)
- [故障排查](../guides/troubleshooting.md)
