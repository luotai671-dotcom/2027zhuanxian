---
title: "代理客户端规则配置基础：Rule、Proxy Group 与策略组逻辑详解"
description: "系统讲解代理客户端中 Rule 规则自上而下匹配顺序、常用规则类型（DOMAIN/IP-CIDR/GEOIP/MATCH）以及 Proxy Group 策略组选路与故障转移逻辑。"
slug: "proxy-client-rule-configuration-basics"
category: "clients"
subTopic: "configuration"
articleType: "client"
primaryKeyword: "客户端规则配置基础"
secondaryKeywords:
  - "Proxy Group策略组"
  - "Rule匹配顺序"
  - "规则分流逻辑"
longTailKeywords:
  - "Clash rules规则匹配顺序是从上到下吗"
  - "MATCH和FINAL规则为什么要放最后"
  - "url-test和fallback策略组有什么区别"
  - "怎么让特定网站固定直连或走指定节点"
searchIntent: "从零理解代理客户端配置文件中规则（Rules）与策略组（Proxy Groups）的协作关系，掌握常见规则匹配优先级与日常自定义分流写法。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "客户端配置"
  - "规则分流"
  - "策略组"
  - "Clash"
relatedArticles:
  - "clients/clash-mihomo-configuration-guide"
  - "clients/rule-provider-and-override-automation"
  - "knowledge/split-routing-geosite-geoip-rules"
  - "clients/client-dns-configuration-and-fakeip-tuning"
faqs:
  - question: "为什么我在配置文件里新加了一条直连规则，却发现根本没有生效？"
    answer: "最常见的原因是规则位置放错了。代理内核严格按照 `rules:` 列表从上到下的顺序逐条匹配，一旦命中前面某条更宽泛的规则（例如 `GEOSITE`、`RULE-SET` 或兜底规则 `MATCH`），匹配就会立刻停止。自定义规则必须放在 `rules:` 列表的最顶部。"
  - question: "`url-test`、`fallback` 和 `load-balance` 三种自动策略组有什么区别？"
    answer: "`url-test` 会定期测速并自动切换到延迟最低的节点；`fallback` 只关心节点是否连通，只要主节点没挂就一直用第一个可用节点，适合需要固定出口 IP 的场景；`load-balance` 会把不同请求分散到多个节点，容易导致需要保持登录态的网站频繁异地验证，日常一般不建议开启。"
  - question: "如果一条规则写了 `IP-CIDR,1.2.3.4/32,DIRECT,no-resolve`，末尾的 `no-resolve` 是什么意思？"
    answer: "当客户端收到的是一个域名请求时，默认遇到 IP 类规则（如 `IP-CIDR`、`GEOIP`）会先触发一次本地 DNS 解析拿到 IP 后再判断。加上 `no-resolve` 则告诉内核：如果当前请求只有域名还没解析出 IP，先跳过这条 IP 规则继续往下匹配，避免无谓的本地 DNS 查询引起泄漏或卡顿。"
  - question: "策略组里面套策略组（嵌套策略组）有什么实际用途？"
    answer: "非常实用。例如你可以把香港节点单独放进 `香港自动` 组，把日本节点放进 `日本自动` 组，再在主切换组 `🚀 节点选择` 中引用这两个子组；同时还可以建一个 `🤖 AI 服务` 专用组固定指向美国或新加坡节点，实现不同业务互不干扰。"
sources:
  - title: "Mihomo (Clash.Meta) Official Rules Documentation"
    url: "https://wiki.metacubex.one/config/rules/"
    note: "Mihomo 内核规则类型与优先级官方说明"
  - title: "sing-box Route Configuration Reference"
    url: "https://sing-box.sagernet.org/configuration/route/"
    note: "sing-box 路由与规则匹配参考文档"
reviewStatus: "verified"
---

## 首屏核心结论

**代理客户端的分流核心可以用一句话概括：“`rules` 决定流量去哪个策略组，`proxy-groups` 决定这个策略组里最终走哪条线路或直连通道”**。无论是 Clash / Mihomo 系列还是 sing-box、Shadowrocket，所有现代客户端都严格遵守**自上而下、命中即止（First-Match Wins）**的匹配原则。理清规则类型优先级、正确放置 `MATCH` 兜底规则、并理解 `select` / `url-test` / `fallback` 策略组的差异，就能自己动手解决“某工作网站被误分流”“AI 工具需要固定区域出口”或“局域网设备连不上”等 90% 的配置问题。

---

## 一、从请求进来到节点发出的完整分流链路

当你在电脑上打开一个网页或启动终端命令行请求时，只要客户端处于运行状态（开启系统代理或 [TUN 虚拟网卡模式](/knowledge/tun-mode-virtual-nic-principles/)），数据包的命运都会经过以下三步裁决：

![代理客户端 Rule、策略组与节点匹配流程](/images/topics/configuration/proxy-client-rule-configuration-basics-1.svg)
*图 1：客户端捕获请求后按 Rule 自上而下匹配并路由至策略组的工作流程（技术原理示意）*

1. **提取请求特征**：客户端从系统代理或 TUN 网卡拿到目标域名（如 `api.github.com`）、目标 IP（如果客户端先解出了 IP）、目标端口及发起进程名称（仅桌面端 TUN/系统监听支持 `PROCESS-NAME`）；
2. **遍历 `rules:` 规则清单**：从第一行开始逐行向下比对。只要有一行规则条件命中，就立刻停止向下查找，并把该连接交给规则末尾指定的动作（`DIRECT` 直连、`REJECT` 拦截，或某个自定义策略组名称）；
3. **进入 `proxy-groups` 执行选路**：如果命中的是一个策略组（例如 `🚀 节点选择`），内核就去看该策略组当前选中了哪个具体代理节点（或者如果是嵌套组，继续往下解引用直到找到一个真实落地节点），最后建立加密隧道转发流量。

---

## 二、常用 Rule 规则类型与匹配优先级对照

在实际配置文件中，不同规则类型的精确度、性能开销和对 DNS 的依赖各不相同。合理安排顺序，既能减少误判，又能避免不必要的 DNS 解析延迟：

| 规则关键字 | 匹配依据 | 是否触发 DNS 解析 | 推荐放置位置与典型用途 |
| :--- | :--- | :---: | :--- |
| **`DOMAIN`** | 精确匹配完整域名（如 `DOMAIN,example.com,DIRECT`） | 否 | 放在最顶部，精准控制单个特定域名 |
| **`DOMAIN-SUFFIX`** | 匹配主域名及其所有子域名（如 `DOMAIN-SUFFIX,github.com,Proxy`） | 否 | 放在靠前位置，覆盖某网站全站业务域名 |
| **`DOMAIN-KEYWORD`** | 匹配域名中包含的任意关键词（宽泛匹配） | 否 | 谨慎使用，仅在无法枚举后缀时临时应急，防止误伤 |
| **`PROCESS-NAME`** | 匹配发起请求的本地程序名（如 `git.exe`、`WeChat.exe`） | 否 | 桌面端专用，用于强制某款软件始终直连或始终走代理 |
| **`IP-CIDR` / `IP-CIDR6`** | 匹配目标 IP 网段（末尾加 `,no-resolve` 可跳过主动解析） | 默认是（加 `no-resolve` 则否） | 用于内网保留段 `192.168.0.0/16,DIRECT,no-resolve` 或特定服务器段 |
| **`GEOIP`** | 匹配目标 IP 所属国家/地区代码（如 `GEOIP,CN,DIRECT`） | 是 | 通常放在所有域名规则之后、兜底规则之前 |
| **`MATCH`（或 `FINAL`）** | 匹配前面全部未命中的剩余所有流量 | 否 | **必须放在规则列表的最后一行**作为最终兜底 |

关于 `GeoSite` 与 `GeoIP` 数据库背后的底层原理，还可以参考 [GeoSite 与 GeoIP 分流规则解析](/knowledge/split-routing-geosite-geoip-rules/)。

---

## 三、Proxy Group 策略组类型与日常选型建议

很多用户在客户端界面看到“自动选择”“故障转移”“负载均衡”等一堆策略组时常常不知道怎么选。其实核心只看四类：

![Proxy Group 四类常用策略组运行机制](/images/topics/configuration/proxy-client-rule-configuration-basics-2.svg)
*图 2：手动选择（select）、自动测速（url-test）、故障转移（fallback）与负载均衡差异（技术原理示意）*

| 策略组类型 | 核心选路逻辑 | 优点 | 缺点与适用边界 |
| :--- | :--- | :--- | :--- |
| **`select`（手动选择）** | 完全由用户在界面手动点击切换 | **最可控**，可引用子组或其他具体节点，出口 IP 不会自己乱跳 | 主切换组推荐首选；需配合定期手动观察可用性 |
| **`url-test`（自动测速）** | 每隔设定秒数（如 300 秒）测试一组节点延迟并选出最快者 | 当某条线路临时抖动时可自动切到更低延迟的备用节点 | 若两个节点延迟接近，可能反复微调切换导致部分长连接或 AI 账号校验重连 |
| **`fallback`（故障转移）** | 按列表从上到下优先使用第一个健康可达的节点，挂了才切下一个 | **兼顾稳定与高可用**，只要首选节点不掉线就绝不乱跳 | 适合需要固定出口区域的办公与开发专用策略组 |
| **`load-balance`（负载均衡）** | 按轮询或哈希算法把同时发起的请求分散到不同节点 | 理论上可分摊单节点连接数 | 容易造成同一个网站的登录态与资源请求落在不同国家 IP，**日常极易触发风控** |

---

## 四、实操模板：按业务拆分的“三层黄金策略组”结构

一套清晰、不容易打架的配置（例如在 [Clash / Mihomo 客户端](/clients/clash-mihomo-configuration-guide/) 中使用），通常不需要把几十个规则混在一起，而是按“主代理 + 特殊业务分流 + 国内直连”三层组织：
1. **顶层人工自定义覆写规则**：放最前面，解决个人高频特定需求（比如公司内网域名 `DIRECT`、本地 NAS 网段 `DIRECT,no-resolve`）；
2. **专用业务策略组规则**：例如 `🤖 AI 工具` 组（仅包含支持固定区域访问的稳定节点，采用 `select` 或 `fallback`）、`🎬 流媒体` 组、`📢 广告拦截（REJECT）` 组；
3. **通用外部与直连兜底**：国内常用规则集走 `DIRECT`，剩余 `GEOIP,CN,DIRECT` 走直连，最后一行 `MATCH,🚀 节点选择` 兜底。

![规则置顶与策略组嵌套排查要点](/images/topics/configuration/proxy-client-rule-configuration-basics-3.svg)
*图 3：自定义规则置顶顺序、no-resolve 防泄漏与嵌套策略组排查要点（技术原理示意）*

### 常见配置踩坑排查
1. **坑一：在客户端界面改了订阅，自己手加的规则下次更新全没了**——切勿直接去硬改随时会被远端覆盖的原始订阅文件！应当利用 [远程规则集与本地覆写机制](/clients/rule-provider-and-override-automation/) 把个人规则写进独立 Override 脚本，订阅怎么更新都能自动保留；
2. **坑二：把 `MATCH,DIRECT` 或 `MATCH,Proxy` 写在了规则列表中间**——一旦内核扫到 `MATCH`，后面无论还写了多少条精细规则都会永远变成无效死代码；
3. **坑三：忽略了 DNS 泄漏导致国内域名也走远端解析**——规则层写对了只是第一步，还必须确认 [客户端 DNS 与 Fake-IP 配置](/clients/client-dns-configuration-and-fakeip-tuning/) 没有把国内域名交给了海外 DNS，导致返回的 CDN IP 被 `GEOIP,CN` 漏判。

### 五、实战配置片段参考与调试日志读法

为了让你把抽象的规则关键字真正落地到日常配置文件中，下面给出一段标准 Mihomo/Clash 生态下极简且可维护的 **rules** 排列示范：

~~~yaml
rules:
  # 1. 最高优先级：个人工作与本地私有网段（务必置于最前）
  - DOMAIN-SUFFIX,internal.company.com,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve

  # 2. 专用业务策略组：固定出口区域，避免账号风控漂移
  - DOMAIN-SUFFIX,openai.com,🤖 AI工具
  - DOMAIN-SUFFIX,anthropic.com,🤖 AI工具

  # 3. 通用规则集与国内 IP 直连兜底
  - RULE-SET,cn_domain,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,🚀 节点选择
~~~

当你怀疑某条规则没有按预期生效时，最有效的方法不是盲目重启电脑，而是打开客户端的 **“连接（Connections）”实时监控面板** 或 **“日志（Logs）”页面**：
1. **查看命中的规则链条（Rule）**：在连接列表里找到刚才访问的域名记录，客户端会直接显示它究竟命中了哪一行规则（例如显示 Match 或 GeoIP(CN)）以及最终被送进了哪条出站线路（Chains）；
2. **排查是不是被历史长连接缓存干扰**：修改规则并重载配置后，浏览器或终端里原本已经建立并保持活跃的旧 TCP/QUIC 连接（Keep-Alive）有时不会立刻断开重连。点击连接面板里的“关闭全部连接（Close All Connections）”按钮，再刷新目标网页，就能确保新规则立即对所有新会话生效；
3. **警惕浏览器的 QUIC / HTTP3 与代理内核差异**：部分桌面浏览器默认启用基于 UDP 的 HTTP/3（QUIC），如果在本地规则或代理节点对 UDP 转发支持不佳的环境下，偶尔会导致网页图片加载不全。此时可在排查期间临时关闭浏览器实验性 QUIC 开关，观察是否立即恢复正常。

此外，给策略组命名时尽量保持简洁统一，避免在名称里混杂过多生僻符号导致跨平台编辑器编码异常；同时定期精简不再访问的个人临时测试规则，保持 rules 列表轻巧清晰，客户端在手机端的后台切换耗电也会随之降低。针对桌面端与移动端如何统一这些策略组命名与备份模板，也可以继续结合跨平台配置同步指南对照落实。

### 六、移动端与桌面端规则匹配细节差异及进阶技巧

虽然桌面端与移动端遵循同样的“自上而下命中即止”原则，但在实际跨平台维护规则时，有三处平台特性差异需要特别留意：
1. **移动端默认不依赖进程名（PROCESS-NAME）做精细分流**：在桌面端（Windows/macOS），你可以轻松写出针对某个具体可执行程序（如开发 IDE 或下载工具）的进程规则；但 iOS 受系统沙盒严格限制，移动端客户端通常无法像桌面端那样无障碍获取所有第三方应用的真实进程名称，因此**移动端规则尽量坚持以 DOMAIN-SUFFIX、RULE-SET 与 IP-CIDR 为主**，避免把大量依赖进程名的规则搬到手机上后发现全部失效；
2. **善用 REJECT 与 REJECT-DROP 的细微差异**：在配置广告屏蔽或隐私追踪域名拦截规则时，普通 REJECT 会立即向浏览器返回一个连接拒绝信号，浏览器立刻结束等待；而在面对某些极其顽固的流媒体 UDP 追踪或高并发重试脚本时，使用 REJECT-DROP 静默丢弃数据包有时能避免客户端陷入疯狂毫秒级重连耗电；
3. **规则数量膨胀后的性能管理**：普通个人日常使用并不需要挂载十几万条包罗万象的巨型规则列表。精简保留国内直连集合、常用开发/办公业务分组与基础局域网私有段，既能让规则匹配速度保持在微秒级，也能明显减少手机客户端后台常驻时的内存占用与发热情况。

### 七、规则调试与常见优先级冲突速查
在实际编写或微调代理客户端规则时，除了记住“自上而下匹配”之外，遇到以下几种特殊冲突场景可以按表快速处理：

| 冲突场景 | 常见误判表现 | 正确规则调整方案 |
| :--- | :--- | :--- |
| **同一域名既在直连集又在代理集** | 昨天直连正常，今天规则库更新后突然绕行海外 | 在规则最顶部手动补充一条精准 DOMAIN-SUFFIX 锁定目标归属 |
| **本地局域网开发服务（如 localhost / 127.0.0.1 / 192.168）变慢** | 访问本地数据库或调试端口竟被送进了远程节点 | 确保配置最前排写有 IP-CIDR,192.168.0.0/16,DIRECT,no-resolve 等私有段 |
| **规则集加载耗时过长** | 手机切换网络后等好几秒才通 | 把庞大的 classical 规则集拆分为按域名与按 IP 分离的纯二进制规则集 |

**总结**：看懂客户端的规则与策略组其实并不需要背诵全部指令，只要牢记“自上而下命中即止、IP 规则注意 `no-resolve`、核心登录业务用 `select/fallback` 固定出口、个人定制靠覆写脚本而非改原订阅”，就能在面对任何桌面或移动端客户端时做到胸有成竹、排障自如。
