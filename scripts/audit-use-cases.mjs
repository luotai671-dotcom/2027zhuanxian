import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'src', 'content');
const DATA_DIR = path.join(ROOT, 'data');
const REPORTS_DIR = path.join(ROOT, 'reports');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(REPORTS_DIR, { recursive: true });

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  const fmRaw = m[1];
  const body = m[2];
  const fm = {};
  let currentKey = null;
  for (const line of fmRaw.split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      let val = kv[2].trim();
      if (val === 'true') fm[currentKey] = true;
      else if (val === 'false') fm[currentKey] = false;
      else if (val === '') fm[currentKey] = [];
      else fm[currentKey] = val.replace(/^["']|["']$/g, '');
    } else if (currentKey && line.trim().startsWith('- ')) {
      if (!Array.isArray(fm[currentKey])) fm[currentKey] = [];
      fm[currentKey].push(line.trim().slice(2).replace(/^["']|["']$/g, ''));
    }
  }
  return { fm, body };
}

function countCjkChars(text) {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const matches = cleaned.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

const categories = ['technology', 'providers', 'use-cases', 'clients', 'knowledge', 'insights', 'reviews'];
const inventory = [];

for (const cat of categories) {
  const dir = path.join(CONTENT_DIR, cat);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { fm, body } = parseFrontmatter(raw);
    const slug = fm.slug || file.replace(/\.(md|mdx)$/, '');
    const url = cat === 'reviews' ? `/reviews/${slug}/` : `/${cat}/${slug}/`;
    const charCount = countCjkChars(body);
    inventory.push({
      title: fm.title || slug,
      url,
      filePath: `src/content/${cat}/${file}`,
      category: cat,
      subTopic: fm.subTopic || null,
      primaryKeyword: fm.primaryKeyword || '',
      secondaryKeywords: Array.isArray(fm.secondaryKeywords) ? fm.secondaryKeywords : [],
      longTailKeywords: Array.isArray(fm.longTailKeywords) ? fm.longTailKeywords : [],
      searchIntent: fm.searchIntent || fm.coreConclusion || '',
      effectiveCjkChars: charCount,
      publishedAt: fm.publishedAt || '',
      updatedAt: fm.updatedAt || '',
      status: fm.draft ? 'draft' : 'published',
      keywordConflict: false,
      duplicateContent: false,
    });
  }
}

// Check primaryKeyword collisions
const pkMap = new Map();
for (const item of inventory) {
  if (!item.primaryKeyword) continue;
  const key = item.primaryKeyword.trim().toLowerCase();
  if (!pkMap.has(key)) pkMap.set(key, []);
  pkMap.get(key).push(item);
}
const conflicts = [];
for (const [kw, items] of pkMap.entries()) {
  if (items.length > 1) {
    for (const it of items) it.keywordConflict = true;
    conflicts.push({ keyword: kw, items });
  }
}

fs.writeFileSync(path.join(DATA_DIR, 'content-inventory.json'), JSON.stringify(inventory, null, 2), 'utf8');

// Keyword cannibalization report
let kcReport = `# 全站关键词冲突与搜索意图边界检查报告\n\n`;
kcReport += `生成时间：${new Date().toISOString()}\n\n`;
kcReport += `## 一、全站内容资产概览\n\n`;
kcReport += `- 扫描 Markdown/MDX 文章总数：**${inventory.length}** 篇\n`;
for (const cat of categories) {
  const count = inventory.filter((i) => i.category === cat).length;
  kcReport += `- \`${cat}\`：${count} 篇\n`;
}
kcReport += `\n## 二、一级关键词冲突检测\n\n`;
if (conflicts.length === 0) {
  kcReport += `✅ 未发现重复的一级关键词（Primary Keyword 冲突数：0）。\n\n`;
} else {
  kcReport += `⚠️ 发现 ${conflicts.length} 组一级关键词重复，需调整避免自相残杀：\n\n`;
  for (const c of conflicts) {
    kcReport += `- **\`${c.keyword}\`**：${c.items.map((i) => `[${i.title}](${i.url})`).join('、')}\n`;
  }
  kcReport += `\n`;
}
kcReport += `## 三、跨栏目搜索意图防冲突边界\n\n`;
kcReport += `1. **使用场景（use-cases）**：回答“某类场景需要什么网络条件、问题如何诊断、参数如何配置”。\n`;
kcReport += `2. **线路技术（technology）**：回答“IEPL、IPLC、BGP、中转、直连的底层传输原理”。\n`;
kcReport += `3. **品牌观察（providers / brands / reviews）**：回答“特定品牌资料、套餐价格、透明度与深度评测”。\n`;
kcReport += `4. **客户端实验室（clients）**：回答“Clash、Shadowrocket、sing-box、v2rayN 软件安装与基础操作”。\n`;
kcReport += `5. **网络知识库（knowledge）**：回答“VLESS、Trojan、DNS、TUN 等协议与机制科普”。\n`;

fs.writeFileSync(path.join(REPORTS_DIR, 'keyword-cannibalization-report.md'), kcReport, 'utf8');

// Use-case keyword map & content map
const USE_CASE_TOPICS = [
  { slug: 'ai-work', name: 'AI科研与开发' },
  { slug: 'cross-border-office', name: '跨境办公' },
  { slug: 'streaming', name: '流媒体解析' },
  { slug: 'mobile', name: '移动端漫游' },
  { slug: 'multi-device', name: '多设备协同' },
  { slug: 'remote-work', name: '远程协作' },
  { slug: 'data-usage', name: '流量规划' },
];

const useCases = inventory.filter((i) => i.category === 'use-cases');
const useCaseKeywordMap = {};
const useCaseContentMap = {};

for (const topic of USE_CASE_TOPICS) {
  const items = useCases.filter((u) => u.subTopic === topic.slug);
  useCaseKeywordMap[topic.slug] = {
    topicName: topic.name,
    targetCount: 5,
    currentCount: items.length,
    articles: items.map((a) => ({
      slug: a.url.replace('/use-cases/', '').replace(/\/$/, ''),
      title: a.title,
      primaryKeyword: a.primaryKeyword,
      secondaryKeywords: a.secondaryKeywords,
      longTailKeywords: a.longTailKeywords,
      searchIntent: a.searchIntent,
    })),
  };
  useCaseContentMap[topic.slug] = {
    topicName: topic.name,
    topicUrl: `/use-cases/${topic.slug}/`,
    targetCount: 5,
    currentCount: items.length,
    articleUrls: items.map((a) => a.url),
  };
}

fs.writeFileSync(path.join(DATA_DIR, 'use-case-keyword-map.json'), JSON.stringify(useCaseKeywordMap, null, 2), 'utf8');
fs.writeFileSync(path.join(DATA_DIR, 'use-case-content-map.json'), JSON.stringify(useCaseContentMap, null, 2), 'utf8');

let auditMd = `# 使用场景七大专题内容扩建审计报告\n\n`;
auditMd += `更新时间：${new Date().toISOString()}\n\n`;
auditMd += `| 专题 | 专题路径 | 当前文章数 | 目标文章数 | 缺口数 | 状态 |\n`;
auditMd += `| :--- | :--- | :---: | :---: | :---: | :--- |\n`;
for (const topic of USE_CASE_TOPICS) {
  const items = useCases.filter((u) => u.subTopic === topic.slug);
  const gap = Math.max(0, 5 - items.length);
  const status = gap === 0 ? '✅ 已达标 (5/5)' : `⏳ 待补充 ${gap} 篇`;
  auditMd += `| ${topic.name} | \`/use-cases/${topic.slug}/\` | ${items.length} | 5 | ${gap} | ${status} |\n`;
}
auditMd += `\n## 各专题文章明细与字数\n\n`;
for (const topic of USE_CASE_TOPICS) {
  const items = useCases.filter((u) => u.subTopic === topic.slug);
  auditMd += `### ${topic.name}（\`${topic.slug}\`：${items.length}/5）\n\n`;
  for (const it of items) {
    auditMd += `- [${it.title}](${it.url}) — **${it.effectiveCjkChars} 汉字** | 一级词：\`${it.primaryKeyword}\`\n`;
  }
  auditMd += `\n`;
}

fs.writeFileSync(path.join(REPORTS_DIR, 'use-case-content-audit.md'), auditMd, 'utf8');
console.log(`Inventory generated: ${inventory.length} articles, ${conflicts.length} primary keyword conflicts.`);
