<script setup lang="ts">
import { homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { NEW_TAB_HINT, PRESENT } from "@/lib/constants"
import { calculateDuration, formatDateRange } from "@/lib/utils"
import FaLayerGroup from "~icons/fa-solid/layer-group"
import type { EmployeeRole, WithContext } from "schema-dts"

/**
 * A single work item (role), accessed at the "/work/[slug]" URL. Unknown slugs show the 404
 * page. It also adds JSON-LD structured data describing the role as a schema.org EmployeeRole.
 */
const route = useRoute()
const slug = String(route.params.slug)

const { data: work } = await useWorkItems()
const item = computed(() => work.value.find(w => w.slug === slug))
if (!item.value) {
  throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true })
}

const { data: content } = await useFetch(`/api/work/${slug}`, { key: `work-body-${slug}` })

const pageUrl = `${siteMetadata.siteUrl}/work/${slug}`
const dateRange = computed(() =>
  item.value ? formatDateRange(item.value.start, item.value.end) : ""
)

const pageTitle = `${item.value.company} - ${item.value.title} | ${homeIntroConfig.name}`
useSeoMeta({
  title: pageTitle,
  description: item.value.description,
  ogTitle: pageTitle,
  ogDescription: item.value.description,
  ogType: "article",
  ogUrl: pageUrl,
})
useHead({ link: [{ rel: "canonical", key: "canonical", href: pageUrl }] })

const jsonLd: WithContext<EmployeeRole> = {
  "@context": "https://schema.org",
  "@type": "EmployeeRole",
  roleName: item.value.title,
  name: item.value.company,
  description: item.value.description,
  startDate: item.value.start,
  ...(item.value.end !== PRESENT && { endDate: item.value.end }),
  url: pageUrl,
}
useJsonLd(jsonLd)
useOgImage(`/work/${slug}/opengraph-image`, "Work experience")
</script>

<template>
  <AnimatedArticle v-if="item">
    <PageHeaderSync :title="item.title" :subtitle="`${item.company} · ${dateRange}`" />
    <BackToPageButton page-url="/work" />
    <div class="flex items-center gap-4 mb-2">
      <NuxtLink
        v-if="item.companyUrl"
        :to="item.companyUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="flex items-center gap-4 hover:opacity-80 transition-opacity"
      >
        <NuxtPicture
          v-if="item.logoUrl"
          :src="item.logoUrl"
          width="48"
          height="48"
          sizes="xs:48px"
          :img-attrs="{ alt: `${item.company} logo`, class: 'rounded-xl object-contain' }"
        />
        <h1 class="text-4xl font-bold">{{ item.company }}</h1>
        {{ " " }}<span class="sr-only">{{ NEW_TAB_HINT }}</span>
      </NuxtLink>
      <div v-else class="flex items-center gap-4">
        <NuxtPicture
          v-if="item.logoUrl"
          :src="item.logoUrl"
          width="48"
          height="48"
          sizes="xs:48px"
          :img-attrs="{ alt: `${item.company} logo`, class: 'rounded-xl object-contain' }"
        />
        <h1 class="text-4xl font-bold">{{ item.company }}</h1>
      </div>
    </div>
    <p class="text-lg text-gray-600 dark:text-gray-400 mb-2">{{ item.description }}</p>
    <p class="text-sm text-gray-500 dark:text-gray-500 mb-6 flex items-center gap-2">
      <span>{{ dateRange }}</span>
      <span>·</span>
      <span>{{ calculateDuration(item.start, item.end) }}</span>
    </p>
    <template v-if="item.techStack && item.techStack.length > 0">
      <div class="flex items-center gap-2 mb-4">
        <FaLayerGroup aria-hidden="true" />
        <h2 class="text-xl font-semibold">Tech Stack</h2>
      </div>
      <div class="flex flex-wrap gap-4 mb-8">
        <TechBadge v-for="techName in item.techStack" :key="techName" :tech-name="techName" />
      </div>
    </template>
    <div class="max-w-5xl prose dark:prose-invert">
      <ContentRenderer v-if="content" :value="content" />
    </div>
    <BackToTopButton />
  </AnimatedArticle>
</template>
