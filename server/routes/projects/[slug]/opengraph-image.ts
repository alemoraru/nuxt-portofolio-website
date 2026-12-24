/** A project's Open Graph image. */
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, "slug")
  const projects = await getAllProjects(event)
  return sendOgImage(event, projectOgImage(projects.find(p => p.slug === slug)))
})
