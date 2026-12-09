import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const CONTENT_DIR = path.resolve('src/content');
const SEO_DATA_DIR = path.resolve('data/seo');
const REPORTS_DIR = path.resolve('reports');

const args = new Set(process.argv.slice(2));
const isBaseline = args.has('--baseline');

function walk(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full, extFilter));
    } else if (!extFilter || extFilter(full)) {
      out.push(full);
    }
  }
  return out;
}

function normalizeUrl(rawHref, currentUrl) {
  if (!rawHref) return null;
  const href = rawHref.trim();
  if (
    href.startsWith('#') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:') ||
    href.startsWith('data:')
  ) {
    return null;
  }
  if (/^https?:\/\//i.test(href)) {
    if (href.startsWith('https://2027zhuanxiancsz.top')) {
      const stripped = href.replace('https://2027zhuanxiancsz.top', '') || '/';
      return stripped.split('#')[0].split('?')[0];
    }
    return null; // external
  }
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return null;
  if (clean.startsWith('/')) return clean;
  // relative
  const resolved = path.posix.resolve(currentUrl, clean);
  return resolved.endsWith('/') || path.posix.extname(resolved) ? resolved : `${resolved}/`;
}

function htmlFileToUrl(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) {
    return '/' + rel.slice(0, -'index.html'.length);
  }
  return '/' + rel;
}

function parseFrontmatterField(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*["']?(.*?)["']?\\s*$`, 'm'));
  return m ? m[1].trim() : '';
}

function parseFrontmatterArray(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*\\n((?:\\s+-\\s+.*\\n?)*)`, 'm'));
  if (!m) return [];
  return m[1]
    .split('\n')
    .map((line) => line.replace(/^\s*-\s+/, '').replace(/^["']|["']$/g, '').trim())
    .filter(Boolean);
}

// 1. Load markdown metadata keyed by URL
const mdMetadataByUrl = new Map();
for (const mdFile of walk(CONTENT_DIR, (f) => f.endsWith('.md') || f.endsWith('.mdx'))) {
  const raw = fs.readFileSync(mdFile, 'utf-8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) continue;
  const fm = fmMatch[1];
  const body = fmMatch[2];
  const rel = path.relative(CONTENT_DIR, mdFile).replace(/\\/g, '/');
  let url = '';
  let pageType = 'article';
  let pillar = '';

  if (rel.startsWith('reviews/')) {
    const brandId = parseFrontmatterField(fm, 'brandId');
    url = `/reviews/${brandId}/`;
    pageType = 'brand-review';
    pillar = 'providers';
  } else if (rel.startsWith('ai-guides/')) {
    const toolId = parseFrontmatterField(fm, 'toolId');
    url = `/clients/ai/${toolId}/`;
    pageType = 'ai-guide';
    pillar = 'clients';
  } else {
    const cat = parseFrontmatterField(fm, 'category');
    const slug = parseFrontmatterField(fm, 'slug');
    url = `/${cat}/${slug}/`;
    pillar = cat;
    const subTopic = parseFrontmatterField(fm, 'subTopic');
    if (subTopic) pageType = 'cluster-article';
  }

  // Count internal links in markdown body
  const mdLinks = [];
  const linkRe = /\[([^\]]+)\]\((\/[^)\s]+)\)/g;
  let lm;
  while ((lm = linkRe.exec(body)) !== null) {
    mdLinks.push({ anchor: lm[1].trim(), target: lm[2].split('#')[0] });
  }

  mdMetadataByUrl.set(url, {
    file: rel,
    title: parseFrontmatterField(fm, 'title'),
    pageType,
    pillar,
    primaryKeyword: parseFrontmatterField(fm, 'primaryKeyword'),
    secondaryKeywords: parseFrontmatterArray(fm, 'secondaryKeywords'),
    longTailKeywords: parseFrontmatterArray(fm, 'longTailKeywords'),
    searchIntent: parseFrontmatterField(fm, 'searchIntent'),
    bodyLinkCount: mdLinks.length,
    bodyLinks: mdLinks,
  });
}

// 2. Scan all HTML files in dist/
const htmlFiles = walk(DIST_DIR, (f) => f.endsWith('.html'));
const allValidUrls = new Set(htmlFiles.map(htmlFileToUrl));
// Also register static assets / xml
allValidUrls.add('/sitemap.xml');
allValidUrls.add('/rss.xml');
allValidUrls.add('/robots.txt');
allValidUrls.add('/llms.txt');

const pages = [];
const inboundAll = new Map();
const inboundContent = new Map();
const brokenLinks = [];
const duplicateBodyLinks = [];
const linkMapEdges = [];

for (const u of allValidUrls) {
  inboundAll.set(u, new Set());
  inboundContent.set(u, new Set());
}

for (const htmlFile of htmlFiles) {
  const url = htmlFileToUrl(htmlFile);
  if (url === '/404.html') continue;
  const html = fs.readFileSync(htmlFile, 'utf-8');

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const canonMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  const canonical = canonMatch ? canonMatch[1].trim() : '';

  const robotsMatch = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i);
  const indexStatus = robotsMatch ? robotsMatch[1].trim() : 'index, follow';

  // Strip script, style, header & footer for clean HTML link analysis
  const cleanHtml = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const mainMatch = cleanHtml.match(/<main[\s\S]*?<\/main>/i);
  const contentHtml = mainMatch
    ? mainMatch[0]
    : cleanHtml.replace(/<header[\s\S]*?<\/header>/gi, '').replace(/<footer[\s\S]*?<\/footer>/gi, '');

  const extractLinks = (chunk) => {
    const out = [];
    const re = /<a\b([^>]*)href=["']([^"']+)["']([^>]*)>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(chunk)) !== null) {
      const attrs = `${m[1]} ${m[3]}`;
      const rawHref = m[2];
      const anchor = m[4].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const target = normalizeUrl(rawHref, url);
      const isExternal = /^https?:\/\//i.test(rawHref) && !rawHref.startsWith('https://2027zhuanxiancsz.top');
      const hasNofollow = /\bnofollow\b/i.test(attrs);
      out.push({ rawHref, target, anchor, isExternal, hasNofollow });
    }
    return out;
  };

  const allLinks = extractLinks(cleanHtml);
  const contentLinks = extractLinks(contentHtml);

  const outboundInternalSet = new Set();
  const contentOutboundSet = new Set();
  const seenContentTargetCounts = new Map();

  for (const lk of allLinks) {
    if (!lk.target) continue;
    // Ignore non-HTML static files for orphan graph
    if (/\.(svg|png|jpg|jpeg|webp|css|js|ico|json)$/i.test(lk.target)) continue;
    if (!allValidUrls.has(lk.target)) {
      brokenLinks.push({ source: url, target: lk.target, anchor: lk.anchor });
      continue;
    }
    if (lk.target !== url) {
      outboundInternalSet.add(lk.target);
      inboundAll.get(lk.target)?.add(url);
    }
  }

  for (const lk of contentLinks) {
    if (!lk.target) continue;
    if (/\.(svg|png|jpg|jpeg|webp|css|js|ico|json)$/i.test(lk.target)) continue;
    if (!allValidUrls.has(lk.target)) continue;
    if (lk.target !== url) {
      contentOutboundSet.add(lk.target);
      inboundContent.get(lk.target)?.add(url);
      seenContentTargetCounts.set(lk.target, (seenContentTargetCounts.get(lk.target) || 0) + 1);
      linkMapEdges.push({
        source: url,
        target: lk.target,
        anchor: lk.anchor || '(icon/card)',
      });
    }
  }

  // Check duplicate links inside <article> prose (excluding nav/toc/cards)
  const articleProseMatch = contentHtml.match(/<div class="prose[\s\S]*?<\/div>\s*<\/div>/i);
  if (articleProseMatch) {
    const proseLinks = extractLinks(articleProseMatch[0]);
    const proseCounts = new Map();
    for (const lk of proseLinks) {
      if (!lk.target || lk.target === url) continue;
      proseCounts.set(lk.target, (proseCounts.get(lk.target) || 0) + 1);
    }
    for (const [t, c] of proseCounts.entries()) {
      if (c > 1) duplicateBodyLinks.push({ source: url, target: t, count: c });
    }
  }

  const mdMeta = mdMetadataByUrl.get(url);
  let pageType = mdMeta?.pageType || 'hub';
  let pillar = mdMeta?.pillar || url.split('/').filter(Boolean)[0] || 'home';
  if (url === '/') pageType = 'home';
  else if (url.startsWith('/brands/') && url !== '/brands/') pageType = 'brand-profile';
  else if (url === '/brands/' || url === '/compare/' || url === '/clients/ai/compare/') pageType = 'tool-hub';
  else if (url.startsWith('/best/')) pageType = 'best-topic';
  else if (url.startsWith('/providers/') && !mdMeta) pageType = 'provider-hub';

  pages.push({
    url,
    title,
    pageType,
    pillar,
    primaryKeyword: mdMeta?.primaryKeyword || '',
    secondaryKeywords: mdMeta?.secondaryKeywords || [],
    longTailKeywords: mdMeta?.longTailKeywords || [],
    searchIntent: mdMeta?.searchIntent || '',
    bodyLinkCount: mdMeta?.bodyLinkCount ?? 0,
    outboundAllCount: outboundInternalSet.size,
    outboundContentCount: contentOutboundSet.size,
    relatedPages: [...contentOutboundSet].slice(0, 12),
    canonical,
    indexStatus,
  });
}

// Compute inbound counts & orphan status
let orphanCount = 0;
let weakInboundCount = 0;
let totalContentLinks = 0;
const orphans = [];
const weakPages = [];

for (const p of pages) {
  const inAll = inboundAll.get(p.url)?.size || 0;
  const inContent = inboundContent.get(p.url)?.size || 0;
  p.inboundAllCount = inAll;
  p.inboundContentCount = inContent;
  const isNoindex = p.indexStatus.includes('noindex');
  // An indexable page is orphan if it has 0 content inbound links (only header/footer or none at all), excluding home '/'
  p.isOrphan = !isNoindex && p.url !== '/' && inContent === 0;
  if (p.isOrphan) {
    orphanCount++;
    orphans.push(p.url);
  }
  if (!isNoindex && p.url !== '/' && inContent > 0 && inContent < 2) {
    weakInboundCount++;
    weakPages.push({ url: p.url, inContent, inAll });
  }
  totalContentLinks += p.outboundContentCount;
}

// Check canonical duplicates
const canonicalMap = new Map();
for (const p of pages) {
  if (!p.canonical) continue;
  if (!canonicalMap.has(p.canonical)) canonicalMap.set(p.canonical, []);
  canonicalMap.get(p.canonical).push(p.url);
}
const duplicateCanonicals = [...canonicalMap.entries()].filter(([, urls]) => urls.length > 1);

// Ensure output directories exist
fs.mkdirSync(SEO_DATA_DIR, { recursive: true });
fs.mkdirSync(REPORTS_DIR, { recursive: true });

fs.writeFileSync(
  path.join(SEO_DATA_DIR, 'internal-link-inventory.json'),
  JSON.stringify(pages, null, 2)
);

fs.writeFileSync(
  path.join(process.cwd(), 'data/internal-link-map.json'),
  JSON.stringify(
    pages.map((p) => ({
      url: p.url,
      pageType: p.pageType,
      pillar: p.pillar,
      primaryKeyword: p.primaryKeyword,
      inboundContentCount: p.inboundContentCount,
      outboundContentCount: p.outboundContentCount,
      bodyLinkCount: p.bodyLinkCount,
      relatedTargets: p.relatedPages,
    })),
    null,
    2
  )
);

const auditSummary = {
  timestamp: new Date().toISOString(),
  totalPages: pages.length,
  indexablePages: pages.filter((p) => !p.indexStatus.includes('noindex')).length,
  orphanPagesCount: orphanCount,
  orphanPages: orphans,
  weakInboundPagesCount: weakInboundCount,
  totalContentLinks,
  brokenLinksCount: brokenLinks.length,
  brokenLinks,
  duplicateBodyLinksCount: duplicateBodyLinks.length,
  duplicateCanonicalsCount: duplicateCanonicals.length,
  zeroBodyLinkArticles: pages
    .filter((p) => ['article', 'cluster-article', 'brand-review', 'ai-guide'].includes(p.pageType) && p.bodyLinkCount === 0)
    .map((p) => p.url),
  lowBodyLinkArticles: pages
    .filter((p) => ['article', 'cluster-article', 'brand-review'].includes(p.pageType) && p.bodyLinkCount < 3)
    .map((p) => ({ url: p.url, bodyLinkCount: p.bodyLinkCount })),
};

if (isBaseline) {
  fs.writeFileSync(
    path.join(SEO_DATA_DIR, 'baseline-snapshot.json'),
    JSON.stringify(
      {
        ...auditSummary,
        urls: pages.map((p) => p.url).sort(),
        canonicals: pages.map((p) => ({ url: p.url, canonical: p.canonical, indexStatus: p.indexStatus })),
        robotsTxt: fs.existsSync('robots.txt') ? fs.readFileSync('robots.txt', 'utf-8') : '',
        sitemapCount: fs.existsSync('dist/sitemap.xml')
          ? (fs.readFileSync('dist/sitemap.xml', 'utf-8').match(/<loc>/g) || []).length
          : 0,
      },
      null,
      2
    )
  );
}

const reportLines = [
  `# 全站内链结构审计报告`,
  ``,
  `- **生成时间**：${auditSummary.timestamp}`,
  `- **总页面数**：${auditSummary.totalPages}（可索引页面：${auditSummary.indexablePages}）`,
  `- **孤立页面数（正文/内容区零入链）**：${auditSummary.orphanPagesCount}`,
  `- **弱关联页面数（内容区仅 1 条入链）**：${auditSummary.weakInboundPagesCount}`,
  `- **内容区总出链数**：${auditSummary.totalContentLinks}`,
  `- **失效内链数**：${auditSummary.brokenLinksCount}`,
  `- **正文重复目标链接数**：${auditSummary.duplicateBodyLinksCount}`,
  `- **重复 Canonical 数**：${auditSummary.duplicateCanonicalsCount}`,
  `- **正文零内链长文章数**：${auditSummary.zeroBodyLinkArticles.length}`,
  `- **正文内链不足 3 条的长文章数**：${auditSummary.lowBodyLinkArticles.length}`,
  ``,
  `## 1. 孤立页面清单 (${orphans.length})`,
  ...(orphans.length ? orphans.map((u) => `- \`${u}\``) : ['- 无孤立页面']),
  ``,
  `## 2. 弱关联页面清单 (${weakPages.length})`,
  ...(weakPages.length ? weakPages.slice(0, 40).map((w) => `- \`${w.url}\` (内容入链: ${w.inContent}, 全站入链: ${w.inAll})`) : ['- 无']),
  ``,
  `## 3. 正文内链不足 3 条的核心文章 (${auditSummary.lowBodyLinkArticles.length})`,
  ...(auditSummary.lowBodyLinkArticles.length
    ? auditSummary.lowBodyLinkArticles.map((a) => `- \`${a.url}\` (当前正文内链: ${a.bodyLinkCount})`)
    : ['- 全部达标']),
  ``,
  `## 4. 失效内链 (${brokenLinks.length})`,
  ...(brokenLinks.length ? brokenLinks.map((b) => `- ${b.source} -> ${b.target} (${b.anchor})`) : ['- 无失效内链']),
];

fs.writeFileSync(path.join(REPORTS_DIR, 'internal-link-audit.md'), reportLines.join('\n'), 'utf-8');

if (!isBaseline && fs.existsSync(path.join(SEO_DATA_DIR, 'baseline-snapshot.json'))) {
  const base = JSON.parse(fs.readFileSync(path.join(SEO_DATA_DIR, 'baseline-snapshot.json'), 'utf-8'));
  const summaryMd = [
    `# 全站 SEO 内链集群优化前后对比总结`,
    ``,
    `| 指标 | 优化前基线 | 优化后现状 | 变化 |`,
    `| :--- | :---: | :---: | :---: |`,
    `| 总页面数 | ${base.totalPages} | ${auditSummary.totalPages} | ${auditSummary.totalPages - base.totalPages >= 0 ? '+' : ''}${auditSummary.totalPages - base.totalPages} |`,
    `| 可索引页面数 | ${base.indexablePages} | ${auditSummary.indexablePages} | ${auditSummary.indexablePages - base.indexablePages} |`,
    `| 孤立页面数量 | ${base.orphanPagesCount} | ${auditSummary.orphanPagesCount} | ${auditSummary.orphanPagesCount - base.orphanPagesCount} |`,
    `| 弱关联页面数量 | ${base.weakInboundPagesCount} | ${auditSummary.weakInboundPagesCount} | ${auditSummary.weakInboundPagesCount - base.weakInboundPagesCount} |`,
    `| 内容区总内链数 | ${base.totalContentLinks} | ${auditSummary.totalContentLinks} | +${auditSummary.totalContentLinks - base.totalContentLinks} |`,
    `| 正文零内链文章数 | ${base.zeroBodyLinkArticles.length} | ${auditSummary.zeroBodyLinkArticles.length} | ${auditSummary.zeroBodyLinkArticles.length - base.zeroBodyLinkArticles.length} |`,
    `| 正文内链不足 3 条文章数 | ${base.lowBodyLinkArticles.length} | ${auditSummary.lowBodyLinkArticles.length} | ${auditSummary.lowBodyLinkArticles.length - base.lowBodyLinkArticles.length} |`,
    `| 失效内链数 | ${base.brokenLinksCount} | ${auditSummary.brokenLinksCount} | ${auditSummary.brokenLinksCount - base.brokenLinksCount} |`,
    `| 重复 Canonical 数 | ${base.duplicateCanonicalsCount} | ${auditSummary.duplicateCanonicalsCount} | ${auditSummary.duplicateCanonicalsCount - base.duplicateCanonicalsCount} |`,
    ``,
    `## 索引与收录保护核验`,
    `- 原有 URL 保留情况：${base.urls.every((u) => allValidUrls.has(u)) ? '全部完整保留 (100%)' : '存在缺失'}`,
    `- Robots.txt 一致性：${base.robotsTxt === (fs.existsSync('robots.txt') ? fs.readFileSync('robots.txt', 'utf-8') : '') ? '未改变' : '有变化'}`,
    `- Sitemap URL 数量：优化前 ${base.sitemapCount} -> 优化后 ${fs.existsSync('dist/sitemap.xml') ? (fs.readFileSync('dist/sitemap.xml', 'utf-8').match(/<loc>/g) || []).length : 0}`,
  ].join('\n');
  fs.writeFileSync(path.join(REPORTS_DIR, 'internal-link-summary.md'), summaryMd, 'utf-8');
}

console.log(
  `Audit complete: ${auditSummary.totalPages} pages | ${auditSummary.totalContentLinks} content links | ${auditSummary.orphanPagesCount} orphan(s) | ${auditSummary.weakInboundPagesCount} weak | ${auditSummary.lowBodyLinkArticles.length} low-body-link articles | ${auditSummary.brokenLinksCount} broken`
);
