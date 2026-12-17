import { describe, expect, it } from "vitest"
import {
  getSlug,
  toBlogPosts,
  toGalleryImages,
  toProjects,
  toWorkItems,
  validateFrontmatter,
  type BlogContentItem,
  type ProjectContentItem,
  type WorkContentItem,
} from "@/lib/content"
import { getReadingTime } from "@/lib/utils"

/** Returns the source of a blog post Markdown file with valid frontmatter. */
function blogSource({ title, date, tags, body = "Hello." }: BlogFixture) {
  const tagLines = tags ? `tags:\n${tags.map(t => `  - ${t}`).join("\n")}\n` : ""
  return `---\ntitle: ${title}\nsummary: Summary of ${title}\ndate: ${date}\n${tagLines}---\n\n${body}\n`
}

interface BlogFixture {
  slug: string
  title: string
  date: string
  tags?: string[]
  body?: string
}

/** A blog content item as the content database returns it. */
function blogItem(fixture: BlogFixture): BlogContentItem {
  return {
    stem: `blog/${fixture.slug}`,
    rawbody: blogSource(fixture),
    title: fixture.title,
    summary: `Summary of ${fixture.title}`,
    date: fixture.date,
    tags: fixture.tags ?? null,
  }
}

/** A work content item for a fictional employer, as the content database returns it. */
function workItem({ slug, start, end }: { slug: string; start: string; end: string }) {
  return {
    stem: `work/${slug}`,
    rawbody: "Body.",
    company: "Acme",
    title: `${slug} role`,
    start,
    end,
    description: "Work at Acme",
    locations: ["Remote"],
    logoUrl: null,
    companyUrl: null,
    techStack: ["TypeScript"],
  } satisfies WorkContentItem
}

/** A project content item, as the content database returns it. */
function projectItem({ slug, title }: { slug: string; title: string }): ProjectContentItem {
  return {
    stem: `projects/${slug}`,
    rawbody: "Body.",
    title,
    image: `/img/${title}.png`,
    description: `About ${title}`,
    startDate: "2022-01",
    endDate: "2023-01",
    techStack: ["Go", "Redis"],
    teamSize: 3,
    role: null,
    githubUrl: null,
    paperUrl: null,
    imageAlts: null,
  }
}

describe("getSlug", () => {
  it("is the file name without its folder or extension", () => {
    expect(getSlug({ stem: "blog/post1" })).toBe("post1")
    expect(getSlug({ stem: "projects/project-A" })).toBe("project-A")
  })
})

describe("toBlogPosts", () => {
  it("maps frontmatter, sorts newest first, and derives slug and reading time", () => {
    const older = blogItem({
      slug: "older",
      title: "Older",
      date: "2023-03-01",
      tags: ["React", "CSS"],
    })
    const newer = blogItem({
      slug: "newer",
      title: "Newer",
      date: "2024-06-10",
      body: Array(250).fill("word").join(" "),
    })

    const posts = toBlogPosts([older, newer])

    expect(posts.map(p => p.slug)).toEqual(["newer", "older"])
    expect(posts[0]).toMatchObject({
      title: "Newer",
      summary: "Summary of Newer",
      date: "2024-06-10",
    })
    expect(posts[1].tags).toEqual(["react", "css"])
    expect(posts[1].readingTime).toBe(getReadingTime(older.rawbody))
    expect(posts[0].readingTime).toBeGreaterThan(posts[1].readingTime ?? 0)
  })

  it("leaves tags undefined for a post without any", () => {
    const [post] = toBlogPosts([blogItem({ slug: "post", title: "Post", date: "2024-01-01" })])

    expect(post.tags).toBeUndefined()
  })
})

describe("toProjects", () => {
  it("maps every frontmatter field onto the project props", () => {
    const [project] = toProjects([projectItem({ slug: "project-A", title: "Project A" })])

    expect(project).toEqual({
      slug: "project-A",
      title: "Project A",
      image: "/img/Project A.png",
      description: "About Project A",
      startDate: "2022-01",
      endDate: "2023-01",
      techStack: ["Go", "Redis"],
      teamSize: 3,
      role: undefined,
      githubUrl: undefined,
      paperUrl: undefined,
    })
  })
})

describe("toWorkItems", () => {
  it("sorts by end date descending, treating 'Present' as the current time", () => {
    const items = toWorkItems([
      workItem({ slug: "Old", start: "Jan 2015", end: "Dec 2016" }),
      workItem({ slug: "Current", start: "Jan 2020", end: "Present" }),
      workItem({ slug: "Middle", start: "Jan 2017", end: "Jun 2019" }),
    ])

    expect(items.map(i => i.slug)).toEqual(["Current", "Middle", "Old"])
    expect(items[0]).toMatchObject({ company: "Acme", end: "Present", techStack: ["TypeScript"] })
    expect(items[0].logoUrl).toBeUndefined()
  })
})

describe("toGalleryImages", () => {
  it("builds each image's URL and prefers the frontmatter's alt text", () => {
    const images = toGalleryImages("project-A", ["one.jpg", "two.png"], "Project A", {
      "two.png": "The dashboard",
    })

    expect(images).toEqual([
      { src: "/projects/project-A/one.jpg", alt: "Project A screenshot 1 of 2" },
      { src: "/projects/project-A/two.png", alt: "The dashboard" },
    ])
  })

  it("is empty for a project without gallery images", () => {
    expect(toGalleryImages("project-B", [], "Project B")).toEqual([])
  })
})

describe("validateFrontmatter", () => {
  it("accepts valid frontmatter", () => {
    expect(() =>
      validateFrontmatter("blog", "post.md", { title: "Post", summary: "S", date: "2024-01-01" })
    ).not.toThrow()
  })

  it("throws a file-specific error when blog frontmatter fails schema validation", () => {
    expect(() =>
      validateFrontmatter("blog", "bad-date.md", {
        title: "Bad",
        summary: "Summary of Bad",
        date: "January 1st",
      })
    ).toThrow("Invalid frontmatter in bad-date.md: date: Must be YYYY-MM-DD")
  })

  it("throws when a required project frontmatter field is missing", () => {
    expect(() =>
      validateFrontmatter("projects", "incomplete.md", { title: "Only a title" })
    ).toThrow(/^Invalid frontmatter in incomplete\.md: /)
  })

  it("throws a file-specific error when work frontmatter is invalid", () => {
    expect(() =>
      validateFrontmatter("work", "Broken.md", { company: "Acme", title: "Broken" })
    ).toThrow(/^Invalid frontmatter in Broken\.md: /)
  })
})
