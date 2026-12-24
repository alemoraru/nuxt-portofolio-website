/** The projects page's Open Graph image. */
export default defineEventHandler(async event =>
  sendOgImage(event, projectsOgImage(await getAllProjects(event)))
)
