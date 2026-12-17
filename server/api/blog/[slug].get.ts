/** One blog post's parsed Markdown body, for `<ContentRenderer>`; 404 if there's no such post. */
export default defineEventHandler(async event => ({
  body: await getContentBody(event, "blog", getRouterParam(event, "slug") ?? ""),
}))
