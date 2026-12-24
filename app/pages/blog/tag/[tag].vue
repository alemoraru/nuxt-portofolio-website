<script setup lang="ts">
import { homeIntroConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { getClosestTagPosts } from "@/lib/utils"
import FaArrowLeft from "~icons/fa-solid/arrow-left"
import FaTag from "~icons/fa-solid/tag"

/**
 * Blog posts with a specific tag, accessed at the "/blog/tag/[tag]" URL. Shows the posts that
 * have the exact tag (case-insensitive), or, when there are none, a friendly message, a link back,
 * and suggestions of posts with similar tags.
 */
const route = useRoute()
const decodedTag = computed(() => String(route.params.tag))

const { data: posts } = await useBlogPosts()

const hasTag = (tags: string[] | undefined) =>
  Boolean(tags?.some(t => t.toLowerCase() === decodedTag.value.toLowerCase()))

// Posts with the tag (case-insensitive, exact match)
const filteredPosts = computed(() => posts.value.filter(post => hasTag(post.tags)))

// For suggestions: posts whose tags are closest to the requested tag
const closestTagPosts = computed(() =>
  getClosestTagPosts(
    posts.value.filter(post => post.tags && !hasTag(post.tags)),
    decodedTag.value,
    3
  )
)

const title = `Posts tagged "${decodedTag.value}" | ${homeIntroConfig.name}`
const description = `Browse blog posts tagged with ${decodedTag.value}.`
const canonical = `${siteMetadata.siteUrl}/blog/tag/${decodedTag.value.toLowerCase()}`
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogUrl: canonical,
})
useHead({ link: [{ rel: "canonical", key: "canonical", href: canonical }] })
useOgImage(`/blog/tag/${encodeURIComponent(decodedTag.value)}/opengraph-image`, "Blog tag")
</script>

<template>
  <div
    v-if="filteredPosts.length === 0"
    class="flex flex-col items-center justify-center text-center py-8"
  >
    <FaTag aria-hidden="true" class="w-8 h-8 text-accent-500 mb-2" />
    <h1 class="text-2xl font-bold mb-2">
      No posts found for tag: <span class="text-accent-600">{{ decodedTag }}</span>
    </h1>
    <NuxtLink
      to="/blog"
      class="inline-flex items-center gap-2 text-accent-500 hover:underline font-medium mb-4"
    >
      <FaArrowLeft aria-hidden="true" class="w-4 h-4" />
      Back to all blog posts
    </NuxtLink>
    <div v-if="closestTagPosts.length > 0" class="mt-8 w-full max-w-4xl">
      <h2 class="text-xl font-bold mb-4 text-center flex flex-col items-center">
        <span class="mb-1">You might be interested in these posts with similar tags:</span>
      </h2>
      <div class="@container">
        <div class="grid gap-6 @[480px]:grid-cols-2 @[800px]:grid-cols-3 text-left">
          <div
            v-for="{ post, bestTag, bestScore } in closestTagPosts"
            :key="post.slug"
            class="flex flex-col"
          >
            <BlogPost v-bind="post" />
            <div
              class="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-400"
            >
              <span class="font-medium dark:text-white text-black">Reason:</span>
              <FaTag aria-hidden="true" class="w-3 h-3 text-accent-400 shrink-0" />
              <span
                class="px-2 py-1 rounded-full bg-accent-500/15 text-accent-600 font-semibold text-xs"
              >
                {{ bestTag }}
              </span>
              <span class="dark:text-gray-300 text-gray-500 text-xs">
                {{ Math.round(bestScore * 100) }}% match
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="px-4 max-w-4xl mx-auto py-2 flex flex-col">
    <BackToPageButton page-url="/blog" />
    <div class="flex items-center gap-3 mb-6">
      <FaTag aria-hidden="true" class="w-6 h-6 text-accent-500" />

      <!-- Responsive header: stacked on mobile, inline on md+ -->
      <h1 class="flex flex-col md:flex-row md:items-center">
        <span class="text-2xl font-bold leading-tight md:mr-2">Posts tagged with</span>{{ " " }}
        <span class="text-accent-600 text-xl font-bold leading-tight">
          "{{ decodedTag }}"{{ " " }}
          <span class="ml-1 text-base font-semibold text-gray-500 align-middle">
            ({{ filteredPosts.length }} post{{ filteredPosts.length !== 1 ? "s" : "" }})
          </span>
        </span>
      </h1>
    </div>
    <div class="grid grid-cols-1 gap-6">
      <BlogPost v-for="post in filteredPosts" :key="post.slug" v-bind="post" :heading-level="2" />
    </div>
  </div>
</template>
