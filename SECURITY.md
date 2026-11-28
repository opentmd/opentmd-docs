# 安全政策

## 支持范围

| 组件 | 支持版本 |
|------|----------|
| 文档站（<https://www.opentmd.com>） | 当前 `main` 分支部署版本 |
| 本仓库的构建脚本与 CI | 当前 `main` 分支 |
| OpenTMD CLI | 见 [opentmd-cli 安全政策][cli-security] |

## 报告漏洞

**请不要通过公开 Issue、讨论区或 Pull Request 报告安全问题。**

优先使用 GitHub 的私密漏洞报告：

- CLI 与运行时：<https://github.com/opentmd/opentmd-cli/security/advisories/new>
- 文档站与本仓库：联系仓库维护者，或通过 [GitHub 组织主页][org] 所列渠道私下联系

报告中请尽量包含：

- 受影响的页面、文件或工作流；
- 复现步骤与最小示例；
- 影响范围（例如 XSS、开放重定向、敏感信息泄露、供应链风险）；
- 你的联系方式与期望的披露时间。

## 响应流程

维护者会尽力在 **3 个工作日内**确认收到报告，并在评估后告知处理计划。
修复发布前，请避免公开细节；我们会在致谢中尊重你的署名意愿。

## 安全边界

- 文档站为静态站点，不接收用户输入、不设置 Cookie、不加载第三方脚本。
- 页面通过 CSP、`rel="noopener noreferrer"` 与相对资源路径降低注入与劫持风险。
- 构建产物中的 `/.well-known/security.txt` 描述了本政策与联系方式。
- 文档中的命令示例可能包含有风险的运维操作；请在生产环境执行前自行评估。

## 安全港

在遵守本政策、不侵犯他人隐私、不破坏数据与服务可用性的前提下，出于善意进行的
安全研究不会被追究。请仅测试你拥有或已获授权的系统。

[cli-security]: https://github.com/opentmd/opentmd-cli/blob/master/SECURITY.md
[org]: https://github.com/opentmd
