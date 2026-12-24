import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import Icons from "unplugin-icons/rollup"
import { markdownRehypePlugins } from "./app/lib/markdown-plugins"

const isDev = process.env.NODE_ENV === "development"

const csp = [
  "default-src 'self'",
  // 'unsafe-inline' is required by @nuxtjs/color-mode (theme flash prevention script)
  // and by Nuxt itself for its inline runtime config/payload scripts and style injection.
  // 'unsafe-eval' is required by Vite/Vue in development mode only.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  // data: for base64 images; blob: for OG image generation
  "img-src 'self' data: blob:",
  "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com",
  // Disallow embedding this site in any iframe (clickjacking protection)
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ")

/**
 * NUXT_PUBLIC_SITE_URL is inlined at build time wherever `process.env.NUXT_PUBLIC_SITE_URL`
 * appears (app/data/metadata.ts), so the same plain module works in browser, SSR and Nitro
 * server code. When unset it is replaced with `undefined`, so the `??` fallback in metadata.ts
 * applies.
 */
const siteUrlDefine = {
  "process.env.NUXT_PUBLIC_SITE_URL":
    JSON.stringify(process.env.NUXT_PUBLIC_SITE_URL) ?? "undefined",
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  // Nuxt DevTools renders inside an iframe, which the `frame-ancestors 'none'` CSP below
  // blocks; enable it locally if you need it.
  devtools: { enabled: false },

  modules: [
    "@nuxtjs/color-mode",
    "@nuxt/fonts",
    "@nuxt/eslint",
    // Icons are imported as components from `~icons/<collection>/<icon>` and compiled to inline
    // SVG at build time, from the locally installed @iconify-json/* collections (no runtime
    // requests). `scale: 1` renders them at 1em, the same size as the surrounding text.
    ["unplugin-icons/nuxt", { scale: 1, compiler: "vue3" }],
    "@vercel/analytics/nuxt",
    "@vercel/speed-insights/nuxt",
    "@nuxt/content",
    "@nuxt/image",
  ],

  // Optimized images (<NuxtPicture>): resized and re-encoded on demand, served as AVIF (then
  // WebP) where the browser supports it. Locally that's done by the built-in IPX server
  // (/_ipx/...); on Vercel, by Vercel's image optimization. An image's `sizes` are given per
  // screen breakpoint, from that breakpoint up, like Tailwind's responsive classes (e.g.
  // `xs:100vw md:50vw xl:33vw` is full width on phones, half from md, a third from xl).
  image: {
    format: ["avif", "webp"],
    // Tailwind's breakpoints, plus `xs` for the smallest phones (the base size of a `sizes` list)
    screens: { xs: 320, sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 },
    ipx: {
      // All images are local assets that only change on deploy, so let browsers and CDNs cache
      // each optimized variant for a long time (31 days).
      maxAge: 2_678_400,
    },
  },

  // Blog posts, projects and work items: Markdown files in content/, with the collections
  // defined in content.config.ts. They're queried only on the server (see server/api/), so the
  // browser never needs the content database.
  content: {
    build: {
      markdown: {
        // Titles and descriptions always come from the frontmatter, never from the first
        // heading or paragraph, so a missing field is reported instead of silently filled in.
        contentHeading: false,
        // Code is highlighted by highlight.js (see markdownRehypePlugins) instead of Shiki.
        highlight: false,
        rehypePlugins: markdownRehypePlugins,
      },
    },
    // Headings get their "#" anchor links from rehype-autolink-headings (see
    // markdownRehypePlugins), so the renderer doesn't wrap them in links of its own.
    renderer: {
      anchorLinks: false,
    },
    experimental: {
      // Use Node's built-in SQLite (node:sqlite) for the build-time content database, so no
      // native SQLite package has to be compiled on install.
      sqliteConnector: "native",
    },
  },

  css: ["@/assets/css/fonts.css", "@/assets/css/main.css"],

  app: {
    // The app mounts into a wrapper <div> inside the full-height flex <body>; make that wrapper
    // a flex column that fills the body too, so the <main> between the header and footer can
    // grow and keep the footer at the bottom of short pages.
    rootAttrs: { class: "grow flex flex-col" },
  },

  // Light/dark mode: follows the system preference by default, toggles a bare `dark`/`light`
  // class on <html> (used by the `dark:` Tailwind variant), and persists the visitor's choice.
  colorMode: {
    classSuffix: "",
    preference: "system",
    fallback: "light",
    storageKey: "theme",
  },

  // Gabarito from Google Fonts, self-hosted at build time (no runtime requests to Google).
  // `global` injects the @font-face rules even though the font is only referenced through
  // the --font-gabarito CSS variable (see app/assets/css/fonts.css).
  fonts: {
    families: [{ name: "Gabarito", provider: "google", weights: ["400 900"], global: true }],
  },

  vite: {
    plugins: [tailwindcss()],
    define: siteUrlDefine,
  },

  nitro: {
    replace: siteUrlDefine,
    // Server code shares app/data/content.ts, which imports its icons as components.
    rollupConfig: {
      plugins: [Icons({ scale: 1, compiler: "vue3" })],
    },
    // The generated text files only change when content does, i.e. on deploy, so they're
    // rendered once at build time. Pages stay server-rendered on request: the listing pages
    // read their page/sort/filter state from the URL's query string.
    prerender: {
      routes: ["/sitemap.xml", "/robots.txt", "/rss.xml", "/llms.txt"],
    },
    // The PNG encoder and the font (Inter) for the Open Graph images (see
    // server/utils/og-image.ts), bundled with the server so it can load them at runtime as
    // `assets:resvg` and `assets:inter`.
    serverAssets: [
      {
        baseName: "resvg",
        dir: fileURLToPath(new URL("./node_modules/@resvg/resvg-wasm", import.meta.url)),
        pattern: "*.wasm",
      },
      {
        baseName: "inter",
        dir: fileURLToPath(new URL("./node_modules/@fontsource/inter/files", import.meta.url)),
        pattern: "inter-latin-{400,500,600,800}-normal.woff",
      },
    ],
    typescript: {
      tsConfig: {
        compilerOptions: {
          // Server routes share app/lib/* with the browser code, whose browser-only helpers
          // (e.g. `prefersReducedMotion`) check for `window` before using it.
          lib: ["esnext", "dom"],
          // Types for the `~icons/<collection>/<icon>` component imports in app/data/content.ts.
          types: ["unplugin-icons/types/vue"],
        },
      },
    },
  },

  typescript: {
    tsConfig: {
      // Nuxt enables `noUncheckedIndexedAccess` by default; app/lib/* indexes arrays and
      // regex matches whose shape it has already checked, so keep standard strictness.
      compilerOptions: {
        noUncheckedIndexedAccess: false,
        // Types for the `~icons/<collection>/<icon>` component imports.
        types: ["unplugin-icons/types/vue"],
      },
      // Nuxt only covers tests/nuxt/** out of the box; the unit tests in tests/** (and the
      // Vitest setup file they run with) need the app context too, for the "@/..." alias.
      include: ["../tests/**/*", "../vitest.setup.ts"],
    },
    // Vitest's config runs in Node, like nuxt.config.ts. Local modules (modules/*) also run
    // there, and reuse app/lib/* through the "@/..." alias.
    nodeTsConfig: {
      include: ["../vitest.config.mts"],
      compilerOptions: {
        paths: { "@/*": ["../app/*"] },
      },
    },
  },

  routeRules: {
    "/**": {
      headers: {
        "Content-Security-Policy": csp,
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      },
    },
  },
})
