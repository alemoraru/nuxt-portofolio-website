import { toString as hastToString } from "hast-util-to-string"
import rehypeAutolinkHeadings, {
  type BuildProperties,
  type Options as AutolinkOptions,
} from "rehype-autolink-headings"
import rehypeHighlight from "rehype-highlight"
import rehypeSlug from "rehype-slug"

/** The parts of a HAST (HTML syntax tree) element node that the plugins below rely on. */
interface HastElement {
  type: "element"
  tagName: string
  properties: Record<string, unknown>
  children: HastNode[]
}
type HastNode = HastElement | { type: string; children?: HastNode[] }
type HastParent = { children: HastNode[] }

const isElement = (node: HastNode): node is HastElement => node.type === "element"

const buildAnchorProperties: BuildProperties = heading => ({
  className: ["anchor-link"],
  ariaLabel: `Link to ${hastToString(heading)} section`,
})

const autolinkOptions: AutolinkOptions = {
  behavior: "append",
  properties: buildAnchorProperties,
  content: {
    type: "element",
    tagName: "span",
    properties: { className: ["anchor-icon"], ariaHidden: "true" },
    children: [{ type: "text", value: "#" }],
  },
}

/**
 * Copies a fenced code block's language (kept by the Markdown parser on the `<pre>` element)
 * onto its `<code>` element as a `language-*` class, which is where syntax highlighting and
 * the code block's language label look for it.
 */
function rehypeCodeLanguageClass() {
  return (tree: HastParent) => {
    const visit = (node: HastParent) => {
      for (const child of node.children) {
        if (!isElement(child)) continue
        const language = child.properties?.language
        if (child.tagName === "pre" && typeof language === "string" && language) {
          const code = child.children.find(
            (c): c is HastElement => isElement(c) && c.tagName === "code"
          )
          if (code) {
            const classes = Array.isArray(code.properties.className)
              ? code.properties.className
              : []
            code.properties.className = [...classes, `language-${language}`]
          }
        }
        visit(child)
      }
    }
    visit(tree)
  }
}

type HastText = { type: "text"; value: string }

const isText = (node: HastNode): node is HastText & HastNode => node.type === "text"

/** The first (or last) text node inside `node`, searching depth-first; `node` itself if text. */
function edgeText(node: HastNode, edge: "first" | "last"): HastText | undefined {
  if (isText(node)) return node as HastText
  const children = node.children ?? []
  const ordered = edge === "first" ? children : [...children].reverse()
  for (const child of ordered) {
    const found = edgeText(child, edge)
    if (found) return found
  }
  return undefined
}

/**
 * Folds whitespace-only text nodes inside code blocks (e.g. the bare line break between two
 * highlighted tokens on consecutive lines) into the text of a neighbouring token. Nuxt Content
 * stores parsed pages in a compact format that drops whitespace-only text nodes, which would
 * otherwise join such lines together. The code's text and highlighting are unchanged.
 */
function rehypePreserveCodeWhitespace() {
  const fold = (node: HastParent) => {
    const kept: HastNode[] = []
    for (const child of node.children) {
      if (isText(child) && (child as HastText).value.trim() === "") {
        const value = (child as HastText).value
        const previous = kept.length > 0 ? edgeText(kept[kept.length - 1], "last") : undefined
        if (previous) {
          previous.value += value
          continue
        }
      }
      if (child.children) fold(child as HastParent)
      kept.push(child)
    }
    // A leading whitespace-only node has no previous token; fold it into the next one instead.
    if (kept.length > 1 && isText(kept[0]) && (kept[0] as HastText).value.trim() === "") {
      const next = edgeText(kept[1], "first")
      if (next) {
        next.value = (kept[0] as HastText).value + next.value
        kept.shift()
      }
    }
    node.children = kept
  }

  return (tree: HastParent) => {
    const visit = (node: HastParent) => {
      for (const child of node.children) {
        if (!isElement(child)) continue
        if (child.tagName === "pre") {
          child.children.filter(isElement).forEach(code => fold(code))
        } else {
          visit(child)
        }
      }
    }
    visit(tree)
  }
}

/**
 * Rehype plugins for every content page, keyed by name (the shape Nuxt Content's
 * `build.markdown.rehypePlugins` option expects), applied in order:
 * - `rehype-slug` + `rehype-autolink-headings`: give every heading an `id` and append a
 *   hoverable "#" link to it, so sections on blog, project, and work pages can be deep-linked.
 * - `rehype-code-language-class` + `rehype-highlight`: syntax-highlight code blocks with
 *   highlight.js (styled by its `github-dark` theme, see main.css).
 * - `rehype-preserve-code-whitespace`: keep every line break in code blocks when the parsed
 *   page is stored.
 */
export const markdownRehypePlugins = {
  "rehype-slug": { instance: rehypeSlug },
  "rehype-autolink-headings": { instance: rehypeAutolinkHeadings, options: autolinkOptions },
  "rehype-code-language-class": { instance: rehypeCodeLanguageClass },
  "rehype-highlight": { instance: rehypeHighlight, options: { detect: false } },
  "rehype-preserve-code-whitespace": { instance: rehypePreserveCodeWhitespace },
}
