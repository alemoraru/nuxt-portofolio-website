import { buildRobots } from "@/lib/site-files"

/** The robots.txt file, prerendered at build time. */
export default defineEventHandler(event => {
  setHeader(event, "Content-Type", "text/plain")
  return buildRobots(siteInfo.siteUrl)
})
