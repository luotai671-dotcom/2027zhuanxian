---
toolId: "continue"
title: "Continue 使用教程与工具档案：开源双模型混搭与本地 Ollama 离线编程"
description: "开源 AI 编程扩展 Continue（continue.dev）完整图文教程，覆盖 VS Code 与 JetBrains 安装配置、Chat 大模型与 Autocomplete 小模型分离设定及 Ollama 本地部署。"
primaryKeyword: "Continue教程"
secondaryKeywords:
  - "Continue dev"
  - "JetBrains开源AI"
  - "Ollama代码补全"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "Continue 插件相比其他闭源商业编程工具，最大的架构优势是什么？"
    answer: "Continue 允许你把“对话大模型（Chat）”和“打字自动补全小模型（Autocomplete）”彻底拆开配置：比如用本地 Ollama 跑轻快的 1.5B/7B 代码模型实现毫秒级零成本行内补全，同时在右侧对话栏接入云端高阶推理模型解决复杂问题。"
  - question: "Continue 支持 PyCharm、IntelliJ IDEA 等 JetBrains IDE 吗？"
    answer: "完全支持！Continue 官方同时维护着 VS Code 扩展与 JetBrains 全系插件，配置语法完全相通，极大方便了习惯 JetBrains 的后端 Java/Python/Go 工程师。"
  - question: "如何让 Continue 连接我本地电脑的 Ollama 实现完全离线隐私编程？"
    answer: "先在电脑安装运行 Ollama 并拉取开源代码模型（如 Qwen2.5-Coder），然后在 Continue 添加模型时选择 Ollama 提供商并选定对应模型标签，所有代码全程留在本地内存绝不出网。"
  - question: "Continue 配置文件用 YAML 还是 JSON，团队之间可以共享吗？"
    answer: "新版 Continue 推荐使用简洁的 config.yaml 配置（兼容早期 config.json），开发者可把不含真实密钥的标准化配置文件模板（借助环境变量读取密钥）分享给团队成员统一复用。"
---

## 第二部分：Continue 从零开始完整图文操作教程

### 第一步：前往官网查看文档并在 IDE 市场安装插件

在浏览器打开 Continue 官网：**https://www.continue.dev/** 查看最新支持矩阵。打开你的 **VS Code** 或 **JetBrains IDE（如 IntelliJ IDEA / PyCharm / GoLand）**，进入官方插件市场搜索 **`Continue`** 并点击安装。

![Continue 官方网站与 VS Code / JetBrains 双市场安装示意图](/images/ai-tools/continue/step-1.svg)
*图 1：Continue 官方入口与双主流 IDE 安装核验（操作示意图）*

### 第二步：添加首个模型连接（云端 API 或本地 Ollama）

安装完成后，侧边栏会出现 Continue 标志（或点击右侧工具窗口打开）：
1. 首次使用可点击界面引导按钮，或点击设置齿轮打开个人配置文件；
2. 若希望零成本本地运行：提前在电脑启动 `ollama`，执行 `ollama pull qwen2.5-coder:7b` 拉取轻量开源编码模型，随后在 Continue 里选择 **Provider: Ollama** 即可秒连；
3. 若接入云端高阶模型（如 [DeepSeek](/clients/ai/deepseek/)、OpenAI 或 Anthropic），在 `models` 段落填入对应 Provider、模型名称与 API Key（支持通过本地 `.env` 读取密钥）。

![Continue 接入本地 Ollama 与云端模型配置操作示意图](/images/ai-tools/continue/step-2.svg)
*图 2：Continue 添加云端 API 与本地 Ollama 模型流程（操作示意图）*

### 第三步：熟悉 Chat、Edit 与 Autocomplete 三大模块分工

Continue 最大的工程特色在于“按职责分离模型配置”：
- **`roles: [chat]`（对话与架构分析）**：在右侧边栏通过自然语言讨论算法设计、解释复杂报错、生成文档；
- **`roles: [edit]`（行内代码修改）**：在编辑器里选中一段函数按下 `Ctrl/Cmd + I`，直接就地改写并显示 Diff；
- **`roles: [autocomplete]`（行内 Tab 自动补全）**：独立指定一个响应极快的小参数编码模型（如本地 1.5B/7B 模型或低延迟补全 API），敲代码时实时流畅出灰字。

![Continue Chat、Edit 与 Autocomplete 角色分离配置示意图](/images/ai-tools/continue/step-3.svg)
*图 3：Continue 三大模型角色职责划分界面（操作示意图）*

### 第四步：完成第一次实战任务（大小模型混搭编码闭环）

1. 在 `config.yaml` 中分别配置好一个极速本地/轻量云端模型负责 `autocomplete`，以及一个强推理大模型负责 `chat`；
2. 回到源码文件开始正常敲键盘，体验毫秒级行内灰字补全并按 `Tab` 接纳；
3. 遇到一段复杂的并发锁死问题时，选中这几十行代码按下 `Ctrl/Cmd + L` 发送到右侧 Chat 栏，用 `@Files` 补全关联文件后向强推理模型提问排查逻辑漏洞，再点击回答代码块右上角的 **Apply to current file** 一键合回源码。

![Continue 大小模型混搭编码与一键应用修改实操示意图](/images/ai-tools/continue/step-4.svg)
*图 4：Continue 行内极速补全与右侧精析联动实操（操作示意图）*

### 第五步：进阶功能使用（自定义 `@` 上下文提供者与斜杠命令）

1. **自定义高频上下文（Context Providers）**：Continue 内置丰富的 `@` 引用能力，包括 `@Terminal`（直接抓取最近终端报错）、`@Git Diff`（直接审阅当前待提交代码改动）、`@Docs`（索引任意开发文档网址）；
2. **编写个人专属提示词斜杠命令**：在配置文件的 `prompts` 下添加团队常用的代码审查标准或单测模板，对话时输入 `/` 即可直接一键触发规范化审阅。

![Continue @Terminal / @Git Diff 上下文与自定义斜杠命令示意图](/images/ai-tools/continue/step-5.svg)
*图 5：Continue 上下文提供者与自定义提示词模板（操作示意图）*

### 第六步：常见问题排查与性能调优

1. **本地 Ollama 补全太慢或风扇狂转**：检查是不是给 `autocomplete` 角色塞了一个几十 GB 的庞大模型！行内自动补全必须在几百毫秒内返回，应选择 `1.5B`–`7B` 量化版本（显存足够时体验极佳），把重型推理留给 `chat`；
2. **关闭不必要的文件类型自动补全**：在设置里关闭纯文本、Markdown 或超大 JSON 文件中的 Tab 自动补全提示，减少干扰也省电；
3. **跨机安全共享配置**：切忌把带有真实 API Key 的 `config.yaml` 上传公开仓库。

![Continue 本地模型选型大小控制与隐私排查示意图](/images/ai-tools/continue/step-6.svg)
*图 6：Continue 补全延迟优化与密钥安全规范（操作示意图）*

### 实操进阶模板：config.yaml 多模型配置与本地 Ollama 离线联动

Continue 是开源 IDE 编程助手的代表，其核心竞争力在于可以通过一份配置文件同时管理**云端大模型 + 本地开源小模型（Ollama / LM Studio）**：

| 能力分工 | 推荐挂载模型类型 | 典型配置思路 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **Tab 自动补全（Autocomplete）** | 本地轻量代码模型（如 Qwen2.5-Coder 7B） | 通过 Ollama 运行在本地 GPU/Apple Silicon，零延迟且完全离线 | 内网开发、日常高频行级补全 |
| **Chat / Edit 深度对话** | 云端长上下文模型（Claude / DeepSeek / OpenAI） | 仅在需要复杂重构或排查架构问题时调用云端 API | 兼顾隐私成本与顶级推理能力 |
| **`@` 上下文扩展** | `@Files`、`@Git Diff`、`@Terminal` | 提交代码前用 `@Git Diff` 让模型快速做一轮代码审查 | 提前发现遗漏的边界条件与拼写错误 |

对于对源码不出境有严格要求的研发岗位，Continue 是实现“基础补全完全本地化、敏感文件可控隔离”的理想工具；升级配置文件前记得备份原有 YAML，避免插件版本迭代导致字段格式不兼容。

对于同时在多台电脑开发的用户，可以将 `.continue` 目录下的规则与模型配置模板纳入团队共享仓库（注意剔除个人 API Key），新成员入职只需填入自己的密钥即可获得完全一致的代码补全与审查体验。

此外，Continue 支持在同一个配置文件中为不同编程语言绑定不同的系统提示词与上下文提供者（Context Providers），例如前端项目自动附带 `package.json` 依赖清单，后端项目优先检索数据库 Schema，从而在不增加手动操作的前提下显著提升回答命中率。

### 第七步：搭配建议

- 非常适合与 [Cline](/clients/ai/cline/) 共同组成纯开源可控的零月费编码方案；
- 如果不想自己维护本地 Ollama 与配置 YAML，可直接使用开箱即用的 [GitHub Copilot](/clients/ai/github-copilot/) 或 [Cursor](/clients/ai/cursor/)，而注重内网安全与模型可审计性的研发小组仍建议优先保留 Continue 作为主力编码插件。
