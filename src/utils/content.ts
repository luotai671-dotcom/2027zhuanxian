import { getCollection, type CollectionEntry } from 'astro:content';
import { PILLARS, type PillarId } from '@/config/site';

export type AnyArticleEntry =
  | CollectionEntry<'technology'>
  | CollectionEntry<'providers'>
  | CollectionEntry<'use-cases'>
  | CollectionEntry<'clients'>
  | CollectionEntry<'knowledge'>
  | CollectionEntry<'insights'>;

const COLLECTION_IDS: PillarId[] = [
  'technology',
  'providers',
  'use-cases',
  'clients',
  'knowledge',
  'insights',
];

export function getArticleUrl(entry: Pick<AnyArticleEntry, 'data'>): string {
  return `/${entry.data.category}/${entry.data.slug}/`;
}

export function getArticleKey(entry: Pick<AnyArticleEntry, 'data'>): string {
  return `${entry.data.category}/${entry.data.slug}`;
}

export async function getAllPublishedArticles(): Promise<AnyArticleEntry[]> {
  const groups = await Promise.all(
    COLLECTION_IDS.map((id) =>
      getCollection(id, ({ data }) => !data.draft).catch(() => [])
    )
  );
  return groups
    .flat()
    .sort((a, b) => b.data.updatedAt.getTime() - a.data.updatedAt.getTime());
}

export async function getArticlesByCategory(
  category: PillarId
): Promise<AnyArticleEntry[]> {
  const entries = await getCollection(category, ({ data }) => !data.draft).catch(
    () => []
  );
  return entries.sort(
    (a, b) => b.data.updatedAt.getTime() - a.data.updatedAt.getTime()
  );
}

export function estimateReadingMinutes(body: string | undefined): number {
  if (!body) return 3;
  const cleaned = body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[#>*`|\-\[\]()]/g, '')
    .trim();
  const cjkCount = (cleaned.match(/[\u4e00-\u9fa5]/g) || []).length;
  const wordCount = (cleaned.match(/[a-zA-Z0-9_]+/g) || []).length;
  const totalUnits = cjkCount + wordCount;
  return Math.max(2, Math.ceil(totalUnits / 420));
}

export function formatDateCN(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveRelatedArticles(
  current: AnyArticleEntry,
  allArticles: AnyArticleEntry[],
  limit = 4
): AnyArticleEntry[] {
  const currentKey = getArticleKey(current);
  const byKey = new Map(allArticles.map((item) => [getArticleKey(item), item]));
  const result: AnyArticleEntry[] = [];
  const seen = new Set<string>([currentKey]);

  // 1. 优先使用显式声明的 relatedArticles
  for (const key of current.data.relatedArticles) {
    const match = byKey.get(key);
    if (match && !seen.has(key)) {
      result.push(match);
      seen.add(key);
    }
    if (result.length >= limit) return result;
  }

  // 2. 基于子专题、标签、二级关键词与同分类相关性自动补齐
  const currentTags = new Set(current.data.tags);
  const currentSecondary = new Set(current.data.secondaryKeywords || []);
  const candidates = allArticles
    .filter((item) => !seen.has(getArticleKey(item)) && !item.data.draft)
    .map((item) => {
      let score = 0;
      if (current.data.subTopic && item.data.subTopic === current.data.subTopic) score += 5;
      if (item.data.category === current.data.category) score += 2;
      for (const tag of item.data.tags) {
        if (currentTags.has(tag)) score += 3;
      }
      for (const kw of item.data.secondaryKeywords || []) {
        if (currentSecondary.has(kw)) score += 2;
      }
      if (item.data.primaryKeyword === current.data.primaryKeyword) score += 2;
      return { item, score };
    })
    .filter((c) => c.score >= 2)
    .sort((a, b) => b.score - a.score);

  for (const c of candidates) {
    result.push(c.item);
    seen.add(getArticleKey(c.item));
    if (result.length >= limit) break;
  }

  return result;
}

export function getAllSubTopicRoutes() {
  return PILLARS.flatMap((pillar) =>
    pillar.subTopics.map((sub) => ({
      pillar,
      sub,
      path: `/${pillar.id}/${sub.slug}/`,
    }))
  );
}
