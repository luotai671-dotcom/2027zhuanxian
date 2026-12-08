# 更新日志 (Changelog)

## [1.0.0] - 2026-12-09

### 新增
- 初始化 Astro 5 + TypeScript + Tailwind CSS v4 静态研究站架构。
- 建立中央站点配置 (`src/config/site.ts`) 与暖色研究型视觉系统 (`src/styles/global.css`)，支持亮色/暗色主题切换。
- 建立六大独立内容板块与聚合页：线路技术研究 (`/technology/`)、机场品牌观察 (`/providers/`)、使用场景研究 (`/use-cases/`)、客户端实验室 (`/clients/`)、网络知识库 (`/knowledge/`)、行业观察与实用指南 (`/insights/`)。
- 配置 Astro Content Collections 与 Zod 严格字段校验，包含品牌资料核实字段。
- 集成统一 SEO 组件（Meta、Canonical、Open Graph、Twitter Card、JSON-LD）、单一 `sitemap.xml`、`rss.xml`、`robots.txt` 与 `llms.txt`。
- 集成 Pagefind 全文静态搜索，支持标题/正文搜索与分类筛选。
- 发布首批 8 篇原创深度示范研究文章。
- 添加自动化构建验收脚本 (`scripts/verify-site.mjs`)。
