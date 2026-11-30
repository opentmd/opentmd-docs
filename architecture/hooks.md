# Hooks 系统

支持 **JSON CC 兼容格式**的 hooks 配置。

## 触发事件

| 事件 | 说明 |
|------|------|
| `PreToolUse` | 工具执行前 — 可阻止或修改参数 |
| `PostToolUse` | 工具执行后 — fire-and-forget |
| `UserPromptSubmit` | 用户消息提交 — 可修改或阻止 |
| `SessionStart` | 会话启动（已识别；当前运行时尚未触发，保留给宿主接线） |
| `Stop` | 主 agent 回合即将结束 — 可阻断并让 agent 再继续一轮 |
| `SubagentStop` | 子 agent（`task`）即将返回 — 语义同 `Stop` |
| `PreCompact` | 压缩（手动 / 自动）前 — 可通过 `additionalContext` 追加摘要重点 |
| `Notification` | 审批请求等通知 — 仅通知，不可阻断 |

## 配置

```json
{
  "hooks": {
    "my-hook": {
      "event": "pre_tool_use",
      "matcher": "write*",
      "command": "echo '{\"action\": \"allow\"}'",
      "timeout_ms": 10000,
      "disabled": false
    }
  }
}
```

加载路径：

- `~/.opentmd/hooks.json` — 全局
- `<project>/.hooks.json` / `<project>/.opentmd/hooks.json` — 项目级

`event` 接受 CC 名称（`PreToolUse`）与下划线变体（`pre_tool_use`），加载时统一归一化。
`matcher` 支持 `|` 分隔的多个备选，以及只含 `*` 的线性 glob（不做正则）：
`read_file|grep`、`mcp__*`、`*_file`。

## 输入：环境变量 + CC JSON stdin

环境变量（兼容旧 hook）：

| 变量 | 说明 |
|------|------|
| `OPENTMD_HOOK_EVENT` | 事件类型 |
| `OPENTMD_TOOL_NAME` | 工具名 |
| `OPENTMD_HOOK_CONTEXT` | 原始参数 JSON |

stdin 同时写入 Claude Code 兼容载荷：

```json
{
  "hook_event_name": "PreToolUse",
  "tool_name": "bash",
  "call_id": "call_abc",
  "tool_input": {"command": "ls"},
  "cwd": "/repo"
}
```

PostToolUse 额外带 `tool_response`；UserPromptSubmit 带 `prompt`。

新增事件的载荷字段：

| 事件 | 额外字段 |
|------|------|
| `Stop` / `SubagentStop` | `stop_hook_active`（本回合已因 hook 续跑过）、`last_assistant_message` |
| `PreCompact` | `trigger`（`manual` / `auto`）、`custom_instructions`（`/compact` 的 focus） |
| `Notification` | `message`、`notification_type`（审批请求为 `permission_prompt`；`matcher` 匹配该类型） |

## 输出格式

stdout **最后一行** JSON 被解析，支持 CC 协议：

```json
{"hookSpecificOutput":{"permissionDecision":"allow|deny|ask"}}
{"hookSpecificOutput":{"updatedInput":{"command":"echo safe"}}}
{"hookSpecificOutput":{"additionalContext":"repo uses pnpm"}}
```

同时兼容旧格式：

```json
{"action": "allow"}
{"action": "block", "reason": "..."}
{"action": "modify", "args": "..."}
```

决策折叠：

- PreToolUse 顺序执行，`deny` 立即短路；`ask` 交给审批 UI（即使内置分类为自动允许）；最后一个 `updatedInput` / `modify` 生效
- UserPromptSubmit 可改写 prompt、追加 `additionalContext` 或阻止
- `Stop` / `SubagentStop`：退出码 2 或输出 `{"decision":"block","reason":"…"}` 时，`reason` 作为新的用户消息让 agent 继续一轮；**同一回合最多续跑一次**（再次触发时 `stop_hook_active=true`，阻断被忽略），避免死循环
- `PreCompact`：`hookSpecificOutput.additionalContext` 并入摘要 focus；`Notification` 输出被忽略
- 退出码 2 视为阻止，原因取首行；若输出为空或包含 `can't open file` / `command not found`，视为坏 hook 不阻止
- 其他非零退出码或无法解析的输出会被忽略，不会卡住回合

## 实现

- `internal/hook/hook.go` — Executor、Load、RunPre、RunPost、RunUserPrompt、RunStop、RunPreCompact、RunNotification、CC 载荷/决策解析
- `internal/tool/middleware.go` — 在中间件链中调用 Pre/Post hooks；`ask` 通过 context 强制进入审批
- `internal/agent/agent.go` — `UserPromptSubmit`、`Stop` hook；`internal/agent/subagent.go` — `SubagentStop`；`internal/agent/compact.go` — `PreCompact`
