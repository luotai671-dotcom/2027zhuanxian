---
toolId: "cline"
title: "Cline 使用教程与工具档案：VS Code 开源编程 Agent 与自定义 API 配置指南"
description: "开源 AI 编程插件 Cline 完整图文操作教程，详解在 VS Code 中安装、对接 DeepSeek/Claude/Ollama API Key、Plan 与 Act 模式切换及 MCP 工具扩展。"
primaryKeyword: "Cline教程"
secondaryKeywords:
  - "VS Code AI插件"
  - "开源AI编程"
  - "Cline配置API"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "Cline 插件本身收费吗，需要绑定官方月费订阅吗？"
    answer: "Cline 是完全开源免费（Apache-2.0 协议）的 VS Code 插件，没有任何固定月费订阅绑架。你只需按自己填入的 API Key（如 DeepSeek、Anthropic、OpenRouter 等）实际用量付费，或者配合本地 Ollama 零元免费跑模型。"
  - question: "Cline 面板底部的 Plan（规划）模式和 Act（执行）模式有什么用？"
    answer: "Plan 模式只读代码库并与你讨论设计方案，绝不修改任何文件；等你和它把方案敲定满意后，再切换成 Act 模式让它真正动手创建和改写源码、执行测试命令，能大幅减少瞎改代码浪费 Token。"
  - question: "Cline 可以连接我电脑本地通过 Ollama 运行的离线开源模型吗？"
    answer: "可以。在 Cline API Provider 中选择 Ollama 并填入本地地址 http://localhost:11434，选择对应模型即可实现代码完全不出内网的离线辅助编程。"
  - question: "在 Cline 里接哪家的 API 性价比最高、效果最好？"
    answer: "常见高性价比组合是：日常复杂架构设计与重构接入主流前沿推理模型，日常大批量重复改写或预算敏感项目接入 DeepSeek 等高性价比官方 API；也可随时切换不同供应商测试。"
---

## 第二部分：Cline 从零开始完整图文操作教程

### 第一步：前往官网确认项目并打开 VS Code 插件市场

在浏览器可访问 **https://cline.bot/** 查看开源项目介绍与官方 GitHub 仓库。打开你本机的 **VS Code**（同样兼容 Cursor / Windsurf 的插件市场），点击左侧扩展图标，搜索 **`Cline`**（认准认证开发者 Cline / saoudrizwan），点击 **Install** 安装。

![Cline 官方网站与 VS Code 插件市场安装核验示意图](/images/ai-tools/cline/step-1.svg)
*图 1：Cline 官方主页与 VS Code 扩展安装入口（操作示意图）*

### 第二步：选择 API Provider 并填入你的密钥

安装完成后，VS Code 左侧活动栏会出现一个可爱的机器人图标，点击打开 Cline 面板：
1. 点击右上角齿轮进入设置页面，在 **API Provider** 下拉菜单选择你要接入的服务商（支持 OpenAI Compatible、Anthropic、[DeepSeek](/clients/ai/deepseek/)、OpenRouter、Google Gemini 以及本地 Ollama 等）；
2. 将你从对应开放平台申请到的 **API Key** 粘贴进去（Cline 将密钥安全存放在 VS Code 本机加密存储中，不会上传到无关第三方服务器）；
3. 如使用国内开放平台（如 DeepSeek 或阿里云百炼）的兼容接口，按说明填好对应 Base URL 与模型名称点击 **Done**。

![Cline API Provider 选择与密钥安全配置操作示意图](/images/ai-tools/cline/step-2.svg)
*图 2：Cline 对接第三方 API Key 与本地模型设置（操作示意图）*

### 第三步：熟悉界面分区与核心功能开关

Cline 的设计理念极其透明可控，重点留意三处设置：
- **底部 `Plan` / `Act` 切换开关**：这是 Cline 省钱且防改乱的核心机制——先用 Plan 对齐思路，再切 Act 落地动手；
- **Auto-approve（自动审批勾选栏）**：默认所有文件编辑和终端执行都需要人工点 Approve；熟练后可按需仅勾选“自动允许读取文件”，对“写入文件”和“执行命令”建议保留人工审批；
- **Context / Cost 实时统计条**：顶部状态栏实时显示当前对话消耗的输入/输出 Token 数以及折合人民币/美元花费。

![Cline Plan/Act 模式开关与 Auto-approve 安全控制操作示意图](/images/ai-tools/cline/step-3.svg)
*图 3：Cline 界面布局、费率监控与权限开关（操作示意图）*

### 第四步：完成第一次实战任务（Plan 规划 → Act 执行落地）

1. 把左下角模式开关切到 **Plan**（规划模式）；
2. 在输入框输入需求：“请帮我分析 `@src/utils/` 目录下的日期格式化函数，我打算增加时区转换支持并补充 5 个边界测试用例，请先给我修改方案，先别改代码”；
3. 阅读 Cline 在 Plan 模式下给出的完整修改清单，如果满意，把开关拨回 **Act** 并说“按上述方案开始执行修改”；
4. Cline 会逐个文件弹出原生 VS Code Diff 视图供你预览，确认无误点击 **Save** 即可完成全部落地。

![Cline Plan 规划与 Act 执行双阶段编程实操示意图](/images/ai-tools/cline/step-4.svg)
*图 4：Cline 先规划后执行的双阶段安全改码实操（操作示意图）*

### 第五步：进阶功能使用（MCP 服务器扩展与 `.clinerules`）

1. **接入 MCP（Model Context Protocol）扩展工具**：点击 Cline 面板顶部的 MCP Server 图标，即可挂载官方或社区开源的 MCP 工具（例如直接查询本地 Postgres 数据库结构、自动抓取网页文档或操控无头浏览器验证页面渲染），让编程 Agent 突破纯文件读写限制；
2. **设置 `.clinerules`**：在项目根目录创建 `.clinerules` 文件写明工程目录结构与测试命令规范，确保每次新开任务无需重复交代项目背景。

![Cline MCP 工具扩展与 .clinerules 规范进阶示意图](/images/ai-tools/cline/step-5.svg)
*图 5：Cline MCP 插件挂载与项目规则定义（操作示意图）*

### 第六步：常见问题排查与避坑建议

1. **API 调用报错 `401 Invalid Key` 或 `402 Insufficient Balance`**：检查是否选错了 API Provider 类型，或者对应开放平台账号尚未充值余额；
2. **行内打字缺少自动补全（Ghost Text）**：注意 Cline 定位是“侧边栏多步执行 Agent”，它本身不负责你敲键盘时的行内灰字补全！最佳开源零月费搭档是 **“Cline（负责 Agent 重构）+ [Continue](/clients/ai/continue/)（负责行内快速补全）”** 双剑合璧；
3. **防止上下文暴涨烧钱**：完成一个小功能立刻点击面板上方 `+` 号开新任务，不要用一个任务一直聊到几十万 Token。

![Cline 报错排查与搭配行内补全扩展建议示意图](/images/ai-tools/cline/step-6.svg)
*图 6：Cline API 鉴权排查与开源双插件组合建议（操作示意图）*

### 实操进阶模板：Plan / Act 双模式与自定义 API 成本控制

Cline 作为开源的 VS Code 自主编程代理插件，最大的灵活性在于**模型完全自带密钥（BYOK）**以及 **Plan（先规划）与 Act（后执行）** 的双模式切换：

| 核心工作流机制 | 推荐触发方式 | 实战技巧 | 风险与成本提醒 |
| :--- | :--- | :--- | :--- |
| **Plan 模式（只读分析）** | 在输入框左下角切换至 Plan | 遇到复杂重构前，先让 Cline 梳理受影响文件与改动步骤 | Plan 阶段不改文件，可放心讨论方案 |
| **Act 模式（落地执行）** | 确认方案后切回 Act | 开启“编辑文件前先展示 Diff”，但对 `npm test` 等只读测试可设白名单 | 切勿对 `rm`、`git push` 等命令设自动批准 |
| **多模型分层路由** | 插件右上角配置 Provider | 架构规划配高推理模型，日常小修配高性价比模型（如 DeepSeek API） | 留意大型仓库一次性读取过多文件导致的 Token 激增 |

与闭源商业插件不同，Cline 的每一步上下文拼接与工具调用记录都透明可见，配合本地或第三方兼容接口使用时，非常适合对代码隐私和模型自由度要求较高的个人开发者与技术团队。

当你在大型单体仓库中使用 Cline 时，建议把 `.clineignore` 文件配置好，排除 `node_modules`、`dist` 与大型静态资源目录，这样既能减少无效上下文读取造成的费用浪费，也能避免模型在检索文件时被构建产物干扰判断。

此外，如果在同一项目中同时对比 Cline 与 [Cursor](/clients/ai/cursor/) 的工作节奏，可以把常规高频补全交给编辑器原生能力，而把需要透明审计工具调用与自定义模型接口的任务交给 Cline 接管。

### 第七步：适用总结

- 适合追求**插件开源透明、拒绝每月固定订阅费、想灵活切换国内外任意大模型 API**的开发者。
