# 贡献指南 (Contributing Guide)

感谢您关注 **2027专线机场研究站 (2027 Dedicated Network Research Lab)**。本项目致力于提供客观、可核实、技术导向的网络与机场行业研究资料。

## 内容贡献原则

1. **真实性与可核实性**：
   - 所有品牌资料、套餐价格、线路说明必须附带可核实的公开来源（`sources` 字段）。
   - 禁止编造测速结果、虚构优惠码、虚构用户评价或主观排名。
   - 无法核实的信息必须明确标记 `reviewStatus: "pending"` 或在正文中标注“待核实”。
2. **独立原创**：
   - 严禁直接复制其他网站的文章、标题或模板化改写。
   - 每个协议、技术专题必须独立分析其原理、适用场景与限制。
3. **Frontmatter 规范**：
   - 所有文章必须通过 `src/content.config.ts` 中的 Zod Schema 校验。
   - 必须包含完整的一级/二级/长尾关键词映射与关联文章。

## 本地开发流程

1. Fork 本仓库并创建特性分支（如 `docs/add-iepl-research`）。
2. 在 `src/content/<category>/` 下添加或修改 Markdown/MDX 文件。
3. 运行 `npm run check` 与 `npm run build` 验证类型、Schema、内链与 Sitemap。
4. 提交清晰的 Commit 信息并发起 Pull Request。
