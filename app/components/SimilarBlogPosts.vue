<script setup lang="ts">
import { DEFAULT_SIMILAR_POSTS_COUNT } from "@/lib/constants"
import type { BlogPostProps } from "@/lib/types"

/**
 * Section listing other blog posts related to the current one, ranked by tag similarity (see
 * `computeTagSimilarity`). Posts with no shared tags are omitted, and nothing is rendered if the
 * current post is not found or no similar posts exist.
 *
 * The grid adapts to the number of results via container queries: a single post spans the full
 * width, two posts split it in half (from 480px), and three or more use up to three columns
 * (from 800px).
 */
const props = withDefaults(
  defineProps<{
    /** Every available blog post, including the one currently being viewed. */
    allPosts: BlogPostProps[]
    /** Slug of the post being viewed; it is excluded from the results. */
    currentPostSlug: string
    /** Maximum number of similar posts to show. */
    maxPosts?: number
    /** Section heading shown above the posts. */
    heading?: string
  }>(),
  { maxPosts: DEFAULT_SIMILAR_POSTS_COUNT, heading: "Other posts that might interest you..." }
)

/**
 * Computes a similarity score between two posts based on shared tags: the Jaccard similarity
 * |A ∩ B| / |A ∪ B|, so more shared tags means a higher score.
 */
function computeTagSimilarity(postA: BlogPostProps, postB: BlogPostProps): number {
  const tagsA = new Set(postA.tags || [])
  const tagsB = new Set(postB.tags || [])

  const sharedTags = [...tagsA].filter(tag => tagsB.has(tag))
  const totalTags = new Set([...tagsA, ...tagsB])

  if (totalTags.size === 0) return 0
  return sharedTags.length / totalTags.size
}

const scoredPosts = computed(() => {
  const currentPost = props.allPosts.find(p => p.slug === props.currentPostSlug)
  if (!currentPost) return []

  return props.allPosts
    .filter(p => p.slug !== props.currentPostSlug)
    .map(post => ({ post, similarityScore: computeTagSimilarity(currentPost, post) }))
    .filter(p => p.similarityScore > 0)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, props.maxPosts)
    .map(({ post }) => post)
})

// Cap columns at the post count so a lone post spans the full width and two split it in half
const gridCols = computed(() =>
  scoredPosts.value.length === 1
    ? "grid-cols-1"
    : scoredPosts.value.length === 2
      ? "@[480px]:grid-cols-2"
      : "@[480px]:grid-cols-2 @[800px]:grid-cols-3"
)
</script>

<template>
  <section v-if="scoredPosts.length > 0" class="w-full mt-14 mb-8 border-t pt-10 border-zinc-600">
    <h2 class="text-2xl font-semibold mb-10 text-center">{{ heading }}</h2>
    <div class="@container">
      <div :class="`grid gap-4 ${gridCols}`">
        <BlogPost v-for="post in scoredPosts" :key="post.slug" v-bind="post" />
      </div>
    </div>
  </section>
</template>
