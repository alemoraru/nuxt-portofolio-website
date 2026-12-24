/** A blog post's Open Graph image. */
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, "slug")
  const posts = await getAllBlogPosts(event)
  return sendOgImage(event, blogPostOgImage(posts.find(p => p.slug === slug)))
})
