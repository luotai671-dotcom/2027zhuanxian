---
title: "远程规则集（Rule Provider）与本地覆写（Override）自动化配置"
description: "详解代理客户端中 Rule Provider 远程规则集自动更新、classical/domain/ipcidr 三种行为模式，以及利用本地 Override 覆写机制永久保留个人自定义分流与 DNS 规则。"
slug: "rule-provider-and-override-automation"
category: "clients"
subTopic: "configuration"
articleType: "client"
primaryKeyword: "Rule Provider与Override配置"
secondaryKeywords:
  - "远程规则集自动更新"
  - "本地覆写Script与Merge"
  - "订阅更新不覆盖自定义"
longTailKeywords:
  - "Clash更新订阅后自定义规则被覆盖怎么办"
  - "rule-providers里的behavior参数怎么选"
  - "Clash Verge全局扩展脚本Override怎么用"
  - "怎么给订阅配置自动追加指定域名分流"
searchIntent: "彻底解决每次更新远程订阅后个人手工修改的规则、策略组或 DNS 参数就被清空的问题，学会用 Rule Provider 和本地 Override 实现自动化持久维护。"
publishedAt: "2026-12-09"
updatedAt: "2026-12-09"
author: "2027专线研究站编辑部"
tags:
  - "客户端配置"
  - "Rule Provider"
  - "Override"
  - "自动化"
relatedArticles:
  - "clients/proxy-client-rule-configuration-basics"
  - "clients/yaml-and-json-client-profile-structure"
  - "clients/subscription-management-and-conversion"
  - "clients/clash-verge-rev-desktop-guide"
faqs:
  - question: "为什么我手动改好了机场订阅里的几条规则，结果过两天点了一下“更新订阅”，全都没了？"
    answer: "因为远程订阅（Profile）的更新逻辑是用远端服务器最新拉取到的整份配置文件**覆盖**本地旧副本。任何直接写在原订阅文件里的手工修改都会在下次更新时被抹除。正确做法是把个人改动写入客户端的 **本地覆写（Merge / Script Override）** 模块，每次更新后会自动重新叠加。"
  - question: "`rule-providers` 里的 `behavior` 字段（`domain`、`ipcidr`、`classical`）有什么区别？"
    answer: "`domain` 仅包含纯域名匹配，采用高效的字典树检索且内存占用极低；`ipcidr` 仅包含 IP 网段；`classical` 则允许混合编写 `DOMAIN-SUFFIX`、`IP-CIDR`、`PROCESS-NAME` 等多种传统规则语句。能拆成纯 `domain` / `ipcidr` 的尽量不用 `classical`，可显著降低移动端内存与 CPU 消耗。"
  - question: "除了 `yaml` 文本格式，现在为什么越来越多人推荐 `.mrs` 或 `.srs` 二进制规则集？"
    answer: "当规则数量动辄达到数万条时，纯文本 YAML 解析非常耗费内存和启动时间。Mihomo 的 `.mrs` 与 sing-box 的 `.srs` 是预编译二进制规则集，加载速度达到毫秒级，在低内存路由器或手机后台运行极其轻量稳定。"
  - question: "如果我在远程规则集里设置了自动更新 `interval: 86400`，更新失败会影响当前正常上网吗？"
    answer: "不会断网。客户端在本地会缓存一份上一次成功拉取的 `path` 规则文件；如果定时拉取远端 GitHub/CDN 规则集超时失败，内核会继续沿用本地旧缓存正常分流，并在下个周期再试。"
sources:
  - title: "Mihomo Rule Providers Documentation"
    url: "https://wiki.metacubex.one/config/rule-providers/"
    note: "Mihomo 远程规则集格式与 behavior 规范"
  - title: "Clash Verge Rev Merge & Script Guides"
    url: "https://www.clashverge.dev/guide/merge.html"
    note: "桌面端 Merge 与 JavaScript 覆写机制说明"
reviewStatus: "verified"
---

## 首屏核心结论

**维护代理客户端最省心的姿势，永远是“让订阅只负责下发最新节点，让 Rule Provider 负责动态规则库，让本地 Override（Merge / Script）负责永久守住你的个人定制规则”**。如果每次更新完订阅都要重新手动改一遍文件，不仅极其繁琐，还容易引入语法错误。通过引入模块化的 **Rule Provider（远程规则集）** 按天自动同步分流列表，再配合桌面端或内核内置的 **Override 局部覆写**，无论远端订阅如何频繁增删节点、更新域名，你的个性化 DNS、白名单与策略组排序都会像流水线一样自动保留并生效。

---

## 一、为什么不能直接手改远程订阅文件？

在实际使用 [节点订阅管理与转换流程](/clients/subscription-management-and-conversion/) 时，服务商或自建面板下发的订阅链接往往会隔几天就更新节点 IP、端口或者调整节点名称。只要客户端执行了自动定时更新或手动刷新，客户端就会把本地缓存的 `.yaml` 或 `.json` 整份替换掉。
更糟糕的是，很多用户原本在本地改顺手了“某工作域名直连”“某几个私有内网走 `fake-ip-filter`”，一旦被覆盖重置，第二天早上上班突然发现公司内网打不开了，又得从头排查一遍。

将配置拆解为**“底层节点订阅 + 远程规则集 + 本地覆写脚本”**三层解耦结构，正是为了从工程机制上终结这种重复劳动：

![远程规则集与本地 Override 覆写机制](/images/topics/configuration/rule-provider-and-override-automation-1.svg)
*图 1：订阅更新后自动叠加远程 Rule Provider 与本地 Override 覆写的三层流水线示意图（技术原理示意）*

---

## 二、Rule Provider 远程规则集核心参数与格式演进

**Rule Provider（在 sing-box 中称为 `rule_set`）** 允许你在主配置里只写短短几行声明，把成千上万条繁杂的域名或 IP 列表拆到外部独立文件或远程托管地址中按周期自动更新。

| 参数 / 格式 | 含义与作用 | 推荐配置实践 |
| :--- | :--- | :--- |
| **`type: http / file`** | 区分是通过 HTTPS 远程定时拉取，还是读取本地磁盘自建规则文件 | 公共列表用 `http` 定期同步；公司极密内网列表建议放本地 `file` |
| **`behavior: domain / ipcidr / classical`** | 声明该规则集内部数据的结构类型 | 纯域名集务必用 `domain`、纯 IP 段用 `ipcidr`，比混杂的 `classical` 省内存得多 |
| **`format: yaml / text / mrs`** | 规则集文件格式；`.mrs` / `.srs` 为预编译二进制格式 | 现代内核优先选用 `.mrs`（Mihomo）或 `.srs`（sing-box），启动极快 |
| **`path`** | 远程文件拉取后保存在本地磁盘的缓存路径 | 确保不同规则集填不同的 `./ruleset/xxx` 路径，防止互相写覆盖 |
| **`interval: 86400`** | 自动检查更新周期（单位：秒，86400 即每天一次） | 日常规则建议 `86400`（24 小时）即可，无需每分钟高频轮询浪费流量 |

![Rule Provider behavior 类型与二进制规则集对比](/images/topics/configuration/rule-provider-and-override-automation-2.svg)
*图 2：classical、domain 与预编译二进制（.mrs/.srs）规则集在性能与适用场景上的差异（技术原理示意）*

### 特别提醒：远程规则集自身如何更新拉取？
很多国内用户在配置了托管在 GitHub 上的远程 `rule-providers` 后，发现第一次或更新时经常拉取超时。解决关键有两点：
1. 确认规则集的 `url` 具备国内稳定可达镜像或直连访问能力，或者使用客户端支持的代理拉取通道；
2. 不要把几十个来源不明、互不兼容的巨型第三方规则库全部塞进同一个配置，精简保留自己真正需要的 3–6 个高质量规则集，既加快加载速度又降低误判概率。

---

## 三、本地覆写（Override）的两大主流方式：Merge vs Script

以桌面端主流的 [Clash Verge Rev](/clients/clash-verge-rev-desktop-guide/) 或类似支持扩展覆写的客户端为例，通常提供两种非破坏性的本地叠加方案：

1. **Merge（YAML 合并覆写）**：
   - 适合**不熟悉编程、只想简单增减几条规则或改几个基础参数**的用户；
   - 客户端提供 `prepend-rules`（把你的几条 rule 自动插入到原订阅规则列表的最顶部）、`append-rules`（追加到末尾）以及覆盖特定字段（如覆写 `dns:` 中的 `fake-ip-filter`）。因为是声明式合并，原订阅更新节点后你的置顶规则依然稳稳排在最前面；
2. **Script（JavaScript 动态覆写脚本）**：
   - 适合有**精细自动化编排需求**的高阶玩家或开发者；
   - 它把拉取解析后的整份配置对象作为 `config` 参数传入一个 `main(config)` 函数，你可以用几行 JS 代码批量删除名称里含有“过期提示/官网公告”的无效节点条目、自动创建按地区关键词（如香港、日本、美国）正则筛选的 `url-test` / `fallback` 子策略组，甚至统一把所有规则里的旧组名重定向到自己习惯的策略组名。

![Merge 声明合并与 Script 脚本覆写工作对比](/images/topics/configuration/rule-provider-and-override-automation-3.svg)
*图 3：Merge 置顶插入（prepend-rules）与 JS Script 动态改造订阅对象的流程对照（技术原理示意）*

---

## 四、实操防踩坑与安全变更策略

| 实践场景 | 推荐操作规范 | 常见翻车避坑提示 |
| :--- | :--- | :--- |
| **同时存在多个 `prepend-rules`** | 按“精确直连域名 → 专用业务域名 → 本地私有段”顺序排好 | 不要在个人覆写里随便插入宽泛的 `MATCH`，否则会截断原订阅后面的全部分流规则 |
| **使用网上抄来的别人 JS 覆写脚本** | 先读懂脚本逻辑，确认没有强行修改不明远程地址、没有硬编码覆盖掉你的 `dns` 安全设置 | **绝不运行来源不明、经过混淆加密的扩展脚本**，防患于未然（安全核验见 [安装包与代码安全指南](/clients/client-installation-security-verification/)） |
| **修改全局覆写后全网突然断连** | 先在客户端关闭对应覆写开关恢复原订阅验证，再用内核测试或控制台日志查看报错 | 排查是不是 JS 脚本里引用了一个当前订阅里根本不存在的节点名或策略组名 |
| **多台电脑同步同一套覆写** | 把自己的 Merge/Script 文件单独存放在云端私有笔记或 Git 私有库中 | 覆写文件里**不包含机场订阅密钥 URL**，仅存纯通用逻辑，同步起来既安全又干净 |

### 五、Merge 与 JavaScript Override 实用脚本示例拆解

为了让不同技术背景的读者都能直接上手本地覆写，下面分别展示一份**零编程基础的 Merge 模板**与一份**结构清晰的 JS Script 模板**：

**方案 A：Merge 声明式覆写（适合绝大部分日常用户）**
~~~yaml
prepend-rules:
  - DOMAIN-SUFFIX,internal-oa.example.com,DIRECT
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve

dns:
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
~~~
这类声明式语法由客户端在每次刷新订阅后自动按约定合并进主配置，既不会破坏原订阅里的所有节点名称，又能保证你的内网规则永远排在第一顺位。

**方案 B：JavaScript 动态覆写（适合批量筛选节点与重构策略组）**
~~~javascript
function main(config) {
  if (Array.isArray(config.rules)) {
    config.rules.unshift(
      "DOMAIN-SUFFIX,github.com,🚀 节点选择",
      "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve"
    );
  }
  if (Array.isArray(config.proxies)) {
    config.proxies = config.proxies.filter(
      (p) => !/剩余流量|套餐到期|官网/.test(p.name)
    );
  }
  return config;
}
~~~

在运行任何覆写逻辑后，建议按照以下三步完成闭环验证：
1. **在客户端内点击“查看当前最终生效配置（View Runtime Config）”**：现代桌面端通常允许一键预览经过 Merge 和 JS Script 处理后的最终合并版 YAML，确认里面没有重复规则、也没有把所有节点过滤成空数组；
2. **留意 rule-providers 的本地磁盘占用与更新频率**：如果挂载了大型规则集，建议将非关键列表的更新间隔设为 86400（每天）甚至 604800（每周），避免在外出用手机热点时后台频繁拉取几兆甚至十几兆规则文本；
3. **版本升级兼容性**：当客户端大版本升级内核（例如旧版 Clash 升级到新版 Mihomo）时，顺手检查一次自己的 JS Override 是否使用了已被废弃的旧字段名，及时微调即可保持长期稳定。

### 六、复杂环境下的 Rule Provider 缓存管理与协同实践

当你在多条订阅、多个 Rule Provider 规则集以及本地 Override 之间建立起自动化流水线后，长期运行中仍需关注三个容易被忽视的维护细节：

1. **避免同名策略组引用断裂**：无论是远程规则集还是本地 Override，规则行末尾指向的策略组名称（例如 🚀 节点选择）必须与订阅或脚本最终生成的 proxy-groups 名称**一字不差（包括表情符号与空格）**。如果你更换了一家新服务商，新订阅里的主策略组改成了“Proxy”或“自动选择”，而 Override 脚本里仍硬编码着旧名称，客户端就会报错“找不到对应策略组”；因此推荐在 JS Override 里用统一映射逻辑自动接管或重命名主策略组；
2. **定期清理不再使用的旧 ruleset 缓存文件**：随着长期折腾，客户端配置目录下的 ruleset 文件夹里可能会残留几十个早期测试过、现在早已从配置里删掉的旧规则文件。每隔半年顺手清理一次冗余缓存，可以让目录结构始终保持清爽可查；
3. **关注公共规则仓库的上游变更公告**：如果挂载了开源社区维护的第三方规则集（如常见直连域名集、流媒体域名集），偶尔遇到某个域名分类出现争议或仓库分支结构迁移（例如从 yaml 全面转向更高效的 mrs 二进制格式）时，留意上游仓库说明并同步更新 URL 与 format 参数，才能确保自动更新机制长期持续生效而不静默失效。

### 七、从“手改配置”平滑迁移到“Override 自动化”的三步步骤
如果你目前手里正有一份之前辛辛苦苦手动改过很多行的完整订阅 YAML，想要立刻切换到更省心的本地覆写模式，只需花五分钟按以下三步完成平滑迁移：

1. **提取个人手工改动清单**：把你之前自己手加的那几条公司内网直连规则、特定 AI/开发工具策略组以及自定义 fake-ip-filter 域名单独复制出来，整理进一个纯 Merge 文本或简短 JS 覆写文件里；
2. **重新拉取一份干净的原始远程订阅**：在客户端新增同一个订阅链接，确认不带任何手工修改的原版订阅能够正常连通使用；
3. **绑定并开启本地覆写后对比 Runtime Config**：把第一步整理好的覆写脚本挂载到这个新订阅上，点击刷新订阅并查看“最终生效配置预览”，确认你的个人规则已经稳稳排在最顶部，而远端最新节点列表也原汁原味保留了下来。

完成这三步交接后，旧的那份手工硬改配置就可以作为历史快照封存，从此彻底告别每次更新订阅都要重新复制粘贴规则的繁琐循环。

**总结**：把节点清单交给订阅、把高频规则库交给 Rule Provider、把个人偏好交给本地 Override，是现代代理客户端配置从“每次手忙脚乱改文件”走向“一次配置长期省心”的分水岭。配合 [YAML 与 JSON 语法校验规范](/clients/yaml-and-json-client-profile-structure/)，你就能建立起一套清晰可复用的自动化配置体系。

通过这种“节点订阅、远程规则库、本地覆写”三者权责清晰的模块化管理方式，哪怕未来你因为出行或业务需求更换了不同的网络客户端或服务器方案，你积累多年的分流习惯和白名单规则依然可以原封不动迁移复用，真正把精力花在核心工作上而非反复折腾配置文件。
