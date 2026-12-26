## 📦 Bundle Size Report

| Asset | Size |
|-------|------|
| JavaScript | ${JS_SIZE} |
| CSS | ${CSS_SIZE} |
| Other (fonts, images, maps) | ${OTHER_SIZE} |
| **Total** (`.output/public/_nuxt`) | **${TOTAL_SIZE}** |

Budget: ${BUDGET_SIZE}. ${STATUS_LINE}

> [!NOTE]
> **How to read this:** sizes are raw (uncompressed) bytes of the client assets in `.output/public/_nuxt`, so they are larger than what users download over the wire (gzip/brotli typically shrink JS and CSS substantially, see [MDN on compression](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Compression)). Only files in this build are counted; server code and `public/` are not included.
>
> **If over budget:** check for new or heavy dependencies, large client components, or icon/animation libraries pulled into the client bundle. Budgets are set in `.github/workflows/code-quality.yml` (`--budget-kb`).
>
> **Further reading:** [Nuxt performance best practices](https://nuxt.com/docs/guide/best-practices/performance) and [`nuxt analyze`](https://nuxt.com/docs/api/commands/analyze), which visualizes what is in the bundle.
