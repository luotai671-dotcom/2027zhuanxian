---
toolId: "gemini"
title: "Gemini 使用教程与工具档案：Deep Research 研究、多模态与 Google 协同"
description: "Google Gemini 完整图文使用教程，涵盖网页端登录入口、超长 PDF 与视频链接解析、Deep Research 深度研究报告生成及 Workspace 联动设置。"
primaryKeyword: "Gemini教程"
secondaryKeywords:
  - "Google Gemini"
  - "Deep Research"
  - "Gemini怎么用"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "使用 Google Gemini 需要单独重新注册账号吗？"
    answer: "不需要。只要拥有一个正常的 Google（Gmail）账号即可直接在 gemini.google.com 免费登录使用标准版本，无需单独注册一套第三方账号。"
  - question: "Gemini 的 Deep Research（深度研究）功能适合什么场景？"
    answer: "当你需要对一个复杂课题（如行业竞品调研、技术方案比选）进行几十个网页的交叉检索并自动整理成带引用来源的长篇结构化报告时，Deep Research 比单次普通提问更省时全面。"
  - question: "Gemini 可以直接分析视频或上百页的英文 PDF 吗？"
    answer: "可以。Gemini 原生具备超长上下文与多模态理解能力，支持直接上传大型 PDF、音频文件，或在支持的集成环境下直接总结关联视频内容，提取时间轴要点。"
  - question: "为什么打开 gemini.google.com 时页面提示当前国家/地区暂不可用？"
    answer: "Google 对部分区域限制了消费级 Gemini 网页访问。请核查当前网络出口是否位于官方支持列表地区，并确认浏览器语言与 Google 账号地区设置未发生冲突。"
---

## 第二部分：Google Gemini 从零开始完整图文操作教程

### 第一步：打开官方入口并核对访问区域

在浏览器输入 **https://gemini.google.com/** 进入 Google Gemini 官方网站。如果你使用的是 Android 手机，也可在 Google Play 商店安装官方 Gemini App；iOS 用户同样可通过对应外区 App Store 获取官方应用，所有对话记录会在同一 Google 账号下云端自动同步。

![Google Gemini 官方网页入口与平台适配操作示意图](/images/ai-tools/gemini/step-1.svg)
*图 1：Google Gemini 官方入口与支持平台确认（操作示意图）*

### 第二步：使用 Google 账号一键登录与隐私检查

1. 点击页面右上角 **Sign in**，输入你的 Google 账号与密码登录；
2. 首次使用时，页面会弹出服务条款与隐私说明提示框，阅读后点击同意即可进入主对话界面；
3. 如需管理对话记录留存期限，可点击左下角 **Activity（Gemini 应用活动记录）**，自主选择保留 3 个月、18 个月或手动关闭活动记录保存。

![Google Gemini 账号登录与活动记录设置操作示意图](/images/ai-tools/gemini/step-2.svg)
*图 2：Gemini Google 账号登录与隐私留存设置（操作示意图）*

### 第三步：认识主工作区与模型/扩展切换栏

进入 Gemini 主界面后，重点关注三处核心控件：
- **左上角模型切换菜单**：可根据任务复杂度在日常极速响应模型、高阶推理模型以及 **Deep Research** 研究模式之间切换；
- **底部多功能输入框**：点击 `+` 号可直接从本地电脑上传文件，或直接选择 **Add from Google Drive（从云端硬盘添加）** 调取文档表格，省去先下载再上传的步骤；
- **左下角 Settings -> Extensions（扩展程序）**：可一键开启与 YouTube、Google Flights、Google Maps 以及个人 Gmail / Docs 的联动授权。

![Google Gemini 主界面与扩展控制区操作示意图](/images/ai-tools/gemini/step-3.svg)
*图 3：Gemini 模型切换、Google Drive 调用与扩展入口（操作示意图）*

### 第四步：完成第一次核心实操（多模态大文档解析）

利用 Gemini 原生超长上下文优势完成一次大型文献整理：
1. 点击输入框左侧 `+` 号，上传一份几十页的英文技术白皮书 PDF（或从 Google Drive 选中研究文档）；
2. 输入明确提示：“请阅读这份白皮书，用中文按章节整理核心技术架构演进，并单列一张表格对比文中提到的三种方案在成本与扩展性上的差异”；
3. 回复生成后，可点击回答底部的 **Double-check response（Google 搜索核查，即 G 字图标）**，Gemini 会自动用绿色和橙色高亮标注哪些论断能在公开网络找到支持来源，进一步降低幻觉风险。

![Google Gemini 多模态长文档解析与核查实操示意图](/images/ai-tools/gemini/step-4.svg)
*图 4：Gemini 长文档解析与 Google 搜索双检高亮（操作示意图）*

### 第五步：进阶功能实战（Deep Research 与导出至 Google Docs）

1. **启动 Deep Research 自动撰写调研报告**：在模型下拉框选择包含 Deep Research 的模式，输入课题（如“2026–2027 企业级边缘计算架构演进与主要云厂商方案对比”）。Gemini 会先列出调研计划，你点击 **Start research** 确认后，它会在后台自动检索数十个权威网页并汇总成带完整引用脚注的长文报告；
2. **一键导出至文档与表格**：无论是调研长文还是对比表格，点击回答底部的分享导出按钮，选择 **Export to Docs** 或 **Export to Sheets**，几秒内就能直接在你的 Google 云端硬盘生成排版整洁的可编辑文档。

![Google Gemini Deep Research 深度研究与导出进阶示意图](/images/ai-tools/gemini/step-5.svg)
*图 5：Gemini Deep Research 研究计划与一键导出 Google Docs（操作示意图）*

### 第六步：常见问题排查与注意事项

1. **扩展联动无法读取私人邮件或云盘**：检查 Settings → Extensions 中对应开关是否已授权，且你的 Google 账号属于个人免费账号还是受企业管理员策略管控的 Workspace 教育/企业号（部分企业号默认关闭了第三方扩展）；
2. **遇到地区提示“Gemini isn't supported in this country”**：核查当前网络出口节点归属地，清理 `google.com` 相关浏览器缓存后重新打开；
3. **长视频与大文件处理注意事项**：涉及隐私合同或企业未公开财务表时，请确认符合团队合规制度后再上传至云端模型。

![Google Gemini 常见问题排查与扩展权限检查操作示意图](/images/ai-tools/gemini/step-6.svg)
*图 6：Gemini 扩展权限、地区提示与合规核查清单（操作示意图）*

### 实操进阶模板：Google 生态联动与多模态长视频解析

Gemini 的核心差异化优势在于与 **Google Workspace（Docs、Gmail、Drive）** 及 **YouTube / 原生音视频输入** 的深度结合，适合需要跨文档检索与长资料消化的用户：

| 核心功能维度 | 典型输入形式 | 高效提问示范 | 结果核验要点 |
| :--- | :--- | :--- | :--- |
| **Drive / Docs 联动** | 云端硬盘中的多个策划案 | 使用 `@Google Drive` 检索指定目录并汇总差异 | 点击引用角标核对原文档段落 |
| **长视频要点定位** | 公开教学视频或会议录屏 | 要求列出“按时间轴拆分的关键操作步骤与时间戳” | 跳转对应时间点验证操作界面 |
| **Deep Research** | 行业调研主题与对比维度 | 先审核系统生成的调研提纲，确认后再启动检索 | 逐一核查参考来源网站的发布日期 |

在跨软件整理资料时，建议先通过 Gemini 的 **Export to Docs** 一键导出初稿到 Google Docs，再进行格式微调与团队批注，避免反复复制粘贴丢失表格排版。如果你同时需要处理海量本地 PDF 文献并要求“严格只根据上传资料回答、绝不脑补”，建议将资料转入同为 Google 出品的 [NotebookLM](/clients/ai/notebooklm/) 进行引文级闭源检索，两者配合使用覆盖面更完整。

### 第七步：实用高效技巧

- 如果你需要严格锁定自己上传的几份资料作答、避免模型发散引入外部网页干扰，推荐搭配 Google 同门工具 NotebookLM；
- 生成的复杂表格随时点击右下角导出为 Google Sheets，免去手工复制粘贴表格乱码的烦恼。
