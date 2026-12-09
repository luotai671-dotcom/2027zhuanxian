---
title: "Clash（Mihomo 内核）入门配置指南：订阅导入、分流规则、TUN 模式与常见排错"
description: "面向桌面端与移动端用户的 Clash 现代生态（Clash Verge Rev / Mihomo）实操手册，涵盖内核演进、订阅导入、规则分流、TUN 接管与 DNS 泄漏排查。"
slug: "clash-mihomo-configuration-guide"
category: "clients"
subTopic: "clash"
articleType: "client"
primaryKeyword: "客户端教程"
secondaryKeywords:
  - "机场客户端"
  - "Clash Verge"
  - "订阅转换"
  - "TUN模式"
longTailKeywords:
  - "Clash Verge怎么导入订阅链接"
  - "Clash系统代理和TUN模式有什么区别"
  - "Clash开启后部分软件不走代理怎么办"
searchIntent: "掌握现代 Clash（Mihomo 内核）客户端的正确安装、订阅配置、模式选择与日常故障排查方法。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "Clash"
  - "Mihomo"
  - "Clash Verge"
  - "TUN模式"
  - "客户端教程"
draft: false
featured: true
reviewStatus: "verified"
relatedArticles:
  - "knowledge/proxy-protocols-comparison"
  - "technology/latency-and-packet-loss-diagnosis"
  - "technology/traffic-multiplier-billing-model"
  - "insights/proxy-plan-buying-guide"
sources:
  - title: "Mihomo (MetaCubeX) Official Documentation"
    url: "https://wiki.metacubex.one/"
    note: "Mihomo 内核官方配置规范、DNS 与 TUN 模式技术文档"
  - title: "Clash Verge Rev GitHub Repository"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    note: "开源跨平台 Clash GUI 客户端项目仓库与发行说明"
faqs:
  - question: "为什么不建议继续使用旧版 Clash for Windows？"
    answer: "原版 Clash 内核及 Clash for Windows 已于 2023 年底停止维护，既无法支持 Shadowsocks 2022、VLESS-Reality、Hysteria2 等现代协议，也无法获取安全补丁修复。目前应迁移至基于 Mihomo 内核的 Clash Verge Rev 或其他持续维护的客户端。"
  - question: "订阅导入时提示 Network Error 或超时怎么办？"
    answer: "通常是本地网络无法直接访问机场订阅域名、系统开启了旧的冲突代理，或订阅链接本身已被运营商屏蔽。可先关闭所有代理开关重试，或联系服务商获取备用订阅域名。"
---

## 核心结论

> **研究结论**：当前桌面端的“Clash 生态”已全面演进为由社区维护的 **Mihomo（原 Clash.Meta）内核** 及其图形客户端（如 **Clash Verge Rev**）。日常使用只需把握四条主线：**从官方开源仓库安装受维护版本、保持在 `Rule` 规则模式、按需区分系统代理与 `TUN` 模式、配合 `Fake-IP` 防止 DNS 泄漏**。

在当前的桌面端（Windows / macOS / Linux）代理生态中，“Clash”通常不再指代已经停更的早期原版内核，而是指代由社区持续维护的 **Mihomo（原 Clash.Meta）内核** 及其上层图形界面客户端（如开源的 **[Clash Verge Rev](/clients/clash-verge-rev-desktop-guide/)**）。

要让 Clash 客户端稳定、高效地工作，用户只需理解并掌握四个核心环节：
1. **选择受维护的客户端**：确保内核支持现代协议并具备安全更新；
2. **正确导入订阅并选择模式**：日常使用推荐 **Rule（规则模式）**，而非 Global（全局模式）；
3. **理解系统代理与 [TUN 模式](/knowledge/tun-mode-virtual-nic-principles/)的分工**：浏览器网页用系统代理即可，终端命令行、游戏与部分桌面软件需开启 TUN 虚拟网卡；
4. **保持 [DNS 解析](/knowledge/dns-doh-fakeip-leak-prevention/)与系统时间正常**：这是排查绝大多数“能测速但打不开网页”问题的关键。

---

## 一、软件生态与版本选择建议

| 操作系统 | 推荐开源/主流客户端 | 底层内核 | 核心特点 |
| :--- | :--- | :--- | :--- |
| **Windows / macOS / Linux** | **Clash Verge Rev** | Mihomo | 开源活跃、支持覆写脚本（Merge/Script）、内置 TUN 服务安装 |
| **Android** | **Clash Meta for Android (CMFA)** | Mihomo | 支持分应用代理、GeoData 自动更新与现代协议 |
| **iOS / macOS (Apple)** | **Stash** / **Shadowrocket** | 自研兼容引擎 | 深度适配 Apple 网络扩展（NEPacketTunnel），省电稳定 |

> **安全提示**：下载客户端时务必前往项目的官方 GitHub Releases 页面核对版本号与 SHA256 校验值，切勿通过来路不明的第三方下载站获取安装包，以免植入恶意修改的内核或窃取订阅信息。

---

## 二、安装与订阅导入标准流程

### 第一步：导入机场订阅（Profile）

1. 登录机场服务商后台，复制“Clash / Mihomo 专用[订阅链接](/clients/subscription-management-and-conversion/)”；
2. 打开客户端左侧的 **配置（Profiles）** 页面；
3. 将订阅 URL 粘贴至顶部输入框并点击 **导入（Import）**；
4. 导入成功后，点击选中该配置文件（使其处于高亮激活状态）。

**如果导入失败，按以下顺序排查**：
- 检查是否同时运行了其他代理软件占用了系统代理端口；
- 检查机场后台是否区分了“通用订阅”与“Clash 订阅”；若仅提供通用节点链接，需确认是否需要通过可信的本地或自建后端进行订阅转换（注意：**避免将敏感订阅链接上传至未知的公共在线转换网站**）。

### 第二步：核对运行模式（Mode）

在客户端 **代理（Proxies）** 页面顶部，通常有三个核心运行模式：
- **Rule（规则模式，日常推荐）**：根据内置的 [GeoSite](/knowledge/split-routing-geosite-geoip-rules/)、GeoIP 和域名规则自动分流——国内网站直连，海外目标走代理，兼顾速度与流量节省；
- **Global（全局模式，仅排错使用）**：所有流量强制走选定节点，会导致访问国内网站绕行海外且快速消耗流量；
- **Direct（直连模式）**：所有流量不经过代理节点直接发出。

---

## 三、系统代理（System Proxy）与 TUN 模式怎么选？

这是初学者最容易混淆的两个开关，二者的底层接管机制完全不同：

### 1. 系统代理（System Proxy）

开启后，客户端会在操作系统中设置一个本地 HTTP/SOCKS5 代理端口（常见为 `7897` 或 `7890`）。
- **优点**：无需管理员权限，对 Chrome、Edge、Firefox 等浏览器生效极快，系统开销极低；
- **局限**：**不遵守系统代理设置的软件不会走代理**。例如 Windows 终端（PowerShell/CMD）、Git CLI、部分 Electron 应用、游戏客户端以及系统底层服务，在仅开启系统代理时仍会尝试直连。

### 2. TUN 模式（虚拟网卡模式）

开启后，Mihomo 内核会在系统中创建一张虚拟网卡，在操作系统网络层（Layer 3）接管几乎所有 TCP/UDP 流量。
- **优点**：真正实现全应用接管，终端 `curl`、`git`、Docker 拉取镜像以及不支持代理设置的桌面软件均可正常分流；
- **开启前提**：Windows 下通常需要先在客户端设置中点击安装 **Service Mode（服务模式）** 或以管理员权限运行；macOS 下会提示输入系统密码授予网络权限；
- **注意事项**：开启 TUN 模式时，建议关闭或无需重复依赖浏览器插件（如 SwitchyOmega），避免代理套代理引发端口冲突。

---

## 四、基础配置文件结构示例（Mihomo 规范）

对于希望微调分流规则或 DNS 的进阶用户，了解配置文件的核心区块很有帮助（可通过客户端的“全局扩展覆写”功能安全修改，无需每次手动改订阅文件）：

```yaml
# 最小化关键字段示意
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning

dns:
  enable: true
  enhanced-mode: fake-ip
  nameserver:
    - 223.5.5.5
    - 119.29.29.29
  fallback:
    - https://dns.google/dns-query
    - https://1.1.1.1/dns-query

tun:
  enable: false
  stack: system
  auto-route: true
  auto-detect-interface: true
```

- **`enhanced-mode: fake-ip`**：通过本地返回保留网段（如 `198.18.0.0/16`）的虚拟 IP，省去客户端等待真实 DNS 解析的耗时，能显著提升网页首屏打开速度，并有效防止本地 DNS 泄漏。

---

## 五、常见故障排查清单

1. **节点测速有延迟，但浏览器提示“无法访问此网站”**
   - 检查浏览器是否安装了第三方代理扩展并覆盖了系统代理；
   - 确认本地系统时间与标准北京时间误差不超过 1 分钟；
   - 尝试将 DNS 模式在 `fake-ip` 与 `redir-host` 之间切换一次测试，部分局域网环境对 `fake-ip` 存在兼容性冲突。
2. **开启 Clash 后国内网盘或视频变慢**
   - 检查是否误选了 `Global` 全局模式；
   - 检查订阅规则库（GeoIP/GeoSite）是否长时间未更新，导致新增国内域名被误判为海外流量走代理。
3. **订阅长期无法自动更新**
   - 部分机场域名在公网存在间歇性阻断，可在客户端订阅设置中勾选“**通过代理更新订阅**”，即可利用当前可用节点拉取最新配置。
4. **如何避免与国内安全软件、网游加速器或公司 VPN 冲突？**
   - 当同时运行企业内网 VPN（如 Cisco AnyConnect、WireGuard 或公司客户端）与 Clash TUN 模式时，两个虚拟网卡会争抢系统默认路由表，导致内网资源无法访问或外网断流。
   - **最佳实践**：需要连接公司内网时，先关闭 Clash 的 TUN 模式，仅保留系统代理给浏览器使用，或者在 Clash 配置文件的 `tun.route-exclude-address` 中将公司内网 IP 段显式排除；切勿同时开启两款全局虚拟网卡类代理工具。
5. **移动端与桌面端的配置同步习惯**
   - 建议将自定义的策略组、覆写规则脚本保存为独立片段（例如通过 Clash Verge Rev 的“全局扩展配置”功能），这样即使更换了机场服务商或重新导入订阅链接，原有的分流习惯和低倍率流媒体策略依然可以一键复用，无需每次从头配置。

---

## 六、常见问题（FAQ）

- **Q1：为什么不建议继续使用旧版 Clash for Windows？**
  原版 Clash 内核及 Clash for Windows 已于 2023 年底停止维护，既无法支持 Shadowsocks 2022、VLESS-Reality、Hysteria2 等现代协议，也无法获取安全补丁修复。目前应迁移至基于 Mihomo 内核的 Clash Verge Rev 或其他持续维护的客户端。
- **Q2：订阅导入时提示 Network Error 或超时怎么办？**
  通常是本地网络无法直接访问机场订阅域名、系统开启了旧的冲突代理，或订阅链接本身已被运营商屏蔽。可先关闭所有代理开关重试，或联系服务商获取备用订阅域名。
- **Q3：策略组里的 `url-test`（自动选择）和 `fallback`（故障转移）有什么区别？**
  `url-test` 会定期测速并自动切换到当前延迟最低的节点，适合追求极致响应但可能频繁变动出口 IP；`fallback` 会严格按列表顺序优先使用第一个可用节点，只有当它彻底不可达时才切往下一个，更适合需要固定出口 IP 的 AI 与办公场景。
- **Q4：开启“允许局域网连接（Allow LAN）”有什么用？**
  开启后，同一 Wi-Fi 下的手机、平板或电视盒可以把这台电脑的局域网 IP 与混合端口（如 `7897`）设为 HTTP/SOCKS5 代理，无需在移动设备上额外配置订阅即可共享代理网络。

---

## 七、总结与延伸阅读

现代 Clash（Mihomo）客户端已经高度自动化，大多数用户只需从可信开源渠道安装软件、导入订阅并保持在 `Rule` 模式下即可满足 90% 的日常上网与开发需求。当涉及命令行工具、Docker 容器或特殊桌面应用时，合理启用 `TUN` 模式并理解 `Fake-IP` 的分流逻辑，同时注意避免与企业 VPN 的虚拟网卡冲突，就能彻底告别绝大多数连接异常与 DNS 泄漏问题。建议定期关注开源仓库的安全更新说明，保持内核与 GeoIP/GeoSite 规则库处于最新状态，并做好本地覆写配置的定期导出与异地备份，以便在更换设备时快速恢复完整工作环境。如果您希望深入了解如何在桌面端通过覆写脚本精细化控制节点倍率，可继续阅读本站的 Clash Verge Rev 深度指南与分流路由专题。
