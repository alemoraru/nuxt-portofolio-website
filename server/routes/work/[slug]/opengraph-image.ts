/** A work item's Open Graph image. */
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, "slug")
  const work = await getAllWorkItems(event)
  return sendOgImage(event, workItemOgImage(work.find(w => w.slug === slug)))
})
