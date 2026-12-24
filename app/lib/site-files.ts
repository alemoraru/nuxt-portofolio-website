import { PRESENT } from "@/lib/constants"
import { escapeXml, formatDateRange } from "@/lib/utils"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

/**
 * Builders for the site's generated text files: sitemap.xml, robots.txt, rss.xml and llms.txt.
 * They're pure functions of the site's content, served by the routes in server/routes/.
 */

/** Everything the generated files describe. */
export interface SiteContent {
  posts: BlogPostProps[]
  work: WorkItemProps[]
  projects: ProjectProps[]
}

/** The site-wide details the generated files need, from `siteMetadata`. */
export interface SiteInfo {
  /** Base URL of the site, without a trailing slash. */
  siteUrl: string
  title: string
  description: string
}

/** One sitemap entry. */
interface SitemapEntry {
  url: string
  lastModified: Date
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"
  priority: number
}

/**
 * Parses a "Mon YYYY" string (e.g. "Aug 2024") to the first of that month, in UTC so the
 * result doesn't depend on the build machine's timezone.
 */
const monthStart = (value: string) => new Date(`${value} 1 UTC`)

/** The most recent of the given dates. */
const newest = (dates: Date[]) => new Date(Math.max(...dates.map(Number)))

/**
 * The sitemap's entries, in order: static pages (`/`, `/work`, `/projects`, `/blog`), blog posts,
 * blog tag pages, work items, and projects.
 *
 * `lastModified` is derived from content dates, never from the build time, so it only changes
 * when content does (a build-time `new Date()` would mark every page as modified on each deploy):
 * - Blog post: its `date`.
 * - Project: its `endDate`.
 * - Work item: its `end` date, or its `start` date if the role is ongoing ("Present"); both are
 *   "Mon YYYY" values, treated as the 1st of that month.
 * - Listing pages (`/blog`, `/projects`, `/work`): the newest item they list.
 * - Blog tag page: the newest post carrying that tag.
 * - Home (`/`): the newest of the blog, projects, and work dates.
 *
 * Work items with several positions still use a single date, since per-position dates only
 * exist in the Markdown body, not in the frontmatter.
 */
export function getSitemapEntries(base: string, { posts, work, projects }: SiteContent) {
  const tags = [...new Set(posts.flatMap(post => post.tags ?? []))]

  const blogPostRoutes: SitemapEntry[] = posts.map(post => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }))

  const blogTagRoutes: SitemapEntry[] = tags.map(tag => ({
    // Tags may contain spaces (e.g. "full-stack development"); sitemap URLs must be encoded.
    url: `${base}/blog/tag/${encodeURIComponent(tag.toLowerCase())}`,
    lastModified: newest(posts.filter(p => p.tags?.includes(tag)).map(p => new Date(p.date))),
    changeFrequency: "weekly",
    priority: 0.5,
  }))

  const workRoutes: SitemapEntry[] = work.map(item => ({
    url: `${base}/work/${item.slug}`,
    // Ongoing roles ("Present") fall back to the start date; ended roles use the end date.
    lastModified: monthStart(item.end === PRESENT ? item.start : item.end),
    changeFrequency: "yearly",
    priority: 0.6,
  }))

  const projectRoutes: SitemapEntry[] = projects.map(project => ({
    url: `${base}/projects/${project.slug}`,
    lastModified: new Date(project.endDate),
    changeFrequency: "monthly",
    priority: 0.6,
  }))

  // The listing pages' lastModified is the newest of the items they list.
  const postsDate = newest(blogPostRoutes.map(r => r.lastModified))
  const workDate = newest(workRoutes.map(r => r.lastModified))
  const projectsDate = newest(projectRoutes.map(r => r.lastModified))

  const staticRoutes: SitemapEntry[] = [
    {
      url: base,
      lastModified: newest([postsDate, workDate, projectsDate]),
      changeFrequency: "weekly",
      priority: 1,
    },
    { url: `${base}/work`, lastModified: workDate, changeFrequency: "yearly", priority: 0.8 },
    {
      url: `${base}/projects`,
      lastModified: projectsDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${base}/blog`, lastModified: postsDate, changeFrequency: "weekly", priority: 0.8 },
  ]

  return [...staticRoutes, ...blogPostRoutes, ...blogTagRoutes, ...workRoutes, ...projectRoutes]
}

/** The sitemap.xml file listing every page of the site (see `getSitemapEntries`). */
export function buildSitemap(base: string, content: SiteContent): string {
  const urls = getSitemapEntries(base, content)
    .map(
      entry =>
        "<url>\n" +
        `<loc>${entry.url}</loc>\n` +
        `<lastmod>${entry.lastModified.toISOString()}</lastmod>\n` +
        `<changefreq>${entry.changeFrequency}</changefreq>\n` +
        `<priority>${entry.priority}</priority>\n` +
        "</url>\n"
    )
    .join("")

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls +
    "</urlset>\n"
  )
}

/**
 * The robots.txt file. Allows all search engines to crawl and index the portfolio for maximum
 * discoverability, except for the API and build-asset paths, and points them at the sitemap.
 */
export function buildRobots(base: string): string {
  return [
    "User-Agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /_nuxt/",
    "Disallow: /private/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n")
}

/**
 * The rss.xml file: an RSS 2.0 feed of every blog post, newest first, so readers can subscribe
 * via feed readers. See https://www.rssboard.org/rss-specification.
 *
 * Fields are entity-escaped via `escapeXml()` rather than wrapped in CDATA sections. CDATA is
 * preferred by feeds that embed raw/HTML-heavy content (so it doesn't need per-character
 * escaping); these fields are plain text, so entity-escaping is simpler and equally
 * spec-compliant.
 * @param site - The site's URL, title and description.
 * @param posts - Every blog post, newest first.
 * @param buildDate - When the feed was generated (its `lastBuildDate`).
 */
export function buildRss(site: SiteInfo, posts: BlogPostProps[], buildDate: Date): string {
  const feedUrl = `${site.siteUrl}/rss.xml`

  const items = posts
    .map(post => {
      const link = `${site.siteUrl}/blog/${post.slug}`
      const categories = post.tags
        ?.map(tag => `      <category>${escapeXml(tag)}</category>`)
        .join("\n")

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <description>${escapeXml(post.summary)}</description>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <guid isPermaLink="true">${link}</guid>${categories ? `\n${categories}` : ""}
    </item>`
    })
    .join("\n")

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.title)}</title>
    <link>${site.siteUrl}</link>
    <description>${escapeXml(site.description)}</description>
    <language>en</language>
    <lastBuildDate>${buildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`
}

/**
 * The llms.txt file (https://llmstxt.org): a plain-text overview of the site and its content,
 * for language models, crawlers and agents to understand its structure.
 */
export function buildLlmsTxt(site: SiteInfo, { posts, work, projects }: SiteContent): string {
  const base = site.siteUrl

  const blogSection = posts
    .map(p => {
      const meta = [
        p.readingTime ? `${p.readingTime} min read` : null,
        p.tags?.length ? `tags: ${p.tags.join(", ")}` : null,
      ]
        .filter(Boolean)
        .join("; ")
      return `- [${p.title}](${base}/blog/${p.slug})${meta ? ` (${meta})` : ""}: ${p.summary}`
    })
    .join("\n")

  const projectsSection = projects
    .map(p => {
      const period = formatDateRange(p.startDate, p.endDate)
      const tech = p.techStack.join(", ")
      return `- [${p.title}](${base}/projects/${p.slug}) (${period}, ${tech}): ${p.description}`
    })
    .join("\n")

  const workSection = work
    .map(w => {
      const period = formatDateRange(w.start, w.end)
      const tech = w.techStack?.length ? `, ${w.techStack.join(", ")}` : ""
      return `- [${w.company}](${base}/work/${w.slug}): ${w.title}, ${period}${tech}. ${w.description}`
    })
    .join("\n")

  // Every distinct tag across blog posts, each linking to its filtered "/blog/tag/[tag]" page,
  // so a crawler/agent can discover topic groupings without having to infer them from prose.
  const tags = Array.from(new Set(posts.flatMap(p => p.tags ?? []))).sort()
  const tagsSection = tags
    .map(tag => {
      const count = posts.filter(p => p.tags?.includes(tag)).length
      return `- [${tag}](${base}/blog/tag/${encodeURIComponent(tag)}): ${count} post${count === 1 ? "" : "s"}`
    })
    .join("\n")

  const sections = [
    `# ${site.title}`,
    `> ${site.description}`,
    `## Blog Posts\n\n${blogSection}`,
    `## Projects\n\n${projectsSection}`,
    `## Work Experience\n\n${workSection}`,
  ]

  if (tagsSection) {
    sections.push(`## Blog Tags\n\n${tagsSection}`)
  }

  sections.push(
    `## Site

- [Home](${base}): Introduction and previews of recent activity.
- [Blog](${base}/blog): All blog posts.
- [Projects](${base}/projects): All projects.
- [Work](${base}/work): Full work history.
- [RSS Feed](${base}/rss.xml): Subscribe to new blog posts.`
  )

  return sections.join("\n\n") + "\n"
}
