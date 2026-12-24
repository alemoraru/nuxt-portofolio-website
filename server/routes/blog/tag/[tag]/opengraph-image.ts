/** A blog tag page's Open Graph image. */
export default defineEventHandler(async event => {
  const tag = decodeURIComponent(getRouterParam(event, "tag") ?? "")
  return sendOgImage(event, blogTagOgImage(tag, await getAllBlogPosts(event)))
})
