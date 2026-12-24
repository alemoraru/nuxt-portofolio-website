import { buildLlmsTxt } from "@/lib/site-files"

/**
 * The llms.txt file: a plain-text overview of the site's metadata and content, for language
 * models (LLMs) to understand its structure. Prerendered at build time.
 */
export default defineEventHandler(async event => {
  setHeader(event, "Content-Type", "text/plain; charset=utf-8")
  return buildLlmsTxt(siteInfo, await getSiteContent(event))
})
