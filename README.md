# 2027专线机场研究站 (2027 Dedicated Network Research Lab)

> 正式域名：[https://2027zhuanxiancsz.top](https://2027zhuanxiancsz.top)  
> 项目性质：独立开源的机场行业与跨境网络技术研究博客。

## 项目简介

**2027专线机场研究站**专注于机场行业的线路技术研究、品牌资料核实、套餐结构分析、客户端配置、网络知识科普与行业观察。区别于依赖商业返佣榜单的传统推广站，本项目以客观技术原理、可核实公开来源与系统化信息架构为核心。

## 技术栈与开源许可证

| 组件 / 依赖 | 用途 | 许可证 |
| :--- | :--- | :--- |
| [Astro](https://astro.build/) | 核心静态站点生成框架 | MIT |
| [TypeScript](https://www.typescriptlang.org/) | 静态类型安全 | Apache-2.0 |
| [Tailwind CSS](https://tailwindcss.com/) | 响应式样式与暖色研究型主题 | MIT |
| [@tailwindcss/typography](https://github.com/tailwindlabs/tailwindcss-typography) | 长文研究排版样式 | MIT |
| [@astrojs/mdx](https://docs.astro.build/en/guides/markdown-content/) | Markdown / MDX 内容支持 | MIT |
| [Zod](https://zod.dev/) | Content Collections 字段强校验 | MIT |
| [Pagefind](https://pagefind.app/) | 零成本静态全文搜索 | MIT |
| [lucide-astro](https://lucide.dev/) | 开源矢量图标库 | ISC |
| [@astrojs/rss](https://docs.astro.build/en/guides/rss/) | RSS 2.0 订阅生成 | MIT |

## 目录结构

```text
├── public/
│   ├── robots.txt          # 爬虫索引规则（指向单一 sitemap.xml）
│   └── llms.txt            # AI 检索友好的站点结构说明
├── scripts/
│   └── verify-site.mjs     # 自动化构建验收脚本（链接/SEO/字数校验）
├── src/
│   ├── config/site.ts      # 品牌名称、域名、六大板块与子专题中央配置
│   ├── content.config.ts   # Astro Content Collections 与 Zod Schema 定义
│   ├── content/            # 六大板块 Markdown/MDX 文章库
│   ├── components/         # SEO、Header、Footer、ArticleCard、PillarHub
│   ├── layouts/            # BaseLayout、ArticleLayout
│   ├── pages/              # 首页、动态板块/文章路由、search、404、sitemap.xml、rss.xml
│   ├── styles/global.css   # 暖色背景 + 深海蓝/科技蓝 + 青绿强调设计系统
│   └── utils/content.ts    # 内容读取、关联文章推荐与阅读时长计算
├── astro.config.mjs        # Astro 静态输出配置
├── package.json
└── tsconfig.json
```

## 本地运行与构建

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 类型检查、静态构建、生成 Pagefind 搜索索引并执行全站自动化验收
npm run build

# 4. 本地预览生产构建结果
npm run preview
```

## 内容管理与扩展

1. 所有文章存放于 `src/content/<category>/` 目录下，支持 `.md` 与 `.mdx`。
2. `category` 必须为以下六大板块之一：`technology`、`providers`、`use-cases`、`clients`、`knowledge`、`insights`。
3. 构建时 `src/content.config.ts` 会使用 Zod 强制校验 `title`、`description`、`slug`、`primaryKeyword`、`secondaryKeywords`、`longTailKeywords`、`searchIntent`、`sources` 等字段；缺失或格式错误会直接阻断构建并报错。
4. 品牌资料类文章需填写 `providerProfile` 结构化字段，无可靠来源的信息应标注 `reviewStatus: "pending"`。

## SEO 与站点地图策略

- 统一通过 `src/components/SEO.astro` 注入 Title、Meta Description、Canonical、Open Graph、Twitter Card 与 JSON-LD（`WebSite`、`Organization`、`Article`/`TechArticle`、`BreadcrumbList`、`ItemList`）。
- 采用**单一 Sitemap 策略**：仅发布 `https://2027zhuanxiancsz.top/sitemap.xml`，不生成 `sitemap-index.xml`，并自动排除 `draft: true` 及 `/search/`、`/404` 等 `noindex` 页面。

## 部署说明

本项目默认使用纯静态输出（`output: "static"`，输出目录为 `dist/`）：

- **Cloudflare Pages（推荐）**：连接 Git 仓库后，设置构建命令为 `npm run build`，输出目录为 `dist`，环境变量可配置 `PUBLIC_SITE_URL=https://2027zhuanxiancsz.top`，并绑定自定义域名 `2027zhuanxiancsz.top` 开启 HTTPS。
- **Netlify / Vercel**：同样使用 `npm run build` 与 `dist` 目录即可零配置部署。

## 许可证

本项目代码采用 [MIT License](./LICENSE) 开源；第三方依赖均保留其各自开源许可证声明。
