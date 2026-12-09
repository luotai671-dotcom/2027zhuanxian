---
toolId: "cursor"
title: "Cursor 使用教程与工具档案：VS Code 无缝迁移、Tab 补全与 Agent 实战"
description: "AI 代码编辑器 Cursor 完整图文入门教程，涵盖官方下载安装、一键导入 VS Code 插件与配置、Tab 多行预测、Agent 跨文件编辑及 .cursorrules 规范设定。"
primaryKeyword: "Cursor教程"
secondaryKeywords:
  - "Cursor怎么用"
  - "AI代码编辑器"
  - "Cursor Agent"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "从 VS Code 换到 Cursor，我原来的插件、主题和快捷键需要重新配置吗？"
    answer: "完全不需要。Cursor 本身基于 VS Code 源码构建，首次安装启动向导就会弹出“Import VS Code Extensions & Settings”一键导入按钮，几分钟内即可把你所有的插件、配色主题与快捷键原封不动搬过来。"
  - question: "Cursor 的免费版（Hobby）和 Pro 付费版有什么区别？"
    answer: "新账号通常赠送限时 Pro 试用；到期后 Hobby 免费版仅保留基础有限次数的代码补全与对话。高频使用前沿模型的快速请求（Fast Requests）与无限 Tab 补全则需订阅 Pro。"
  - question: "Cursor 里的 Tab 补全和普通自动补全（如 Copilot）有什么不同？"
    answer: "Cursor Tab 不仅能往后补全当前这一行，还能预测你接下来光标要跳到哪一行进行连锁修改（Cursor Prediction），修改结构体字段名后甚至能连按 Tab 一路同步改完下游引用处。"
  - question: "使用 Cursor 时项目代码会被拿去训练吗，如何开启隐私模式？"
    answer: "在 Cursor Settings → General 中开启 Privacy Mode（隐私模式）后，官方承诺你的代码片段不会被服务端存储或用于模型训练，建议所有商业项目开发第一时间勾选开启。"
---

## 第二部分：Cursor 从零开始完整图文操作教程

### 第一步：从官方唯一地址下载对应系统安装包

在浏览器打开 Cursor 官网：**https://www.cursor.com/**。页面会自动识别你的操作系统（支持 Windows、macOS Apple Silicon/Intel 与 Linux AppImage），点击主下载按钮获取最新官方安装包。切勿在第三方软件下载站下载来源不明的“破解补丁版”。

![Cursor 官方网站下载入口与多平台核验操作示意图](/images/ai-tools/cursor/step-1.svg)
*图 1：Cursor 官方下载页与跨平台客户端确认（操作示意图）*

### 第二步：首次安装、导入 VS Code 配置与登录隐私设置

1. 安装启动后，在初始化向导中点击 **Import from VS Code**，自动同步原有插件、字体和键位；
2. 注册并登录 Cursor 账号（支持 GitHub / Google / 邮箱登录）；
3. **关键动作**：进入右上角齿轮 **Cursor Settings → General**，第一时间将 **Privacy Mode** 设为 **Enabled**，保护商业与私有项目代码不被记录用于模型训练。

![Cursor 导入 VS Code 配置与开启隐私模式操作示意图](/images/ai-tools/cursor/step-2.svg)
*图 2：Cursor 初始化迁移与 Privacy Mode 隐私开启（操作示意图）*

### 第三步：熟悉三大核心交互界面与快捷键

Cursor 的快捷键设计极易形成肌肉记忆，记住以下三组即可覆盖 95% 开发场景：
- **`Tab`（多行预测与光标跳转）**：写代码时随时留意浅灰色预览块或高亮跳转提示，按下 `Tab` 接受整块改动或跳到下一个关联修改点；
- **`Ctrl/Cmd + K`（行内局部精确修改）**：选中一段函数按下 `Ctrl/Cmd + K`，用一句话让它局部重构、加注释或修类型报错，改动以红绿 Diff 直接浮现在原地；
- **`Ctrl/Cmd + L` / `Ctrl/Cmd + I`（右侧 Agent 对话与多文件编排）**：呼出右侧 AI 面板，支持 **Agent**（自主读写多文件、运行终端测试）与 **Ask**（只读问答不改文件）模式切换。

![Cursor Tab 补全、Inline Edit 与 Agent 面板操作示意图](/images/ai-tools/cursor/step-3.svg)
*图 3：Cursor 三大核心交互快捷键与面板分工（操作示意图）*

### 第四步：完成第一次实战任务（用 `@` 上下文 + Agent 新增功能模块）

1. 在本地打开一个工程项目，按快捷键打开右侧面板并切换到 **Agent** 模式；
2. 善用 **`@` 符号精准喂上下文**：输入 `@Files` 选中相关的 API 接口文件与数据模型文件，再输入需求：“参考 `@src/api/user.ts` 的错误返回格式，在 `@src/api/order.ts` 新增一个按状态分页查询订单的方法，并补充对应的 TypeScript 类型和基础单元测试”；
3. Cursor Agent 会先检索仓库结构、列出修改方案，然后在多个文件间生成红绿 Diff 对比，并在需要时请求你批准运行 `npm test` 验证通过；确认无误后点击 **Accept All** 收下全部改动。

![Cursor 使用 @ 引用文件与 Agent 多文件重构实操示意图](/images/ai-tools/cursor/step-4.svg)
*图 4：Cursor @ 上下文引用与 Agent 多文件编辑验收（操作示意图）*

### 第五步：进阶功能使用（`.cursorrules` 规范文件与 `@Docs` 文档索引）

1. **在项目根目录建立 `.cursor/rules`（或 `.cursorrules`）**：用简短的条文写明本项目的技术栈版本、状态管理习惯与禁止使用的语法（例如“本项目使用 Tailwind CSS 和 TypeScript strict 模式，禁止使用 any”），Cursor 每次生成代码都会严格遵循这些工程纪律；
2. **挂载第三方最新文档（`@Docs`）**：遇到刚发布不久的新框架模型记不住新语法时，在 Settings → Features → Docs 里贴入该框架的官方文档网址，对话时输入 `@框架名` 即可让它严格照最新官网文档写代码。

![Cursor .cursorrules 规范与 @Docs 文档挂载进阶示意图](/images/ai-tools/cursor/step-5.svg)
*图 5：Cursor 项目规则文件与官方文档索引配置（操作示意图）*

### 第六步：常见问题排查与避坑建议

1. **Agent 改乱了原本正常的代码怎么办？**：在右侧对话面板的每一次修改记录上方，都有 **Restore Checkpoint（回滚检查点）** 按钮；或者配合习惯性的 `git diff` 检查，随时一键撤销不满意的 AI 批量改动；
2. **忽略超大目录防止索引卡顿**：在项目根目录检查 `.cursorignore`，把庞大的 `dist/`、测试数据集或日志文件夹排除在外，能显著加快全仓库语义索引速度；
3. **快速请求额度用完后变慢**：注意区分需要重度思考的大模型（留给复杂重构）和轻量模型（用于简单问询）。

![Cursor Checkpoint 一键回滚与 .cursorignore 排查示意图](/images/ai-tools/cursor/step-6.svg)
*图 6：Cursor 检查点回滚与大目录忽略配置（操作示意图）*

### 实操进阶模板：.cursorrules 项目规范与 Agent 多文件重构

用好 Cursor 的分水岭，在于是否从“单文件补全”进阶到**上下文规则（Rules）+ Composer / Agent 多文件协同**：

| 核心工作流功能 | 快捷键 / 配置位置 | 高效用法示范 | 工程化避坑建议 |
| :--- | :--- | :--- | :--- |
| **项目规则文件** | 项目根目录 `.cursorrules` 或 `.cursor/rules/` | 明确技术栈版本、命名规范、禁止使用的库以及测试命令 | 规则保持简明扼要，避免写几千字导致浪费上下文额度 |
| **Inline Edit** | `Ctrl/Cmd + K` | 选中某段函数直接指令“改为提前返回结构并补充边界空值校验” | 改动范围小时优先用 K，比开 Agent 更快更省额度 |
| **Agent / Composer** | `Ctrl/Cmd + I` | 用 `@Files` 或 `@Docs` 引用指定文件与官方技术文档，执行跨文件改造 | 每次让 Agent 改完一组文件就执行 `git diff` 与单测验收 |

在日常开发中，切忌在同一个超长对话窗口里连续修十几个完全不相关的 Bug——上下文越长，模型遗忘早期约束的概率越高，且单次请求消耗的快速额度越多。建议**每完成一个独立功能或修复一个模块就新建一条 Chat/Agent 会话**，并养成“Accept All 之前先看 Diff”的习惯。

如果项目依赖刚发布不久的新版前端或后端框架，模型内置记忆可能停留在旧版 API 上，此时务必善用 **Cursor Settings → Features → Docs** 添加官方在线文档链接，并在对话中使用 `@Docs` 强制模型按最新文档签名生成代码。

### 第七步：编码心法小结

- 小改用 `Ctrl/Cmd + K`，阅读理解用 `Ask` 模式，成块新功能与跨文件测试闭环交给 `Agent` 模式；
- 若更习惯开源自带 API Key 的零月费模式，也可对比尝试 [Cline](/clients/ai/cline/) 或 [Windsurf](/clients/ai/windsurf/)。
