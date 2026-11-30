# 竞品对标

OpenTMD 与 Claude Code、Cursor、GitHub Copilot、AtomCode 的能力差距摘要及需求优先级。
完整矩阵与需求清单维护在 CLI 仓库的 `docs/gap/`。

> 对标产品的能力来自公开资料，迭代很快，仅供参考；OpenTMD 一侧的结论以代码为准。

## 定位

| 产品 | 形态 | 对 OpenTMD 的参照价值 |
|---|---|---|
| Claude Code | 终端 CLI + IDE 扩展 + SDK | 主要对标：CLI 体验与扩展协议 |
| Cursor | 定制 IDE + CLI + 云端 Agent | 语义索引、规则、云端并行 agent |
| GitHub Copilot | IDE 插件 + CLI + 云端 Coding Agent | 平台集成、企业策略、PR 流程 |
| AtomCode | Rust 终端 agent | 路线图基线 |

## 相对优势

- 多 Provider（OpenAI 兼容、Ollama、OpenRouter），可接国产与本地模型
- Go 单二进制、零运行时依赖、跨平台
- `/import` 迁移 `CLAUDE.md`、`.claude`、`.cursor`、`.codex`、`.atomcode`、`.mcp.json`
- 开箱可用的代码图工具（`find_references`、`trace_chain`、`blast_radius`）
- 中文优先的文档与 UI

## 主要差距与优先级

| 优先级 | 需求 | 说明 |
|---|---|---|
| P0 | OS 级沙箱（SEC-01） | `bash` 在受限环境运行，Linux 优先 |
| P0 | `/init`（CODE-04） | 已完成：见 [命令参考](commands.md) |
| P1 | bash 凭据外泄闸（SEC-02） | 已完成：见 [权限模型](../architecture/permission.md) |
| P1 | 自动压缩（CTX-04）、Hooks 事件补全（EXT-03） | 已完成：见 [对话压缩](../architecture/compaction.md)、[Hooks](../architecture/hooks.md) |
| P1 | 可写/并行子 agent、多模态输入、文件级检查点、自定义斜杠命令、`@` 引用 | 规划中 |
| P1 | MCP OAuth、SDK 结构化输出、GitHub Actions、评测基线 | 规划中 |
| P2 | 语义索引、代码图多语言、DAP 接线、ACP、插件 marketplace | 规划中 |

## 不做

自研 IDE 或 Tab 补全模型、Cursor 式云端 Background Agent 基础设施、AtomGit 专有平台工具。
