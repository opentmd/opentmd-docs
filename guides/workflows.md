# 常用工作流

本文给出可直接复制的任务模板。每个工作流都说明适用场景、命令、预期结果与注意事项。
完整参数见 [命令参考](../reference/commands.md)。

## 代码审查

**场景**：在提交前检查当前改动，或审查某个暂存区 / 分支。

```text
# 在 TUI 中启动审查
opentmd
/review              # 审查工作区改动
/review staged       # 审查暂存区
/diff                # 只看 diff
/findings            # 查看 report_finding 收集的发现
```

Headless 审查适合 CI 或脚本：

```bash
opentmd -C ./repo -p "审查当前 git 改动，按严重程度列出问题和修复建议"
```

**预期结果**：TUI 汇总问题、证据与建议；`/findings` 列出结构化发现。

**注意**：审查默认只读；需要自动修复时先切到 `/build`，并在小范围改动上验证。

## 测试失败 → 修复 → 复跑

**场景**：测试失败后定位原因、修改代码、确认通过。

```text
opentmd -C ./repo
/plan                # 先只读定位
运行 go test ./... 并解释失败原因，先不要改代码
/build               # 确认方向后允许修改
修复失败并复跑相关测试
/quality             # 运行项目质量检查
```

**预期结果**：Agent 读取测试输出、定位文件、修改并复跑；`/quality` 返回构建 / vet /
测试结果与失败证据。

**注意**：失败信息较长时，工具输出会外存并通过 `fetch_output` 分页读取；不要要求
Agent 反复粘贴完整日志。

## 多文件重构

**场景**：重命名接口、迁移调用点、批量替换。

```text
# 先用结构化搜索确认影响面
请用 ast_grep 找出所有调用 OldClient 的位置，并给出替换计划
/plan

# 确认后执行修改
/build
按计划替换，并运行相关测试
```

大范围、需要原子性的修改可以让 Agent 使用 `parallel_edit_files`（全部校验通过才落盘）；
补丁文件可以用 `import_patch` 先 `check_only` 再应用。

**回滚**：

```text
/undo        # 撤销上一轮文件修改
/rewind 2    # 回退最近 2 轮（对话 + 文件）
```

## Headless / CI

**场景**：在流水线、评测或脚本中运行固定任务。

```bash
# 指定目录与 prompt，工具调用输出到 stderr
opentmd -C ./repo -p "运行 go test 并总结失败原因" -v

# 从文件读取任务
opentmd --prompt-file task.txt

# 继续最近一次会话
opentmd -c

# 可信沙箱中自动批准所有工具
opentmd -y -C ./repo -p "运行全部测试"
```

**预期结果**：最终回答写入 stdout，工具调用日志写入 stderr；退出码非零表示任务失败。

**注意**：`-y` / `--dangerously-skip-permissions` 会跳过所有审批，仅用于隔离环境。
在共享或生产环境应使用默认审批流或 `[permissions]` 规则。

## Daemon + IDE / WebUI

**场景**：让编辑器或浏览器前端复用同一个 Agent 会话。

```bash
# 启动 daemon，默认端口 13456
opentmd daemon -C ./repo --port 13456

# 健康检查
curl http://127.0.0.1:13456/health

# 打开内置 WebUI
opentmd daemon -C ./repo
# 浏览器访问 http://127.0.0.1:13456/webui
```

在 TUI 内也可以使用 `/webui` 启动工作台。VS Code 扩展通过 daemon 的 HTTP/SSE 接口
连接，契约见 [IDE 扩展](../architecture/ide-extensions.md)。

**注意**：daemon 默认监听本机；不要直接暴露到公网。审批请求需要通过
`POST /permission/respond` 一次性认领。

## 记忆、Skills 与项目规则

**场景**：让 Agent 记住偏好、复用提示词、遵守项目约定。

```text
/remember project 所有 Go 代码使用 gofmt 和 go test -race
/skills                     # 列出可用 Skills
/skills add-tool            # 执行某个 Skill
/rules                      # 查看已加载 Rules
```

记忆分三层：

| 作用域 | 路径 | 用途 |
|--------|------|------|
| 全局 | `~/.opentmd/memory.md` | 跨项目偏好 |
| 项目 | `<project>/.opentmd/memory.md` | 跟随项目的约定 |
| 本机 | `<project>/.opentmd/local/memory.md` | 不提交的本地事实 |

规则与项目指令也会进入系统提示；细节见 [持久记忆](../architecture/memory.md) 和
[日常使用](usage.md#skills--agents--rules)。

## MCP 与 LSP

**场景**：接入外部工具或语言服务器。

```bash
# 管理 MCP 服务器
opentmd mcp list
opentmd mcp add filesystem --command npx --args "-y,@modelcontextprotocol/server-filesystem"
opentmd mcp show
```

```text
# 查看 LSP 状态
opentmd
/lsp
/lsp reload
```

MCP 工具以 `mcp__<server>__<tool>` 注册；LSP 诊断会注入工具结果。配置与边界见
[MCP](../architecture/mcp.md) 和 [LSP](../architecture/lsp.md)。

## 升级与回滚

```bash
opentmd upgrade --check
opentmd upgrade
opentmd upgrade --version v0.1.0   # 回滚
```

详见 [升级指南](../getting-started/upgrade.md)。

## 相关

- [日常使用](usage.md)
- [配置指南](configuration.md)
- [故障排查](troubleshooting.md)
- [命令参考](../reference/commands.md)
