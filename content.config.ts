import { defineCollection, defineContentConfig } from "@nuxt/content"
import { z } from "zod"
import {
  BlogFrontmatterSchema,
  ProjectFrontmatterSchema,
  WorkItemFrontmatterSchema,
} from "./app/lib/schemas"

/**
 * Content collections, one per folder in content/. Each collection's columns come from the same
 * Zod schemas that validate the frontmatter (see modules/content-validation.ts), plus `rawbody`:
 * the file's full source, used to estimate each item's reading time.
 */
export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: "page",
      source: "blog/*.md",
      schema: BlogFrontmatterSchema.extend({ rawbody: z.string() }),
    }),
    projects: defineCollection({
      type: "page",
      source: "projects/*.md",
      schema: ProjectFrontmatterSchema.extend({ rawbody: z.string() }),
    }),
    work: defineCollection({
      type: "page",
      source: "work/*.md",
      schema: WorkItemFrontmatterSchema.extend({ rawbody: z.string() }),
    }),
  },
})
