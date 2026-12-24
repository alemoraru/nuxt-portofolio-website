import { buildSitemap } from "@/lib/site-files"

/** The sitemap listing every page of the site, prerendered at build time. */
export default defineEventHandler(async event => {
  setHeader(event, "Content-Type", "application/xml")
  return buildSitemap(siteInfo.siteUrl, await getSiteContent(event))
})
