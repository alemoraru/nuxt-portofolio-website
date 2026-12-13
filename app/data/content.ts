import FaDribbble from "~icons/fa-brands/dribbble"
import FaGithub from "~icons/fa-brands/github"
import FaGoodreads from "~icons/fa-brands/goodreads"
import FaInstagram from "~icons/fa-brands/instagram"
import FaLinkedin from "~icons/fa-brands/linkedin"
import FaReddit from "~icons/fa-brands/reddit"
import FaStackOverflow from "~icons/fa-brands/stack-overflow"
import FaYoutube from "~icons/fa-brands/youtube"
import FaBook from "~icons/fa-solid/book"
import FaBuilding from "~icons/fa-solid/building"
import FaEnvelope from "~icons/fa-solid/envelope"
import FaGamepad from "~icons/fa-solid/gamepad"
import FaLanguage from "~icons/fa-solid/language"
import FaMapMarkerAlt from "~icons/fa-solid/map-marker-alt"
import FaSkiing from "~icons/fa-solid/skiing"
import FaTools from "~icons/fa-solid/tools"
import FaUniversity from "~icons/fa-solid/university"
import FaBluesky from "~icons/fa6-brands/bluesky"
import FaXTwitter from "~icons/fa6-brands/x-twitter"
import type { SocialPlatform } from "@/lib/types"
import type { Component } from "vue"

/**
 * An icon component, imported from `~icons/<collection>/<icon>` (e.g. `~icons/fa-solid/book`).
 * Any Iconify icon works once its `@iconify-json/<collection>` package is installed; browse
 * them all at https://icones.js.org. The defaults below use Font Awesome 5 (`fa-solid`,
 * `fa-brands`) and Font Awesome 6 (`fa6-brands`) icons.
 */
export type IconType = Component

/**
 * Configuration for the home page intro section
 */
export const homeIntroConfig = {
  /**
   * Your full name (used in breadcrumbs, footer, and other places)
   */
  name: "John Doe",

  /**
   * Your short/first name (optional - used in "Hi, I'm..." greeting)
   * If not provided, the full name will be used
   */
  shortName: "John",

  /**
   * Introduction paragraphs (can be multiple)
   */
  introParagraphs: [
    "I'm a software engineer passionate about solving problems, building things, and reading sci-fi. Whenever I'm not coding, you can find me exploring the world, playing tennis or skating. I love to share my knowledge and experiences through my blog, where I write about tech, books, and life lessons.",
    "I am currently working at Hypernova Labs as a software engineer, where I focus on building scalable applications and improving user experiences. I have a keen interest in full-stack development, particularly in React and Node.js. I enjoy collaborating with cross-functional teams to deliver high-quality software solutions.",
  ],

  /**
   * Quick facts displayed as chips below your introduction
   * Fill in the fields below. Leave empty ("") to hide a fact.
   */
  facts: {
    company: "Hypernova Labs",
    education: "Computer Science Grad @ VuA",
    location: "Lille, France",
    languages: "EN / ES / DE",
    role: "Full-Stack Dev",
  },

  /**
   * Additional custom facts to display below the predefined ones.
   * Add any extra facts you want to display with their icons.
   * You must use an icon component (see `IconType` above) and provide its label.
   */
  additionalFacts: [
    { icon: FaBook, label: "Book Reviewer" },
    { icon: FaGamepad, label: "Sci-fi Fan" },
    { icon: FaSkiing, label: "Skiing Enthusiast" },
  ] as Array<{ icon: IconType; label: string }>,

  /**
   * Number of work items to show in the preview sections on the home page.
   * Note that the actual number shown may be less if there aren't enough items.
   * If the actual number of items is larger than this, a "View All" link will be displayed.
   * This number must be a number greater than zero.
   */
  workItemsToShow: 3,

  /**
   * Number of projects to show in the preview sections on the home page.
   * Note that the actual number shown may be less if there aren't enough items.
   * If the actual number of items is larger than this, a "View All" link will be displayed.
   * This number must be a number greater than zero. We recommend keeping it low and
   * having a multiple of 2 for better grid layout (e.g., 2 or 4).
   */
  projectsToShow: 4,

  /**
   * Number of blog posts and projects to show in the preview sections on the home page.
   * Note that the actual number shown may be less if there aren't enough items.
   * If the actual number of items is larger than this, a "View All" link will be displayed.
   * This number must be a number greater than zero. We recommend keeping it low (=3) and
   * having a multiple of 3 for better grid layout.
   */
  blogPostsToShow: 3,
}

/**
 * Configuration for pagination settings within the site.
 */
export const paginationConfig = {
  /**
   * Number of blog posts to show per page for "/blog" and "/blog?page=n" routes.
   * This number must be a number greater than zero.
   */
  blogPostsPerPage: 5,

  /**
   * Number of work items to show per page for "/work" and "/work?page=n" routes.
   * This number must be a number greater than zero.
   */
  workItemsPerPage: 6,

  /**
   * Number of projects to show per page for "/projects" and "/projects?page=n" routes.
   * This number must be a number greater than zero.
   */
  projectsPerPage: 6,
}

/**
 * Configuration for the footer
 */
export const footerConfig = {
  /**
   * Name displayed in the copyright notice
   */
  copyrightName: "John Doe",

  /**
   * Show version and attribution section
   * Set to true if you want to hide the "built by @alemoraru" attribution and version number.
   * By default, this is true to give credit to the template creator, but you can disable it if desired.
   */
  showVersionAndAttribution: true,

  /**
   * Social media links
   * Simply add your URLs below. Leave empty ("") to hide a social link.
   */
  socialLinks: {
    github: "/",
    linkedin: "/",
    goodreads: "/",
    instagram: "/",
    twitter: "/",
    reddit: "/",
    dribbble: "/",
    youtube: "/",
    bluesky: "/",
    stackoverflow: "/",
    email: "contact@example.com",
  } as Record<SocialPlatform, string>,
}

// USERS DO NOT NEED TO MODIFY BELOW THIS LINE
// YOU CAN, HOWEVER, EXTEND THE ICON MAPS IF NEEDED

/**
 * Internal mapping of predefined fact categories to their icons
 * This is used internally by the HomeContent component - users don't need to modify this
 */
export const factIconMap: Record<keyof typeof homeIntroConfig.facts, IconType> = {
  company: FaBuilding,
  education: FaUniversity,
  location: FaMapMarkerAlt,
  languages: FaLanguage,
  role: FaTools,
}

/**
 * Internal mapping of social platforms to their icons and labels
 * This is used internally by the AppFooter component - users don't need to modify this
 */
export const socialIconMap: Record<SocialPlatform, { icon: IconType; label: string }> = {
  github: { icon: FaGithub, label: "GitHub" },
  linkedin: { icon: FaLinkedin, label: "LinkedIn" },
  goodreads: { icon: FaGoodreads, label: "GoodReads" },
  instagram: { icon: FaInstagram, label: "Instagram" },
  twitter: { icon: FaXTwitter, label: "X" },
  reddit: { icon: FaReddit, label: "Reddit" },
  dribbble: { icon: FaDribbble, label: "Dribbble" },
  youtube: { icon: FaYoutube, label: "YouTube" },
  bluesky: { icon: FaBluesky, label: "Bluesky" },
  stackoverflow: { icon: FaStackOverflow, label: "Stack Overflow" },
  email: { icon: FaEnvelope, label: "Email" },
}
