import { buildRss } from "@/lib/site-files"

/**
 * The RSS 2.0 feed of every blog post. Posts only change on deploy, so the feed is prerendered
 * once at build time.
 *
 * Served as "application/xml" rather than "application/rss+xml": browsers treat the latter as a
 * feed MIME type (legacy feed-preview handling) and render it as plain text instead of the
 * syntax-highlighted XML tree view.
 */
export default defineEventHandler(async event => {
  setHeader(event, "Content-Type", "application/xml; charset=utf-8")
  return buildRss(siteInfo, await getAllBlogPosts(event), new Date())
})
