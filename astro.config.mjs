// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

function rehypeInlineAiToolSvg() {
  /** @param {any} node */
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (
      node.type === 'element' &&
      node.tagName === 'img' &&
      node.properties &&
      typeof node.properties.src === 'string' &&
      (node.properties.src.startsWith('/images/ai-tools/') || node.properties.src.startsWith('/images/topics/')) &&
      node.properties.src.endsWith('.svg')
    ) {
      const svgPath = path.resolve(process.cwd(), 'public', node.properties.src.replace(/^\/+/, ''));
      if (fs.existsSync(svgPath)) {
        const b64 = fs.readFileSync(svgPath).toString('base64');
        node.properties.src = `data:image/svg+xml;base64,${b64}`;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) visit(child);
    }
  }
  /** @param {any} tree */
  return (tree) => {
    visit(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://2027zhuanxiancsz.top',
  output: 'static',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [mdx()],
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  markdown: {
    rehypePlugins: [rehypeInlineAiToolSvg],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
