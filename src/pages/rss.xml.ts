import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '@/config/site';
import { getAllPublishedArticles, getArticleUrl } from '@/utils/content';

export const prerender = true;

export const GET: APIRoute = async (context) => {
  const articles = await getAllPublishedArticles();

  return rss({
    title: SITE_CONFIG.brandName,
    description: SITE_CONFIG.defaultDescription,
    site: context.site ?? SITE_CONFIG.domain,
    items: articles.map((article) => ({
      title: article.data.title,
      pubDate: article.data.publishedAt,
      description: article.data.description,
      link: getArticleUrl(article),
    })),
    customData: `<language>zh-cn</language>`,
  });
};
