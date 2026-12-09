---
title: "客户端配置文件结构解析：YAML 与 JSON 语法校验及字段含义"
description: "拆解代理客户端核心配置文件的完整结构，对比 YAML（Clash/Mihomo）与 JSON（sing-box/v2ray）的常见语法雷区、缩进规范、字段含义与快速校验方法。"
slug: "yaml-and-json-client-profile-structure"
category: "clients"
subTopic: "configuration"
articleType: "client"
primaryKeyword: "客户端YAML与JSON配置结构"
secondaryKeywords:
  - "YAML缩进语法校验"
  - "JSON配置文件结构"
  - "Mihomo与sing-box配置对比"
longTailKeywords:
  - "Clash配置文件YAML报错怎么排查"
  - "sing-box JSON配置和YAML有什么区别"
  - "mixed-port和allow-lan是什么意思"
  - "如何验证代理配置文件语法是否正确"
searchIntent: "看懂桌面与移动端代理客户端底层的 YAML 与 JSON 配置文件全貌，能够手动修改基础参数并快速定位语法报错。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "客户端配置"
  - "YAML"
  - "JSON"
  - "语法校验"
relatedArticles:
  - "clients/proxy-client-rule-configuration-basics"
  - "clients/sing-box-universal-client-guide"
  - "clients/clash-mihomo-configuration-guide"
  - "clients/rule-provider-and-override-automation"
faqs:
  - question: "为什么我在记事本里仅仅改了一个字符，客户端就报错整个配置文件无法加载？"
    answer: "YAML 对空格缩进、冒号后的空格以及中英文标点极度敏感（例如用了中文全角冒号`：`、多按了一个 Tab 制表符而不是空格、或者特殊密码字符没加引号）；JSON 则不允许最后一项末尾多出逗号（Trailing Comma）或存在 `//` 注释。修改配置务必使用支持高亮的代码编辑器或校验器。"
  - question: "`mixed-port: 7890`、`port` 和 `socks-port` 有什么区别？"
    answer: "`port` 仅监听 HTTP 代理流量，`socks-port` 仅监听 SOCKS5 流量；而 `mixed-port`（混合端口）可以在同一个端口号（如 7890）上同时自动识别并处理 HTTP 和 SOCKS5 两种协议请求，极大简化了浏览器、终端和第三方软件的端口填写。"
  - question: "打开 `allow-lan: true`（允许局域网连接）有什么用途和安全隐患？"
    answer: "开启后，同一家庭 Wi-Fi 下的手机、游戏机或平板可以将网关/代理指向你电脑的内网 IP:7890 共享通道；但如果你带着笔记本去咖啡馆、酒店等公共 Wi-Fi，务必关闭 `allow-lan: false`，防止同一局域网里的陌生设备直接扫描并蹭用你开放的本地代理端口。"
  - question: "除了肉眼一行行看，有没有一键验证 YAML 或 JSON 配置文件是否合法的方法？"
    answer: "有的。大多数现代客户端（如 Clash Verge Rev、sing-box CLI）内置配置语法检测命令（例如在终端运行 `sing-box check -c config.json` 或 `mihomo -t -f config.yaml`），能在几毫秒内精准报出第几行第几列存在语法或引用错误。"
sources:
  - title: "YAML 1.2 Specification"
    url: "https://yaml.org/spec/1.2.2/"
    note: "YAML 官方语法规范"
  - title: "sing-box Configuration Overview"
    url: "https://sing-box.sagernet.org/configuration/"
    note: "sing-box JSON 结构概览"
reviewStatus: "verified"
---

## 首屏核心结论

**绝大多数用户遇到“配置文件导入失败”或“修改配置后内核无法启动”，并不是网络节点出了问题，而是踩中了 YAML 缩进/Tab 键或 JSON 多余逗号的基础语法雷区**。目前主流跨平台客户端生态主要围绕两套配置文件格式运转：**Clash / Mihomo / Stash 阵营采用的 YAML 格式**，以及 **sing-box / v2rayN 底层采用的 JSON 格式**。看懂配置文件中“全局基础参数、DNS 区块、出入站/节点列表、策略组与路由规则”五大固定区块，并学会用专业编辑器与内核自带 `-t` / `check` 命令校验语法，就能彻底告别“一改配置就崩溃”的窘境。

---

## 一、客户端配置文件的五大核心区块全景

不论你在 Windows 上使用 [v2rayN](/clients/v2rayn-windows-client-guide/) / Clash Verge，还是在 iOS/macOS 上使用 [Stash](/clients/stash-apple-ecosystem-guide/) 或 [sing-box](/clients/sing-box-universal-client-guide/)，一份完整的配置本质上都在回答五个问题：

![客户端 YAML 与 JSON 配置文件核心区块](/images/topics/configuration/yaml-and-json-client-profile-structure-1.svg)
*图 1：客户端配置文件五大核心区块（基础运行参数、DNS、节点/出站、策略组与路由规则）结构图（技术原理示意）*

| 逻辑区块 | Mihomo/Stash (YAML) 对应键名 | sing-box (JSON) 对应键名 | 核心职责与修改频率 |
| :--- | :--- | :--- | :--- |
| **1. 基础与入站监听** | `mixed-port`, `allow-lan`, `mode`, `log-level`, `tun` | `log`, `inbounds` (mixed/tun) | 定义软件在本地开什么端口、是否启用虚拟网卡及日志级别（极少频繁改动） |
| **2. DNS 解析调度** | `dns:` | `dns:` | 决定国内直连与海外代理域名分别走哪组加密解析（详见 [DNS 实战配置](/clients/client-dns-configuration-and-fakeip-tuning/)） |
| **3. 节点与出站定义** | `proxies:` / `proxy-providers:` | `outbounds:` | 存放服务器地址、端口、协议类型（如 VLESS/Trojan）与加密参数 |
| **4. 策略与分组控制** | `proxy-groups:` | 包含在 `outbounds` 中的 `selector` / `urltest` | 把零散节点编成手动切换、自动测速或故障转移组 |
| **5. 路由分流规则** | `rules:` / `rule-providers:` | `route:` (含 `rules` 与 `rule_set`) | 定义什么域名、IP 或进程走直连、拦截还是指定策略组 |

---

## 二、YAML 与 JSON 语法特点及高频报错排查表

YAML 追求人类可读性（少括号、靠缩进），而 JSON 追求机器解析严谨性（严格花括号与引号）。新手直接用 Windows 自带记事本去手动编辑这两种文件，极易出现以下语法事故：

![YAML 与 JSON 语法雷区及校验对比](/images/topics/configuration/yaml-and-json-client-profile-structure-2.svg)
*图 2：YAML 缩进/Tab/全角符号雷区与 JSON 尾随逗号/引号规范对比示意图（技术原理示意）*

| 常见报错症状 | 真实语法原因 | 正确修正写法 |
| :--- | :--- | :--- |
| **YAML 报 `found character that cannot start any token` (`\t`)** | 在缩进层级里按了 **Tab 制表符** 而不是空格 | YAML **严格禁止使用 Tab 缩进**，统一改用 **2 个或 4 个半角空格** |
| **YAML 报 `mapping values are not allowed in this context`** | 冒号 `:` 后面忘记敲空格，或者误用了中文全角冒号 `：` | 键值对冒号后面必须跟至少一个半角空格（如 `mode: rule`） |
| **包含 `@`、`*`、`#`、`!` 或纯数字的值解析变形** | YAML 把 `#` 当注释，把 `*` 当锚点引用，把 `true/on/no` 当布尔值 | 凡是含有特殊字符的密码、UUID、URL 或规则字符串，**统一加上英文双引号 `"..."` 或单引号 `'...'`** |
| **JSON 报 `Unexpected token }` 或 `trailing comma`** | 复制粘贴最后一行配置后，结尾依然留着一个多余的逗号 `,` | 标准 JSON 严禁最后一项后面多写逗号，且**不能直接写入 `//` 或 `#` 注释** |
| **修改文本后软件提示中文名称全部变成乱码** | 记事本保存时选用了 GBK/ANSI 编码而非标准编码 | 所有现代配置文件必须保存为 **UTF-8（无 BOM）** 编码格式 |

---

## 三、核心基础运行字段实用解读

打开一份常规 YAML 配置顶部，有几个高频出现的基础开关非常值得每位用户了解其安全与性能含义：
- **`mixed-port: 7890`**：同时提供 HTTP 与 SOCKS5 混合本地代理监听。一般保持默认或仅在端口被本机其他软件占用时改换（例如改为 `7897`）；
- **`allow-lan: false`**：强烈建议个人移动笔记本日常保持 `false`（仅允许 `127.0.0.1` 本机自己使用）。仅当你在家中受信任私有局域网内、确实需要把电脑当网关分享给旁边电视或手机时再临时打开，配合 [公共 Wi-Fi 安全隔离指南](/knowledge/public-wifi-security-and-privacy-guide/) 避免在陌生热点下暴露代理端口；
- **`mode: rule`**：代表按规则分流模式；`global` 代表几乎全部流量强行进代理（易导致国内访问卡顿），`direct` 代表全部直连；
- **`external-controller: 127.0.0.1:9090`**：开放给面板 UI 的本地控制接口。注意千万不要在无 `secret` 密码保护的前提下将其绑定到 `0.0.0.0` 公网或共享网段，否则同局域网任何人都能操控切换你的客户端节点；
- **`unified-delay: true` & `tcp-concurrent: true`**：前者让延迟测试同时计入完整握手耗时而非单次虚假 TCP 响应，测速结果更贴近真实网页体感；后者允许在解析出多个目标 IP 时并发竞速连接，减少个别异常 IP 造成的首次加载转圈。

![内核命令行校验与编辑器语法高亮实践](/images/topics/configuration/yaml-and-json-client-profile-structure-3.svg)
*图 3：使用 VS Code 语法高亮与内核校验命令在应用前拦截配置错误的规范流程（技术原理示意）*

---

## 四、改配置不出错的标准安全流程

1. **绝不用系统记事本直接大改长配置**：推荐使用 VS Code、Notepad++ 等免费代码编辑器打开，它们会在你刚写错缩进或漏写一个引号的瞬间划出红色波浪线；
2. **改前先留底备份**：每次手动调整 `dns` 或 `rules` 之前，顺手复制一份 `config.backup.yaml`（多端备份习惯可参考 [跨平台配置同步与备份指南](/clients/multi-platform-client-config-sync-and-backup/)）；
3. **利用内核自带测试开关做“干跑检验（Dry Run）”**：在命令行模式下，Mihomo 支持 `mihomo -t -f your-config.yaml`，sing-box 支持 `sing-box check -c your-config.json`——这类命令**不会启动占用端口，只负责帮你检查整份文件是否语法合法、策略组引用是否存在死循环或拼写错误**，出现问题能精确指出行号；
4. **尽量避免手改全量订阅正文**：如果是机场或服务器下发的远程动态订阅，优先使用 [本地覆写（Override）与远程规则集](/clients/rule-provider-and-override-automation/) 去微调参数，既安全又一劳永逸。

### 五、sing-box JSON 与 Mihomo YAML 典型写法直观对照

对于刚从 Clash 生态过渡到 sing-box 或同时维护两套客户端的用户来说，把同一个基础监听与简单直连规则放在一起对比，能最快建立起结构直觉：

**1. Mihomo / Clash 生态（YAML 依靠缩进与短横线列表）**
~~~yaml
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
tun:
  enable: true
  stack: system
  auto-route: true
~~~

**2. sing-box 生态（JSON 依靠花括号对象与方括号数组）**
~~~json
{
  "log": { "level": "info" },
  "inbounds": [
    { "type": "mixed", "listen": "127.0.0.1", "listen_port": 7890 },
    { "type": "tun", "interface_name": "tun0", "auto_route": true }
  ]
}
~~~

在阅读与排错这两种配置文件时，有三处最容易被初学者忽略的细节差异值得牢记：
- **布尔值与字符串的隐式转换陷阱（YAML 特有）**：在旧版 YAML 解析器中，如果某个节点名称、国家代码或者密码刚好叫 NO、YES、ON、OFF（比如挪威国家码 NO），不加引号直接写进去会被解析器当成布尔值 false 处理，引发后续字段类型报错！因此只要是文本标识，养成一律用双引号括起来的习惯最安全；
- **列表项与键值对缩进对齐**：YAML 中同级元素必须左对齐相同空格数（例如全部 2 空格缩进），列表元素前面的短横线加空格本身也算两个字符宽度的缩进占位；
- **JSON 大括号匹配与空字段清理**：JSON 不支持末尾悬空逗号，增删一段 outbound 或 rule 对象后，务必检查上一行末尾是否该补逗号、或者最后一行末尾是否忘了删逗号。

此外，在多人协同或从网上教程复制配置片段时，尽量先用编辑器格式化文档（Format Document）观察缩进层级有没有瞬间对齐，再运行内核的检查指令。很多时候格式化插件本身就能帮你把隐藏的全角空格和错位括号暴露无遗，远比用肉眼从几千行文本里大海捞针高效得多。

### 六、不同客户端架构迁移时的字段映射与兼容原则

随着开源网络工具生态不断演进，不少用户会经历从早年传统工具向 Mihomo（YAML）或 sing-box（JSON）迁移的过程。理解两者在核心概念上的对应关系，能帮你大幅缩短适应新软件的学习曲线：

| 核心配置概念 | Mihomo / Clash YAML 表达 | sing-box JSON 表达 | 迁移注意点 |
| :--- | :--- | :--- | :--- |
| **本地监听入口** | 顶层 mixed-port、tun 区块 | inbounds 数组中的 mixed、tun 对象 | sing-box 支持同时监听多个自定义入站端口与协议类型 |
| **远端服务器节点** | proxies 数组与 proxy-providers | outbounds 数组中的协议对象 | JSON 中需显式声明 direct、block 与 dns 出站类型 |
| **自动测速选路组** | proxy-groups 中的 url-test | outbounds 中的 urltest 类型 | 注意检查测速 URL、间隔时间与容差 tolerance 字段格式差异 |
| **兜底路由目标** | rules 末行的 MATCH,策略组 | route 对象中的 final 字段 | sing-box 直接用独立 final 字段指定兜底出站，不必写在规则末尾 |

在日常维护这类结构化文本文件时，还有一个非常实用的工程习惯：**为自己手写的每一段自定义配置添加简短清晰的注释说明修改原因与日期**（YAML 直接用井号注释；如果使用标准 JSON 则可借助支持带注释 JSONC 的客户端或在外部说明文档中记录）。几个月后当你再次打开这份配置准备微调时，清楚的备注能让你立刻回忆起当初为什么要加某条规则或某个端口，避免误删关键保护配置。

### 七、配置文件安全性与敏感字段自查清单
除了保证 YAML 缩进和 JSON 括号语法正确之外，每次从第三方社区参考别人分享的配置模板（例如公开博客或开源仓库里的“懒人配置”）时，务必重点核查以下四个关键字段是否暗藏风险：

| 需核查配置字段 | 安全检查内容 | 潜在风险防范 |
| :--- | :--- | :--- |
| **external-controller / clash_api** | 监听地址是否为 127.0.0.1，且是否设置了强 secret 密码 | 防止局域网同一 Wi-Fi 下的其他人直接远程接管你的客户端控制台 |
| **allow-lan** | 移动设备外带时是否处于 false 关闭状态 | 避免在酒店或咖啡馆把本机代理端口暴露给同网段陌生人蹭用 |
| **dns / nameserver** | 解析目标是否为公认主流机构（如阿里/腾讯/Cloudflare/Google） | 警惕被恶意模板偷偷改成来历不明的私人劫持 DNS 服务器 IP |
| **rules / rule-providers URL** | 远程规则集是否来自知名公开开源仓库且使用 HTTPS 拉取 | 防止被未知脚本偷偷注入恶意劫持或强制重定向特定银行、登录域名 |

养成“看懂字段再导入、校验语法再启动、剥离密钥再备份”的习惯，不仅能减少报错折腾，更能守住日常用网的最后一道安全防线。

**总结**：YAML 和 JSON 并没有看起来那么晦涩，它们只是客户端用来读取你网络偏好的结构化清单。守住“UTF-8 编码、YAML 只用空格不用 Tab、特殊字符加引号、JSON 结尾不留逗号、改动前做 `-t` 校验”这五条铁律，绝大多数配置文件加载崩溃都能在一分钟内自查解决。

对于需要频繁在不同服务器测试或切换多个配置版本的开发者与进阶用户，建议在本地工作目录中搭配 Git 版本管理或文本差异对比工具（如 VS Code Compare）来管理自己的基础配置模板，这样哪怕某一次微调把缩进改乱了，也能一眼高亮定位出究竟改动了哪一行，彻底告别盲目试错。
