import type { APIRoute } from 'astro';
import { PILLARS, SITE_CONFIG } from '@/config/site';
import { getAllPublishedArticles, getArticleUrl } from '@/utils/content';
import { ALL_BRANDS, BEST_TOPICS, getBrandProfileUrl, getBrandReviewUrl } from '@/utils/services';
import { ALL_AI_TOOLS, getAiToolUrl } from '@/utils/aiTools';

export const prerender = true;

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: string;
}

export const GET: APIRoute = async () => {
  const siteBase = SITE_CONFIG.domain.replace(/\/+$/, '');
  const articles = await getAllPublishedArticles();
  const latestDate =
    articles.length > 0
      ? articles[0].data.updatedAt.toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];

  const entries: SitemapEntry[] = [
    {
      loc: `${siteBase}/`,
      lastmod: latestDate,
      changefreq: 'daily',
      priority: '1.0',
    },
  ];

  // 六大板块聚合页与有实质内容的子专题页（自动排除 0 篇文章的空壳子专题，避免薄内容进入索引）
  for (const pillar of PILLARS) {
    entries.push({
      loc: `${siteBase}${pillar.path}`,
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '0.9',
    });

    const catArticles = articles.filter((a) => a.data.category === pillar.id);
    for (const sub of pillar.subTopics) {
      const hasSubArticles = catArticles.some(
        (a) =>
          a.data.subTopic === sub.slug ||
          a.data.tags.some((t) =>
            t.toLowerCase().includes(sub.slug.replace('-', ''))
          )
      );
      if (hasSubArticles) {
        entries.push({
          loc: `${siteBase}/${pillar.id}/${sub.slug}/`,
          lastmod: latestDate,
          changefreq: 'weekly',
          priority: '0.7',
        });
      }
    }
  }

  // 全部已发布正式文章（自动排除 draft: true 与 noindex 页面）
  for (const article of articles) {
    entries.push({
      loc: `${siteBase}${getArticleUrl(article)}`,
      lastmod: article.data.updatedAt.toISOString().split('T')[0],
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  // 机场品牌排行榜、对比工具、9 个专题分类及 23 家品牌档案与深度评测页
  entries.push(
    { loc: `${siteBase}/brands/`, lastmod: latestDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${siteBase}/compare/`, lastmod: latestDate, changefreq: 'weekly', priority: '0.8' }
  );

  for (const topic of BEST_TOPICS) {
    entries.push({
      loc: `${siteBase}/best/${topic.slug}/`,
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '0.7',
    });
  }

  for (const brand of ALL_BRANDS) {
    entries.push(
      {
        loc: `${siteBase}${getBrandProfileUrl(brand.id)}`,
        lastmod: brand.updated_at,
        changefreq: 'weekly',
        priority: brand.rank <= 7 ? '0.85' : '0.75',
      },
      {
        loc: `${siteBase}${getBrandReviewUrl(brand.id)}`,
        lastmod: brand.updated_at,
        changefreq: 'weekly',
        priority: '0.75',
      }
    );
  }

  // AI 工具导航对比页及 35 个主流 AI 工具独立档案与图文教程页
  entries.push({
    loc: `${siteBase}/clients/ai/compare/`,
    lastmod: latestDate,
    changefreq: 'weekly',
    priority: '0.8',
  });

  for (const tool of ALL_AI_TOOLS) {
    entries.push({
      loc: `${siteBase}${getAiToolUrl(tool.slug)}`,
      lastmod: tool.lastVerified,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    ${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
