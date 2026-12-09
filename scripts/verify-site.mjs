import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const CONTENT_DIR = path.resolve('src/content');
const DATA_DIR = path.resolve('data');
const SITE_ORIGIN = 'https://2027zhuanxiancsz.top';

let errors = 0;
let warnings = 0;

function fail(msg) {
  console.error(`❌ [FAIL] ${msg}`);
  errors++;
}

function warn(msg) {
  console.warn(`⚠️ [WARN] ${msg}`);
  warnings++;
}

function pass(msg) {
  console.log(`✅ [PASS] ${msg}`);
}

function walkHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      results.push(...walkHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function walkMarkdownFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full));
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatterField(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*"?([^"\\r\\n]+)"?`, 'm'));
  return m ? m[1].trim() : '';
}

function parseFrontmatterArray(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*\\r?\\n((?:\\s+-\\s+.*\\r?\\n?)*)`, 'm'));
  if (!m) return [];
  return [...m[1].matchAll(/^\s+-\s+"?([^"\r\n]+)"?/gm)].map((x) => x[1].trim());
}

function getCjkNgrams(text, n = 4) {
  const clean = text.replace(/[^\u4e00-\u9fa5]/g, '');
  const set = new Set();
  for (let i = 0; i <= clean.length - n; i++) {
    set.add(clean.slice(i, i + n));
  }
  return set;
}

function jaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const item of setA) {
    if (setB.has(item)) inter++;
  }
  return inter / (setA.size + setB.size - inter);
}

if (!fs.existsSync(DIST_DIR)) {
  fail('dist/ directory does not exist. Run astro build first.');
  process.exit(1);
}

// 1. Check Sitemap (single flat sitemap.xml, no sitemap-index, no empty noindex subtopics)
const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
const sitemapIndexPath = path.join(DIST_DIR, 'sitemap-index.xml');
let sitemapUrls = new Set();

if (fs.existsSync(sitemapIndexPath)) {
  fail('sitemap-index.xml must not exist (single sitemap strategy required).');
}
if (!fs.existsSync(sitemapPath)) {
  fail('dist/sitemap.xml is missing.');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  if (xml.includes('<sitemapindex')) {
    fail('sitemap.xml contains <sitemapindex> instead of <urlset>.');
  }
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  sitemapUrls = new Set(matches);
  if (matches.length !== sitemapUrls.size) {
    fail('Duplicate URLs found in sitemap.xml.');
  }
  if (sitemapUrls.has(`${SITE_ORIGIN}/search/`) || sitemapUrls.has(`${SITE_ORIGIN}/404/`)) {
    fail('noindex pages (/search/ or /404) must not appear in sitemap.xml.');
  }
  pass(`Single sitemap.xml verified (${sitemapUrls.size} URLs, no sitemap-index).`);
}

// 2. Check robots.txt, rss.xml, llms.txt, pagefind
for (const reqFile of ['robots.txt', 'rss.xml', 'llms.txt', 'pagefind/pagefind-ui.js']) {
  const p = path.join(DIST_DIR, reqFile);
  if (!fs.existsSync(p)) {
    fail(`Missing required build artifact: dist/${reqFile}`);
  }
}
const robotsTxt = fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf-8');
if (!robotsTxt.includes(`${SITE_ORIGIN}/sitemap.xml`)) {
  fail('robots.txt does not point to https://2027zhuanxiancsz.top/sitemap.xml');
} else {
  pass('robots.txt, rss.xml, llms.txt, and Pagefind assets verified.');
}

// 3. Check all HTML pages: duplicate titles, canonicals, JSON-LD, noindex vs sitemap, internal links
const htmlFiles = walkHtmlFiles(DIST_DIR);
const seenTitles = new Map();
let brokenLinks = 0;

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const is404 = rel === '/404.html';
  const isNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  const urlPath = rel === '/index.html' ? '/' : rel.replace(/\/index\.html$/, '/');
  const fullUrl = `${SITE_ORIGIN}${urlPath}`;

  if (isNoindex && sitemapUrls.has(fullUrl)) {
    fail(`noindex page ${urlPath} must not be present in sitemap.xml.`);
  }

  const titleMatch = html.match(/<title>(.*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    fail(`Missing <title> in ${rel}`);
  } else if (!is404) {
    const t = titleMatch[1].trim();
    if (seenTitles.has(t)) {
      fail(`Duplicate <title> "${t}" in ${rel} and ${seenTitles.get(t)}`);
    } else {
      seenTitles.set(t, rel);
    }
  }

  if (!isNoindex && !is404) {
    const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    if (!canMatch) {
      fail(`Missing canonical link on indexable page ${rel}`);
    } else if (!canMatch[1].startsWith(SITE_ORIGIN)) {
      fail(`Canonical on ${rel} does not use ${SITE_ORIGIN}: ${canMatch[1]}`);
    }
  }

  if (!html.includes('application/ld+json') && rel !== '/go.html') {
    warn(`Missing JSON-LD structured data on ${rel}`);
  }

  const hrefMatches = [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const href of hrefMatches) {
    if (href.startsWith('/_astro/') || href.startsWith('/pagefind/')) continue;
    const clean = href.replace(/\/+$/, '');
    const candidateFile =
      clean === ''
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, clean.slice(1), 'index.html');
    const directFile = path.join(DIST_DIR, href.slice(1));
    if (!fs.existsSync(candidateFile) && !fs.existsSync(directFile)) {
      fail(`Broken internal link "${href}" found in ${rel}`);
      brokenLinks++;
    }
  }
}

if (brokenLinks === 0) {
  pass(`Checked ${htmlFiles.length} HTML pages: 0 broken internal links, all titles, canonicals & noindex rules valid.`);
}

// 4. Content quality, word count, keyword uniqueness, and similarity check
const mdFiles = walkMarkdownFiles(CONTENT_DIR);
const articleRecords = [];
const keywordMap = [];
const sourceRecords = [];
const primaryKeywordToUrl = new Map();
let maxSim = 0;
let maxSimPair = '';

for (const mdFile of mdFiles) {
  const raw = fs.readFileSync(mdFile, 'utf-8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<figure[\s\S]*?<\/figure>/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .trim();
  const cjkCount = (body.match(/[\u4e00-\u9fa5]/g) || []).length;
  const relMd = path.relative(CONTENT_DIR, mdFile).replace(/\\/g, '/');

  const isReview = relMd.startsWith('reviews/');
  const isAiGuide = relMd.startsWith('ai-guides/');
  const brandId = parseFrontmatterField(fm, 'brandId');
  const toolId = parseFrontmatterField(fm, 'toolId');
  const category = isReview ? 'reviews' : isAiGuide ? 'clients/ai' : parseFrontmatterField(fm, 'category');
  const slug = isReview ? brandId : isAiGuide ? toolId : parseFrontmatterField(fm, 'slug');
  const title = parseFrontmatterField(fm, 'title');
  const subTopic = parseFrontmatterField(fm, 'subTopic');
  const primaryKeyword = parseFrontmatterField(fm, 'primaryKeyword');
  const secondaryKeywords = parseFrontmatterArray(fm, 'secondaryKeywords');
  const longTailKeywords = parseFrontmatterArray(fm, 'longTailKeywords');
  const searchIntent = parseFrontmatterField(fm, 'searchIntent');
  const reviewStatus = parseFrontmatterField(fm, 'reviewStatus');
  const updatedAt = parseFrontmatterField(fm, 'updatedAt');
  const url = `/${category}/${slug}/`;

  // All 6 core pillars require >= 2200 effective CJK chars; brand deep reviews require >= 2500; AI guides require >= 1500
  const minRequired = isReview ? 2500 : isAiGuide ? 1500 : 2200;
  if (cjkCount < minRequired) {
    fail(`Article ${relMd} has only ${cjkCount} Chinese characters (minimum ${minRequired} required).`);
  } else {
    pass(`Article ${relMd}: ${cjkCount} Chinese characters (min ${minRequired}).`);
  }
  if (isReview) {
    const tableCount = (body.match(/\| :---/g) || []).length;
    if (tableCount < 2) {
      fail(`Review ${relMd} has only ${tableCount} markdown table(s) (minimum 2 required).`);
    }
  }

  if (primaryKeywordToUrl.has(primaryKeyword)) {
    warn(`Primary keyword "${primaryKeyword}" shared by ${primaryKeywordToUrl.get(primaryKeyword)} and ${url}`);
  } else if (primaryKeyword) {
    primaryKeywordToUrl.set(primaryKeyword, url);
  }

  articleRecords.push({
    url,
    file: relMd,
    title,
    category,
    subTopic,
    cjkCount,
    reviewStatus,
    updatedAt,
    ngrams: getCjkNgrams(body, 4),
  });

  keywordMap.push({
    url,
    title,
    category,
    primaryKeyword,
    secondaryKeywords,
    longTailKeywords,
    searchIntent,
  });

  sourceRecords.push({
    url,
    file: relMd,
    reviewStatus,
    updatedAt,
    hasSources: fm.includes('sources:'),
  });
}

for (let i = 0; i < articleRecords.length; i++) {
  for (let j = i + 1; j < articleRecords.length; j++) {
    const sim = jaccard(articleRecords[i].ngrams, articleRecords[j].ngrams);
    if (sim > maxSim) {
      maxSim = sim;
      maxSimPair = `${articleRecords[i].file} <-> ${articleRecords[j].file}`;
    }
    if (sim > 0.25) {
      fail(`High content similarity (${(sim * 100).toFixed(1)}%) between ${articleRecords[i].file} and ${articleRecords[j].file}`);
    }
  }
}
pass(`Content similarity check passed (max 4-gram Jaccard: ${(maxSim * 100).toFixed(2)}% on ${maxSimPair}).`);

// 5. Persist governance JSON files
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(
  path.join(DATA_DIR, 'article-index.json'),
  JSON.stringify(
    articleRecords.map(({ ngrams, ...rest }) => rest),
    null,
    2
  )
);
fs.writeFileSync(
  path.join(DATA_DIR, 'keyword-map.json'),
  JSON.stringify(keywordMap, null, 2)
);
fs.writeFileSync(
  path.join(DATA_DIR, 'source-verification.json'),
  JSON.stringify(sourceRecords, null, 2)
);
pass('Updated data/article-index.json, data/keyword-map.json, and data/source-verification.json.');

// 6. Verify 23-brand services.json database & routes
const SERVICES_PATH = path.resolve('src/data/services.json');
if (!fs.existsSync(SERVICES_PATH)) {
  fail('Missing src/data/services.json');
} else {
  const brands = JSON.parse(fs.readFileSync(SERVICES_PATH, 'utf-8'));
  const expectedOrder = [
    'shandianshu', 'dalaoyun', 'liulianyun', 'huanqiuti', 'shenxing', 'yunjiexian', 'jilianyun',
    'shunyun', 'guangsuyun', 'feiv', 'lingdongyun', 'kunpeng', 'guangnianti', 'langwang',
    'tiziyun', 'yuntu', 'sujie', 'ermaoyun', 'muguang', 'yinxingren', 'shanyue', 'bianyuanjiedian', 'xingdaomeng',
  ];
  if (brands.length !== 23) {
    fail(`Expected 23 brands in services.json, got ${brands.length}`);
  } else {
    const sorted = [...brands].sort((a, b) => a.rank - b.rank);
    const ids = sorted.map((b) => b.id);
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== 23) fail('Duplicate brand IDs found in services.json');
    for (let i = 0; i < expectedOrder.length; i++) {
      if (sorted[i].id !== expectedOrder[i] || sorted[i].rank !== i + 1) {
        fail(`Rank mismatch at position ${i + 1}: expected ${expectedOrder[i]}, got ${sorted[i].id} (rank ${sorted[i].rank})`);
      }
      if (!sorted[i].official_url.includes(sorted[i].invite_code)) {
        fail(`Brand ${sorted[i].id} official_url missing invite_code ${sorted[i].invite_code}`);
      }
      const brandHtml = path.join(DIST_DIR, 'brands', sorted[i].id, 'index.html');
      const reviewHtml = path.join(DIST_DIR, 'reviews', sorted[i].id, 'index.html');
      if (!fs.existsSync(brandHtml)) fail(`Missing built brand profile: ${brandHtml}`);
      if (!fs.existsSync(reviewHtml)) fail(`Missing built brand review: ${reviewHtml}`);
    }
    const bestTopics = ['cheap', 'iepl', 'iplc', 'monthly', 'high-end', 'beginner', 'ai', 'streaming', 'multi-device'];
    for (const topic of bestTopics) {
      if (!fs.existsSync(path.join(DIST_DIR, 'best', topic, 'index.html'))) {
        fail(`Missing built /best/${topic}/index.html`);
      }
    }
    if (!fs.existsSync(path.join(DIST_DIR, 'compare', 'index.html'))) {
      fail('Missing built /compare/index.html');
    }
    if (!fs.existsSync(path.join(DIST_DIR, 'brands', 'index.html'))) {
      fail('Missing built /brands/index.html');
    }
    pass('Verified 23 brands in services.json, exact rank 1-23 order, all /brands/, /reviews/, /compare/, and 9 /best/ routes.');
  }
}

// 7. Verify 35 AI tools database, 35 illustrated guides (>= 1500 CJK chars), 210 SVG diagrams, and built routes
const AI_TOOLS_PATH = path.resolve('src/data/ai-tools.json');
const AI_GUIDES_DIR = path.resolve('src/content/ai-guides');
if (!fs.existsSync(AI_TOOLS_PATH)) {
  fail('Missing src/data/ai-tools.json');
} else {
  const aiTools = JSON.parse(fs.readFileSync(AI_TOOLS_PATH, 'utf-8'));
  if (aiTools.length !== 35) {
    fail(`Expected 35 AI tools in src/data/ai-tools.json, got ${aiTools.length}`);
  } else {
    const slugs = new Set();
    for (const tool of aiTools) {
      if (slugs.has(tool.slug)) {
        fail(`Duplicate AI tool slug: ${tool.slug}`);
      }
      slugs.add(tool.slug);
      const guidePath = path.join(AI_GUIDES_DIR, `${tool.slug}.md`);
      if (!fs.existsSync(guidePath)) {
        fail(`Missing AI guide markdown: ${guidePath}`);
      } else {
        const raw = fs.readFileSync(guidePath, 'utf-8');
        const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]*)$/);
        const body = m ? m[1] : raw;
        const cjk = (body.match(/[\u4e00-\u9fff]/g) || []).length;
        if (cjk < 1500) {
          fail(`AI guide ${tool.slug}.md below 1500 CJK chars (${cjk})`);
        }
        const imgMatches = body.match(/\/images\/ai-tools\/[^\s)"']+\.svg/g) || [];
        if (imgMatches.length < 5) {
          fail(`AI guide ${tool.slug}.md has fewer than 5 tutorial diagrams (${imgMatches.length})`);
        }
        for (const imgRel of imgMatches) {
          const publicImg = path.resolve('public', imgRel.replace(/^\/+/, ''));
          if (!fs.existsSync(publicImg)) {
            fail(`Missing AI tutorial diagram in public/: ${publicImg}`);
          }
        }
      }
      const builtToolHtml = path.join(DIST_DIR, 'clients', 'ai', tool.slug, 'index.html');
      if (!fs.existsSync(builtToolHtml)) {
        fail(`Missing built AI tool page: ${builtToolHtml}`);
      }
    }
    const compareHtml = path.join(DIST_DIR, 'clients', 'ai', 'compare', 'index.html');
    const clientsHomeHtml = path.join(DIST_DIR, 'clients', 'index.html');
    if (!fs.existsSync(compareHtml)) fail(`Missing built AI compare page: ${compareHtml}`);
    if (!fs.existsSync(clientsHomeHtml)) fail(`Missing built AI tools hub page: ${clientsHomeHtml}`);
    pass('Verified 35 AI tools in ai-tools.json, 35 illustrated guides (>= 1500 CJK chars, 5+ diagrams each), /clients/, /clients/ai/<slug>/, and /clients/ai/compare/.');
  }
}

console.log(`\nVerification finished: ${errors} error(s), ${warnings} warning(s).`);
if (errors > 0) process.exit(1);
