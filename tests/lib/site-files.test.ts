import { describe, expect, it } from "vitest"
import {
  buildLlmsTxt,
  buildRobots,
  buildRss,
  buildSitemap,
  getSitemapEntries,
  type SiteContent,
} from "@/lib/site-files"

const BASE = "https://example.com"
const SITE = { siteUrl: BASE, title: "My <Site>", description: "Dev & stuff" }

const content: SiteContent = {
  posts: [
    {
      slug: "newer",
      title: "Newer & better",
      summary: "Second",
      date: "2024-06-10",
      tags: ["react", "full-stack development"],
      readingTime: 3,
    },
    { slug: "older", title: "Older", summary: "First", date: "2023-03-01", tags: ["react"] },
  ],
  work: [
    {
      slug: "Current",
      company: "Acme",
      title: "Engineer",
      start: "Jan 2020",
      end: "Present",
      description: "Builds things.",
      locations: ["Remote"],
      techStack: ["TypeScript"],
    },
    {
      slug: "Old",
      company: "Initech",
      title: "Intern",
      start: "Jan 2018",
      end: "Jun 2019",
      description: "Learned things.",
      locations: ["Remote"],
    },
  ],
  projects: [
    {
      slug: "project-A",
      title: "Project A",
      image: "/a.png",
      description: "About A",
      startDate: "2022-01",
      endDate: "2023-06",
      techStack: ["Go", "Redis"],
    },
  ],
}

describe("getSitemapEntries", () => {
  const entries = getSitemapEntries(BASE, content)
  const byUrl = (path: string) => entries.find(e => e.url === `${BASE}${path}`)

  it("lists the static pages, posts, tags, work items and projects, in that order", () => {
    expect(entries.map(e => e.url.replace(BASE, ""))).toEqual([
      "",
      "/work",
      "/projects",
      "/blog",
      "/blog/newer",
      "/blog/older",
      "/blog/tag/react",
      "/blog/tag/full-stack%20development",
      "/work/Current",
      "/work/Old",
      "/projects/project-A",
    ])
  })

  it("dates ongoing roles by their start and ended roles by their end, in UTC", () => {
    expect(byUrl("/work/Current")?.lastModified.toISOString()).toBe("2020-01-01T00:00:00.000Z")
    expect(byUrl("/work/Old")?.lastModified.toISOString()).toBe("2019-06-01T00:00:00.000Z")
  })

  it("dates listing and tag pages by the newest item they list", () => {
    expect(byUrl("/blog")?.lastModified.toISOString()).toBe("2024-06-10T00:00:00.000Z")
    expect(byUrl("/blog/tag/react")?.lastModified.toISOString()).toBe("2024-06-10T00:00:00.000Z")
    expect(byUrl("/projects")?.lastModified.toISOString()).toBe("2023-06-01T00:00:00.000Z")
    expect(byUrl("")?.lastModified.toISOString()).toBe("2024-06-10T00:00:00.000Z")
  })
})

describe("buildSitemap", () => {
  it("serializes every entry as a sitemap <url>", () => {
    const xml = buildSitemap(BASE, content)

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true)
    expect(xml.match(/<url>/g)).toHaveLength(11)
    expect(xml).toContain(
      `<url>\n<loc>${BASE}/blog/newer</loc>\n<lastmod>2024-06-10T00:00:00.000Z</lastmod>\n<changefreq>monthly</changefreq>\n<priority>0.6</priority>\n</url>\n`
    )
    expect(xml.endsWith("</urlset>\n")).toBe(true)
  })
})

describe("buildRobots", () => {
  it("allows crawling, except private paths, and points to the sitemap", () => {
    const robots = buildRobots(BASE)

    expect(robots).toContain("User-Agent: *\nAllow: /\n")
    expect(robots).toContain("Disallow: /api/\n")
    expect(robots).toContain(`Sitemap: ${BASE}/sitemap.xml\n`)
  })
})

describe("buildRss", () => {
  const rss = buildRss(SITE, content.posts, new Date("2025-01-02T03:04:05Z"))

  it("has one item per post, with its tags as categories", () => {
    expect(rss.match(/<item>/g)).toHaveLength(2)
    expect(rss).toContain(`<link>${BASE}/blog/newer</link>`)
    expect(rss).toContain("<category>full-stack development</category>")
    expect(rss).toContain("<pubDate>Mon, 10 Jun 2024 00:00:00 GMT</pubDate>")
  })

  it("escapes XML special characters in text fields", () => {
    expect(rss).toContain("<title>My &lt;Site&gt;</title>")
    expect(rss).toContain("<description>Dev &amp; stuff</description>")
    expect(rss).toContain("<title>Newer &amp; better</title>")
  })

  it("stamps the feed with its build date", () => {
    expect(rss).toContain("<lastBuildDate>Thu, 02 Jan 2025 03:04:05 GMT</lastBuildDate>")
  })
})

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt(SITE, content)

  it("lists every section in order", () => {
    const headings = text.match(/^#+ .*$/gm)
    expect(headings).toEqual([
      "# My <Site>",
      "## Blog Posts",
      "## Projects",
      "## Work Experience",
      "## Blog Tags",
      "## Site",
    ])
  })

  it("describes posts, projects, roles and tags with links", () => {
    expect(text).toContain(
      `- [Newer & better](${BASE}/blog/newer) (3 min read; tags: react, full-stack development): Second`
    )
    expect(text).toContain(`- [Older](${BASE}/blog/older) (tags: react): First`)
    expect(text).toContain(
      `- [Project A](${BASE}/projects/project-A) (2022-01 – 2023-06, Go, Redis): About A`
    )
    expect(text).toContain(
      `- [Acme](${BASE}/work/Current): Engineer, Jan 2020 – Present, TypeScript. Builds things.`
    )
    expect(text).toContain(`- [react](${BASE}/blog/tag/react): 2 posts`)
    expect(text).toContain(
      `- [full-stack development](${BASE}/blog/tag/full-stack%20development): 1 post`
    )
  })
})
