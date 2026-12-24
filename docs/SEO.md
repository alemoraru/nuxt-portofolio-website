# SEO Guide

This document covers all SEO features built into the template and the steps you need to take when customizing it.

---

## What's included out of the box

### Global metadata (`app/data/metadata.ts`)

All SEO-relevant metadata is centralized in `app/data/metadata.ts` and applied to every page's `<head>` by
`useSiteSeoDefaults()` (`app/composables/useSiteSeoDefaults.ts`):

- **Page title and description**: used by search engines and displayed in result snippets
- **Keywords**: meta keywords array
- **Author / creator / publisher** fields
- **Canonical URL**: every page sets its own `<link rel="canonical">`, built from `siteUrl`
- **Robots directives**: `index, follow`, with fine-grained Googlebot settings (no limits on snippet, image preview, or
  video preview length)
- **Favicon and Apple touch icon**: served from `/public/icons/`

### Open Graph and Twitter Card tags

Every page emits Open Graph and Twitter Card tags for rich link previews on social media platforms. The global defaults
come from `metadata.ts`; listing and content pages (`/blog`, `/blog/[slug]`, `/projects/[slug]`, ...) override the
title, description, URL and image with their own values (via `useSeoMeta`).

### Dynamic OG image generation

Every page gets a generated 1200×630 Open Graph image. The images are drawn with [Satori](https://github.com/vercel/satori)
(HTML and CSS to SVG) and [resvg](https://github.com/yisibl/resvg-js) (SVG to PNG), in the
[Inter](https://rsms.me/inter/) font, and pick up the accent color configured in `siteMetadata.theme`.

| Image URL                          | Image content                                       |
|------------------------------------|-----------------------------------------------------|
| `/opengraph-image`                 | Your name, role, company and location               |
| `/blog/opengraph-image`            | Post count and latest post titles                   |
| `/blog/[slug]/opengraph-image`     | Post title, summary, up to 4 tags, publication date |
| `/blog/tag/[tag]/opengraph-image`  | Tag name, post count, latest 3 post titles          |
| `/projects/opengraph-image`        | Project count, project titles, most common tech     |
| `/projects/[slug]/opengraph-image` | Project title, description, tech stack, duration    |
| `/work/opengraph-image`            | Company count and latest roles                      |
| `/work/[slug]/opengraph-image`     | Company name, role, description, period, locations  |

The designs live in `server/utils/og-templates.ts` (one shared layout plus a function per page type), the renderer in
`server/utils/og-image.ts`, and the routes in `server/routes/`. Each page points to its image with `useOgImage()`.

The home page uses your own image instead when `siteMetadata.ogImage` is set (see step 2 below).

### JSON-LD structured data

Schema.org structured data is embedded in a `<script type="application/ld+json">` tag on every major page (via
`useJsonLd()`), making content eligible for Google rich results:

| Page               | Schema type    | Key fields                                                      |
|--------------------|----------------|-----------------------------------------------------------------|
| Home (`/`)         | `Person`       | Name, job title, site URL, social profile links (`sameAs`)      |
| `/blog/[slug]`     | `BlogPosting`  | Headline, summary, image, publish date, tags as keywords, author |
| `/projects/[slug]` | `CreativeWork` | Name, description, dates, tech stack as keywords, GitHub URL    |
| `/work/[slug]`     | `EmployeeRole` | Role name, company, description, start/end dates                |

Types are enforced via the [`schema-dts`](https://github.com/google/schema-dts) package.

### `sitemap.xml`

A `sitemap.xml` is generated automatically at `/sitemap.xml` (built by `buildSitemap()` in `app/lib/site-files.ts`,
served by `server/routes/sitemap.xml.ts`). It covers every publicly routable URL on the site. No manual updates needed
when you add/remove content:

| Entries                       | Source                                 | `changeFrequency`               | `priority` |
|-------------------------------|----------------------------------------|---------------------------------|------------|
| `/`                           | Static                                 | `weekly`                        | `1.0`      |
| `/work`, `/projects`, `/blog` | Static                                 | `yearly` / `monthly` / `weekly` | `0.8`      |
| `/blog/[slug]`                | All Markdown files in `content/blog/`     | `monthly`                       | `0.6`      |
| `/blog/tag/[tag]`             | Unique tags across all posts           | `weekly`                        | `0.5`      |
| `/work/[slug]`                | All Markdown files in `content/work/`     | `yearly`                        | `0.6`      |
| `/projects/[slug]`            | All Markdown files in `content/projects/` | `monthly`                       | `0.6`      |

`lastModified` comes from the content's own dates, never from the build time: a blog post uses its `date`, a project
its `endDate`, and a work item its `end` (or `start`, while the role is ongoing). Listing and tag pages use the newest
item they list.

The `change frequency` and `priority` hints are just that: hints. Search engines may choose to ignore them and instead
crawl based on internal linking structure and their own algorithms. In reality, the actual change frequency may, of
course, vary widely based on how often you add new content or update existing pages.

### `robots.txt`

A `robots.txt` is generated automatically at `/robots.txt` (built by `buildRobots()`). It allows all crawlers on `/`
and disallows `/api/`, `/_nuxt/`, and `/private/`. The sitemap URL is included.

### RSS feed

A full RSS feed is available at `/rss.xml` and is advertised in every page's `<head>` via an `application/rss+xml`
`alternate` link. It is built from all blog posts in `content/blog/`.

### `llms.txt`

A `/llms.txt` file is generated from content metadata to help AI agents and LLM crawlers discover and understand the
site's content structure.

`sitemap.xml`, `robots.txt`, `rss.xml` and `llms.txt` are all rendered once at build time (see `nitro.prerender` in
`nuxt.config.ts`), since they only change when content does.

### Per-page `<title>` and `<meta description>`

Each listing and content page (`/blog`, `/blog/[slug]`, `/projects/[slug]`, `/work/[slug]`, ...) sets its own `<title>`
and `<meta name="description">` via `useSeoMeta`, overriding the global defaults.

---

## Steps to take when customizing the template

### 1. Fill in `app/data/metadata.ts`

This is the single most important file for SEO. Update every field:

```ts
export const siteMetadata = {
    title: "Your Name – Developer Portfolio",
    description: "Short, compelling description of your work (≤ 160 chars).",
    keywords: ["Your Name", "Software Engineer", "Vue", ...],
    author: {
        name: "Your Name",
        url: "https://yourdomain.com",
    },
    siteUrl: "https://yourdomain.com",   // or set NUXT_PUBLIC_SITE_URL in .env
    social: {
        twitter: "@yourhandle",
    },
    ogImage: null,                       // or "/og-image.png" to use your own home page image
}
```

`siteUrl` is used in canonical URLs, sitemap entries, Open Graph image URLs and JSON-LD `url` fields, so make sure it
matches your actual deployed domain exactly (no trailing slash).

### 2. Optionally use your own home page OG image

By default the home page gets a generated image (your name, role, company and location). To use your own instead,
create a 1200×630 px image, place it in `/public/` (e.g. `/public/og-image.png`) and set `siteMetadata.ogImage` to its
path. Every other page keeps its generated image.

### 3. Replace the favicon

Replace `/public/icons/favicon.ico` with your own icon. If you add additional formats (`.png`, `.svg`), update the
icon links in `app/composables/useSiteSeoDefaults.ts` to point to them.

### 4. Update social links in `app/data/content.ts`

The `Person` JSON-LD on the home page reads its `sameAs` links from `footerConfig.socialLinks`. Fill in your actual
profile URLs. Any field left empty (`""`) is automatically excluded from the structured data.

### 5. Populate `siteUrl` before deploying

Before your first deployment, set `NUXT_PUBLIC_SITE_URL` in your hosting environment (e.g. a Vercel environment
variable) or hardcode it in `metadata.ts`. It is inlined at build time, so set it before building. Canonical URLs,
sitemap entries and OG image URLs will be wrong if this is left as the default placeholder.

### 6. Submit your sitemap to Google Search Console

Once deployed, go to [Google Search Console](https://search.google.com/search-console) --> Sitemaps, and submit
`https://yourdomain.com/sitemap.xml`. This accelerates indexing.

### 7. Validate structured data

Use [Google's Rich Results Test](https://search.google.com/test/rich-results) or
the [Schema Markup Validator](https://validator.schema.org/) to verify that JSON-LD on each page is parsed correctly.
Paste the page URL or the raw JSON.

### 8. Keep the sitemap in sync with new routes

The sitemap automatically discovers all content in `content/blog/`, `content/work/` and `content/projects/` at build
time. Adding a new `.md` file is all it takes, therefore no manual edits to the sitemap are required.

If you add entirely new static pages (outside of the existing content types), add them to the `staticRoutes` array in
`getSitemapEntries()` (`app/lib/site-files.ts`). However, for most portfolio use cases, the existing dynamic routes
should cover all your needs without modification.
