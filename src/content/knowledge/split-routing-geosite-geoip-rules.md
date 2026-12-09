---
title: "代理分流路由规则原理：GeoSite、GeoIP 匹配优先级与 no-resolve 避坑指南"
description: "解析 Clash/Mihomo 与 sing-box 分流引擎的规则自上而下匹配机制，解释 GeoSite、IP-CIDR 与 Rule-Set 的工作差异，并说明为何忽略 no-resolve 会引发 DNS 泄漏。"
slug: "split-routing-geosite-geoip-rules"
category: "knowledge"
subTopic: "routing"
articleType: "knowledge"
primaryKeyword: "分流路由"
secondaryKeywords:
  - "GeoSite"
  - "GeoIP"
  - "no-resolve"
  - "规则配置"
longTailKeywords:
  - "Clash分流规则IP-CIDR为什么要加no-resolve"
  - "GeoSite和Rule-Set有什么区别"
  - "为什么配置了国内直连规则还是走了代理"
searchIntent: "掌握现代代理客户端分流规则的匹配顺序与底层触发逻辑，写出高效且不泄漏的自定义分流策略。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "分流路由"
  - "GeoSite"
  - "GeoIP"
  - "规则引擎"
draft: false
featured: false
reviewStatus: "verified"
relatedArticles:
  - "knowledge/dns-doh-fakeip-leak-prevention"
  - "knowledge/tun-mode-virtual-nic-principles"
  - "clients/clash-mihomo-configuration-guide"
  - "technology/traffic-multiplier-billing-model"
sources:
  - title: "Mihomo Official Wiki: Rules & Rule Providers"
    url: "https://wiki.metacubex.one/config/rules/"
    note: "Mihomo 规则匹配顺序、Rule-Set 外部规则集与 no-resolve 参数说明"
  - title: "sing-box Route Rule & Rule Set Documentation"
    url: "https://sing-box.sagernet.org/configuration/route/rule/"
    note: "sing-box 路由规则引擎与二进制 SRS 规则集设计规范"
faqs:
  - question: "分流规则是按“最精确匹配”还是按“从上到下的顺序”生效？"
    answer: "在 Clash/Mihomo 与 sing-box 中，规则列表严格遵循“自上而下（Top-to-Bottom）首次命中即停止”的原则。因此具体域名的自定义规则必须写在宽泛的 GEOIP 或 MATCH 兜底规则之前，否则永远不会被触发。"
  - question: "为什么把规则里的 IP-CIDR 删掉或没加 no-resolve 后，海外软件变慢了？"
    answer: "因为如果域名在前序 DOMAIN 规则中没命中，一旦引擎走到不带 no-resolve 的 IP-CIDR 或 GEOIP 规则时，客户端就必须先在本地执行一次真实 DNS 解析拿到 IP 才能比对网段，这不仅多出一次跨境解析延迟，还可能直接造成本地 DNS 泄漏。"
  - question: "GeoSite 数据库和现代 Rule-Set（MRS/SRS）有什么区别？"
    answer: "早期 GeoSite 是一个包含全网成千上万域名的庞大单一文件，加载慢且内存占用高；现代 Mihomo 的 MRS 与 sing-box 的 SRS 支持按需拆分成轻量的二进制规则集（Rule-Set），内存占用更低、匹配速度更快且便于局部更新。"
  - question: "MATCH 规则放在第一行会发生什么？"
    answer: "MATCH（或 FINAL）是无条件兜底规则，如果误放到规则列表第一行，所有流量会直接命中它并跳出匹配，后面的所有直连或流媒体分流规则都会彻底失效。"
---

## 核心结论

> **研究结论**：高效的分流路由核心在于**“域名规则优先拦截、IP 规则靠后兜底、合理使用 `no-resolve` 避免触发无谓的本地 DNS 解析”**。规则列表严格按**自上而下**顺序执行，一旦命中立即终止后续比对。

如果说专线与协议决定了“路有多宽、车有多稳”，那么**分流路由（Split Routing）**决定的就是“每一辆车该上哪条路”。没有合理的[分流规则](/knowledge/routing/)，访问国内网盘会浪费宝贵的专线流量，而访问流媒体或 AI 服务又可能因为走错了地区节点而触发风控。

---

## 一、规则引擎的“自上而下”执行逻辑

在 Clash/[Mihomo](/clients/clash-mihomo-configuration-guide/) 配置文件的 `rules:` 区块（或 sing-box 的 `route.rules`）中，客户端在收到每一个新连接请求时，都会从第 1 条规则开始逐行向下比对，**一旦某一条规则条件成立，立刻停止向下检查**，并将该连接交给对应的策略组（如 `DIRECT`、`Proxy`、`AI`、`Media`）。

因此，一套健康的规则编排必须遵循“**由精细到宽泛、由域名到 IP**”的金字塔顺序：

1. **第 1 层：局域网与进程级直连规则**（如 `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`、`PROCESS-NAME`）——保证内网设备和特定本地下载工具直接放行；
2. **第 2 层：明确阻断规则（REJECT）**——拦截恶意追踪域名或已知广告域名；
3. **第 3 层：高优先级业务精细域名规则**（如 `DOMAIN-SUFFIX,openai.com,AI-Group`、`RULE-SET,netflix,Streaming`）——把 AI、流媒体精准导向特定落地地区或低倍率节点；
4. **第 4 层：常见海内外域名规则（GeoSite / Rule-Set）**——利用 `geosite:cn` 直连国内常见站点，利用 `geosite:geolocation-!cn` 代理已知海外站点；
5. **第 5 层：IP 归属地兜底规则**（如 `GEOIP,CN,DIRECT`）——处理前面域名规则未覆盖到的纯 IP 直连请求或冷门域名；
6. **第 6 层：最终兜底规则（`MATCH`）**——以上全未命中时默认走代理或直连（通常为 `MATCH,Proxy`）。

---

## 二、常用规则类型与性能差异

| 规则类型 | 匹配对象 | 是否依赖本地 DNS 解析 | 典型用途 |
| :--- | :--- | :--- | :--- |
| **`DOMAIN` / `DOMAIN-SUFFIX`** | 完整域名 / 域名后缀 | **不需要**（直接读 SNI 或 Host） | 精准分流特定网站（最快、最省资源） |
| **`DOMAIN-KEYWORD`** | 域名关键字 | 不需要 | 匹配某一类固定前缀/词根域名（慎用以免误伤） |
| **`RULE-SET` (MRS / SRS)** | 外部二进制规则集 | 视内部规则而定 | 替代臃肿的全量 GeoSite，低内存极速匹配 |
| **`IP-CIDR` / `GEOIP`** | 目标 IPv4/IPv6 网段 | **默认需要**（除非加 `no-resolve`） | 处理纯 IP 连接与最终地域归属兜底 |
| **`PROCESS-NAME`** | 本地发起请求的进程名 | 不需要 | 让特定下载软件（如迅雷、BT 客户端）强制直连 |

---

## 三、关键细节：为什么 `IP-CIDR` 后常看到 `no-resolve`？

这是新手阅读配置文件时最常见、也最容易误删的一个参数。

假设你的规则里有一条 `IP-CIDR,104.16.0.0/12,Proxy`，且**没有加 `no-resolve`**：
1. 当你访问一个**域名请求**（例如 `example-unknown.com`）且它前面没命中任何域名规则，继续往下走到了这条 `IP-CIDR` 规则；
2. 为了判断 `example-unknown.com` 到底属不属于 `104.16.0.0/12`，代理内核被迫暂停匹配，**立刻向本地 DNS 发起一次真实域名解析**；
3. 在 `Fake-IP` 模式下，这种“被迫本地解析”不仅会破坏零等待体验，如果本地 DNS 配置不够严谨，还会直接把本来应该交给远程节点解析的海外域名暴露给本地网络！

而加上 **`no-resolve`** 参数后：
- 如果当前请求本来就是以**纯 IP 形式**发起的（例如某些游戏或 P2P 软件直接连 `104.16.1.1`），规则正常生效匹配；
- 如果当前请求是**域名形式**，遇到带 `no-resolve` 的 IP 规则时引擎会**直接跳过而不触发本地 [DNS 解析](/knowledge/dns-doh-fakeip-leak-prevention/)**，继续往下走，直到把域名完整交给最终的远程代理节点去解析！

**结论**：除了最后几行必须依赖 IP 归属地做最终兜底的 `GEOIP,CN,DIRECT`（不加 `no-resolve` 以便识别未知冷门国内域名）外，**前面所有的自定义 `IP-CIDR` 规则都应当加上 `no-resolve`**。

---

## 四、实用避坑与维护建议

1. **谨慎使用 `DOMAIN-KEYWORD`**：例如写了一条 `DOMAIN-KEYWORD,google,Proxy`，虽然能匹配 Google 服务，但也可能误伤包含 `google` 字符的国内开发镜像站或统计脚本；优先使用精确的 `DOMAIN-SUFFIX`；
2. **定期更新规则集而非手动维护几千条域名**：主流开源项目维护的 `Rule-Set`（如 MetaCubeX / Loyalsoldier / [sing-box](/clients/sing-box-universal-client-guide/) 官方规则集）会自动追踪海内外域名变化，只需在客户端开启每周自动更新即可；
3. **利用策略组省流**：结合本站“流量倍率”专题的分析，可以在分流规则中把视频网站（`YouTube`、`Netflix`）或大型系统更新域名单独指向 `0.5x–1x` 低倍率节点组，把 AI 与开发站点指向高质量专线组。
4. **善用客户端连接日志定位误匹配**：当不确定某一个 App 或网页究竟走了直连还是代理时，不要盲猜，直接打开客户端的 **连接（Connections）** 实时面板，在搜索框输入目标域名即可看到当前连接命中的具体那一行规则（Rule）与实际出站策略组（Chain），这是调试分流规则最高效的手段。
5. **警惕“国内 CDN 海外节点”与“海外网站国内镜像”引发的规则冲突**：
   部分跨国科技公司同时维护着国内加速节点与海外主站，或者某些热门开源文档域名（如部分开发者文档）背后混合使用了全球 CDN。如果发现某个网站明明在 `Proxy` 规则里却打开异常缓慢，或者国内软件更新反而走了代理流量，可在 Connections 面板中查看实际连接的远端 IP 归属，并通过 `DOMAIN` 精确规则单独覆盖该子域名（将其置顶于规则列表最前端）。
6. **避免盲目堆砌上万条冗长规则**：
   现代客户端每建立一次新连接都要遍历规则列表。与其手动复制来源不明、动辄数万行的文本规则集，不如精简保留核心业务分流规则 + 官方维护的二进制 `MRS/SRS` 规则集，既能大幅降低内存占用，又能显著缩短首包匹配延迟。

---

## 五、常见问题（FAQ）

- **Q1：分流规则是按“最精确匹配”还是按“从上而下的顺序”生效？**
  在 Clash/Mihomo 与 sing-box 中，规则列表严格遵循“自上而下（Top-to-Bottom）首次命中即停止”的原则。因此具体域名的自定义规则必须写在宽泛的 GEOIP 或 MATCH 兜底规则之前，否则永远不会被触发。
- **Q2：为什么把规则里的 IP-CIDR 删掉或没加 no-resolve 后，海外软件变慢了？**
  因为如果域名在前序 DOMAIN 规则中没命中，一旦引擎走到不带 no-resolve 的 IP-CIDR 或 GEOIP 规则时，客户端就必须先在本地执行一次真实 DNS 解析拿到 IP 才能比对网段，这不仅多出一次跨境解析延迟，还可能直接造成本地 DNS 泄漏。
- **Q3：GeoSite 数据库和现代 Rule-Set（MRS/SRS）有什么区别？**
  早期 GeoSite 是一个包含全网成千上万域名的庞大单一文件，加载慢且内存占用高；现代 Mihomo 的 MRS 与 sing-box 的 SRS 支持按需拆分成轻量的二进制规则集（Rule-Set），内存占用更低、匹配速度更快且便于局部更新。
- **Q4：MATCH 规则放在第一行会发生什么？**
  MATCH（或 FINAL）是无条件兜底规则，如果误放到规则列表第一行，所有流量会直接命中它并跳出匹配，后面的所有直连或流媒体分流规则都会彻底失效。

---

## 六、总结与延伸阅读

分流路由的本质是用极低的计算成本实现“精准匹配、按需走线”。理解自上而下的匹配顺序、`Rule-Set` 的轻量化优势、`no-resolve` 对防 DNS 泄漏的保护作用，以及利用 Connections 面板实时验证命中路径，你就能真正掌控客户端的每一条流量走向，并在保证速度的同时最大化节省高倍率专线流量。

在长期维护个人配置时，建议将自己常用的自定义规则（如 AI 工具专属策略组、公司内网直连后缀与低倍率大流量视频规则）单独抽离为全局覆写脚本，与机场订阅本身解耦。这样无论日后更换哪家机场服务商或重新拉取订阅，整套成熟的分流习惯都能立即生效，无需每次重复修改规则列表；同时也建议每季度核对一次 GeoSite 与 Rule-Set 规则集版本，确保新增的海外开发域名或国内服务网段能够及时被准确归类，同时配合客户端日志定期清理已经失效或冗余的历史自定义条目，保持规则引擎轻量高效，兼顾低内存占用、高命中率与极速首包响应，让每一条网络请求都精准走线。
