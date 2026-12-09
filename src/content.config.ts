import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sourceSchema = z.object({
  title: z.string().min(1, '资料来源标题不能为空'),
  url: z.string().url('资料来源 URL 格式无效').optional(),
  note: z.string().optional(),
});

const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

const providerProfileSchema = z.object({
  brandName: z.string().min(1, '品牌名称不能为空'),
  officialWebsite: z.string().min(1, '官方网站不能为空（无可靠来源请标注待核实）'),
  plansSummary: z.string().min(1, '套餐信息不能为空'),
  lineTypes: z.array(z.string()).min(1, '线路类型至少填写一项'),
  protocols: z.array(z.string()).min(1, '协议兼容性至少填写一项'),
  pricingInfo: z.string().min(1, '价格资料不能为空'),
  serviceLimits: z.string().min(1, '服务限制不能为空'),
  useCases: z.array(z.string()).min(1, '适用场景至少填写一项'),
  lastVerifiedAt: z.coerce.date(),
  verificationNote: z.string().optional(),
});

const articleSchema = z.object({
  title: z.string().min(4, '文章标题至少 4 个字符'),
  description: z.string().min(20, '文章描述至少 20 个字符'),
  slug: z.string().regex(/^[a-z0-9-]+$/, 'slug 仅允许小写字母、数字和连字符'),
  category: z.enum([
    'technology',
    'providers',
    'use-cases',
    'clients',
    'knowledge',
    'insights',
  ]),
  subTopic: z.string().optional(),
  articleType: z
    .enum(['research', 'provider', 'use-case', 'client', 'knowledge', 'insight'])
    .default('research'),
  primaryKeyword: z.string().min(1, '必须指定一级关键词'),
  secondaryKeywords: z.array(z.string()).min(1, '至少指定一个二级关键词'),
  longTailKeywords: z.array(z.string()).min(1, '至少指定一个长尾关键词'),
  searchIntent: z.string().min(4, '必须说明搜索意图'),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  author: z.string().default('2027专线研究站编辑部'),
  cover: z
    .object({
      src: z.string(),
      alt: z.string().min(2),
    })
    .optional(),
  tags: z.array(z.string()).min(1, '至少包含一个标签'),
  draft: z.boolean().default(false),
  canonical: z.string().url().optional(),
  sources: z.array(sourceSchema).min(1, '每篇文章必须提供至少一项可核实的资料来源'),
  relatedArticles: z.array(z.string()).default([]),
  reviewStatus: z.enum(['verified', 'pending', 'needs-update']).default('verified'),
  featured: z.boolean().default(false),
  faqs: z.array(faqSchema).optional(),
  allowFaqSchema: z.boolean().default(false),
  providerProfile: providerProfileSchema.optional(),
});

const reviewSchema = z.object({
  brandId: z.string().min(1),
  title: z.string().min(4),
  description: z.string().min(20),
  focusArea: z.string().min(4),
  coreConclusion: z.string().min(20),
  primaryKeyword: z.string().min(1),
  secondaryKeywords: z.array(z.string()).min(1),
  longTailKeywords: z.array(z.string()).min(1),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  tags: z.array(z.string()).min(1),
  relatedArticles: z.array(z.string()).default([]),
  faqs: z.array(faqSchema).min(4),
});

const aiGuideSchema = z.object({
  toolId: z.string().min(1),
  title: z.string().min(4),
  description: z.string().min(20),
  primaryKeyword: z.string().min(1),
  secondaryKeywords: z.array(z.string()).min(1),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  faqs: z.array(faqSchema).min(4),
});

const createPillarCollection = (dir: string) =>
  defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${dir}` }),
    schema: articleSchema,
  });

export const collections = {
  technology: createPillarCollection('technology'),
  providers: createPillarCollection('providers'),
  'use-cases': createPillarCollection('use-cases'),
  clients: createPillarCollection('clients'),
  knowledge: createPillarCollection('knowledge'),
  insights: createPillarCollection('insights'),
  reviews: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reviews' }),
    schema: reviewSchema,
  }),
  aiGuides: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/ai-guides' }),
    schema: aiGuideSchema,
  }),
};

export type ArticleData = z.infer<typeof articleSchema>;
