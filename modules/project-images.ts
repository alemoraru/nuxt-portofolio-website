import { readdirSync, statSync } from "node:fs"
import { extname, join } from "node:path"
import { addServerTemplate, defineNuxtModule } from "nuxt/kit"

/** File extensions treated as gallery images. */
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".bmp"]

/**
 * Lists each project's gallery images: the image files in `public/projects/<slug>/`, keyed by
 * project slug. Folders without images are left out.
 */
function scanProjectImages(projectsDir: string): Record<string, string[]> {
  const gallery: Record<string, string[]> = {}
  let entries: string[]
  try {
    entries = readdirSync(projectsDir)
  } catch {
    return gallery
  }

  for (const slug of entries) {
    const dir = join(projectsDir, slug)
    if (!statSync(dir).isDirectory()) continue
    const images = readdirSync(dir)
      .filter(file => IMAGE_EXTENSIONS.includes(extname(file).toLowerCase()))
      .sort()
    if (images.length > 0) gallery[slug] = images
  }
  return gallery
}

/**
 * Makes each project's gallery image file names available to server code as the
 * `#project-images` module. The `public/` folder is scanned at build time, since it isn't
 * available as a folder on disk once the site is deployed.
 */
export default defineNuxtModule({
  meta: { name: "project-images" },
  setup(_options, nuxt) {
    const projectsDir = join(nuxt.options.rootDir, "public", "projects")

    addServerTemplate({
      filename: "#project-images",
      getContents: () =>
        `export default ${JSON.stringify(scanProjectImages(projectsDir), null, 2)}`,
    })
  },
})
