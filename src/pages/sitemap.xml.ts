import type { APIRoute } from 'astro';
import { PILLARS, SITE_CONFIG } from '@/config/site';
import { getAllPublishedArticles, getArticleUrl } from '@/utils/content';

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

  // 六大板块聚合页与子专题页
  for (const pillar of PILLARS) {
    entries.push({
      loc: `${siteBase}${pillar.path}`,
      lastmod: latestDate,
      changefreq: 'weekly',
      priority: '0.9',
    });

    for (const sub of pillar.subTopics) {
      entries.push({
        loc: `${siteBase}/${pillar.id}/${sub.slug}/`,
        lastmod: latestDate,
        changefreq: 'weekly',
        priority: '0.7',
      });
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
