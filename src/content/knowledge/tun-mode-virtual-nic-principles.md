---
title: "TUN 模式与虚拟网卡底层原理：三层流量接管、协议栈差异与系统代理对比"
description: "深入讲解代理客户端中 TUN 虚拟网卡的工作机制，对比 system、gvisor 与 mixed 三种网络栈的性能差异，并说明如何避免与企业 VPN 及加速器冲突。"
slug: "tun-mode-virtual-nic-principles"
category: "knowledge"
subTopic: "tun"
articleType: "knowledge"
primaryKeyword: "TUN模式"
secondaryKeywords:
  - "虚拟网卡"
  - "系统代理"
  - "gvisor"
  - "网络知识"
longTailKeywords:
  - "Clash开启TUN模式有什么作用"
  - "TUN模式里的system和gvisor协议栈选哪个"
  - "开启TUN模式后无法连接公司VPN怎么办"
searchIntent: "理解 TUN 虚拟网卡在操作系统网络层的作用机制、协议栈选择及常见路由冲突解决方法。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "TUN模式"
  - "虚拟网卡"
  - "协议栈"
  - "路由表"
draft: false
featured: false
reviewStatus: "verified"
relatedArticles:
  - "knowledge/dns-doh-fakeip-leak-prevention"
  - "knowledge/split-routing-geosite-geoip-rules"
  - "clients/clash-mihomo-configuration-guide"
  - "technology/relay-vs-direct-routing"
sources:
  - title: "Linux Kernel Documentation: Universal TUN/TAP Device Driver"
    url: "https://docs.kernel.org/networking/tuntap.html"
    note: "操作系统内核 TUN（三层 IP 虚拟网络设备）基础工作原理"
  - title: "sing-box & Mihomo Official TUN Inbound Documentation"
    url: "https://wiki.metacubex.one/config/inbound/tun/"
    note: "现代代理内核中 TUN 栈（system / gvisor / mixed）与路由自动接管机制"
faqs:
  - question: "为什么开了“系统代理”后，终端里的 git clone 和 curl 还是走直连超时？"
    answer: "因为“系统代理”只是在操作系统设置里写了一个 HTTP/SOCKS5 代理地址，很多命令行工具、游戏与桌面应用默认不读取系统代理环境变量；而 TUN 模式在网卡层直接接管全部 IP 数据包，任何软件都无法绕过。"
  - question: "一直开着 TUN 模式会让网速变慢或明显更耗电吗？"
    answer: "相比系统代理，TUN 模式需要将三层 IP 包重组成 TCP/UDP 流，确实会略微增加一点 CPU 开销；但在现代电脑与手机上，只要选用 system 或 mixed 协议栈，日常百兆流量下的性能损耗与耗电增加几乎感知不到。"
  - question: "Windows 下开启 TUN 模式为什么一定要安装“服务模式（Service Mode）”？"
    answer: "创建虚拟网卡并修改操作系统全局路由表属于高权限系统操作。安装服务模式后，后台系统服务会代为管理虚拟网卡与路由权限，这样普通桌面客户端无需每次弹出 UAC 管理员确认框即可一键开关 TUN。"
  - question: "开启 TUN 模式后，浏览器插件 SwitchyOmega 还需要开着吗？"
    answer: "不需要，甚至建议切换为“直接连接”或停用。因为 TUN 已经在底层接管了浏览器流量，如果再套一层插件指向代理端口，容易造成配置冗余或在切换节点时产生状态不同步。"
---

## 核心结论

> **研究结论**：**系统代理（System Proxy）是“应用层礼貌告知”，而 TUN 模式是“网络层强制接管”**。只要你的日常工作涉及终端 CLI、Docker、开发 IDE 插件或不支持代理设置的桌面软件，开启 **TUN 模式（优先选择 `mixed` 或 `system` 栈）** 就是实现全应用无缝分流的标准方案。

很多用户在使用代理客户端时都遇到过一个困惑：浏览器明明可以顺畅打开 GitHub 网页，可一旦切到终端命令行运行 `git pull`、`npm install` 或 `curl`，请求却立刻卡住超时。要彻底理解这一现象并正确解决它，就必须分清应用层系统代理与三层 TUN 虚拟网卡之间的本质区别。

---

## 一、系统代理与 TUN 模式的底层工作层级差异

### 1. 系统代理：仅在应用层生效的“环境变量”

当你在客户端点击“开启系统代理”时，程序其实只做了一件事：监听一个本地端口（如 `127.0.0.1:7897`），然后向操作系统的注册表或网络偏好设置写入一条信息——“请支持代理的软件把 HTTP/HTTPS 请求发往 `127.0.0.1:7897`”。
- **局限性**：这是一个**自愿遵守**的约定。Chrome、Edge 等浏览器会主动读取这个设置；但大量命令行工具、游戏客户端、数据库工具、以及部分跨平台桌面软件根本不会去读系统的 HTTP 代理设置，而是直接向目标 IP 发起 TCP/UDP 连接，从而完全绕过了你的代理客户端。

### 2. TUN 模式：在操作系统内核层接管全部流量

**TUN（Network Tunnel）** 是操作系统内核提供的一种**三层（网络层）虚拟网卡驱动**（Windows 上常见 Wintun，macOS/Linux 上为内核自带 utun/tun 设备）。

开启 TUN 模式后，代理内核会执行两步底层操作：
1. 在系统中虚拟出一张“看不见的网卡”（例如 `Meta` 或 `sing-tun`）；
2. 自动修改操作系统的**路由表（Routing Table）**，添加更精细的路由规则（例如 `0.0.0.0/1` 和 `128.0.0.0/1`，优先级高于默认网关 `0.0.0.0/0`），从而将设备发出的**几乎所有 TCP、UDP 与 ICMP 数据包**都先引流到这张虚拟网卡中。

对于终端 `git`、Docker 或任何桌面应用而言，它们根本不知道代理软件的存在，只是像往常一样把数据包交给操作系统——而操作系统已经通过路由表把这些包静默送进了代理内核的分流引擎中。

---

## 二、TUN 三种协议栈（Stack）怎么选？

由于 TUN 虚拟网卡收到的是原始的 **三层 IP 数据包**，而代理服务器需要的是 **四层 TCP/UDP 流**，因此代理内核内部必须运行一个用户态或内核态的网络协议栈来完成“IP 包 → TCP/UDP 流”的还原重组。主流客户端（[Mihomo](/clients/clash-mihomo-configuration-guide/) / sing-box）通常提供三种可选栈：

| 协议栈类型 | 工作原理 | 吞吐性能与 CPU 占用 | 兼容性与适用场景 |
| :--- | :--- | :--- | :--- |
| **`system`** | 复用操作系统自身的原生 TCP/IP 协议栈处理流重组 | **最高效、CPU 占用最低** | 绝大多数桌面与日常环境首选，但极少数防火墙软件会拦截其回环流量 |
| **`gvisor`** | 在代理程序内部运行 Google 开源的纯用户态网络协议栈 | 中等（大流量下 CPU 略高） | **兼容性最强**，完全不依赖宿主机防火墙放行，适合容器或受限环境 |
| **`mixed`** | **TCP 走 `system` 栈，UDP 走 `gvisor` 栈**（混合模式） | **高（兼顾吞吐与兼容）** | **现代客户端默认推荐**，既保证了 TCP 下载满速，又避免了系统级 UDP 兼容问题 |

---

## 三、TUN 模式与企业 VPN / 网游加速器的路由冲突处理

因为 TUN 模式的本质是修改全局默认路由表，当它与同样需要修改路由表的其他网络工具（如企业内网 VPN、WireGuard 或网游加速器）同时运行时，极易发生“**双网卡抢路由**”导致全部断网或公司内网打不开。

**工程级解决策略**：
1. **显式排除内网网段（`route-exclude-address`）**：
   如果必须同时使用公司内网，可在客户端 TUN 配置中将公司内网的私有 IP 段（如 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）以及企业 VPN 网关公网 IP 加入 `route-exclude-address`，让这类数据包绕过 TUN 虚拟网卡直接走物理网卡或企业网卡；
2. **分时隔离**：
   在无需全系统接管的纯网页办公时段，暂时关闭 TUN 仅保留系统代理给浏览器；需要运行终端研发任务时再开启 TUN；
3. **开启 `auto-detect-interface`（自动绑定物理出口）**：
   确保客户端配置中开启了自动检测物理网卡出口，防止代理内核自己发往境外服务器的数据包又被错误地吸回 TUN 虚拟网卡，形成致命的“**路由死循环（Routing Loop）**”。

---

## 四、使用与排错要点

1. **避免与 WSL2 / Docker 虚拟网桥冲突**：Windows 开发者开启 TUN 模式后，如果发现 WSL2 内部无法联网，需确保开启了严格的路由排除（排除 `172.16.0.0/12` 等虚拟网桥段）或在 `.wslconfig` 中使用 `networkingMode=mirrored`（镜像网络模式）无缝共享宿主机 TUN 代理；
2. **检查防火墙放行**：若使用 `system` 栈开启 TUN 后所有流量直接卡死，可先临时切换为 `gvisor` 栈测试——如果切换后立刻恢复正常，说明本地第三方安全软件拦截了 `system` 栈的虚拟网卡转发，将代理核心加入防火墙白名单即可。
3. **排查 `strict-route` 与本地局域网互通**：在开启了 `strict-route: true` 的环境下，如果发现手机或局域网其他设备无法访问本机共享服务，或者投屏设备断连，可以检查客户端是否开启了 `allow-lan` 以及是否正确排除了局域网组播地址段（如 `224.0.0.0/4`）。
4. **理解 `auto-route` 与 `auto-redirect` 的平台差异**：在桌面端（Windows / macOS），`auto-route` 通过向系统路由表注入更高优先级的半默认路由（`0.0.0.0/1` 与 `128.0.0.0/1`）来接管流量；而在 Linux 网关或软路由环境中，结合内核级 `nftables` / `iptables` 透明代理的 `auto-redirect` 往往能进一步减少用户态与内核态之间的内存拷贝开销，实现接近线速的路由器级转发性能。对于普通个人电脑用户而言，保持客户端默认的 `auto-route: true` 与 `mixed` 栈即可兼顾稳定与高效。

---

## 五、常见问题（FAQ）

- **Q1：为什么开了“系统代理”后，终端里的 git clone 和 curl 还是走直连超时？**
  因为“系统代理”只是在操作系统设置里写了一个 HTTP/SOCKS5 代理地址，很多命令行工具、游戏与桌面应用默认不读取系统代理环境变量；而 TUN 模式在网卡层直接接管全部 IP 数据包，任何软件都无法绕过。
- **Q2：一直开着 TUN 模式会让网速变慢或明显更耗电吗？**
  相比系统代理，TUN 模式需要将三层 IP 包重组成 TCP/UDP 流，确实会略微增加一点 CPU 开销；但在现代电脑与手机上，只要选用 system 或 mixed 协议栈，日常百兆流量下的性能损耗与耗电增加几乎感知不到。
- **Q3：Windows 下开启 TUN 模式为什么一定要安装“服务模式（Service Mode）”？**
  创建虚拟网卡并修改操作系统全局路由表属于高权限系统操作。安装服务模式后，后台系统服务会代为管理虚拟网卡与路由权限，这样普通桌面客户端无需每次弹出 UAC 管理员确认框即可一键开关 TUN。
- **Q4：开启 TUN 模式后，浏览器插件 SwitchyOmega 还需要开着吗？**
  不需要，甚至建议切换为“直接连接”或停用。因为 TUN 已经在底层接管了浏览器流量，如果再套一层插件指向代理端口，容易造成配置冗余或在切换节点时产生状态不同步。

---

## 六、总结与延伸阅读

TUN 模式把代理能力从“浏览器专用”升级为“全操作系统级基础设施”。只要选对 `mixed` 协议栈、配合 [Fake-IP](/knowledge/dns-doh-fakeip-leak-prevention/) DNS 防止泄漏，并做好企业内网与虚拟网桥的路由排除，就能在开发、办公与日常使用中获得完全无感的分流体验。对于日常同时使用桌面浏览器与命令行工具的开发者，建议直接参考本站 Clash（Mihomo 内核）配置指南完成服务模式安装与策略组微调。

同时需要牢记，当系统出现未知断网或无法访问局域网打印机时，排查顺序应当是“先临时关闭 TUN 验证物理网卡连通性 → 检查服务模式运行状态 → 核对内网排除网段”，这样通常在一分钟内即可定位路由冲突根因。对于需要长期挂机运行开发容器的桌面主机，保持虚拟网卡配置简洁与防火墙白名单放行同样重要，建议每次更新客户端大版本后重新核对一次服务模式状态并清理残留旧网卡。
