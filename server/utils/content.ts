import { queryCollection } from "@nuxt/content/server"
import {
  toBlogPosts,
  toGalleryImages,
  toProjects,
  toWorkItems,
  type BlogContentItem,
  type ProjectContentItem,
  type WorkContentItem,
} from "@/lib/content"
import type { H3Event } from "h3"
import projectImages from "#project-images"

/** Every blog post, newest first. */
export async function getAllBlogPosts(event: H3Event) {
  const items = await queryCollection(event, "blog")
    .select("stem", "rawbody", "title", "summary", "date", "tags")
    .all()
  return toBlogPosts(items as BlogContentItem[])
}

/** Every work item, most recent role first. */
export async function getAllWorkItems(event: H3Event) {
  const items = await queryCollection(event, "work")
    .select(
      "stem",
      "rawbody",
      "company",
      "title",
      "start",
      "end",
      "description",
      "locations",
      "logoUrl",
      "companyUrl",
      "techStack"
    )
    .all()
  return toWorkItems(items as WorkContentItem[])
}

/** Every project, in content order. */
export async function getAllProjects(event: H3Event) {
  const items = await queryCollection(event, "projects")
    .select(
      "stem",
      "rawbody",
      "title",
      "image",
      "description",
      "startDate",
      "endDate",
      "techStack",
      "teamSize",
      "role",
      "githubUrl",
      "paperUrl"
    )
    .all()
  return toProjects(items as ProjectContentItem[])
}

/**
 * The parsed Markdown body of one content item, ready for `<ContentRenderer>`, or a 404 error
 * if the collection has no item with that slug.
 */
export async function getContentBody(
  event: H3Event,
  collection: "blog" | "projects" | "work",
  slug: string
) {
  const item = await queryCollection(event, collection)
    .where("stem", "=", `${collection}/${slug}`)
    .select("body")
    .first()
  if (!item) throw createError({ statusCode: 404, statusMessage: "Not Found" })
  return item.body
}

/** A project's gallery images (see modules/project-images.ts), with their alt text. */
export async function getProjectGallery(event: H3Event, slug: string) {
  const item = await queryCollection(event, "projects")
    .where("stem", "=", `projects/${slug}`)
    .select("title", "imageAlts")
    .first()
  if (!item) return []
  return toGalleryImages(slug, projectImages[slug] ?? [], item.title, item.imageAlts)
}
