import servicesRaw from '@/data/services.json';

export interface BrandService {
  id: string;
  name: string;
  rank: number;
  featured: boolean;
  official_url: string;
  invite_code: string;
  coupon_code: string;
  starting_price: string;
  starting_price_num: number;
  line_type: string;
  protocol: string;
  promotion_disclosure: string;
  verification_status: string;
  updated_at: string;
  summary: string;
  pending_fields: string[];
}

export interface BestTopicConfig {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  criteria: string;
  verifiedReady: boolean;
  filterNote: string;
  filterFn: (brand: BrandService) => boolean;
  relatedArticles: string[];
  faqs: { question: string; answer: string }[];
}

export const ALL_BRANDS: BrandService[] = [...(servicesRaw as BrandService[])].sort(
  (a, b) => a.rank - b.rank
);

export function getBrandById(id: string): BrandService | undefined {
  return ALL_BRANDS.find((b) => b.id === id);
}

export function getBrandProfileUrl(id: string): string {
  return `/brands/${id}/`;
}

export function getBrandReviewUrl(id: string): string {
  return `/reviews/${id}/`;
}

export function getBrandGoUrl(id: string): string {
  return `/go.html?id=${id}`;
}

export function getRelatedBrands(brand: BrandService, limit = 4): BrandService[] {
  const isIepl = brand.line_type.includes('IEPL');
  const isIplc = brand.line_type.includes('IPLC');
  const sameLine = ALL_BRANDS.filter(
    (b) =>
      b.id !== brand.id &&
      ((isIepl && b.line_type.includes('IEPL')) || (isIplc && b.line_type.includes('IPLC')))
  );
  const others = ALL_BRANDS.filter(
    (b) => b.id !== brand.id && !sameLine.some((s) => s.id === b.id)
  );
  return [...sameLine, ...others].slice(0, limit);
}

export const BEST_TOPICS: BestTopicConfig[] = [
  {
    slug: 'cheap',
    title: '高性价比平价专线机场筛选（15元/月及以下起步）',
    shortTitle: '平价入门',
    description:
      '基于当前已录入的公开起步价格，筛选月付起步价在 15 元/月及以下的品牌，帮助预算敏感用户快速对比入门门槛。',
    criteria: '公开起步价 ≤ 15元/月（依据 services.json 录入价格筛选，不含未公布的流量配额折算）',
    verifiedReady: true,
    filterNote: '仅按已录入的公开起步价格筛查；单 GB 真实等效单价与晚高峰稳定性仍待核实后补充。',
    filterFn: (b) => b.starting_price_num <= 15,
    relatedArticles: [
      'providers/provider-plan-pricing-and-billing-models',
      'providers/low-cost-direct-vs-premium-iepl-comparison',
      'insights/proxy-plan-buying-guide',
    ],
    faqs: [
      {
        question: '起步价 8–15 元/月是否意味着一定最省钱？',
        answer:
          '不一定。起步价仅代表最低购买门槛，不同品牌的入门套餐包含的月度流量配额（如 50GB vs 200GB）及节点倍率可能完全不同，实际性价比需等流量细则核实后结合等效单价评估。',
      },
      {
        question: '平价专线品牌适合什么用户先试用？',
        answer:
          '适合对跨国访问有基础需求、希望用最低月付成本先行验证本地宽带兼容性的个人用户。',
      },
    ],
  },
  {
    slug: 'iepl',
    title: 'IEPL 专线机场品牌专题名录',
    shortTitle: 'IEPL 专线',
    description:
      '汇集公开线路字段明确标注包含 IEPL 或内网专线的品牌档案，便于专注二层以太网专线架构的用户集中检索。',
    criteria: 'line_type 字段明确包含 “IEPL” 的已录入品牌',
    verifiedReady: true,
    filterNote: '本专题依据品牌公开标称线路类型汇总，实际底层传输路径与晚高峰丢包情况均标为待核实。',
    filterFn: (b) => b.line_type.includes('IEPL'),
    relatedArticles: [
      'technology/iepl-vs-iplc-architecture',
      'providers/iepl-dedicated-provider-profile-benchmark',
      'technology/network-congestion-peak-hour-mechanism',
    ],
    faqs: [
      {
        question: '标注 IEPL 专线的品牌彼此之间有差异吗？',
        answer:
          '有显著差异。即便同为 IEPL 专线，不同品牌的国内入口机房 BGP 覆盖、专线总带宽冗余以及超售控制策略都会影响晚高峰真实体验。',
      },
      {
        question: '如何自行核实某品牌是否真正在使用专线？',
        answer:
          '建议购买月付最低档后，观察昼夜延迟波动差值并核查订阅入口 IP 的 ASN 归属，参考本站《机场品牌资料核实清单》。',
      },
    ],
  },
  {
    slug: 'iplc',
    title: 'IPLC 专线机场品牌专题名录',
    shortTitle: 'IPLC 专线',
    description:
      '汇集公开线路字段明确标注为 IPLC 专线的品牌档案，适合关注国际私有租用线路与点对点专网传输的用户查阅。',
    criteria: 'line_type 字段明确包含 “IPLC” 的已录入品牌',
    verifiedReady: true,
    filterNote: '本专题依据品牌公开标称线路汇总，实际带宽负载、SLA 表现与节点明细暂待实测核实。',
    filterFn: (b) => b.line_type.includes('IPLC'),
    relatedArticles: [
      'technology/iepl-vs-iplc-architecture',
      'technology/cross-border-network-routing-paths',
      'providers/provider-information-verification-checklist',
    ],
    faqs: [
      {
        question: 'IPLC 和 IEPL 在日常使用上体感差距大吗？',
        answer:
          '对终端用户而言，两者的核心价值都是绕开公共互联网国际出口拥塞。实际使用中，服务商的入口多线覆盖与带宽负载控制往往比“IPLC 还是 IEPL”名词本身影响更大。',
      },
      {
        question: '为什么不少 IPLC 品牌起步价在 15–30 元/月？',
        answer:
          '运营商级国际私有租用线路采购门槛较高，月付 15–30 元通常对应小额入门流量档位，适合对延迟敏感但总流量需求适中的场景。',
      },
    ],
  },
  {
    slug: 'monthly',
    title: '支持月付起步的机场品牌汇总',
    shortTitle: '月付方案',
    description:
      '汇总公开标明“元/月”月付起步价的全部品牌。坚持月付短周期试用是降低预付费风险的最有效方式。',
    criteria: 'starting_price 字段明确包含月付计费周期（“元/月”）的已录入品牌',
    verifiedReady: true,
    filterNote: '23 家录入品牌均已公布月付起步参考价，具体是否同时提供按量付费或季度折扣需在官网进一步确认。',
    filterFn: (b) => b.starting_price.includes('/月'),
    relatedArticles: [
      'providers/provider-plan-pricing-and-billing-models',
      'insights/payment-channels-and-privacy-safety-guide',
      'insights/service-risk-and-outage-contingency-guide',
    ],
    faqs: [
      {
        question: '为什么首次使用品牌时优先推荐月付而非年付？',
        answer:
          '跨境代理行业存在上游机房调整、路由变动及运营周期风险。先通过月付最低档完成 7–30 天实测，能把资金风险锁定在最小范围。',
      },
      {
        question: '所有月付套餐都按 30 天整月重置流量吗？',
        answer:
          '不同面板可能采用“购买日起每 30 天重置”或“自然月 1 号重置”，下单前务必在官方购买页核对重置规则。',
      },
    ],
  },
  {
    slug: 'high-end',
    title: '中高端定位专线品牌筛选（20元/月及以上起步）',
    shortTitle: '进阶专线',
    description:
      '筛选公开起步价在 20 元/月及以上的专线品牌，观察高起步门槛定位服务商的线路类型与协议配置特征。',
    criteria: '公开起步价 ≥ 20元/月 且已提供线路类型说明的品牌',
    verifiedReady: true,
    filterNote: '价格门槛较高并不自动等同于更低丢包率；真实带宽冗余与设备限制仍标注为待实测与待核实。',
    filterFn: (b) => b.starting_price_num >= 20 && b.line_type !== '未提供线路类型',
    relatedArticles: [
      'providers/iepl-dedicated-provider-profile-benchmark',
      'providers/provider-evaluation-methodology',
      'use-cases/remote-work-ssh-and-git-sessions',
    ],
    faqs: [
      {
        question: '起步价 20–30 元/月的品牌一定比 8–15 元/月更稳吗？',
        answer:
          '不能仅凭定价下定论。更高的单价通常能为服务商提供更充裕的带宽采购空间，但最终稳定性仍取决于节点负载与运维透明度。',
      },
      {
        question: '如何评估进阶专线是否值得长期续费？',
        answer:
          '可在晚高峰 21:00–22:30 重点测试单线程加载速率、SSH 长连接保持及 Cloudflare 带载延迟指标。',
      },
    ],
  },
  {
    slug: 'beginner',
    title: '新手机场选购参考专题（低门槛 + 优惠码支持）',
    shortTitle: '新手参考',
    description:
      '面向首次接触专线与 VLESS 客户端的新手用户，筛选月付门槛较低（≤ 15元/月）且当前已录入有效优惠码的品牌。',
    criteria: '公开起步价 ≤ 15元/月 且已提供可用优惠码（coupon_code 非空）的品牌',
    verifiedReady: true,
    filterNote: '新手用户在下单前仍应先确认官方是否提供清晰客户端教程与工单支持，本专题筛选条件仅反映当前已录入公开字段。',
    filterFn: (b) => b.starting_price_num <= 15 && b.coupon_code.trim().length > 0,
    relatedArticles: [
      'clients/clash-verge-rev-desktop-guide',
      'clients/shadowrocket-ios-setup-guide',
      'insights/network-proxy-terminology-and-common-faq',
    ],
    faqs: [
      {
        question: '新手使用 VLESS 协议需要提前准备什么客户端？',
        answer:
          'Windows/macOS 推荐 Clash Verge Rev 或 v2rayN，iOS 推荐 Shadowrocket 或 Stash，Android 推荐 v2rayNG 或 sing-box，均完美支持 VLESS。',
      },
      {
        question: '新手买完套餐后第一件要做的事是什么？',
        answer:
          '从开源官方渠道下载客户端，导入订阅并保持“规则模式（Rule）”，确保国内网站直连、海外请求走代理。',
      },
    ],
  },
  {
    slug: 'ai',
    title: 'AI 工具网络适用品牌专题（待核实分类）',
    shortTitle: 'AI 场景（待核实）',
    description:
      'AI 对话与 IDE 编程助手对出口 IP 纯净度与非香港地区落地稳定性有严格要求。由于目前 23 家品牌的落地地区分布与 IP 风控表现尚未实测，暂不强行归类。',
    criteria: '需核实落地国家分布（日/新/美/台）、IP 风控纯净度及长连接 SSE 零丢包表现后方可正式入榜',
    verifiedReady: false,
    filterNote: '分类状态：待确认。在未完成各品牌真实落地地区与 AI 接口实测前，禁止凭名称或专线标签推断其 AI 解锁能力。',
    filterFn: () => false,
    relatedArticles: [
      'use-cases/ai-development-and-research-network',
      'knowledge/ip-address-residential-vs-datacenter',
      'providers/provider-evaluation-methodology',
    ],
    faqs: [
      {
        question: '为什么本专题暂时没有直接列出推荐品牌？',
        answer:
          '因为 AI 平台对出口 IP 区域（例如不支持香港）与并发风控极其敏感。在缺少各品牌真实落地节点池分布数据前，强行归类会误导读者。',
      },
      {
        question: '如何自行测试已购品牌是否适合 AI 开发？',
        answer:
          '选择日本、新加坡或美国节点配合“手动/故障转移（fallback）”策略组，连续测试流式长对话 30 分钟是否断线或频繁弹出人机验证。',
      },
    ],
  },
  {
    slug: 'streaming',
    title: '流媒体解锁适用品牌专题（待核实分类）',
    shortTitle: '流媒体（待核实）',
    description:
      '4K 流媒体与区域版权解锁高度依赖落地端原生 IP 或 DNS 解锁策略。当前数据库尚未完成各品牌流媒体实际解锁实测，本专题暂标记为待确认。',
    criteria: '需核实 Netflix / Disney+ / YouTube 区域解锁实测与晚高峰 4K 单线程吞吐表现后方可正式入榜',
    verifiedReady: false,
    filterNote: '分类状态：待确认。禁止未经实测宣称任何品牌“全解锁 4K 流媒体”。',
    filterFn: () => false,
    relatedArticles: [
      'use-cases/streaming-cdn-and-dns-unlock-analysis',
      'knowledge/dns-doh-fakeip-leak-prevention',
      'providers/relay-cost-effective-provider-benchmark',
    ],
    faqs: [
      {
        question: '专线品牌就一定能解锁全部海外流媒体吗？',
        answer:
          '不一定。专线只解决国内到境外的跨境传输质量，能否解锁特定流媒体平台取决于境外落地服务器的 IP 类型或 DNS 解锁配置。',
      },
      {
        question: '后续流媒体实测数据补充后，这个专题会怎么更新？',
        answer:
          '一旦完成可复现的流媒体解锁与晚高峰吞吐核实，我们将直接更新 services.json 字段，专题页会自动展示符合条件的品牌。',
      },
    ],
  },
  {
    slug: 'multi-device',
    title: '多设备与家庭网关适用品牌专题（待核实分类）',
    shortTitle: '多设备（待核实）',
    description:
      '多设备协同与软路由网关部署要求服务商明确允许较高的在线设备/IP 并发数及路由器接入权限。因各品牌设备限制条款尚未逐一核实，暂标记为待确认。',
    criteria: '需核实官方服务条款中的同时在线设备数、IP 并发限制与路由器网关兼容政策后方可正式入榜',
    verifiedReady: false,
    filterNote: '分类状态：待确认。购买前请务必在各品牌官方服务条款中确认设备并发上限。',
    filterFn: () => false,
    relatedArticles: [
      'use-cases/multi-device-and-home-gateway-setup',
      'use-cases/monthly-data-usage-planning-guide',
      'providers/provider-information-verification-checklist',
    ],
    faqs: [
      {
        question: '为什么多设备用户不能盲目下单？',
        answer:
          '部分入门套餐仅允许 2–3 台设备或单个公网 IP 同时在线，若手机 5G、公司电脑与家里软路由同时连接，可能触发异常并发限制。',
      },
      {
        question: '在确认官方条款前应该如何稳妥购买？',
        answer:
          '先通过官方工单或购买页 FAQ 确认同时在线设备限制，并优先以月付最低档测试家庭内网多设备并发稳定性。',
      },
    ],
  },
];
