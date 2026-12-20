<script setup lang="ts">
import HomeContent from "@/components/home/HomeContent.vue"
import { footerConfig, homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import type { Person, WithContext } from "schema-dts"

/**
 * Home page, the main landing page for the portfolio (accessed at the "/" URL).
 * It loads every blog post, work item and project for the previews, and adds JSON-LD
 * structured data describing the person (author) for SEO: the schema.org "Person" type, whose
 * "sameAs" property lists the social media profiles, helping search engines understand the
 * author's online presence.
 */
const [{ data: blog }, { data: work }, { data: projects }] = await Promise.all([
  useBlogPosts(),
  useWorkItems(),
  useProjects(),
])

const sameAs = Object.values(footerConfig.socialLinks).filter(url => url && url !== "/")

const jsonLd: WithContext<Person> = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteMetadata.author.name,
  url: siteMetadata.siteUrl,
  description: siteMetadata.description,
  jobTitle: homeIntroConfig.facts.role,
  ...(sameAs.length > 0 && { sameAs }),
}

useJsonLd(jsonLd)
</script>

<template>
  <HomeContent :blog="blog" :work="work" :projects="projects" />
</template>
