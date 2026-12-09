import aiToolsRaw from '@/data/ai-tools.json';

export type AiCategoryId =
  | 'ai-chat'
  | 'ai-search'
  | 'ai-coding'
  | 'ai-image'
  | 'ai-video'
  | 'ai-office';

export interface AiToolEntry {
  id: string;
  name: string;
  slug: string;
  category: AiCategoryId;
  categoryName: string;
  provider: string;
  description: string;
  officialUrl: string;
  logo: string;
  coverImage: string;
  features: string[];
  suitableUsers: string;
  supportedPlatforms: string[];
  pricingInfo: string;
  freePlanInfo: string;
  availability: string;
  lastVerified: string;
  guideUrl: string;
  tutorialStatus: 'published' | 'pending';
  popular: boolean;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  relatedIds: string[];
  advantages: string[];
  limitations: string[];
}

export interface AiCategoryConfig {
  id: AiCategoryId;
  name: string;
  shortName: string;
  description: string;
}

export const AI_TOOL_CATEGORIES: AiCategoryConfig[] = [
  {
    id: 'ai-chat',
    name: 'AI对话与通用助手',
    shortName: '对话助手',
    description: '多模态长上下文对话、深度推理、文档总结与全场景智能问答工具。',
  },
  {
    id: 'ai-search',
    name: 'AI搜索与知识研究',
    shortName: 'AI搜索',
    description: '带实时信源引用、学术资料库精读与无广告检索的 AI 研究工具。',
  },
  {
    id: 'ai-coding',
    name: 'AI编程与开发',
    shortName: 'AI编程',
    description: '原生 AI 代码编辑器、终端 Agent、多文件重构与开源编码插件。',
  },
  {
    id: 'ai-image',
    name: 'AI图片与设计',
    shortName: 'AI绘图',
    description: '商业海报设计、精准文字排版、创成式填充与视觉概念出图工具。',
  },
  {
    id: 'ai-video',
    name: 'AI视频与创作',
    shortName: 'AI视频',
    description: '文生视频、图生视频、分镜时间轴与专业运镜控制创作平台。',
  },
  {
    id: 'ai-office',
    name: 'AI办公与效率',
    shortName: 'AI办公',
    description: '工作区知识库问答、自动生成 PPT、逻辑信息图与企业协同套件。',
  },
];

export const ALL_AI_TOOLS: AiToolEntry[] = aiToolsRaw as AiToolEntry[];

export function getAiToolBySlug(slug: string): AiToolEntry | undefined {
  return ALL_AI_TOOLS.find((t) => t.slug === slug);
}

export function getAiToolsByCategory(category: AiCategoryId): AiToolEntry[] {
  return ALL_AI_TOOLS.filter((t) => t.category === category);
}

export function getRelatedAiTools(tool: AiToolEntry, limit = 4): AiToolEntry[] {
  const direct = tool.relatedIds
    .map((id) => ALL_AI_TOOLS.find((t) => t.id === id))
    .filter((t): t is AiToolEntry => Boolean(t && t.id !== tool.id));
  if (direct.length >= limit) return direct.slice(0, limit);
  const sameCat = ALL_AI_TOOLS.filter(
    (t) => t.id !== tool.id && t.category === tool.category && !direct.some((d) => d.id === t.id)
  );
  return [...direct, ...sameCat].slice(0, limit);
}

export function getAiToolUrl(slug: string): string {
  return `/clients/ai/${slug}/`;
}
