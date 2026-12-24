import { homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { getOgThemeColors } from "@/lib/og-theme"
import { formatBlogDate } from "@/lib/utils"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

/**
 * The Open Graph images' designs, one per page type, rendered by `sendOgImage()`. They share one
 * layout: an accent bar on the left, then a label pill (with a detail next to it) at the top,
 * the page's title and summary in the middle, and a footer row at the bottom.
 */

const MUTED = "#9ca3af"

/** The shared layout around every image's content. */
function ogLayout(colors: ReturnType<typeof getOgThemeColors>, parts: OgLayoutParts) {
  const { accent, accentBg, accentText } = colors
  return el(
    "div",
    {
      style: {
        width: "1200px",
        height: "630px",
        background: "#ffffff",
        display: "flex",
        flexDirection: "row",
        fontFamily: "Inter",
      },
    },
    // Left accent bar
    el("div", { style: { width: "12px", background: accent, flexShrink: 0 } }),
    // Content area
    el(
      "div",
      {
        style: {
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
        },
      },
      // Top: label + detail
      el(
        "div",
        { style: { display: "flex", alignItems: "center", gap: "12px" } },
        el(
          "div",
          {
            style: {
              background: accentBg,
              color: accentText,
              fontSize: "20px",
              fontWeight: 600,
              padding: "6px 16px",
              borderRadius: "9999px",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            },
          },
          parts.label
        ),
        parts.detail && el("div", { style: { color: MUTED, fontSize: "18px" } }, parts.detail)
      ),
      // Middle
      el(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: parts.middleGap ?? "24px" } },
        ...parts.middle
      ),
      // Bottom
      parts.bottom
    )
  )
}

interface OgLayoutParts {
  /** The label in the pill at the top (e.g. "Blog"). */
  label: string
  /** The detail next to the label (e.g. a date or a count). */
  detail?: string
  /** The middle section's content. */
  middle: Array<OgElement | false | "" | null | undefined>
  /** The gap between the middle section's items. */
  middleGap?: string
  /** The bottom row. */
  bottom: OgElement
}

/** The page's big title. */
const title = (text: string, style: Record<string, string | number>) =>
  el(
    "div",
    { style: { fontWeight: 800, color: "#111827", letterSpacing: "-0.02em", ...style } },
    text
  )

/** A muted paragraph under the title. */
const summary = (text: string, fontSize: string) =>
  text && el("div", { style: { fontSize, color: "#6b7280", lineHeight: 1.5 } }, text)

/** A grey pill (a tag or a technology). */
const chip = (text: string, small = false) =>
  el(
    "div",
    {
      style: {
        background: "#f3f4f6",
        color: "#374151",
        fontSize: small ? "16px" : "18px",
        fontWeight: 500,
        padding: small ? "5px 14px" : "6px 16px",
        borderRadius: "9999px",
      },
    },
    text
  )

/** A bulleted line of a preview list; `muted` for the trailing "+ N more" line. */
const bullet = (accent: string, content: OgElement | string, muted = false) =>
  el(
    "div",
    { style: { display: "flex", alignItems: "center", gap: "12px" } },
    el("div", {
      style: {
        width: "6px",
        height: "6px",
        borderRadius: "9999px",
        background: muted ? "#d1d5db" : accent,
        flexShrink: 0,
      },
    }),
    typeof content === "string"
      ? el(
          "div",
          {
            style: muted
              ? { fontSize: "18px", color: MUTED, fontWeight: 400 }
              : { fontSize: "20px", color: "#374151", fontWeight: 500 },
          },
          content
        )
      : content
  )

/** A list of up to `items.length` titles, plus "+ N more" when there are more than it shows. */
const previewList = (accent: string, items: string[], total: number) =>
  items.length > 0 &&
  el(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "10px" } },
    ...items.map(item => bullet(accent, item)),
    total > items.length && bullet(accent, `+ ${total - items.length} more`, true)
  )

/** Shortens `text` to `max` characters, with an ellipsis. */
const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max)}…` : text

/** The site owner's name, at the bottom right. */
const ownerName = () =>
  el("div", { style: { color: MUTED, fontSize: "20px", fontWeight: 600 } }, homeIntroConfig.name)

/** A bottom row: optional content on the left, the owner's name on the right. */
const bottomRow = (left?: OgElement | false | "") =>
  left
    ? el(
        "div",
        { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end" } },
        left,
        ownerName()
      )
    : el("div", { style: { display: "flex", justifyContent: "flex-end" } }, ownerName())

/** A row of chips. */
const chipRow = (texts: string[], gap = "10px", small = false) =>
  el(
    "div",
    { style: { display: "flex", gap, flexWrap: "wrap" } },
    ...texts.map(text => chip(text, small))
  )

/** "N post(s)"-style count. */
const count = (n: number, singular: string, plural = `${singular}s`) =>
  `${n} ${n === 1 ? singular : plural}`

/** Home page: the owner's name, role, company and location. */
export function homeOgImage() {
  const { name, facts } = homeIntroConfig
  const subtitle = [facts.role, facts.company, facts.location].filter(Boolean).join(" · ")
  const siteHost = siteMetadata.siteUrl.replace(/^https?:\/\//, "")

  return ogLayout(getOgThemeColors(), {
    label: "Portfolio",
    middleGap: "20px",
    middle: [
      title(name, { fontSize: name.length > 20 ? "72px" : "88px", lineHeight: 1.05 }),
      subtitle &&
        el("div", { style: { fontSize: "28px", color: "#6b7280", lineHeight: 1.4 } }, subtitle),
    ],
    bottom: el(
      "div",
      { style: { display: "flex", justifyContent: "flex-end" } },
      el("div", { style: { color: MUTED, fontSize: "20px", fontWeight: 600 } }, siteHost)
    ),
  })
}

/** Blog page: the post count and the latest post titles. */
export function blogOgImage(posts: BlogPostProps[]) {
  const colors = getOgThemeColors()
  return ogLayout(colors, {
    label: "Blog",
    detail: count(posts.length, "post"),
    middle: [
      title("All Posts", { fontSize: "72px", lineHeight: 1.05 }),
      previewList(
        colors.accent,
        posts.slice(0, 6).map(p => truncate(p.title, 65)),
        posts.length
      ),
    ],
    bottom: bottomRow(),
  })
}

/** A blog post: its title, summary, publication date and first tags. */
export function blogPostOgImage(post: BlogPostProps | undefined) {
  const postTitle = post?.title ?? "Blog Post"
  return ogLayout(getOgThemeColors(), {
    label: "Blog",
    detail: post?.date ? formatBlogDate(post.date) : "",
    middleGap: "20px",
    middle: [
      title(postTitle, { fontSize: postTitle.length > 50 ? "48px" : "60px", lineHeight: 1.15 }),
      summary(post?.summary ?? "", "24px"),
    ],
    bottom: bottomRow(chipRow(post?.tags?.slice(0, 4) ?? [])),
  })
}

/** A blog tag page: the tag, its post count and its latest post titles. */
export function blogTagOgImage(tag: string, posts: BlogPostProps[]) {
  const colors = getOgThemeColors()
  const tagged = posts.filter(p => p.tags?.some(t => t.toLowerCase() === tag.toLowerCase()))
  const preview = tagged.slice(0, 3)

  return ogLayout(colors, {
    label: "Blog Tag",
    detail: count(tagged.length, "post"),
    middle: [
      el(
        "div",
        {
          style: {
            fontSize: tag.length > 20 ? "56px" : "72px",
            fontWeight: 800,
            color: colors.accent,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          },
        },
        `#${tag}`
      ),
      preview.length > 0 &&
        el(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: "12px" } },
          el(
            "div",
            {
              style: {
                fontSize: "16px",
                fontWeight: 600,
                color: MUTED,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              },
            },
            `Latest ${count(preview.length, "post")}`
          ),
          ...preview.map(p => bullet(colors.accent, truncate(p.title, 60)))
        ),
    ],
    bottom: bottomRow(),
  })
}

/** Projects page: the project count, the project titles and the most common technologies. */
export function projectsOgImage(projects: ProjectProps[]) {
  const colors = getOgThemeColors()
  const techFreq: Record<string, number> = {}
  for (const project of projects) {
    for (const tech of project.techStack ?? []) techFreq[tech] = (techFreq[tech] ?? 0) + 1
  }
  const topTech = Object.entries(techFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tech]) => tech)

  return ogLayout(colors, {
    label: "Projects",
    detail: count(projects.length, "project"),
    middle: [
      title("All Projects", { fontSize: "72px", lineHeight: 1.05 }),
      previewList(
        colors.accent,
        projects.slice(0, 6).map(p => truncate(p.title, 65)),
        projects.length
      ),
    ],
    bottom: bottomRow(
      el(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: "8px" } },
        el(
          "div",
          {
            style: {
              fontSize: "13px",
              fontWeight: 600,
              color: MUTED,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            },
          },
          "Common tech"
        ),
        chipRow(topTech, "8px", true)
      )
    ),
  })
}

/** A project: its title, description, dates and first technologies. */
export function projectOgImage(project: ProjectProps | undefined) {
  const projectTitle = project?.title ?? "Project"
  return ogLayout(getOgThemeColors(), {
    label: "Project",
    detail: project ? `${project.startDate} – ${project.endDate}` : "",
    middleGap: "20px",
    middle: [
      title(projectTitle, {
        fontSize: projectTitle.length > 40 ? "52px" : "64px",
        lineHeight: 1.1,
      }),
      summary(project?.description ?? "", "24px"),
    ],
    bottom: bottomRow(chipRow(project?.techStack?.slice(0, 6) ?? [])),
  })
}

/** Work page: the company count and the latest roles. */
export function workOgImage(work: WorkItemProps[]) {
  const colors = getOgThemeColors()
  const preview = work.slice(0, 4)

  return ogLayout(colors, {
    label: "Work Experience",
    detail: count(work.length, "company", "companies"),
    middle: [
      title("Work Experience", { fontSize: "68px", lineHeight: 1.05 }),
      preview.length > 0 &&
        el(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: "10px" } },
          ...preview.map(item =>
            bullet(
              colors.accent,
              el(
                "div",
                { style: { display: "flex", fontSize: "20px", color: "#374151", fontWeight: 500 } },
                el("span", null, item.company),
                item.title &&
                  el("span", { style: { color: MUTED, fontWeight: 400 } }, ` · ${item.title}`)
              )
            )
          ),
          work.length > preview.length &&
            bullet(colors.accent, `+ ${work.length - preview.length} more`, true)
        ),
    ],
    bottom: bottomRow(),
  })
}

/** A map pin, drawn inline (the images use no emoji font). */
const mapPin = () =>
  el(
    "svg",
    { width: 16, height: 16, viewBox: "0 0 24 24", style: { marginRight: "6px" } },
    el("path", {
      fill: MUTED,
      d: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z",
    })
  )

/** A work item (role): the company, role, description, period and locations. */
export function workItemOgImage(item: WorkItemProps | undefined) {
  const colors = getOgThemeColors()
  const locations = item?.locations?.join(" · ") ?? ""

  return ogLayout(colors, {
    label: "Work Experience",
    detail: item ? `${item.start} – ${item.end}` : "",
    middleGap: "16px",
    middle: [
      title(item?.company ?? "Work Experience", { fontSize: "64px", lineHeight: 1.1 }),
      item?.title &&
        el(
          "div",
          { style: { fontSize: "30px", fontWeight: 600, color: colors.accent, lineHeight: 1.2 } },
          item.title
        ),
      summary(item?.description ?? "", "22px"),
    ],
    bottom: bottomRow(
      locations &&
        el(
          "div",
          { style: { display: "flex", alignItems: "center", color: MUTED, fontSize: "18px" } },
          mapPin(),
          locations
        )
    ),
  })
}
