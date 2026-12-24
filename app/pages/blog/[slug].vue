<script setup lang="ts">
import { homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { formatBlogDate } from "@/lib/utils"
import FaCalendarAlt from "~icons/fa-solid/calendar-alt"
import FaClock from "~icons/fa-solid/clock"
import type { BlogPosting, WithContext } from "schema-dts"

/**
 * A single blog post, accessed at the "/blog/[slug]" URL. Unknown slugs show the 404 page.
 */
const route = useRoute()
const slug = String(route.params.slug)

const { data: posts } = await useBlogPosts()
const post = computed(() => posts.value.find(p => p.slug === slug))
if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Page Not Found", fatal: true })
}

const { data: content } = await useFetch(`/api/blog/${slug}`, { key: `blog-body-${slug}` })

const shareUrl = `${siteMetadata.siteUrl}/blog/${slug}`
const displayName = homeIntroConfig.shortName || homeIntroConfig.name
const headerSubtitle = computed(
  () => `${displayName}'s Blog · ${formatBlogDate(post.value?.date ?? "", "short")}`
)

const pageTitle = `${post.value.title} | ${homeIntroConfig.name}`
useSeoMeta({
  title: pageTitle,
  description: post.value.title,
  ogTitle: pageTitle,
  ogDescription: post.value.title,
  ogType: "article",
  ogUrl: shareUrl,
  articlePublishedTime: post.value.date,
  articleTag: post.value.tags,
})
useHead({ link: [{ rel: "canonical", key: "canonical", href: shareUrl }] })

const jsonLd: WithContext<BlogPosting> = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.value.title,
  description: post.value.summary,
  image: `${siteMetadata.siteUrl}/blog/${slug}/opengraph-image`,
  datePublished: new Date(post.value.date).toISOString(),
  url: shareUrl,
  ...(post.value.tags && post.value.tags.length > 0 && { keywords: post.value.tags.join(", ") }),
  author: {
    "@type": "Person",
    name: homeIntroConfig.name,
    url: siteMetadata.siteUrl,
  },
  publisher: {
    "@type": "Person",
    name: homeIntroConfig.name,
    url: siteMetadata.siteUrl,
  },
}
useJsonLd(jsonLd)
useOgImage(`/blog/${slug}/opengraph-image`, "Blog post")
</script>

<template>
  <AnimatedArticle v-if="post">
    <PageHeaderSync :title="post.title" :subtitle="headerSubtitle" />
    <!-- Narrow screens: Share sits on the back-link row, as the meta row has no room for it -->
    <div class="flex w-full items-center justify-between gap-4 mb-8 sm:justify-center">
      <BackToPageButton page-url="/blog" class="mb-0" />
      <div class="sm:hidden">
        <ShareButton :url="shareUrl" :title="post.title" />
      </div>
    </div>
    <h1 class="text-3xl font-bold mb-4">{{ post.title }}</h1>
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-gray-500 mb-8">
      <span class="flex items-center gap-1.5 whitespace-nowrap">
        <FaCalendarAlt aria-hidden="true" class="shrink-0" />
        <time :datetime="post.date">{{ formatBlogDate(post.date) }}</time>
      </span>
      <span class="flex items-center gap-1.5 whitespace-nowrap">
        <FaClock aria-hidden="true" class="shrink-0" />
        {{ post.readingTime }} min read
      </span>
      <!-- Wider screens: Share joins the meta row -->
      <div class="hidden sm:block">
        <ShareButton :url="shareUrl" :title="post.title" />
      </div>
    </div>

    <!-- Current blog post tags -->
    <div class="flex flex-wrap gap-2 mb-8 mt-2 justify-center items-center text-center">
      <BlogTag
        v-for="tag in post.tags ?? []"
        :key="tag"
        :tag="tag"
        :href="`/blog/tag/${encodeURIComponent(tag)}`"
      />
    </div>

    <!-- Table of Contents (only lists headings from the post content below, not the post's <h1>) -->
    <ClientOnly>
      <TableOfContents content-selector="[data-toc-content]" />
    </ClientOnly>

    <div data-toc-content class="prose dark:prose-invert max-w-full overflow-hidden">
      <ContentRenderer v-if="content" :value="content" />
    </div>
    <SimilarBlogPosts :all-posts="posts" :current-post-slug="slug" :max-posts="3" />
    <BackToTopButton />
  </AnimatedArticle>
</template>
