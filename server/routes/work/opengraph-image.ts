/** The work page's Open Graph image. */
export default defineEventHandler(async event =>
  sendOgImage(event, workOgImage(await getAllWorkItems(event)))
)
