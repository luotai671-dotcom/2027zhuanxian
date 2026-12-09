export type PillarId =
  | 'technology'
  | 'providers'
  | 'use-cases'
  | 'clients'
  | 'knowledge'
  | 'insights';

export interface SubTopic {
  slug: string;
  label: string;
  description: string;
}

export interface PillarConfig {
  id: PillarId;
  name: string;
  shortName: string;
  englishName: string;
  seoTitle: string;
  path: string;
  description: string;
  icon: string;
  accentColor: string;
  subTopics: SubTopic[];
}

export const SITE_CONFIG = {
  brandName: '2027专线机场研究站',
  englishName: '2027 Dedicated Network Research Station',
  shortName: '2027专线研究站',
  domain: 'https://2027zhuanxiancsz.top',
  locale: 'zh-CN',
  defaultTitle: '2027机场推荐与深度评测｜专线机场排行榜、IEPL/IPLC线路解析与选购指南',
  defaultDescription:
    '2027专线机场研究站专注机场品牌推荐、机场深度评测、IEPL/IPLC专线技术解析、机场套餐价格对比、线路协议研究及客户端使用教程，提供品牌资料核实、选购参考与网络技术知识。',
  hero: {
    eyebrow: '2027 DEDICATED NETWORK RESEARCH LAB',
    title: '专线网络与机场行业研究中心',
    subtitle:
      '从线路技术到机场服务，从客户端配置到网络知识，建立系统化的行业参考资料库。',
    primaryCta: {
      label: '进入技术研究',
      href: '/technology/',
    },
    secondaryCta: {
      label: '浏览行业资料',
      href: '/providers/',
    },
  },
  authorDefault: '2027专线研究站编辑部',
  email: 'research@2027zhuanxiancsz.top',
  githubUrl: 'https://github.com/2027zhuanxiancsz/research-lab',
  license: 'MIT',
} as const;

export const PILLARS: PillarConfig[] = [
  {
    id: 'technology',
    name: '线路技术研究',
    shortName: '线路技术',
    englishName: 'Line Technology',
    seoTitle: '机场线路技术解析｜IEPL、IPLC、VLESS与传输架构研究',
    path: '/technology/',
    description:
      '深入解析 IEPL、IPLC、BGP、网络中转与直连架构，研究延迟、丢包、流量倍率与晚高峰拥堵的底层成因。',
    icon: 'network',
    accentColor: 'tech-blue',
    subTopics: [
      { slug: 'iepl', label: 'IEPL 专线', description: '国际以太网专线二层传输与 SLA 机制' },
      { slug: 'iplc', label: 'IPLC 专线', description: '国际私有租用线路与点对点物理通道' },
      { slug: 'bgp', label: 'BGP 路由', description: '多线 BGP 自治系统公告与路径优化' },
      { slug: 'relay', label: '网络中转', description: '国内入口转发与隧道封装传输架构' },
      { slug: 'direct-connection', label: '直连线路', description: '公网直连链路特征与跨境路由抖动' },
      { slug: 'network-routing', label: '路由调度', description: 'ASN 互联、去回程路径与策略路由' },
      { slug: 'latency', label: '延迟分析', description: 'RTT、传播时延与握手延迟拆解' },
      { slug: 'packet-loss', label: '丢包排查', description: 'TCP 重传、QoS 限速与链路丢包定位' },
      { slug: 'traffic-multiplier', label: '流量倍率', description: '高成本线路倍率计费模型与计算方式' },
      { slug: 'network-congestion', label: '网络拥堵', description: '晚高峰国际出口拥塞与带宽争抢机制' },
    ],
  },
  {
    id: 'providers',
    name: '机场品牌观察',
    shortName: '品牌观察',
    englishName: 'Provider Observatory',
    seoTitle: '2027机场品牌排行榜与深度评测｜机场品牌资料库',
    path: '/providers/',
    description:
      '建立可核实的机场品牌资料档案，记录官网信息、套餐结构、线路构成、协议兼容性与服务限制，拒绝虚构宣传。',
    icon: 'building',
    accentColor: 'deep-sea',
    subTopics: [
      { slug: 'directory', label: '品牌名录', description: '按线路与定位整理的可核实服务商档案' },
      { slug: 'reviews', label: '深度评测', description: '基于公开资料与客观指标的结构化评估' },
      { slug: 'comparison', label: '架构对比', description: '不同定位服务商的线路与套餐差异对照' },
      { slug: 'updates', label: '动态追踪', description: '节点变更、协议调整与域名迁移记录' },
      { slug: 'pricing', label: '套餐价格', description: '月付/年付成本、流量单价与倍率核算' },
      { slug: 'verification', label: '资料核实', description: '来源审计标准与待核实字段说明' },
    ],
  },
  {
    id: 'use-cases',
    name: '使用场景研究',
    shortName: '使用场景',
    englishName: 'Use Cases',
    seoTitle: '2027机场推荐指南｜不同预算、设备与使用场景选购',
    path: '/use-cases/',
    description:
      '从真实业务与日常使用需求切入，分析 AI 协同开发、跨境办公、流媒体、移动漫游与多设备并发对网络的具体要求。',
    icon: 'compass',
    accentColor: 'teal',
    subTopics: [
      { slug: 'ai-work', label: 'AI 科研与开发', description: 'API 长连接、低抖动与纯净出口 IP 要求' },
      { slug: 'cross-border-office', label: '跨境办公', description: '视频会议、SaaS 访问与企业协同稳定性' },
      { slug: 'streaming', label: '流媒体解析', description: 'CDN 调度、DNS 解锁与高码率缓冲分析' },
      { slug: 'mobile', label: '移动端漫游', description: '蜂窝网络切换、低功耗与断线重连' },
      { slug: 'multi-device', label: '多设备协同', description: '家庭网关、多终端并发与设备数限制' },
      { slug: 'remote-work', label: '远程协作', description: 'SSH、Git 与远程桌面低延迟会话保持' },
      { slug: 'data-usage', label: '流量规划', description: '不同工作负载下的月度流量消耗估算' },
    ],
  },
  {
    id: 'clients',
    name: '客户端实验室',
    shortName: '客户端',
    englishName: 'Client Lab',
    seoTitle: 'AI工具与网络客户端使用教程｜安装、配置与操作指南',
    path: '/clients/',
    description:
      '系统梳理主流代理客户端的内核差异、安装方法、订阅导入、分流规则配置与常见故障排查手册。',
    icon: 'terminal',
    accentColor: 'tech-blue',
    subTopics: [
      { slug: 'clash', label: 'Clash 生态', description: 'Mihomo 内核架构与通用配置规范' },
      { slug: 'clash-verge', label: 'Clash Verge', description: '跨平台桌面端配置、TUN 模式与覆写脚本' },
      { slug: 'shadowrocket', label: 'Shadowrocket', description: 'iOS 端分流规则、模块与连通性测试' },
      { slug: 'v2rayn', label: 'v2rayN', description: 'Windows 端多内核调度与系统代理设置' },
      { slug: 'v2rayng', label: 'v2rayNG', description: 'Android 端分应用代理与电池优化配置' },
      { slug: 'sing-box', label: 'sing-box', description: '新一代通用代理平台与 JSON 配置结构' },
      { slug: 'stash', label: 'Stash', description: 'Apple 生态规则引擎与 MitM 调试技巧' },
      { slug: 'installation', label: '安装指南', description: '官方发行版校验与哈希验证流程' },
      { slug: 'configuration', label: '规则配置', description: 'GeoSite/GeoIP 分流与策略组编排' },
      { slug: 'subscription', label: '订阅管理', description: '订阅格式转换、定时更新与故障诊断' },
    ],
  },
  {
    id: 'knowledge',
    name: '网络知识库',
    shortName: '网络知识',
    englishName: 'Network Knowledge',
    seoTitle: '网络知识库｜IP地址、ASN、DNS与网络安全研究',
    path: '/knowledge/',
    description:
      '系统化科普代理协议原理、DNS 解析机制、TUN 虚拟网卡、分流路由与 IP 地址属性，夯实网络基础认知。',
    icon: 'book-open',
    accentColor: 'deep-sea',
    subTopics: [
      { slug: 'protocols', label: '协议总览', description: '加密传输、握手开销与抗干扰能力演进' },
      { slug: 'shadowsocks', label: 'Shadowsocks', description: 'AEAD 与 2022 协议加密原理分析' },
      { slug: 'trojan', label: 'Trojan', description: 'TLS 伪装特征与回落机制解析' },
      { slug: 'vless', label: 'VLESS', description: '轻量级无状态协议与 XTLS-Vision 特性' },
      { slug: 'hysteria2', label: 'Hysteria2', description: '基于 QUIC 的拥塞控制与高丢包优化' },
      { slug: 'dns', label: 'DNS 机制', description: 'DoH/DoT、Fake-IP 与 DNS 泄漏防护' },
      { slug: 'tun', label: 'TUN 模式', description: '三层虚拟网卡接管与系统代理差异' },
      { slug: 'routing', label: '分流路由', description: '国内外分流逻辑与规则匹配优先级' },
      { slug: 'ip-address', label: 'IP 地址基础', description: 'ASN 归属、数据中心 IP 与广播路由' },
      { slug: 'residential-ip', label: '住宅 IP', description: 'ISP 原生家宽与机房 IP 的风控差异' },
      { slug: 'network-security', label: '网络安全', description: '传输层隐私、证书校验与防泄漏策略' },
    ],
  },
  {
    id: 'insights',
    name: '行业观察与实用指南',
    shortName: '行业观察',
    englishName: 'Industry Insights',
    seoTitle: '机场行业观察与技术研究｜2027行业趋势与资料分析',
    path: '/insights/',
    description:
      '追踪有可靠来源的行业结构变化、支付与合规风险、套餐购买决策框架及高频技术问题解答。',
    icon: 'compass-rose',
    accentColor: 'teal',
    subTopics: [
      { slug: 'industry-research', label: '行业研究', description: '跨境专线成本结构与市场供给分析' },
      { slug: 'market-changes', label: '市场变化', description: '上游运营商调整与技术栈迁移趋势' },
      { slug: 'buying-guide', label: '选购指南', description: '套餐结构评估与避免营销陷阱的方法' },
      { slug: 'payment-methods', label: '支付方式', description: '常见支付渠道的可用性与隐私注意事项' },
      { slug: 'service-risks', label: '服务风险', description: '稳定性风险识别与数据备份建议' },
      { slug: 'faq', label: '常见问题', description: '高频网络疑问与概念澄清合集' },
      { slug: 'troubleshooting', label: '故障排查', description: '断连、高延迟与证书报错系统性诊断' },
    ],
  },
];

export const PILLAR_MAP = Object.fromEntries(
  PILLARS.map((pillar) => [pillar.id, pillar])
) as Record<PillarId, PillarConfig>;

export const NAV_ITEMS = PILLARS.map((p) => ({
  id: p.id,
  label: p.shortName,
  fullName: p.name,
  href: p.path,
}));
