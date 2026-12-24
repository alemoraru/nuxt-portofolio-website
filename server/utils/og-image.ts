import { initWasm, Resvg } from "@resvg/resvg-wasm"
import satori from "satori"
import type { H3Event } from "h3"

/** Size of every Open Graph image, in pixels. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 }

/**
 * An element for an Open Graph image: a tag with its inline styles and children, in the shape
 * Satori renders (the same as a React element's). Build them with `el()`.
 */
export interface OgElement {
  type: string
  props: {
    style?: Record<string, string | number>
    children?: OgChild | OgChild[]
    [attribute: string]: unknown
  }
}
type OgChild = OgElement | string

/**
 * Creates an image element. `false`, `""`, `null` and `undefined` children are skipped, so optional
 * parts can be written inline (`subtitle && el(...)`).
 * @param type - The tag, e.g. "div".
 * @param props - Inline styles (`style`) and any other attributes (e.g. an SVG's `viewBox`).
 * @param children - Text and child elements.
 */
export function el(
  type: string,
  props: OgElement["props"] | null,
  ...children: Array<OgChild | false | "" | null | undefined>
): OgElement {
  const kept = children.filter((child): child is OgChild => Boolean(child))
  return {
    type,
    props: { ...props, ...(kept.length > 0 && { children: kept.length === 1 ? kept[0] : kept }) },
  }
}

/** The font weights the images use, all in Inter. */
const FONT_WEIGHTS = [400, 500, 600, 800] as const

type OgFont = { name: string; data: ArrayBuffer; weight: (typeof FONT_WEIGHTS)[number] }

let fonts: Promise<OgFont[]> | undefined
let wasmReady: Promise<void> | undefined

/** Loads (once) the fonts the images are drawn with, and the PNG encoder. */
async function loadRenderer() {
  wasmReady ||= useStorage("assets:resvg")
    .getItemRaw<Uint8Array>("index_bg.wasm")
    .then(wasm => {
      if (!wasm) throw new Error("Open Graph images: resvg's WebAssembly module is missing")
      return initWasm(wasm)
    })

  fonts ||= Promise.all(
    FONT_WEIGHTS.map(async weight => {
      const font = await useStorage("assets:inter").getItemRaw<Uint8Array>(
        `inter-latin-${weight}-normal.woff`
      )
      if (!font) throw new Error(`Open Graph images: the Inter ${weight} font is missing`)
      return { name: "Inter", data: new Uint8Array(font).buffer, weight }
    })
  )

  await wasmReady
  return fonts
}

/**
 * Renders an element tree to a 1200×630 PNG and sends it as the response. Satori lays out and
 * draws the element (inline styles, a subset of CSS, flexbox only) as SVG, in the Inter font,
 * and resvg rasterizes the SVG to PNG.
 *
 * The images only change when content does, i.e. on deploy, so CDNs may keep them until then;
 * browsers recheck them after an hour.
 */
export async function sendOgImage(event: H3Event, element: OgElement) {
  const svg = await satori(element as Parameters<typeof satori>[0], {
    ...OG_IMAGE_SIZE,
    fonts: (await loadRenderer()).map(font => ({ ...font, style: "normal" as const })),
  })
  const png = new Resvg(svg, { fitTo: { mode: "width", value: OG_IMAGE_SIZE.width } })
    .render()
    .asPng()

  setHeader(event, "Content-Type", "image/png")
  setHeader(event, "Cache-Control", "public, max-age=3600, s-maxage=31536000")
  return png
}
