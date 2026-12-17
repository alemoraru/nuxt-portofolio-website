import { basename } from "node:path"
import { defineNuxtModule, useLogger } from "nuxt/kit"
import { validateFrontmatter, type CollectionName } from "../app/lib/content"

const collections: CollectionName[] = ["blog", "projects", "work"]

/**
 * Validates every content file's frontmatter against its collection's Zod schema, with
 * precise, file-specific error messages (e.g. "Invalid frontmatter in post1.md: date: Must be
 * YYYY-MM-DD"); see `validateFrontmatter`. Nuxt Content itself only uses the schemas to define
 * database columns.
 *
 * An invalid file is left out of its collection. During `nuxt dev` the error is logged so the
 * dev server keeps running; a production build fails instead, listing every invalid file.
 */
export default defineNuxtModule({
  meta: { name: "content-validation" },
  setup(_options, nuxt) {
    const logger = useLogger("content-validation")
    const errors: string[] = []

    nuxt.hook("content:file:afterParse", ({ file, content, collection }) => {
      if (!collections.includes(collection.name as CollectionName)) return
      try {
        validateFrontmatter(collection.name as CollectionName, basename(file.path), content)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        errors.push(message)
        logger.error(message)
        throw error
      }
    })

    nuxt.hook("build:before", () => {
      if (!nuxt.options.dev && errors.length > 0) {
        throw new Error(`Content validation failed:\n${errors.join("\n")}`)
      }
    })
  },
})
