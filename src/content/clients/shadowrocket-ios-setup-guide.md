---
title: "Shadowrocket（iOS / iPadOS）完整使用指南：延迟测试逻辑、分流配置与省电设置"
description: "面向苹果移动端用户的 Shadowrocket 实操手册，详解 App Store 账号区分、连通性测试（Connect vs HTTP）原理、规则分流配置与防断流设置。"
slug: "shadowrocket-ios-setup-guide"
category: "clients"
subTopic: "shadowrocket"
articleType: "client"
primaryKeyword: "Shadowrocket"
secondaryKeywords:
  - "iOS代理客户端"
  - "小火箭教程"
  - "规则分流"
  - "机场客户端"
longTailKeywords:
  - "Shadowrocket怎么设置按规则分流"
  - "Shadowrocket延迟测试Connect和HTTP有什么区别"
  - "Shadowrocket锁屏后断网怎么解决"
searchIntent: "掌握 iOS 端经典代理工具 Shadowrocket 的正确配置、延迟测速解读与移动端续航稳定性优化。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "Shadowrocket"
  - "iOS"
  - "移动端"
  - "分流规则"
draft: false
featured: false
reviewStatus: "verified"
relatedArticles:
  - "clients/stash-apple-ecosystem-guide"
  - "clients/subscription-management-and-conversion"
  - "knowledge/proxy-protocols-comparison"
  - "technology/latency-and-packet-loss-diagnosis"
sources:
  - title: "Apple Developer Documentation: NEPacketTunnelProvider (Network Extension)"
    url: "https://developer.apple.com/documentation/networkextension/nepackettunnelprovider"
    note: "iOS 平台 VPN / 代理扩展内存上限（通常 50MB 级）与系统后台保活机制"
  - title: "Shadowrocket App Store Listing & Built-in Manual"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    note: "Shadowrocket 官方支持协议、按需连接（On Demand）与连通性测试说明"
faqs:
  - question: "为什么中国区 App Store 搜不到 Shadowrocket？"
    answer: "由于合规区域上架政策差异，Shadowrocket（ID: 932747118）仅在海外区（如美区、港区、日区等）App Store 销售。务必通过正规海外 Apple ID 在 App Store 官方购买下载，切勿使用来源不明的共享账号登录 iCloud，以防设备被远程锁死。"
  - question: "Shadowrocket 的“全局路由”选“配置”和“代理”有什么区别？"
    answer: "选“配置（Config）”代表按规则分流，国内网站直连、海外目标走代理，是日常唯一推荐的选项；选“代理（Proxy）”则是全局代理，所有国内软件和视频都会绕道海外，不仅极慢还会迅速耗光套餐流量。"
  - question: "为什么把测试方法从 TCP 改成 HTTP 后，节点延迟数字变大了很多？"
    answer: "TCP（Connect）测试只测量与国内入口建立 TCP 三次握手的时间；而 HTTP 测试会真实穿过代理节点请求海外测试地址，包含了国内段 + 跨境专线 + 落地访问的完整往返延迟，参考价值远高于单纯的 TCP Ping。"
  - question: "开启 Shadowrocket 后手机发热或掉电明显变快怎么办？"
    answer: "优先检查是否处于“代理”全局模式、是否启用了高功耗的 UDP/Hysteria2 节点，或是否开启了过重的 MitM/HTTPS 解密脚本；日常使用建议切回“配置”分流模式、关闭非必要的 HTTPS 解密，并在专线上优先选用 Shadowsocks 或 Trojan。"
---

## 核心结论

> **研究结论**：**Shadowrocket** 是 iOS/iPadOS 平台资源占用极低、协议支持最全面的经典代理工具之一。日常使用必须将首页“全局路由”设为 **配置（Config）**、将测速方式调整为 **HTTP（URL 延迟测试）**，并在专线上优先搭配低功耗 TCP 协议以兼顾手机续航与稳定性。

苹果 iOS 系统对第三方网络扩展（`NEPacketTunnelProvider`）施加了严格的内存上限限制（早期约 15MB–50MB）。Shadowrocket 凭借原生 C/Objective-C 底层实现，在极低内存约束下依然实现了对 Shadowsocks 2022、[Trojan](/knowledge/trojan-tls-camouflage-mechanism/)、VLESS-Reality、Hysteria2 与 WireGuard 的广泛支持，成为苹果移动端保有量最高的客户端之一。

---

## 一、软件定位、兼容性与安全下载原则

- **支持平台**：iPhone（iOS）、iPad（iPadOS），以及搭载 Apple Silicon 芯片的 Mac（作为 iPad 兼容应用运行，但桌面端更推荐 Stash 或 [Clash Verge Rev](/clients/clash-verge-rev-desktop-guide/)）；
- **协议覆盖度**：新版 Shadowrocket 原生兼容 Shadowsocks（AEAD / 2022）、VMess、[VLESS](/knowledge/vless-reality-xtls-architecture/)（含 Vision / Reality）、Trojan、Hysteria2、TUIC 与 SOCKS5；
- **[安全下载](/clients/installation/)铁律**：
  1. 仅从 **Apple App Store** 官方正版页面下载（核对开发者名称为 Shadow Launch Technology Limited）；
  2. 如果使用非主力 Apple ID 登录下载，**只允许在 App Store 内登录下载，绝对不要在手机“设置”顶部的 iCloud 中登录他人共享账号**，以免设备被恶意开启“查找我的 iPhone”锁定。

---

## 二、订阅导入与首页核心选项设置

### 1. 导入机场订阅

1. 在机场后台复制“通用[订阅链接](/clients/subscription-management-and-conversion/)”或“Shadowrocket 专用订阅链接”；
2. 打开 Shadowrocket，点击右上角 **`+`** 号 → 类型选择 **Subscribe** → 在 `URL` 栏粘贴订阅链接 → 点击右上角“完成”；
3. 返回首页下拉刷新，或进入“设置 → 订阅”开启 **“打开时更新”** 与 **“自动后台更新”**。

### 2. 首页“全局路由”必须设为“配置”

在 Shadowrocket 首页最醒目的 **全局路由（Global Routing）** 选项中，有四个模式：
- **配置（Config，强烈推荐）**：严格遵循“配置”标签页中激活的分流规则文件（国内直连，海外代理）；
- **代理（Proxy）**：强制全部流量走节点（仅用于临时排查规则问题）；
- **直连（Direct）**：全部直连；
- **场景（Scene）**：按 Wi-Fi SSID 或蜂窝网络自动切换不同策略组与规则文件。

---

## 三、看懂连通性测试：TCP Connect 与 HTTP 的本质差异

许多新手发现：首页点击“连通性测试”后，所有节点都显示绿色 `28ms`，但实际打开网页却转圈半天。这通常是因为默认测试方法只测了 **TCP 握手**。

进入底部 **设置 → 延迟测试方法**：
- **TCP（Connect）**：仅测试手机到机场国内入口 IP 的 TCP 建连耗时（相当于只测了“家门口到小区大门”的速度），无法反映节点是否真的能翻出去；
- **HTTP（或 HTTPS）**：通过代理节点真实向测试 URL（如 `http://cp.cloudflare.com/generate_204`）发起一次轻量 HTTP 请求。只有 **HTTP 测试** 能真实检验整条“本地 → 入口 → 专线 → 落地 → 海外互联网”的连通性与综合响应速度。

---

## 四、进阶实用设置：按需连接与移动端防断流

### 1. 开启“按需连接（On Demand）”应对 Wi-Fi / 5G 切换

手机在走出家门（Wi-Fi 切换至 5G）或进入地铁电梯时，网络接口 IP 会频繁变动，普通代理连接容易陷入“假死”。
- 进入 **设置 → 按需连接**，开启开关后可配置：在蜂窝网络与非可信 Wi-Fi 下自动保持连接，而在指定家庭路由器（如已部署旁路由透明代理的家庭 Wi-Fi SSID）下自动断开，避免手机与家里软路由发生“代理套代理”。

### 2. 规避 iOS 后台内存杀进程（OOM）

如果导入了一份包含上万行正则规则与数十个复杂 MitM 脚本的庞大配置文件，Shadowrocket 的 Network Extension 进程可能会在后台大流量下载时触及 iOS 内存上限而被系统强杀，表现为顶部 VPN 图标突然消失。
- **优化建议**：使用简洁、现代的分流规则集（如机场下发的标准轻量配置或精简 GeoIP 规则），**平时不需要抓包调试时，务必在“配置 → HTTPS 解密”中保持关闭状态**。

---

## 五、常见问题与安全注意事项

1. **导入订阅时提示“无效的订阅”或节点全部为空**：
   - 检查机场后台是否因长期未用重置了订阅 Token，或当前本地网络阻断了订阅域名；可在“设置 → 订阅”中开启 **“通过代理更新”**（先用旧节点连通后再更新），或粘贴机场提供的备用订阅地址。
2. **国内 App 打开变慢或定位异常**：
   - 检查首页全局路由是否误选了“代理”；如果确认是“配置”模式仍异常，检查当前激活的配置文件是否缺失国内直连规则，可点击“配置”页使用内置或可信社区的现代分流模板恢复。
3. **局域网共享与个人热点下如何让电脑借用手机代理**：
   - 进入 Shadowrocket **设置 → 代理 → 代理共享**，开启“允许其他设备连接”；同一局域网下的电脑或平板即可将代理服务器设为手机的局域网 IP 与对应端口（默认 `1082`）。但需注意，长时间开启热点共享代理会显著加快手机发热与耗电，仅建议作为临时应急方案。
4. **如何避免误触广告模块导致网页加载异常**：
   - 部分社区配置模板附带了体积庞大的去广告规则或 URL 重写脚本，有时会误伤正常电商、网盘或支付页面跳转。若遇到特定国内网站无法支付或图片裂开，可在“配置 → 规则”中临时关闭对应的广告拦截规则集进行对比排查。
5. **移动端外接路由器或苹果 CarPlay / AirPlay 投屏兼容性**：
   - 在家庭 Wi-Fi 下向电视投屏或使用 AirPlay 时，如果手机开启了全局或激进的路由接管，可能导致局域网设备发现（mDNS / Bonjour）受阻。此时应确认当前使用的配置文件中包含 `IP-CIDR,192.168.0.0/16,DIRECT`、`IP-CIDR,10.0.0.0/8,DIRECT` 与 `IP-CIDR,224.0.0.0/4,DIRECT` 等局域网及组播直连规则，或者在“场景（Scene）”里设定连接到家庭特定 Wi-Fi 时自动切换为直连。
6. **iOS 系统升级后短暂无网的自检方法**：
   - 每当 iOS/iPadOS 进行系统大版本更新后，部分旧版网络扩展权限缓存可能需要刷新。若升级系统后发现小火箭开关一打开就立刻弹回关闭状态，可先在手机“设置 → 通用 → VPN 与设备管理”中删除旧的 Shadowrocket VPN 描述文件，随后重新打开 App 并授权添加一次即可恢复正常。
7. **配合 iCloud 备份本地配置文件与自定义规则**：
   - 长期使用过程中在“配置”页微调过的规则文件与场景设置，建议在 Shadowrocket 设置中开启 iCloud 同步备份。即使更换新 iPhone 或重装应用，也能直接恢复完整的分流策略与节点分组习惯，无需从头重新调试。

---

## 六、常见问题（FAQ）

- **Q1：为什么中国区 App Store 搜不到 Shadowrocket？**
  由于合规区域上架政策差异，Shadowrocket（ID: 932747118）仅在海外区（如美区、港区、日区等）App Store 销售。务必通过正规海外 Apple ID 在 App Store 官方购买下载，切勿使用来源不明的共享账号登录 iCloud，以防设备被远程锁死。
- **Q2：Shadowrocket 的“全局路由”选“配置”和“代理”有什么区别？**
  选“配置（Config）”代表按规则分流，国内网站直连、海外目标走代理，是日常唯一推荐的选项；选“代理（Proxy）”则是全局代理，所有国内软件和视频都会绕道海外，不仅极慢还会迅速耗光套餐流量。
- **Q3：为什么把测试方法从 TCP 改成 HTTP 后，节点延迟数字变大了很多？**
  TCP（Connect）测试只测量与国内入口建立 TCP 三次握手的时间；而 HTTP 测试会真实穿过代理节点请求海外测试地址，包含了国内段 + 跨境专线 + 落地访问的完整往返延迟，参考价值远高于单纯的 TCP Ping。
- **Q4：开启 Shadowrocket 后手机发热或掉电明显变快怎么办？**
  优先检查是否处于“代理”全局模式、是否启用了高功耗的 UDP/Hysteria2 节点，或是否开启了过重的 MitM/HTTPS 解密脚本；日常使用建议切回“配置”分流模式、关闭非必要的 HTTPS 解密，并在专线上优先选用 Shadowsocks 或 Trojan。

---

## 七、总结与延伸阅读

Shadowrocket 之所以能在 iOS 端长盛不衰，在于它把极致的轻量内存控制与丰富的协议支持结合在了一起。记住“全局路由选配置、测速方式改 HTTP、无抓包需求关闭 HTTPS 解密、专线上优先用 TCP 协议”这四条原则，就能在 iPhone 上获得长期省电且稳定的网络体验；若你还同时使用 Mac 或 Apple TV 并希望完全复用 Clash YAML 规则，可继续对照阅读本站的 Stash 苹果生态指南，结合自身设备生态选择最顺手的客户端，并注意不要把私有订阅截图外泄，定期核对版本更新。
