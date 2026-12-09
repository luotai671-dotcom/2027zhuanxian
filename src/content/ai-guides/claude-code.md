---
toolId: "claude-code"
title: "Claude Code 使用教程与工具档案：终端安装、CLAUDE.md 与自动化编码"
description: "Anthropic 官方终端编程 Agent Claude Code 完整图文操作教程，涵盖 Node.js 环境检查、npm 全局安装、账号授权、CLAUDE.md 编写与安全审批。"
primaryKeyword: "Claude Code教程"
secondaryKeywords:
  - "终端AI编程"
  - "Anthropic CLI"
  - "CLAUDE.md配置"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "Claude Code 一定要更换我的主力编辑器（如 VS Code/JetBrains/Vim）才能用吗？"
    answer: "完全不需要！Claude Code 运行在系统命令行终端里（无论你用 iTerm2、Windows Terminal、WSL2 还是 VS Code 自带的集成终端），你可以继续保留自己最顺手的编辑器。"
  - question: "使用 Claude Code 需要单独买什么套餐或充值吗？"
    answer: "支持通过 Anthropic Console 绑定 API 密钥按实际 Token 用量计费，官方也支持绑定符合条件的高阶 Claude 个人或团队订阅计划授权使用，具体最新支持范围以 Anthropic 官方文档为准。"
  - question: "让终端 Agent 直接修改本地代码和跑命令安全吗，会不会误删文件？"
    answer: "Claude Code 默认采用严格的权限审批机制：读取文件可自动进行，但涉及修改写入文件、执行危险 Shell 命令（如删除或推送 Git）前，都会在终端明确列出具体操作并暂停等待你敲回车确认批准。"
  - question: "项目里的 CLAUDE.md 文件是干什么用的？"
    answer: "CLAUDE.md 是项目的“持久工程备忘录”。你在里面写清楚项目的构建命令、目录约定与代码规范后，每次启动 claude 命令它都会自动第一时间读取，避免反复向它解释项目结构。"
---

## 第二部分：Claude Code 从零开始完整图文操作教程

### 第一步：核对官方文档入口与本地环境前置条件

在浏览器打开 Anthropic 官方指南：**https://docs.anthropic.com/en/docs/claude-code/overview** 核对最新系统要求。[Claude](/clients/ai/claude/) Code 原生支持 macOS 与 Linux；Windows 用户通常通过 **WSL2 (Ubuntu)** 或官方适配的终端环境运行，并需要本地提前安装好 **Node.js (建议 18 LTS 及以上版本)** 与 `git`。

![Claude Code 官方文档入口与系统前置环境核验示意图](/images/ai-tools/claude-code/step-1.svg)
*图 1：Claude Code 官方入口与 Node.js/WSL2 前置核验（操作示意图）*

### 第二步：全局安装 CLI 并完成官方账号授权

1. 打开终端，执行官方安装命令（请勿使用 root `sudo` 随意全局覆写系统目录，若提示权限问题请配置用户级 npm 前缀）：
   `npm install -g @anthropic-ai/claude-code`
2. 进入任意项目目录，输入 `claude` 首次启动；
3. 终端会给出一个官方 OAuth 授权链接并自动调起浏览器登录 Anthropic 账号（可选择绑定 Anthropic Console API 计费或支持的 Claude 订阅账号），授权成功后回到终端即完成激活。

![Claude Code npm 安装与 OAuth 授权登录操作示意图](/images/ai-tools/claude-code/step-2.svg)
*图 2：Claude Code 安装命令与浏览器 OAuth 授权（操作示意图）*

### 第三步：熟悉终端交互命令与 `/init` 初始化

启动 `claude` 后，你会进入一个清爽的命令行交互界面，重点掌握以下内置斜杠命令：
- **`/init`**：让 Claude Code 自动扫描当前整个仓库结构、读取 `package.json` 或 `pyproject.toml`，在根目录自动生成一份高质量的 **`CLAUDE.md`** 工程说明文档；
- **`/cost`**：随时查看当前会话已经消耗了多少 Token 与估算费用，做到心里有数；
- **`/compact`**：当一次长调试对话太长时，执行压缩保留核心摘要、释放上下文空间；
- **`/clear`**：切换到一个全新的独立任务前，彻底清空旧历史对话节省费用。

![Claude Code 终端斜杠命令与 /init 初始化操作示意图](/images/ai-tools/claude-code/step-3.svg)
*图 3：Claude Code 常用斜杠指令与工作区结构（操作示意图）*

### 第四步：完成第一次实战任务（自然语言跨文件重构并跑通测试）

在已有 Git 管理的项目中演示完整闭环：
1. 确保当前工作区没有未提交的脏代码（方便出问题随时 `git reset` 退回）；
2. 在 `claude` 提示符下输入任务：“请帮我为订单模块新增一个按日期范围导出 CSV 的接口，参考现有导出接口的权限校验写法，修改完后运行单元测试确认全部通过”；
3. 观察终端输出：它会先自行 grep 搜索相关源码文件，向你说明修改计划并列出红绿 Diff；每当要写入新文件或运行 `npm test` 时会暂停询问 `Yes / No`，你核对无误按确认即可，直到测试全部变绿。

![Claude Code 跨文件改动与测试闭环执行实操示意图](/images/ai-tools/claude-code/step-4.svg)
*图 4：Claude Code 审批修改 Diff 与自动运行测试（操作示意图）*

### 第五步：进阶功能使用（精雕 `CLAUDE.md` 与接管 Git 提交/冲突）

1. **把踩过的坑写进 `CLAUDE.md`**：例如注明“本仓库测试使用 `pnpm test` 而不是 `npm test`，构建前请不要修改 `dist/` 下自动生成的文件”，并将 `CLAUDE.md` 提交进团队 Git 仓库共享；
2. **用自然语言处理繁琐 Git 操作**：遇到几十个文件的 Git Merge 冲突或想整理一份规范的 Commit Message 时，直接吩咐“检查当前 git diff 并按 Conventional Commits 规范帮我暂存并提交，或者先给我看拟定的提交信息”。

![Claude Code CLAUDE.md 工程记忆与 Git 协同进阶示意图](/images/ai-tools/claude-code/step-5.svg)
*图 5：CLAUDE.md 团队共享规范与 Git 工作流辅助（操作示意图）*

### 第六步：常见问题排查与费用风控提示

1. **Token 消耗比预想快怎么办？**：每次让终端 Agent 从头全盘扫描几万行大仓库都会吃掉大量上下文。养成好习惯：做完一个小需求立刻敲 **`/clear`**，并且在提问时直接点出目标目录路径（如“只看 `src/auth/` 目录”）；
2. **WSL2 或终端里无法连上 Anthropic 授权接口**：CLI 命令行不会自动读取浏览器代理插件，需参照 [开发者命令行代理工作流](/use-cases/developer-cli-and-container-proxy-workflow/) 确保终端环境变量或 TUN 模式已正确放行；
3. **绝不盲目开启全自动跳过审批（dangerously-skip-permissions）**：除非在完全隔离的一次性 Docker 沙盒中，日常开发始终保留人为确认文件删除与命令执行习惯。

![Claude Code 费用控制与终端授权排查操作示意图](/images/ai-tools/claude-code/step-6.svg)
*图 6：Claude Code /clear 省费习惯与权限安全提醒（操作示意图）*

### 实操进阶模板：CLAUDE.md 仓库记忆与终端安全审批流

Claude Code 运行在系统终端（CLI）中，直接面对真实的文件系统、Git 仓库和构建工具，因此在享受它强大自动化能力的同时，建立清晰的 **`CLAUDE.md` 记忆文件**和**命令审批边界**尤为重要：

| 关键配置/操作 | 推荐放置位置或指令 | 实战效果与作用 | 安全与成本提示 |
| :--- | :--- | :--- | :--- |
| **`CLAUDE.md` 规范文件** | 项目根目录 | 记录构建命令、测试命令、目录结构说明与禁止修改的敏感文件 | 每次启动 Claude Code 会自动读取，省去重复口述背景 |
| **斜杠指令管理** | 终端内输入 `/compact`、`/clear`、`/cost` | 任务切换时用 `/clear` 清空无关历史；长对话用 `/compact` 压缩上下文 | 定期查看 `/cost` 监控 Token 消耗情况 |
| **权限分级确认** | CLI 交互提示 | 只读检查（ls/cat/rg）可放行，涉及文件写入或删除/网络命令逐条确认 | 强烈建议先在独立 Git 分支下运行大规模改动 |

对于习惯纯终端工作流的后端、运维和全栈开发者而言，Claude Code 非常适合执行“读取测试失败日志 → 定位源码缺陷 → 编写修复补丁 → 重新跑通测试”的闭环任务。但切记不要把包含真实生产密钥的 `.env` 文件暴露在无保护的工作流里，敏感凭据应通过环境变量安全隔离。

### 第七步：工具定位总结

- 适合**深爱终端 Vim/Neovim 或多 IDE 混合研发、需要强自动化测试修复闭环**的资深开发者；
- 如果你偏爱带图形 Diff 预览、想自由接入国内高性价比 DeepSeek API，可对比使用 [Cline](/clients/ai/cline/)。
