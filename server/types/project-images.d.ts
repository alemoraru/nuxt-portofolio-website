declare module "#project-images" {
  /** Each project's gallery image file names, keyed by project slug (see modules/project-images.ts). */
  const projectImages: Record<string, string[]>
  export default projectImages
}
