import { siteMetadata } from "@/data/metadata"

/**
 * Applies the site-wide <head> defaults (SEO, social sharing, viewport and icons). Everything
 * is derived from `siteMetadata` (app/data/metadata.ts); pages override title, description,
 * canonical and Open Graph fields with their own `useSeoMeta`/`useHead` calls.
 */
export function useSiteSeoDefaults() {
  // A custom Open Graph image, if one is configured; otherwise the generated one is used.
  const customOgImage = siteMetadata.ogImage
    ? new URL(siteMetadata.ogImage, siteMetadata.siteUrl).toString()
    : undefined

  useHead({
    // `data-theme` (the accent color) is managed by `useAccentThemeSetup()`.
    htmlAttrs: {
      lang: "en",
    },
    bodyAttrs: {
      class: "antialiased flex flex-col min-h-screen transition-colors overscroll-none",
    },
    meta: [
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes",
      },
      { name: "theme-color", media: "(prefers-color-scheme: light)", content: "#fafafa" },
      { name: "theme-color", media: "(prefers-color-scheme: dark)", content: "#000000" },
      {
        name: "googlebot",
        content: "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
      },
      { name: "keywords", content: siteMetadata.keywords.join(",") },
      { name: "category", content: "technology" },
    ],
    link: [
      { rel: "icon", href: "/icons/favicon.ico" },
      { rel: "shortcut icon", href: "/icons/favicon.ico" },
      { rel: "apple-touch-icon", href: "/icons/favicon.ico" },
      { rel: "author", href: siteMetadata.author.url },
      { rel: "canonical", href: siteMetadata.siteUrl, key: "canonical" },
      { rel: "alternate", type: "application/rss+xml", href: `${siteMetadata.siteUrl}/rss.xml` },
    ],
  })

  useSeoMeta({
    title: siteMetadata.title,
    description: siteMetadata.description,
    author: siteMetadata.author.name,
    creator: siteMetadata.author.name,
    publisher: siteMetadata.author.name,
    robots: "index, follow",
    ogType: "website",
    ogLocale: "en_US",
    ogTitle: siteMetadata.title,
    ogDescription: siteMetadata.description,
    ogUrl: siteMetadata.siteUrl,
    ogSiteName: siteMetadata.title,
    // The home page's image, which every page without one of its own (e.g. the 404 page) uses
    ogImage: customOgImage
      ? { url: customOgImage, width: 1200, height: 630, alt: siteMetadata.title }
      : {
          url: `${siteMetadata.siteUrl}/opengraph-image`,
          type: "image/png",
          width: 1200,
          height: 630,
          alt: "Portfolio",
        },
    twitterCard: "summary_large_image",
    twitterTitle: siteMetadata.title,
    twitterDescription: siteMetadata.description,
    twitterCreator: siteMetadata.social.twitter,
    ...(customOgImage && { twitterImage: customOgImage }),
  })
}
