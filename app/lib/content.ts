import { PRESENT } from "@/lib/constants"
import {
  BlogFrontmatterSchema,
  ProjectFrontmatterSchema,
  WorkItemFrontmatterSchema,
} from "@/lib/schemas"
import { getReadingTime } from "@/lib/utils"
import type { BlogPostFrontmatter, ProjectFrontmatter, WorkItemFrontmatter } from "@/lib/schemas"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

/** The frontmatter schema for each content collection (see content.config.ts). */
const frontmatterSchemas = {
  blog: BlogFrontmatterSchema,
  projects: ProjectFrontmatterSchema,
  work: WorkItemFrontmatterSchema,
}

/** The name of a content collection: a folder in content/. */
export type CollectionName = keyof typeof frontmatterSchemas

/**
 * Checks a content file's frontmatter against its collection's schema.
 * @param collection - The content collection the file belongs to.
 * @param fileName - The file's name, used in the error message (e.g. "post1.md").
 * @param frontmatter - The parsed frontmatter fields.
 * @throws {Error} naming the file and every invalid field, e.g.
 * "Invalid frontmatter in post1.md: date: Must be YYYY-MM-DD".
 */
export function validateFrontmatter(
  collection: CollectionName,
  fileName: string,
  frontmatter: unknown
): void {
  const result = frontmatterSchemas[collection].safeParse(frontmatter)
  if (result.success) return

  const issues = result.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join(", ")
  throw new Error(`Invalid frontmatter in ${fileName}: ${issues}`)
}

/**
 * The fields every content item carries alongside its frontmatter: `stem` is its path inside
 * content/ without the extension (e.g. "blog/post1"), and `rawbody` the file's full source.
 */
interface ContentItemBase {
  stem: string
  rawbody: string
}

/**
 * Optional frontmatter fields come back from the content database as `null` when a file
 * leaves them out; these types allow that, and the mappers below turn it into `undefined`.
 */
type Nullable<T> = { [K in keyof T]: undefined extends T[K] ? T[K] | null : T[K] }

export type BlogContentItem = ContentItemBase & Nullable<BlogPostFrontmatter>
export type ProjectContentItem = ContentItemBase & Nullable<ProjectFrontmatter>
export type WorkContentItem = ContentItemBase & Nullable<WorkItemFrontmatter>

/** A content item's URL slug: its file name without the extension (e.g. "post1"). */
export function getSlug(item: { stem: string }): string {
  return item.stem.split("/").pop() ?? item.stem
}

/** Maps a blog content item to the props of a blog post, with lowercased tags. */
export function toBlogPost(item: BlogContentItem): BlogPostProps {
  return {
    slug: getSlug(item),
    title: item.title,
    summary: item.summary,
    date: item.date,
    tags: item.tags?.map(tag => tag.toLowerCase()),
    readingTime: getReadingTime(item.rawbody),
  }
}

/** Maps a work content item to the props of a work item. */
export function toWorkItem(item: WorkContentItem): WorkItemProps {
  return {
    slug: getSlug(item),
    company: item.company,
    title: item.title,
    start: item.start,
    end: item.end,
    description: item.description,
    locations: item.locations,
    logoUrl: item.logoUrl ?? undefined,
    companyUrl: item.companyUrl ?? undefined,
    techStack: item.techStack ?? undefined,
  }
}

/** Maps a project content item to the props of a project. */
export function toProject(item: ProjectContentItem): ProjectProps {
  return {
    slug: getSlug(item),
    title: item.title,
    image: item.image,
    description: item.description,
    startDate: item.startDate,
    endDate: item.endDate,
    techStack: item.techStack,
    teamSize: item.teamSize ?? undefined,
    role: item.role ?? undefined,
    githubUrl: item.githubUrl ?? undefined,
    paperUrl: item.paperUrl ?? undefined,
  }
}

/** Every blog post, sorted by date, newest first. */
export function toBlogPosts(items: BlogContentItem[]): BlogPostProps[] {
  return items
    .map(toBlogPost)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

/** Every work item, sorted by end date, most recent (or ongoing) role first. */
export function toWorkItems(items: WorkContentItem[]): WorkItemProps[] {
  return items.map(toWorkItem).sort((a, b) => {
    const endA = a.end === PRESENT ? new Date() : new Date(a.end)
    const endB = b.end === PRESENT ? new Date() : new Date(b.end)
    return endB.getTime() - endA.getTime()
  })
}

/** Every project, in content order. */
export function toProjects(items: ProjectContentItem[]): ProjectProps[] {
  return items.map(toProject)
}

/**
 * A project's gallery images, ready to render: each with its URL and alt text. Prefers a real
 * description from the frontmatter's `imageAlts`; the fallback at least says what it is.
 * @param slug - The project's slug (its gallery lives in `public/projects/<slug>/`).
 * @param fileNames - The gallery's image file names.
 * @param title - The project's title, used in the fallback alt text.
 * @param imageAlts - Alt text keyed by file name, from the project's frontmatter.
 */
export function toGalleryImages(
  slug: string,
  fileNames: string[],
  title: string,
  imageAlts?: Record<string, string> | null
): { src: string; alt: string }[] {
  return fileNames.map((fileName, index) => ({
    src: `/projects/${slug}/${fileName}`,
    alt: imageAlts?.[fileName] ?? `${title} screenshot ${index + 1} of ${fileNames.length}`,
  }))
}
