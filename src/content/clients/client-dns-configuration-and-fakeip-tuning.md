---
title: "客户端 DNS 配置实战：Fake-IP、Redir-Host 与分流防泄漏"
description: "深入对比代理客户端中 Fake-IP 与 Redir-Host 两种 DNS 增强模式的工作原理、延迟表现、局域网设备兼容性，以及防止 DNS 泄漏的实战配置结构。"
slug: "client-dns-configuration-and-fakeip-tuning"
category: "clients"
subTopic: "configuration"
articleType: "client"
primaryKeyword: "客户端DNS与Fake-IP配置"
secondaryKeywords:
  - "Fake-IP与Redir-Host区别"
  - "客户端防DNS泄漏"
  - "nameserver与fallback配置"
longTailKeywords:
  - "Clash开启Fake-IP有什么优缺点"
  - "198.18.0.1是怎么回事"
  - "Fake-IP模式下内网域名打不开怎么办"
  - "客户端DNS怎么配置才能国内外分流不卡顿"
searchIntent: "彻底搞懂代理客户端内部 DNS 模块的运作逻辑，合理在 Fake-IP 与 Redir-Host 之间做选择，并解决配置不当引起的网页延迟高或内网域名解析失败。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "客户端配置"
  - "DNS"
  - "Fake-IP"
  - "防泄漏"
relatedArticles:
  - "knowledge/dns-doh-fakeip-leak-prevention"
  - "knowledge/dns-security-and-privacy-protection"
  - "clients/proxy-client-rule-configuration-basics"
  - "clients/yaml-and-json-client-profile-structure"
faqs:
  - question: "打开终端 ping 一个域名时，为什么返回的是 `198.18.0.12` 这样奇怪的 IP？是不是中毒了？"
    answer: "不是中毒，这正是代理客户端开启了 `Fake-IP` 模式后的标准正常现象。`198.18.0.0/15` 是专门保留给网络基准测试使用的地址段，客户端在本地瞬间分配一个虚假占位 IP 给操作系统，同时在后台把真实域名映射记录下来直接交由节点解析，从而省去本地等待真实 DNS 响应的耗时。"
  - question: "Fake-IP 模式既然更快更防泄漏，为什么有时候公司内网或某些局域网硬件 App 会打不开？"
    answer: "部分专有软件或局域网设备管理客户端会在请求前检查真实 IP 范围，或者要求直连本地路由器内部私有域名（如 `.local`、`router.asus.com`）。如果这些域名没有加入 `fake-ip-filter` 跳过列表，被分配了 `198.18.x.x` 假 IP 后就可能出错。把内网和特定排除域名写进 `fake-ip-filter` 即可解决。"
  - question: "Redir-Host 模式和 Fake-IP 模式在安全性与速度上该如何取舍？"
    answer: "Fake-IP 在浏览器/App 日常使用中响应更快（零本地 DNS 等待）、防泄漏极强且能配合规则减少国内额外查询；Redir-Host 则向真实 DNS 拿回真实 IP，方便调试路由追踪（`traceroute` / `ping` 看真实延迟）以及兼容极其挑剔的本地内网/游戏联机工具。日常主力推荐 Fake-IP 配合完善的 filter，排障与特定联机可切换 Redir-Host。"
  - question: "配置 `nameserver` 和 `fallback` 时，为什么有时候国内视频或网盘反而变卡了？"
    answer: "如果直接把海外 DNS 写进主力 `nameserver`，或者没有配合 `nameserver-policy` 为国内域名指定国内递归 DNS，客户端就可能把本该就近调度的国内域名发往海外去解析，拿到一个远在海外或跨运营商的 CDN 节点 IP，结果导致看国内视频绕大圈子变卡。"
sources:
  - title: "Mihomo DNS Configuration Specification"
    url: "https://wiki.metacubex.one/config/dns/"
    note: "Mihomo 内核 DNS、Fake-IP 与 nameserver-policy 配置参考"
  - title: "RFC 2544: Benchmarking Methodology for Network Interconnect Devices"
    url: "https://datatracker.ietf.org/doc/html/rfc2544"
    note: "198.18.0.0/15 基准测试保留地址段来源"
reviewStatus: "verified"
---

## 首屏核心结论

**客户端配置的成败，一半看分流规则，另一半全看 DNS 配置是否严密**。如果说 [规则与策略组](/clients/proxy-client-rule-configuration-basics/) 决定了数据包走哪条路，那么 DNS 模块就决定了客户端“先查谁的地址、把请求发给国内还是海外解析、以及会不会在解析阶段就发生泄漏或 CDN 绕路”。现代内核主流提供 **Fake-IP（零等待虚拟映射）** 与 **Redir-Host（真实解析转发）** 两种模式：日常推荐开启 `Fake-IP` 并配置好 `fake-ip-filter` 排除内网与特殊应用域名，兼顾极速首包响应与防泄漏；调试真实链路或遇严格内网工具冲突时，则按需切换至 `Redir-Host`。

---

## 一、为什么代理客户端需要内置独立的 DNS 模块？

很多人刚接触客户端配置时会困惑：“我的电脑系统里不是已经填了 DNS 了吗，为什么客户端配置文件里还要写一整段 `dns:` 配置？”原因在于传统操作系统直接发包面临两大难题：
1. **本地明文解析无法获得海外准确结果且易污染**：如果系统直接向宽带运营商发 UDP 53 查询，拿到被污染的假 IP 后再交给代理节点，节点照着假 IP 连过去照样打不开；有关底层机理可阅读 [DNS 安全与隐私保护](/knowledge/dns-security-and-privacy-protection/)；
2. **规则分流时序冲突**：当浏览器通过 [TUN 虚拟网卡模式](/knowledge/tun-mode-virtual-nic-principles/) 发起请求时，操作系统在发起连接前**必须先问 DNS 要一个 IP**，拿到 IP 后才会构造 TCP/UDP 数据包送进虚拟网卡——如果此时客户端不知道原始域名只看到一个 IP，所有基于 `DOMAIN-SUFFIX` 的精细域名规则就会瞬间失效！客户端内置 DNS 正是为了截获并掌控这一步域名信息而存在。

---

## 二、Fake-IP 与 Redir-Host 两种模式深度对比

![客户端 Fake-IP 与 Redir-Host 分流机制](/images/topics/configuration/client-dns-configuration-and-fakeip-tuning-1.svg)
*图 1：Redir-Host 真实解析与 Fake-IP 瞬间返回 198.18.0.0/15 虚拟地址的流程对比（技术原理示意）*

| 对比维度 | Redir-Host 模式 | Fake-IP 模式（推荐日常主力） |
| :--- | :--- | :--- |
| **本地返回给系统的 IP** | 通过 DNS 查到的真实目标 IP | 本地立即分配一个 `198.18.0.0/15` 保留段虚假 IP |
| **首包延迟表现** | 需等待本地/加密 DNS 至少往返一次后才开始建连 | **零本地 DNS 等待**，系统拿到假 IP 后立刻发起建连，由远端节点同步解析 |
| **域名规则命中率** | 客户端通过缓存反查表还原域名，偶有 TTL 过期或共用 IP 串号 | 客户端内存维护精确 `Fake-IP <-> 域名` 一一映射，**域名还原 100% 准确** |
| **DNS 泄漏风险** | 若配置不当易把海外域名发给本地 `nameserver` | 极低，直连域名按需跳过或走本地解析，代理域名完全在远端节点侧解析 |
| **`ping` / `traceroute` 调试** | 可直接看到真实目标服务器 IP 与 RTT | 终端 `ping` 仅返回 `198.18.x.x` 本地响应（不代表真实远端延迟） |
| **特殊内网/联机软件兼容性** | 极佳 | 需将局域网、认证页与联机检测域名加入 `fake-ip-filter` 白名单 |

---

## 三、核心字段解析：`nameserver`、`fallback` 与 `nameserver-policy`

翻看现代桌面端（如 [Clash Verge Rev](/clients/clash-verge-rev-desktop-guide/)）底层使用的 YAML 配置时，DNS 区块最关键的几个字段分工如下：

![DNS nameserver 与 nameserver-policy 分流架构](/images/topics/configuration/client-dns-configuration-and-fakeip-tuning-2.svg)
*图 2：nameserver-policy 按域名直连国内 DoH 与海外代理 DNS 分流解析架构（技术原理示意）*

1. **`default-nameserver`（引导解析器）**：专门用来解析你下面填写的 DoH/DoT 域名地址本身的 IP（例如把 `dns.alidns.com` 先解成 IP），**这里只能填纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`），千万不要填域名，否则陷入“先有鸡还是先有蛋”的死循环；
2. **`nameserver`（默认 DNS 组）**：存放国内高信誉加密 DNS（如阿里 DoH、腾讯 DNSPod DoH），用于处理绝大多数常规与国内直连域名，保证国内网站与视频 CDN 就近调度不绕路；
3. **`nameserver-policy`（按域名精确指派 DNS）**：现代内核极力推荐的精细化控制字段！可以直接写明 `geosite:cn: ['https://223.5.5.5/dns-query']`，而海外或代理相关解析则交由 `proxy-server-nameserver` 或代理通道下的加密 DNS 处理；
4. **`proxy-server-nameserver`（节点域名专用解析）**：专门用来解析你订阅列表里服务器节点自身的域名，确保客户端在“还没连上节点之前”能用国内稳定 DNS 先顺利连上节点入口。

---

## 四、防泄漏实战清单与常见故障修复

要确保配置真正做到“国内秒开、海外精准、绝不泄漏”，可以按照 [客户端 DNS 防泄漏原理](/knowledge/dns-doh-fakeip-leak-prevention/) 对照以下四项检查：

![防泄漏检查与 fake-ip-filter 排除配置](/images/topics/configuration/client-dns-configuration-and-fakeip-tuning-3.svg)
*图 3：DNS 防泄漏检查点、IPv6 DNS 接管与 fake-ip-filter 白名单配置（技术原理示意）*

| 常见故障现象 | 背后真实原因 | 对应修复配置动作 |
| :--- | :--- | :--- |
| **开启 Fake-IP 后，公司 OA 内网、打印机或酒店认证页打不开** | 私有内网后缀或时间同步/认证探测域名被强行发了 `198.18.x.x` | 在 `fake-ip-filter` 中加入 `*.lan`、`*.local`、`time.*.com`、`+.msftconnecttest.com` 及公司内网后缀 |
| **明明开着代理，在线 DNS Leak 检测页却出现国内运营商 IP** | 1. 浏览器自己开了内置安全 DNS 绕过客户端；2. 系统 IPv6 DNS 通道泄漏 | 关闭浏览器独立 DoH 让客户端统一接管；检查配置是否同时接管或禁用了未代理的 IPv6 DNS |
| **国内网盘下载或视频加载变慢，显示连到异地节点** | 没有为国内域名指定国内 `nameserver`，或误把海外 DNS 设为全局唯一解析 | 配置 `nameserver-policy` 强制 `geosite:cn` 走 `223.5.5.5` 等国内加密解析，保留 ECS 就近调度 |
| **部分命令行工具报证书或解析超时** | 终端环境变量未走系统代理，且未开启客户端的 TUN 模式接管 | 在命令行工具使用场景下开启 TUN 虚拟网卡模式，或核对终端代理端口监听状态 |

### 日常配置维护两条经验原则
- **不要往 `nameserver` 里一口气塞七八个世界各地的 DNS**：并发向太多服务器发请求并不会让网速变快，反而容易把局部极慢的超时错误拉进统计，精选 2 个响应极快的国内 DoH + 1–2 个海外加密 DNS 即可；
- **善用本地覆写（Override）保存你的 `fake-ip-filter` 清单**：把好不容易调试通畅的 `dns:` 区块与白名单保存在独立覆写规则里（详见 [远程规则集与本地覆写配置](/clients/rule-provider-and-override-automation/)），以后无论怎么更换或更新订阅，都能保持一致稳定的解析行为。

### 五、一套可直接参考的均衡型 DNS 配置模板解析

在实际桌面端与移动端配置文件中，下面这套围绕 **Fake-IP + nameserver-policy** 构建的结构兼顾了国内秒开、海外防泄漏与内网设备兼容性：

~~~yaml
dns:
  enable: true
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.msftconnecttest.com"
    - "time.*.com"
    - "ntp.*.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://223.5.5.5/dns-query
    - https://doh.pub/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://223.5.5.5/dns-query
      - https://doh.pub/dns-query
  nameserver:
    - https://1.1.1.1/dns-query
    - https://dns.google/dns-query
~~~

这套配置背后的核心设计逻辑分为四层：
1. **用 default-nameserver 解开引导死锁**：仅填写国内高可用纯 IP，专门用来在启动最初几毫秒把加密域名解析出来；
2. **用 proxy-server-nameserver 保护节点入口域名**：防止节点域名自身因为走错海外解析而拿不到国内最近入口 IP；
3. **用 nameserver-policy 精准守住国内直连流量**：所有命中国内常用域名集合（geosite:cn）与局域网后缀的请求，直接交由阿里与腾讯 DoH 在本地安全高速解析，确保国内网盘、视频与办公系统依然命中距离你最近的同省 CDN 缓存；
4. **其余未命中流量统一走 Fake-IP 与海外加密 DNS**：结合 rules 中的代理策略，彻底杜绝海外域名通过本地明文 UDP 53 泄漏给接入商。

在日常调试过程中，如果发现家里的智能家居 App、NAS 本地发现工具或者某些校园网认证客户端在开启 Fake-IP 后突然找不到设备，不需要急着彻底关掉 Fake-IP——只需先查看客户端日志里刚刚被解析成 198.18.x.x 的那个私有或设备发现域名，把它追加到 fake-ip-filter 列表中即可精准放行。同样地，对于需要运行微信语音、在线游戏联机等依赖 STUN/NAT 探测的桌面软件，将对应的 STUN 检测域名列入过滤清单，往往能立刻恢复正常连通。

### 六、多网络环境切换下的 DNS 缓存清理与排障清单

很多用户反映“我已经按照教程改好了 Fake-IP 过滤列表或者换了新的 DoH 服务器，为什么重启客户端后网页还是照样打不开或还是解析出旧结果？”这通常不是配置文件没生效，而是**操作系统与浏览器自带的多级 DNS 缓存尚未过期刷新**：

| 缓存层级 | 常见滞留表现 | 快速刷新清理操作 |
| :--- | :--- | :--- |
| **浏览器内部 Socket 与 DNS 缓存** | 客户端已切换规则，但当前标签页依旧反复连向旧 IP | Chrome/Edge 地址栏输入对应内置网络页清除主机缓存与套接字池，或直接重开无痕窗口对照 |
| **Windows / macOS 系统 DNS 缓存** | 终端命令行与桌面客户端仍沿用几分钟前的旧解析记录 | Windows 执行 ipconfig /flushdns；macOS 执行 dscacheutil 与 mDNSResponder 重载命令 |
| **系统网络适配器默认设置冲突** | 退出代理客户端后，本机上不了网，提示 DNS 服务器未响应 | 检查网卡属性里的首选 DNS 是否被异常锁定为旧软件的本地回环地址，恢复“自动获取”或合法公共 IP |

此外，在公司内网（使用企业内部私有域名后缀如 .corp 或 .internal）与家里宽带之间频繁切换办公笔记本时，最稳妥的配置方式就是提前把公司内网域名后缀统一写入 nameserver-policy 并指定指向公司内网网关 DNS（或通过 fallback-filter / fake-ip-filter 放行直连），这样每次连上公司内网或企业 VPN 时，内网 OA 与代码仓库就能无缝直达，而不会因为被送去外部公共 DoH 而提示域名不存在。

### 七、DNS 加密协议选型与不同客户端内核差异对照
在配置客户端 DNS 时，不同加密传输协议对服务端兼容性与本地网络穿透能力各有侧重，可按实际网络环境灵活搭配：

| DNS 传输写法示例 | 所属协议 | 优点与适用条件 | 潜在兼容性注意 |
| :--- | :--- | :--- | :--- |
| **https://223.5.5.5/dns-query** | DoH (HTTPS/443) | 走通用 HTTPS 端口，抗屏蔽与穿透能力极强 | 首次连接需解析域名自身，须配合 default-nameserver |
| **tls://dns.alidns.com:853** | DoT (TLS/853) | 协议头部更精简，少一层 HTTP 封装开销 | 个别严格企业内网可能会阻断 853 出站端口 |
| **quic://dns.adguard-dns.com** | DoQ (QUIC/853) | 基于 UDP QUIC，弱网丢包下握手更快 | 依赖本地网络对 UDP 853 转发的友好度，阻塞环境建议退回 DoH |
| **system / dhcp://en0** | 本地系统获取 | 自动跟随校园网/公司内网网关下发的私有解析 | 仅建议在 nameserver-policy 中限定给公司/校园内网后缀专用 |

保持“引导纯 IP + 国内 DoH 处理国内集合 + 海外加密解析兜底”的三层配合，即可在绝大多数复杂网络环境中兼顾速度与隐私。

**总结**：客户端 DNS 配置的核心目标就是“让国内的域名快且准地走国内解析，让需要代理的域名在安全通道内不留痕地完成解析，同时用 `fake-ip-filter` 保护好内网与特殊系统探测不受干扰”。理顺这三层关系，网页首屏卡顿与莫名其妙的解析异常基本就能迎刃而解。

在实际部署时还需记住一条实用经验：如果你在路由器或手机端已经通过代理客户端接管了全部 DNS 查询，请不要在同一台设备上再额外安装第二个功能重叠的第三方 DNS 加速软件，以免两个工具互相抢占本地 UDP 53 端口造成死循环或频繁断网；保持单一权威解析入口，日后排障才能清晰高效。
