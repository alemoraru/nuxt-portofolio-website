<script setup lang="ts">
import { homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { formatDuration } from "@/lib/utils"
import FaGithub from "~icons/fa-brands/github"
import FaBook from "~icons/fa-solid/book"
import FaClock from "~icons/fa-solid/clock"
import FaExternalLinkAlt from "~icons/fa-solid/external-link-alt"
import FaImage from "~icons/fa-solid/image"
import FaLayerGroup from "~icons/fa-solid/layer-group"
import FaUserTie from "~icons/fa-solid/user-tie"
import FaUsers from "~icons/fa-solid/users"
import type { CreativeWork, WithContext } from "schema-dts"

/**
 * A single project, accessed at the "/projects/[slug]" URL. Unknown slugs show the 404 page.
 * It also adds JSON-LD structured data describing the project as a schema.org CreativeWork
 * (name, description, URL, dates, tech stack, code repository and author).
 */
const route = useRoute()
const slug = String(route.params.slug)

const { data: projects } = await useProjects()
const project = computed(() => projects.value.find(p => p.slug === slug))
if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true })
}

// The project's body and its gallery images (from `public/projects/<slug>/`)
const { data: content } = await useFetch(`/api/projects/${slug}`, {
  key: `projects-body-${slug}`,
})
const gallery = computed(() => content.value?.gallery ?? [])

const pageUrl = `${siteMetadata.siteUrl}/projects/${slug}`
const displayName = homeIntroConfig.shortName || homeIntroConfig.name
const duration = computed(() =>
  project.value ? formatDuration(project.value.startDate, project.value.endDate) : ""
)

const pageTitle = `${project.value.title} | ${homeIntroConfig.name}`
useSeoMeta({
  title: pageTitle,
  description: project.value.description,
  ogTitle: pageTitle,
  ogDescription: project.value.description,
  ogType: "article",
  ogUrl: pageUrl,
})
useHead({ link: [{ rel: "canonical", key: "canonical", href: pageUrl }] })

const jsonLd: WithContext<CreativeWork> = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: project.value.title,
  description: project.value.description,
  url: pageUrl,
  dateCreated: project.value.startDate,
  dateModified: project.value.endDate,
  ...(project.value.techStack.length > 0 && { keywords: project.value.techStack.join(", ") }),
  ...(project.value.githubUrl && { codeRepository: project.value.githubUrl }),
  author: {
    "@type": "Person",
    name: homeIntroConfig.name,
    url: siteMetadata.siteUrl,
  },
}
useJsonLd(jsonLd)

const externalLinkClasses =
  "group flex items-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-full text-sm transition"
useOgImage(`/projects/${slug}/opengraph-image`, "Project")
</script>

<template>
  <AnimatedArticle v-if="project">
    <PageHeaderSync :title="project.title" :subtitle="`${displayName}'s Projects · ${duration}`" />
    <BackToPageButton page-url="/projects" />

    <!-- Header -->
    <h1 class="text-4xl font-bold mb-2">{{ project.title }}</h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mb-4">{{ project.description }}</p>

    <!-- Metadata Pills & Links -->
    <div class="flex flex-wrap items-center gap-3 mb-6">
      <div
        v-if="project.teamSize"
        class="flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm"
      >
        <FaUsers aria-hidden="true" class="size-4" />
        <span><strong>Team Size:</strong> {{ project.teamSize }}</span>
      </div>
      <div
        v-if="project.role"
        class="flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm"
      >
        <FaUserTie aria-hidden="true" class="size-4" />
        <span><strong>Role:</strong> {{ project.role }}</span>
      </div>
      <div
        class="flex items-center gap-2 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm"
      >
        <FaClock aria-hidden="true" class="w-4 h-4" />
        <span><strong>Duration:</strong> {{ duration }}</span>
      </div>
      <NuxtLink
        v-if="project.githubUrl"
        :to="project.githubUrl"
        rel="noopener noreferrer"
        :class="externalLinkClasses"
      >
        <span class="relative size-4 shrink-0 overflow-hidden">
          <FaGithub
            aria-hidden="true"
            class="absolute inset-0 size-4 transition-all duration-200 ease-in-out group-hover:translate-x-4 group-hover:opacity-0"
          />
          <FaExternalLinkAlt
            aria-hidden="true"
            class="absolute inset-0 m-auto size-3 -translate-x-4 opacity-0 transition-all duration-200 ease-in-out group-hover:translate-x-0 group-hover:opacity-100"
          />
        </span>
        <span>View on GitHub</span>
      </NuxtLink>
      <NuxtLink
        v-if="project.paperUrl"
        :to="project.paperUrl"
        rel="noopener noreferrer"
        :class="externalLinkClasses"
      >
        <span class="relative size-4 shrink-0 overflow-hidden">
          <FaBook
            aria-hidden="true"
            class="absolute inset-0 size-4 transition-all duration-200 ease-in-out group-hover:translate-x-4 group-hover:opacity-0"
          />
          <FaExternalLinkAlt
            aria-hidden="true"
            class="absolute inset-0 m-auto size-3 -translate-x-4 opacity-0 transition-all duration-200 ease-in-out group-hover:translate-x-0 group-hover:opacity-100"
          />
        </span>
        <span>Read Paper</span>
      </NuxtLink>
    </div>

    <!-- Tech Stack Section -->
    <div class="flex items-center gap-2 mb-4">
      <FaLayerGroup aria-hidden="true" />
      <h2 class="text-xl font-semibold">Tech Stack</h2>
    </div>
    <div class="flex flex-wrap gap-3 mb-8">
      <TechBadge v-for="techName in project.techStack" :key="techName" :tech-name="techName" />
    </div>

    <!-- Image Carousel - Display project photos if available -->
    <div v-if="gallery.length > 0" class="w-full">
      <div class="flex items-center justify-center gap-2 mb-4" :style="{ fontSize: '1.25rem' }">
        <FaImage aria-hidden="true" />
        <h2 class="text-xl font-semibold">Project Gallery</h2>
      </div>
      <ProjectImageCarousel :images="gallery" />
    </div>

    <!-- Table of Contents (only lists headings from the project content below) -->
    <ClientOnly>
      <TableOfContents content-selector="[data-toc-content]" />
    </ClientOnly>

    <div data-toc-content class="max-w-4xl prose dark:prose-invert">
      <ContentRenderer v-if="content" :value="content" />
    </div>
    <BackToTopButton />
  </AnimatedArticle>
</template>
