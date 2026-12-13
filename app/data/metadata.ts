import type { SiteMetadata } from "@/lib/types"

/**
 * Site metadata configuration
 * Customize this file with your own information for SEO and social media sharing
 */
export const siteMetadata: SiteMetadata = {
  /**
   * Accent color theme for the portfolio.
   * Options: "blue" | "purple" | "green" | "orange" | "rose" | "teal" | "indigo" | "amber" | "cyan" | "violet" | "pink" | "lime"
   * The chosen theme controls the accent color used across all components.
   */
  theme: "blue",

  /**
   * Site title (shown in browser tabs and search results)
   */
  title: "Nuxt Developer Portfolio Template",

  /**
   * Site description (shown in search results and social media)
   */
  description:
    "Developer portfolio showcasing projects, work experience, and technical blog posts. Built with Nuxt, TypeScript, and Tailwind CSS.",

  /**
   * Keywords for SEO
   */
  keywords: [
    "Developer",
    "Software Engineer",
    "Nuxt",
    "Vue",
    "TypeScript",
    "Web Development",
    "Portfolio",
  ],

  /**
   * Author information
   */
  author: {
    name: "Alexandru Moraru",
    url: "https://alexradumoraru.com",
  },

  /**
   * Base URL of your website (used for canonical URLs and Open Graph).
   * Set NUXT_PUBLIC_SITE_URL in your environment (e.g. .env) to override the default.
   * It is inlined at build time (see `vite.define` and `nitro.replace` in nuxt.config.ts),
   * so it is available in both browser and server code.
   */
  siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? "https://nuxt-portofolio-website.vercel.app",

  /**
   * Social media handles
   */
  social: {
    twitter: "@alexradumoraru",
  },

  /**
   * Optional: Custom Open Graph image for the index (home) page.
   * Set this to the path of an image in your public folder (e.g. "/og-image.png").
   * Set to null to use the auto-generated dynamic OG image instead.
   *
   * Note: /blog, /projects, and /work always use dynamically generated OG images.
   */
  ogImage: null,
}
