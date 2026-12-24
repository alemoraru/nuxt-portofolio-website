import { siteMetadata } from "@/data/metadata"
import type { SiteContent, SiteInfo } from "@/lib/site-files"
import type { H3Event } from "h3"

/** The site's URL, title and description, for the generated text files. */
export const siteInfo: SiteInfo = {
  siteUrl: siteMetadata.siteUrl,
  title: siteMetadata.title,
  description: siteMetadata.description,
}

/** Every blog post, work item and project, for the generated text files. */
export async function getSiteContent(event: H3Event): Promise<SiteContent> {
  const [posts, work, projects] = await Promise.all([
    getAllBlogPosts(event),
    getAllWorkItems(event),
    getAllProjects(event),
  ])
  return { posts, work, projects }
}
