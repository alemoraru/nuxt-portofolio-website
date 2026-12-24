import { siteMetadata } from "@/data/metadata"

/**
 * The home page's Open Graph image: the custom image set in `siteMetadata.ogImage` if there is
 * one, otherwise a generated one.
 */
export default defineEventHandler(event => {
  if (siteMetadata.ogImage) return sendRedirect(event, siteMetadata.ogImage)
  return sendOgImage(event, homeOgImage())
})
