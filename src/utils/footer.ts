import { PILLARS } from '@/config/site';
import { getAllPublishedArticles, getArticleUrl } from '@/utils/content';
import { ALL_BRANDS, BEST_TOPICS, getBrandProfileUrl, getBrandReviewUrl } from '@/utils/services';
import { ALL_AI_TOOLS, getAiToolUrl } from '@/utils/aiTools';

export interface FooterLink {
  label: string;
  href: string;
  kind?: 'secondary' | 'longtail' | 'brand' | 'cta';
}

export interface FooterGroup {
  id: string;
  title: string;
  primaryKeyword: string;
  links: FooterLink[];
  ctaLink?: FooterLink;
}

export interface FooterData {
  columns: FooterGroup[];
  hotTopics: FooterLink[];
  utilityLinks: FooterLink[];
  totalLinks: number;
}

/**
 * 动态生成全站统一的五栏 SEO 关键词矩阵页脚数据：
 * - 从 services.json、ai-tools.json、PILLARS 与已发布文章集合动态校验路由；
 * - 自动过滤尚未发布的文章或空专题，且保证同一目标 URL 在页脚内仅保留一个主要入口。
 */
export async function getFooterData(): Promise<FooterData> {
  const publishedArticles = await getAllPublishedArticles();
  const publishedArticleUrls = new Set(publishedArticles.map((a) => getArticleUrl(a)));
  const publishedSubtopicUrls = new Set<string>();

  for (const pillar of PILLARS) {
    for (const sub of pillar.subTopics) {
      const hasPublished = publishedArticles.some(
        (a) => a.data.category === pillar.id && a.data.subTopic === sub.slug
      );
      if (hasPublished) {
        publishedSubtopicUrls.add(`/${pillar.id}/${sub.slug}/`);
      }
    }
  }

  const staticRoutes = new Set<string>([
    '/',
    '/brands/',
    '/compare/',
    '/search/',
    '/providers/',
    '/providers/directory/',
    '/providers/reviews/',
    '/providers/comparison/',
    '/providers/updates/',
    '/providers/pricing/',
    '/providers/verification/',
    '/clients/',
    '/clients/ai/compare/',
    '/rss.xml',
    '/sitemap.xml',
    '/llms.txt',
    ...PILLARS.map((p) => p.path),
    ...BEST_TOPICS.map((t) => `/best/${t.slug}/`),
    ...ALL_BRANDS.map((b) => getBrandProfileUrl(b.id)),
    ...ALL_BRANDS.map((b) => getBrandReviewUrl(b.id)),
    ...ALL_AI_TOOLS.map((t) => getAiToolUrl(t.slug)),
  ]);

  const isValidRoute = (href: string): boolean =>
    staticRoutes.has(href) || publishedArticleUrls.has(href) || publishedSubtopicUrls.has(href);

  const usedUrls = new Set<string>();
  const pickLinks = (items: FooterLink[]): FooterLink[] => {
    const out: FooterLink[] = [];
    for (const item of items) {
      if (!isValidRoute(item.href) || usedUrls.has(item.href)) continue;
      usedUrls.add(item.href);
      out.push(item);
    }
    return out;
  };

  // 从 services.json 动态读取前三名代表品牌
  const top1 = ALL_BRANDS[0];
  const top2 = ALL_BRANDS[1];
  const top3 = ALL_BRANDS[2];

  // 第一栏：机场推荐与选购
  const col1Links = pickLinks([
    { label: '便宜机场推荐', href: '/best/cheap/', kind: 'secondary' },
    { label: '高性价比机场', href: '/providers/relay-cost-effective-provider-benchmark/', kind: 'secondary' },
    { label: '专线机场推荐', href: '/best/iepl/', kind: 'secondary' },
    { label: '稳定机场推荐', href: '/best/high-end/', kind: 'secondary' },
    { label: '新手机场推荐', href: '/best/beginner/', kind: 'secondary' },
    { label: '大流量机场推荐', href: '/best/streaming/', kind: 'secondary' },
    { label: '月付机场推荐', href: '/best/monthly/', kind: 'secondary' },
    { label: '备用机场推荐', href: '/best/multi-device/', kind: 'secondary' },
    { label: '新手如何选择机场', href: '/insights/proxy-plan-buying-guide/', kind: 'longtail' },
    { label: '机场套餐怎么选择', href: '/providers/provider-plan-pricing-and-billing-models/', kind: 'longtail' },
    { label: '机场稳定性怎么看', href: '/providers/iepl-dedicated-provider-profile-benchmark/', kind: 'longtail' },
    { label: '机场流量买多少合适', href: '/use-cases/monthly-data-usage-planning-guide/', kind: 'longtail' },
  ]);

  // 第二栏：机场品牌与深度评测
  const col2Links = pickLinks([
    { label: '机场品牌库', href: '/providers/directory/', kind: 'secondary' },
    { label: '品牌观察中心', href: '/providers/', kind: 'secondary' },
    { label: '机场深度评测', href: '/providers/reviews/', kind: 'secondary' },
    { label: '机场横向对比', href: '/compare/', kind: 'secondary' },
    { label: '机场套餐分析', href: '/providers/pricing/', kind: 'secondary' },
    { label: '机场架构对比', href: '/providers/comparison/', kind: 'secondary' },
    { label: '机场资料核实', href: '/providers/verification/', kind: 'secondary' },
    { label: '机场动态追踪', href: '/providers/updates/', kind: 'secondary' },
    ...(top1 ? [{ label: `${top1.name}品牌档案`, href: getBrandProfileUrl(top1.id), kind: 'brand' as const }] : []),
    ...(top2 ? [{ label: `${top2.name}深度评测`, href: getBrandReviewUrl(top2.id), kind: 'brand' as const }] : []),
    ...(top3 ? [{ label: `${top3.name}品牌档案`, href: getBrandProfileUrl(top3.id), kind: 'brand' as const }] : []),
    { label: '机场深度评测怎么看', href: '/providers/provider-evaluation-methodology/', kind: 'longtail' },
    { label: '机场品牌怎么判断', href: '/providers/provider-information-verification-checklist/', kind: 'longtail' },
  ]);
  const col2Cta = isValidRoute('/brands/') && !usedUrls.has('/brands/')
    ? (() => {
        usedUrls.add('/brands/');
        return { label: `查看全部 ${ALL_BRANDS.length} 家品牌 →`, href: '/brands/', kind: 'cta' as const };
      })()
    : undefined;

  // 第三栏：线路技术与协议知识
  const col3Links = pickLinks([
    { label: 'IEPL专线', href: '/technology/iepl/', kind: 'secondary' },
    { label: 'IPLC专线', href: '/technology/iplc/', kind: 'secondary' },
    { label: 'VLESS协议', href: '/knowledge/vless/', kind: 'secondary' },
    { label: 'Trojan协议', href: '/knowledge/trojan/', kind: 'secondary' },
    { label: 'Shadowsocks协议', href: '/knowledge/shadowsocks/', kind: 'secondary' },
    { label: 'Hysteria2协议', href: '/knowledge/hysteria2/', kind: 'secondary' },
    { label: 'BGP路由', href: '/technology/bgp/', kind: 'secondary' },
    { label: '网络延迟分析', href: '/technology/latency/', kind: 'secondary' },
    { label: '流量倍率机制', href: '/technology/traffic-multiplier/', kind: 'secondary' },
    { label: 'IEPL和IPLC有什么区别', href: '/technology/iepl-vs-iplc-architecture/', kind: 'longtail' },
    { label: '机场专线与中转有什么区别', href: '/technology/relay-vs-direct-routing/', kind: 'longtail' },
    { label: 'VLESS协议是什么', href: '/knowledge/vless-reality-xtls-architecture/', kind: 'longtail' },
    { label: '机场线路延迟怎么看', href: '/technology/latency-and-packet-loss-diagnosis/', kind: 'longtail' },
    { label: '机场流量倍率是什么意思', href: '/technology/traffic-multiplier-billing-model/', kind: 'longtail' },
  ]);

  // 第四栏：客户端与 AI 工具教程
  const col4Links = pickLinks([
    { label: 'Clash使用教程', href: '/clients/clash/', kind: 'secondary' },
    { label: 'Shadowrocket使用教程', href: '/clients/shadowrocket/', kind: 'secondary' },
    { label: 'v2rayN配置教程', href: '/clients/v2rayn/', kind: 'secondary' },
    { label: 'v2rayNG使用教程', href: '/clients/v2rayng/', kind: 'secondary' },
    { label: 'sing-box教程', href: '/clients/sing-box/', kind: 'secondary' },
    { label: 'Stash配置教程', href: '/clients/stash/', kind: 'secondary' },
    { label: 'ChatGPT使用教程', href: '/clients/ai/chatgpt/', kind: 'secondary' },
    { label: 'Claude使用教程', href: '/clients/ai/claude/', kind: 'secondary' },
    { label: 'Gemini使用教程', href: '/clients/ai/gemini/', kind: 'secondary' },
    { label: 'Cursor使用教程', href: '/clients/ai/cursor/', kind: 'secondary' },
    { label: 'Clash订阅链接怎么配置', href: '/clients/subscription-management-and-conversion/', kind: 'longtail' },
    { label: 'Windows代理客户端怎么配置', href: '/clients/clash-verge-rev-desktop-guide/', kind: 'longtail' },
    { label: 'AI工具如何对比选择', href: '/clients/ai/compare/', kind: 'longtail' },
    { label: 'AI工具导航与教程中心', href: '/clients/', kind: 'longtail' },
  ]);

  // 第五栏：网络知识与行业研究
  const col5Links = pickLinks([
    { label: '网络安全', href: '/knowledge/network-security/', kind: 'secondary' },
    { label: 'IP地址基础', href: '/knowledge/ip-address/', kind: 'secondary' },
    { label: 'DNS解析机制', href: '/knowledge/dns/', kind: 'secondary' },
    { label: '住宅IP解析', href: '/knowledge/residential-ip/', kind: 'secondary' },
    { label: '行业观察', href: '/insights/', kind: 'secondary' },
    { label: '网络故障排查', href: '/insights/troubleshooting/', kind: 'secondary' },
    { label: '线路技术总览', href: '/technology/', kind: 'secondary' },
    { label: 'IP地址是什么', href: '/knowledge/ip-address-ipv4-ipv6-fundamentals/', kind: 'longtail' },
    { label: 'ASN是什么', href: '/knowledge/asn-autonomous-system-and-bgp-basics/', kind: 'longtail' },
    { label: 'DNS解析与安全原理', href: '/knowledge/dns-security-and-privacy-protection/', kind: 'longtail' },
    { label: '数据中心IP与住宅IP区别', href: '/knowledge/datacenter-ip-vs-residential-ip-differences/', kind: 'longtail' },
    { label: '网络连接失败怎么办', href: '/insights/systematic-proxy-troubleshooting-handbook/', kind: 'longtail' },
    { label: '网络安全如何防护', href: '/knowledge/network-transport-security-https-tls/', kind: 'longtail' },
  ]);

  const columns: FooterGroup[] = [
    { id: 'recommend', title: '机场推荐与选购', primaryKeyword: '机场推荐', links: col1Links },
    { id: 'brands', title: '机场品牌与深度评测', primaryKeyword: '机场评测', links: col2Links, ctaLink: col2Cta },
    { id: 'technology', title: '线路技术与协议知识', primaryKeyword: '机场线路技术', links: col3Links },
    { id: 'clients', title: '客户端与AI工具教程', primaryKeyword: '客户端教程', links: col4Links },
    { id: 'knowledge', title: '网络知识与行业研究', primaryKeyword: '网络知识', links: col5Links },
  ];

  const hotTopics = pickLinks([
    { label: '2027专线研究首页', href: '/' },
    { label: 'IPLC与公网中转对比', href: '/technology/iplc-vs-public-internet-and-bgp-transit/' },
    { label: '使用场景专题总览', href: '/use-cases/' },
    { label: 'AI科研与开发网络', href: '/use-cases/ai-work/' },
    { label: '跨境办公网络方案', href: '/use-cases/cross-border-office/' },
    { label: '流媒体解析与CDN', href: '/use-cases/streaming/' },
    { label: '客户端规则配置', href: '/clients/configuration/' },
    { label: '主流代理协议对比', href: '/knowledge/proxy-protocols-comparison/' },
    { label: '个人网络隐私保护', href: '/knowledge/personal-network-privacy-and-fingerprinting/' },
    { label: '2027行业趋势观察', href: '/insights/market-protocol-and-upstream-trends-2027/' },
  ]);

  const utilityLinks = pickLinks([
    { label: '站内全文搜索', href: '/search/' },
    { label: 'RSS 订阅源', href: '/rss.xml' },
    { label: '站点地图 (Sitemap)', href: '/sitemap.xml' },
    { label: 'LLMs.txt 索引说明', href: '/llms.txt' },
  ]);

  const totalLinks =
    columns.reduce((sum, c) => sum + c.links.length + (c.ctaLink ? 1 : 0), 0) +
    hotTopics.length +
    utilityLinks.length;

  return { columns, hotTopics, utilityLinks, totalLinks };
}
