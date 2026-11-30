# 对话压缩 (Compaction)

参考 AtomCode 的 `/compact` 命令，将会话中较早的消息合并为 LLM 摘要，减少上下文占用。

## 触发方式

TUI 斜杠命令：

```bash
/compact              # 自动摘要旧消息
/compact LSP 集成     # 聚焦某主题的摘要
```

## 自动压缩

每个回合开始前，若会话估算 token 达到**已知模型上下文窗口**的阈值，自动执行一次压缩，并通过状态行提示。

```toml
[agent]
auto_compact = true              # 默认开启
auto_compact_threshold = 0.85    # (0, 1]，非法值回落到 0.85
```

- 未知模型窗口不触发
- 失败或无收益不影响回合，且历史再增长 6 条消息前不重试
- `PreCompact` hook 以 `trigger=auto` 触发（手动 `/compact` 为 `manual`）

## 行为

1. 会话至少 **8 条消息**才触发压缩
2. 保留最近约 **6 条**消息，且保留窗口必须从**真实用户消息**开始（不会留下没有 user 的 assistant 尾巴）
3. **Sacred floor**：第一条真实用户消息永远保留原文，位于摘要之后、最近窗口之前，且不再重复写入摘要
4. 对更早的消息生成 LLM 摘要
5. 合并为一条 `[Previous conversation summary]` 用户消息写入 session
6. 若摘要未减小上下文体积，自动回滚

LLM 摘要失败时回退为机械拼接摘要。

`Plan` 结构：`KeepFrom`（保留窗口起点）、`Pinned`（sacred floor 消息）、`Content`（送摘要的文本）。`ApplyPlan` 先构造 `[summary] + Pinned + messages[KeepFrom:]`，体积严格变小才通过 `ReplaceMessages` 追加 `replace` 事件。

## 实现

| 文件 | 说明 |
|------|------|
| `internal/compaction/compaction.go` | PlanSession / Summarize / ApplyPlan |
| `internal/agent/compact.go` | `Agent.Compact()`、`maybeAutoCompact()`、`PreCompact` hook |
| `internal/session/session.go` | `ReplaceMessages()` 追加 `replace` 事件（不改写历史） |

## 与 AtomCode 的差异

AtomCode 在完整对话（含 tool result）上做 cache-friendly stub + drain+summarize 多层策略。OpenTMD 当前 session 仅持久化 user/assistant 消息，压缩针对 session 级别的 user/assistant 轮次，实现更轻量。
