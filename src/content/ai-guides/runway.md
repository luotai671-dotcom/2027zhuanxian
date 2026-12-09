---
toolId: "runway"
title: "Runway 使用教程与工具档案：Gen-3/Gen-4 运镜控制、运动笔刷与影视工作流"
description: "专业 AI 视频平台 Runway（runwayml.com）完整图文操作教程，涵盖新用户免费积分试用、图生视频精准镜头控制、Motion Brush 运动笔刷与 Act-One。"
primaryKeyword: "Runway教程"
secondaryKeywords:
  - "Runway官网"
  - "AI运镜控制"
  - "Motion Brush"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
faqs:
  - question: "Runway 免费版可以使用吗，赠送的试用积分够生成几段视频？"
    answer: "Runway 为新注册的免费账号提供一次性 125 个免费试用积分（Credits），足够体验生成约 2–3 段 5 秒基础视频片段；免费积分一次性耗尽后不会每月自动刷新，需升级订阅或购买额外积分。"
  - question: "Runway 相比其他 AI 视频工具，在专业影视后期中最强的地方是什么？"
    answer: "Runway 的核心强项在于“精细的可控性”：不仅支持推拉摇移升降等摄影机物理参数调节，还提供 Motion Brush（运动笔刷涂抹局部动态）、Act-One（真人表情动作迁移驱动角色）与一站式在线剪辑工具箱。"
  - question: "是用文字直接生成（Text-to-Video）好，还是“先画好首帧图再图生视频（Image-to-Video）”好？"
    answer: "在 Runway 等专业工作流中，90% 的专业创作者坚持“先用 Midjourney / Firefly / 即梦定好高质量首帧静图，再导入 Runway 做图生视频”。这样能 100% 锁住主角外貌、光线质感与品牌视觉，出片率远高于纯文字抽卡。"
  - question: "Runway 生成视频后支持 4K 导出或去水印吗？"
    answer: "免费试用生成的结果通常带有水印且导出分辨率受限；订阅 Standard 及以上付费套餐即可去除水印并支持高清导出及内置放大增强。"
---

## 第二部分：Runway 从零开始完整图文操作教程

### 第一步：访问 Runway 官方网站并检查端侧

在浏览器打开专业创意平台官网：**https://runwayml.com/**。网页端承载了全部重型视频生成与在线剪辑工作流，此外 iOS 用户也可安装官方 Runway App 在移动端随手发起生成与预览管理。

![Runway 官方网页入口与专业视频工作流核验示意图](/images/ai-tools/runway/step-1.svg)
*图 1：Runway 官方网站入口与平台支持确认（操作示意图）*

### 第二步：注册账号并查看一次性试用积分

1. 点击右上角 **Try Runway for Free / Sign Up**，支持通过 Google、Apple 账号或电子邮箱快捷注册；
2. 登录后点击左下角或右上角账户栏，核对初始赠送的试用积分（Credits）余额；由于免费积分是一次性配额，建议先看清楚每次生成的积分消耗提示再点击 Generate。

![Runway 账号注册与试用积分检查操作示意图](/images/ai-tools/runway/step-2.svg)
*图 2：Runway 注册登录与一次性试用积分查看（操作示意图）*

### 第三步：熟悉 Runway Generative Session 视频工作台

在左侧边栏点击 **Generative Session（生成会话）** 进入核心创作面板：
- **左侧资产与输入区**：支持拖入本地图片作为首帧（First Frame）或尾帧（Last Frame），或直接切换至纯文本输入模式；
- **模型选择栏**：可在 Gen-3 Alpha / Turbo（极速低积分消耗）与最新一代高画质模型之间灵活切换；
- **参数调节器**：包含时长（5s / 10s）、画幅比例以及最为核心的 **Camera Control（摄影机运镜控制器）**。

![Runway Generative Session 主界面与模型切换操作示意图](/images/ai-tools/runway/step-3.svg)
*图 3：Runway 生成会话工作台与模型/时长调节区（操作示意图）*

### 第四步：完成第一次核心实操（图生视频 + 精密摄影机运镜控制）

按专业影视流程演示一次高成功率出片：
1. 先准备好一张高质量首帧静图（例如用 Midjourney 或实拍的森林公路跑车照片），拖入输入框作为 **Input Image**；
2. 提示词不要写多余的静态画质描述（图生视频时画面长相已经由图片决定了！），提示词应该**全部用来描述“画面里发生了什么动作和镜头怎么动”**，例如：`The sports car accelerates smoothly forward down the misty forest road, leaves swirling lightly in the wind, cinematic tracking shot`；
3. 点开 **Camera Control** 面板，根据需要微调 **Horizontal（水平平移）/ Zoom（推近拉远）/ Tilt（俯仰）** 滑块，随后选择 `5s` 点击 **Generate** 等待几十秒即可收获精准运镜片段。

![Runway 图生视频与 Camera Control 运镜调节实操示意图](/images/ai-tools/runway/step-4.svg)
*图 4：Runway 图生视频动作提示词与摄影机运镜调节（操作示意图）*

### 第五步：进阶功能使用（Motion Brush 运动笔刷与 Act-One 表情驱动）

1. **Motion Brush（运动笔刷）指哪动哪**：当你上传一张风景图，只想让“天上的云在飘、瀑布的水在流”，而“前景礁石和人物纹丝不动”时，打开 **Motion Brush** 用画笔涂抹瀑布和云层区域，单独为这几个笔刷区域指定运动方向与速度强度，彻底杜绝画面全局乱扭曲；
2. **Act-One 表演迁移**：在工作台找到 Act-One 功能，用手机对着自己录一段 10 秒钟说话或皱眉微笑的表情视频，再上传一张 3D 卡通或写实人物头像，AI 就能把你的细微表情与眼神动作丝滑迁移到虚拟角色身上，制作影视级角色对白镜头极其高效。

![Runway Motion Brush 运动笔刷与 Act-One 表情迁移进阶示意图](/images/ai-tools/runway/step-5.svg)
*图 5：Runway 局部运动笔刷与 Act-One 角色表演迁移（操作示意图）*

### 第六步：常见问题排查与避坑建议

1. **图生视频里画面突然崩坏变形**：往往是因为运镜幅度拉得太大（比如同时拉满快速推近 + 大幅旋转）或图片本身主体边缘模糊。把运镜强度调回柔和档（如 `2–4`），且避免同一段 5 秒视频要求发生剧烈视角反转（180度绕背）；
2. **快速试错用 Turbo 模式省积分**：测试提示词和动作效果是否成立时优先选 **Turbo** 模型，积分消耗减半且速度飞快，确认方案可行后再用高质量旗舰模式出正式片；
3. **无水印商用需要对应订阅**。

![Runway 运镜幅度过大崩坏排查与 Turbo 省积分技巧示意图](/images/ai-tools/runway/step-6.svg)
*图 6：Runway 运镜过猛防崩坏与 Turbo 试错技巧（操作示意图）*

### 实操进阶模板：Motion Brush 动态笔刷与 Camera Control 运镜控制

Runway（Gen-3 Alpha / Gen-4 等模型体系）在专业影视后期与广告短片团队中普及度极高，核心原因在于它把**“哪里动、怎么动、镜头往哪推”**拆成了可精确控制的参数面板：

| 专业控制工具 | 核心控制维度 | 高效实操技巧 | 常见翻车排查 |
| :--- | :--- | :--- | :--- |
| **Camera Control（镜头运动）** | 水平摇镜（Pan）、推拉（Zoom）、俯仰（Tilt） | 每次仅主推 1–2 个主导运镜方向，让画面有呼吸感 | 同时拉满多个方向叠加往往导致空间透视扭曲 |
| **Motion Brush（动态笔刷）** | 局部区域独立运动方向与幅度 | 给人物头发或水面涂上向右流动的笔刷，而保持建筑背景静止 | 涂抹边界尽量覆盖完整物体，避免“半截身体被拽走” |
| **Act-One（表情动作驱动）** | 用真人实拍视频的表情节奏驱动虚拟角色说话 | 上传光线均匀的正面人脸视频，匹配风格化角色图 | 避免实拍视频出现大幅度遮挡脸部的手势 |

制作完整短片时，不建议直接靠文字硬生生“文生视频”，更稳妥的流程是：**先用 [Midjourney](/clients/ai/midjourney/) 或本地设计稿确定精美静态首帧图 → 导入 Runway 做图生视频（Image-to-Video）并锁定镜头运动**，这样人物长相、服装质感与光影一致性会高出数倍。

在导出交付前，如果画面出现轻微闪烁或帧间抖动，可结合 Runway 面板里的平滑选项或在后期剪辑软件中搭配光流补帧处理，以进一步提升成片的观感稳定性。

### 第七步：工具定位总结

- 适合**专业短视频制片、独立动画与广告后期**，核心竞争力在于精准可控的镜头与局部动作笔刷。
