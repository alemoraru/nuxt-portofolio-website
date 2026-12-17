/** One work item's parsed Markdown body, for `<ContentRenderer>`; 404 if there's no such item. */
export default defineEventHandler(async event => ({
  body: await getContentBody(event, "work", getRouterParam(event, "slug") ?? ""),
}))
