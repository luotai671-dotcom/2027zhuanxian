import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const CONTENT_DIR = path.resolve('src/content');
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

if (!fs.existsSync(DIST_DIR)) {
  fail('dist/ directory does not exist. Run astro build first.');
  process.exit(1);
}

// 1. Check Sitemap (single flat sitemap.xml, no sitemap-index)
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

// 3. Check all HTML pages: duplicate titles, canonicals, JSON-LD, internal links
const htmlFiles = walkHtmlFiles(DIST_DIR);
const seenTitles = new Map();
let brokenLinks = 0;

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST_DIR, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const is404 = rel === '/404.html';
  const isNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

  // Title check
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

  // Canonical check for indexable pages
  if (!isNoindex && !is404) {
    const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    if (!canMatch) {
      fail(`Missing canonical link on indexable page ${rel}`);
    } else if (!canMatch[1].startsWith(SITE_ORIGIN)) {
      fail(`Canonical on ${rel} does not use ${SITE_ORIGIN}: ${canMatch[1]}`);
    }
  }

  // JSON-LD check
  if (!html.includes('application/ld+json')) {
    warn(`Missing JSON-LD structured data on ${rel}`);
  }

  // Internal link check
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
  pass(`Checked ${htmlFiles.length} HTML pages: 0 broken internal links, all titles & canonicals valid.`);
}

// 4. Check Markdown article CJK character count >= 1800
const mdFiles = walkMarkdownFiles(CONTENT_DIR);
for (const mdFile of mdFiles) {
  const raw = fs.readFileSync(mdFile, 'utf-8');
  const body = raw.replace(/^---[\s\S]*?---/, '').trim();
  const cjkCount = (body.match(/[\u4e00-\u9fa5]/g) || []).length;
  const relMd = path.relative(CONTENT_DIR, mdFile).replace(/\\/g, '/');
  if (cjkCount < 1800) {
    fail(`Article ${relMd} has only ${cjkCount} Chinese characters (minimum 1800 required).`);
  } else {
    pass(`Article ${relMd}: ${cjkCount} Chinese characters.`);
  }
}

console.log(`\nVerification finished: ${errors} error(s), ${warnings} warning(s).`);
if (errors > 0) process.exit(1);
