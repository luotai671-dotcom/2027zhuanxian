---
title: "代理环境下的 DNS 机制解析：DoH/DoT 加密解析、Fake-IP 原理与 DNS 泄漏防护"
description: "拆解现代代理客户端中的 DNS 分流架构，对比 Redir-Host 与 Fake-IP 两种增强模式的工作流与优缺点，并提供可验证的 DNS 泄漏排查方法。"
slug: "dns-doh-fakeip-leak-prevention"
category: "knowledge"
subTopic: "dns"
articleType: "knowledge"
primaryKeyword: "DNS"
secondaryKeywords:
  - "Fake-IP"
  - "DoH"
  - "DNS泄漏"
  - "网络知识"
longTailKeywords:
  - "Clash的Fake-IP和Redir-Host有什么区别"
  - "如何检测和防止DNS泄漏"
  - "代理软件里nameserver和fallback怎么配合"
searchIntent: "彻底搞懂代理客户端中 DNS 的解析顺序、加密协议选择与 Fake-IP 防泄漏机制。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "DNS"
  - "Fake-IP"
  - "DoH"
  - "DNS泄漏"
draft: false
featured: false
reviewStatus: "verified"
relatedArticles:
  - "knowledge/tun-mode-virtual-nic-principles"
  - "knowledge/split-routing-geosite-geoip-rules"
  - "clients/clash-mihomo-configuration-guide"
  - "technology/cross-border-network-routing-paths"
sources:
  - title: "IETF RFC 8484: DNS Queries over HTTPS (DoH)"
    url: "https://datatracker.ietf.org/doc/html/rfc8484"
    note: "DNS over HTTPS 加密解析协议标准"
  - title: "Mihomo Official Wiki: DNS Configuration & Fake-IP Mechanism"
    url: "https://wiki.metacubex.one/config/dns/"
    note: "Mihomo 内核中 fake-ip、redir-host 与 nameserver-policy 的执行逻辑"
faqs:
  - question: "什么是 DNS 泄漏（DNS Leak），为什么必须防范？"
    answer: "DNS 泄漏是指你在开启代理访问海外网站时，浏览器或操作系统却把“你要访问哪个域名”的查询请求明文发给了本地国内运营商的 DNS 服务器。这不仅会导致解析结果被污染或调度到错误节点，还会暴露你的真实访问意图。"
  - question: "Fake-IP 模式下电脑里显示的 IP 都是 198.18.x.x，这正常吗？"
    answer: "完全正常。198.18.0.0/15 是 IANA 专门保留用于基准测试的网段。Fake-IP 通过在本地瞬间返回一个虚假 IP，让客户端无需等待远程真实 DNS 结果就能直接把域名交给代理节点处理，能明显加快网页打开速度。"
  - question: "为什么有些公司内网或局域网 NAS 在 Fake-IP 模式下无法访问？"
    answer: "如果局域网或内网域名未加入 fake-ip-filter 排除列表，代理内核会错误地给内网地址也分配一个 198.18.x.x 假 IP。把内网后缀（如 *.local、*.lan 或公司内网域名）加入 fake-ip-filter 即可解决。"
  - question: "既然代理节点在海外，为什么国内域名还要配置国内 DNS（nameserver）？"
    answer: "国内主流网站与视频 CDN 高度依赖本地运营商 DNS（EDNS/就近调度）返回距离你最近的国内服务器 IP；如果全部交给海外 8.8.8.8 解析，国内网站反而可能被分配到跨省甚至海外的慢速服务器。"
---

## 核心结论

> **研究结论**：在现代代理架构中，**DNS 是决定分流是否准确、首屏是否秒开以及隐私是否泄漏的总开关**。最稳妥的工程实践是：**国内域名走国内加密 DNS（DoH/DoT）就近解析，海外域名交由远程代理节点（或 Fake-IP 机制）处理，严禁将海外未分流域名直接裸露发送至本地运营商默认 UDP 53 端口**。

很多用户在排查网络问题时，习惯把注意力全部放在“节点延迟高不高”上，却忽略了一个更底层的事实：**在建立任何 TCP/UDP 连接之前，设备必须先完成 DNS 域名解析**。如果 DNS 这一步走错了路，后面即使接上再贵的 [IEPL 专线](/technology/iepl-vs-iplc-architecture/)也会出现网页打不开、国内网站变慢甚至隐私泄漏。

---

## 一、传统明文 DNS 的三大隐患

在未配置代理 DNS 接管的默认网络环境下，操作系统会把所有域名请求以明文 UDP（53 端口）发往路由器或运营商分配的本地 DNS：
1. **解析污染与劫持**：海外特定域名在明文 53 端口上极易收到伪造的错误 IP 响应；
2. **CDN 调度失真**：如果你身在国内却把“国内域名”发给了海外 `8.8.8.8` 解析，国内视频与网盘可能会被调度到极慢的远端边缘节点；反之把“海外流媒体域名”用国内 DNS 解析，又可能被分配到离你海外落地节点十万八千里的 CDN；
3. **DNS 泄漏风险**：即便流量本身走了代理隧道，但如果 DNS 查询仍悄悄走本地网卡明文发出，本地网络即可直接获知你正在访问的所有目标域名。

---

## 二、加密 DNS 协议：DoH、DoT 与 DoQ

为了防止本地到 DNS 服务器之间的查询被窃听或篡改，现代系统普遍采用加密 DNS：
- **DoT（DNS over TLS，853 端口）**：在标准 DNS 外层包裹 TLS 加密，特征相对独立（853 端口）；
- **DoH（DNS over HTTPS，443 端口）**：将 DNS 查询封装在标准 HTTPS 请求中（如 `https://dns.alidns.com/dns-query` 或 `https://1.1.1.1/dns-query`），与普通网页流量完全混在一起，抗干扰能力与穿透性最强；
- **DoQ（DNS over QUIC）**：基于 QUIC，减少握手耗时，但部分受限网络会阻断 UDP。

在代理客户端的 `dns` 配置块中，常见组合是：
- **`default-nameserver`**：填写纯 IP 格式的 DNS（如 `223.5.5.5`、`119.29.29.29`），专门用于引导解析 DoH 域名本身（解决“鸡生蛋”问题）；
- **`nameserver`**：配置国内加密 DoH（如阿里、腾讯 DoH）处理国内直连域名；
- **`fallback` / `proxy-server-nameserver`**：配合远程代理隧道使用海外可信 DoH（如 Cloudflare / Google DoH）处理海外域名与节点自身域名。

---

## 三、Redir-Host 与 Fake-IP 两种工作模式对比

在 Clash/[Mihomo](/clients/clash-mihomo-configuration-guide/) 与 sing-box 等现代客户端中，接管本地设备 DNS 请求主要有两种模式：

| 对比维度 | Redir-Host（真实 IP 重定向） | Fake-IP（虚拟 IP 映射，推荐默认） |
| :--- | :--- | :--- |
| **本地返回给浏览器的 IP** | 真实的公网解析 IP | 保留测试网段假 IP（`198.18.0.0/16`） |
| **分流判断耗时** | 必须先等真实 DNS 解析出 IP 才能匹配 `IP-CIDR` 规则 | **0ms 等待**，本地内存维护“假 IP ↔ 域名”映射表 |
| **海外解析速度** | 易受本地远程 DNS 往返延迟拖慢 | **极快**，直接把原始域名透传给境外落地服务器去解析 |
| **防 DNS 泄漏能力** | 若配置不当，部分规则可能触发本地预解析泄漏 | **天然防泄漏**，海外域名根本不在本地执行真实解析 |
| **局域网/特殊软件兼容性** | 极佳（返回真实 IP） | 需把内网域名、部分游戏域名加入 `fake-ip-filter` |

### Fake-IP 到底省掉了哪一步？

在传统 `Redir-Host` 模式下，当你的浏览器想访问 `github.com`，客户端先向远程 DNS 查询 IP（耗时 1 个跨境 RTT），拿到 IP 后再匹配[分流规则](/knowledge/routing/)，最后再通过代理连接去访问（落地节点可能还要再查一次）。而在 `Fake-IP` 模式下，内核直接秒回一个 `198.18.0.42`，浏览器立刻拿着这个假 IP 发起连接；内核收到发往 `198.18.0.42` 的流量后，查表还原出 `github.com` 域名并直接送进代理隧道——**不仅省去了本地一轮跨境 DNS 等待，还让境外落地机房用自己本地最快的 DNS 就近命中目标 CDN**。

---

## 四、如何检测与排查 DNS 泄漏？

1. **使用专业检测页面验证**：开启代理并保持在 `Rule` 模式下，访问 `browserleaks.com/dns` 或 `ipleak.net`，观察页面列出的 DNS 服务器归属地。
   - **正常表现**：列出的 DNS 服务器应当全部位于海外（例如与你的落地节点同地区，或 Cloudflare/Google 公共出口），**不应出现任何中国大陆本地运营商（电信/联通/移动）的 DNS IP**；
2. **排查 Windows 系统的“多宿主智能名称解析（SMHNR）”**：Windows 10/11 默认会同时向所有网卡发送 DNS 请求并采纳最快返回的结果。如果开启了 [TUN 模式](/knowledge/tun-mode-virtual-nic-principles/)仍检测到本地 DNS 泄漏，需确保代理客户端已启用严格的 DNS 劫持（`hijack-dns`）并关闭浏览器自身的异步独立 DoH 开关（以免绕过系统代理）。
3. **处理 Fake-IP 下的内网访问失败**：如果开启 Fake-IP 后无法打开公司内网 OA 或家里 NAS 的本地域名，只需在客户端覆写配置中把对应域名后缀（如 `+.corp.local`、`+.lan`）添加到 `fake-ip-filter` 列表中即可恢复直连。
4. **防范 IPv6 DNS 泄漏与双栈干扰**：在部分开启了原生 IPv6 的家庭或校园宽带下，如果代理客户端未关闭或接管 IPv6 DNS 查询，系统可能会跳过代理网卡直接通过 IPv6 DNS 服务器发起明文解析。建议在客户端配置中显式开启 `ipv6` 控制开关（或同步劫持 IPv6 DNS 53 端口），确保双栈环境下依然没有泄漏缝隙。
5. **警惕浏览器内置“安全 DNS”覆盖客户端分流**：Chrome、Edge 等现代浏览器默认可能开启“使用安全 DNS（DoH）”。一旦浏览器直接向内置的 DoH 服务商发起加密请求，如果该 DoH 域名恰好走了直连或绕过了客户端的 Fake-IP 接管，就会导致客户端的域名分流规则大面积失效（所有网页都变成纯 IP 连接，规则只能靠最后的 `GEOIP` 兜底）。因此，在使用 Mihomo 或 [sing-box](/clients/sing-box-universal-client-guide/) 接管全系统 DNS 时，建议**关闭浏览器自带的独立安全 DNS**，统一交由代理内核调度解析。

---

## 五、常见问题（FAQ）

- **Q1：什么是 DNS 泄漏（DNS Leak），为什么必须防范？**
  DNS 泄漏是指你在开启代理访问海外网站时，浏览器或操作系统却把“你要访问哪个域名”的查询请求明文发给了本地国内运营商的 DNS 服务器。这不仅会导致解析结果被污染或调度到错误节点，还会暴露你的真实访问意图。
- **Q2：Fake-IP 模式下电脑里显示的 IP 都是 198.18.x.x，这正常吗？**
  完全正常。198.18.0.0/15 是 IANA 专门保留用于基准测试的网段。Fake-IP 通过在本地瞬间返回一个虚假 IP，让客户端无需等待远程真实 DNS 结果就能直接把域名交给代理节点处理，能明显加快网页打开速度。
- **Q3：为什么有些公司内网或局域网 NAS 在 Fake-IP 模式下无法访问？**
  如果局域网或内网域名未加入 fake-ip-filter 排除列表，代理内核会错误地给内网地址也分配一个 198.18.x.x 假 IP。把内网后缀（如 *.local、*.lan 或公司内网域名）加入 fake-ip-filter 即可解决。
- **Q4：既然代理节点在海外，为什么国内域名还要配置国内 DNS（nameserver）？**
  国内主流网站与视频 CDN 高度依赖本地运营商 DNS（EDNS/就近调度）返回距离你最近的国内服务器 IP；如果全部交给海外 8.8.8.8 解析，国内网站反而可能被分配到跨省甚至海外的慢速服务器。

---

## 六、总结与延伸阅读

DNS 是整个代理分流链条的第一道关口。理解国内与海外分域解析的必要性，合理利用 `Fake-IP` 消除跨境解析等待，并定期检查是否存在本地 UDP 53 或 IPv6 DNS 泄漏，就能解决绝大多数“网页打开前卡顿数秒”与“流媒体/AI 服务误判地区”的疑难杂症。建议进一步结合本站的 TUN 模式与分流路由规则专题，构建完整的本地端到端防泄漏体系。

此外，在多人共享的家庭软路由或 OpenWrt 网关环境中，还应注意避免局域网内其他智能设备（如电视盒子或手机 App）硬编码写死国内公共 DNS（如直接向 `223.5.5.5:53` 发包），通过网关层开启 53 端口透明 DNS 劫持并统一交由代理内核分流，可以彻底消除终端硬件自带逻辑导致的隐性解析偏差，同时保障局域网全部终端在访问海外流媒体和科研站点时保持一致的地区解析准确性，避免出现手机端正常而电视端或命令行端泄漏的割裂现象，从而全面提升家庭与办公网络的稳定性。
