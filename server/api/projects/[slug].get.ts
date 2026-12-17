/**
 * One project's parsed Markdown body, for `<ContentRenderer>`, and its gallery images;
 * 404 if there's no such project.
 */
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, "slug") ?? ""
  return {
    body: await getContentBody(event, "projects", slug),
    gallery: await getProjectGallery(event, slug),
  }
})
