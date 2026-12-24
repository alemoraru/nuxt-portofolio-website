/** The blog page's Open Graph image. */
export default defineEventHandler(async event =>
  sendOgImage(event, blogOgImage(await getAllBlogPosts(event)))
)
