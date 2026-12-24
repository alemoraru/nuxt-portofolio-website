<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { homeIntroConfig, paginationConfig } from "@/data/content"
import { filterBlogPosts, paginateItems, sortBlogPosts } from "@/lib/utils"
import FaFrown from "~icons/fa-solid/frown"

/**
 * The main page for browsing blog posts, accessed at the "/blog" URL. Its state lives in the
 * URL: `page`, `sort` ("desc" newest first, the default, or "asc") and `tags` (comma-separated).
 */
const BASE_URL = "/blog"
const ALLOWED_SORTS = ["asc", "desc"] as const
type SortOrder = (typeof ALLOWED_SORTS)[number]

const { data: posts } = await useBlogPosts()
const { route, currentPage, updateQuery } = useListQuery(BASE_URL)

// An invalid sort order is rewritten to the default one in the URL.
const sortParam = firstQueryValue(route.query.sort)
if (sortParam && !(ALLOWED_SORTS as readonly string[]).includes(sortParam)) {
  const tags = listQueryValues(route.query.tags)
  const query = { ...route.query, sort: "desc", ...(tags.length > 0 && { tags: tags.join(",") }) }
  await navigateTo({ path: BASE_URL, query }, { redirectCode: 307, replace: true })
}

const sortOrder = computed<SortOrder>(() => {
  const sort = firstQueryValue(route.query.sort)
  return sort === "asc" ? "asc" : "desc"
})

const selectedTags = computed(() => listQueryValues(route.query.tags))

// Unique tags (with their post counts) for the filter dropdown
const uniqueTags = computed(() => {
  const tagCounts: Record<string, number> = {}
  posts.value.forEach(post => {
    ;(post.tags || []).forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
  })
  return Object.entries(tagCounts)
    .map(([tag, count]) => ({ name: tag, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
})

// Filter and sort posts, then take the current page's
const filteredPosts = computed(() =>
  sortBlogPosts(filterBlogPosts(posts.value, selectedTags.value), sortOrder.value)
)
const pagination = computed(() =>
  paginateItems(filteredPosts.value, currentPage.value, paginationConfig.blogPostsPerPage)
)
const isOutOfBounds = computed(
  () =>
    currentPage.value < 1 ||
    (pagination.value.totalPages > 0 && currentPage.value > pagination.value.totalPages)
)

// Draft state for tag selection: ticks only take effect once applied
const tagDrafts = ref<string[]>([...selectedTags.value])
watch(selectedTags, tags => (tagDrafts.value = [...tags]))

const handleToggleTag = (tag: string) => {
  tagDrafts.value = tagDrafts.value.includes(tag)
    ? tagDrafts.value.filter(t => t !== tag)
    : [...tagDrafts.value, tag]
}

const applyTags = (tags: string[]) =>
  updateQuery({ tags: tags.length > 0 ? tags.join(",") : undefined })

const handleApplyTags = () => applyTags(tagDrafts.value)

const handleClearTags = () => {
  tagDrafts.value = []
  return applyTags([])
}

const handleRemoveTag = (tag: string) => {
  // Remove the tag from the drafts and apply immediately
  tagDrafts.value = tagDrafts.value.filter(t => t !== tag)
  return applyTags(tagDrafts.value)
}

const handleSortChange = (order: SortOrder) => updateQuery({ sort: order })

useListPageSeo(
  BASE_URL,
  `Blog | ${homeIntroConfig.name}`,
  "Read my latest blog posts about software development, technology, and more.",
  currentPage
)
useOgImage("/blog/opengraph-image", "Blog")
</script>

<template>
  <PageNotFound
    v-if="isOutOfBounds"
    heading="Blog page not found"
    description="The page you requested does not exist. Please return to the first page of blog posts."
    back-href="/blog"
    back-label="Back to /blog"
  />
  <section v-else class="px-4 max-w-4xl mx-auto flex flex-col flex-1">
    <!-- No visible page title in this design (the nav marks the section), so give assistive tech one -->
    <h1 class="sr-only">Blog</h1>
    <FilterToolbar :result-count="filteredPosts.length" result-label="post">
      <template #filter>
        <FilterDropdown
          :items="uniqueTags"
          :selected-items="tagDrafts"
          :applied-count="selectedTags.length"
          label="Tags"
          @toggle="handleToggleTag"
          @apply="handleApplyTags"
          @clear="handleClearTags"
          @dismiss="tagDrafts = [...selectedTags]"
        />
      </template>
      <template #sort>
        <SortToggle
          :sort-order="sortOrder"
          :options="[
            { label: 'Newest first', value: 'desc' },
            { label: 'Oldest first', value: 'asc' },
          ]"
          @change="handleSortChange"
        />
      </template>
    </FilterToolbar>

    <!-- Active Filter Chips -->
    <ActiveFilterChips
      :filters="selectedTags"
      clearable
      @remove="handleRemoveTag"
      @clear-all="handleClearTags"
    />

    <!-- Blog Posts -->
    <AnimatePresence mode="wait">
      <motion.div
        v-if="filteredPosts.length > 0"
        key="posts"
        class="grid gap-6"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ duration: 0.2 }"
      >
        <BlogPost
          v-for="post in pagination.items"
          :key="post.slug"
          v-bind="post"
          :heading-level="2"
        />
      </motion.div>
      <motion.div
        v-else
        key="no-results"
        class="flex flex-col items-center text-center text-gray-600 dark:text-gray-300 mt-12 px-4"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :transition="{ duration: 0.3, ease: 'easeOut' }"
      >
        <FaFrown class="text-4xl md:text-5xl mb-3 text-gray-400 dark:text-gray-500" />
        <p class="text-lg md:text-xl lg:text-2xl font-semibold">No results found</p>
        <p class="text-sm md:text-base lg:text-lg mt-2 max-w-2xl">
          The combination of selected tags didn't match any blog posts. Try changing or clearing
          your filters.
        </p>
      </motion.div>
    </AnimatePresence>

    <!-- Pagination Controls -->
    <PaginationControls
      :current-page="currentPage"
      :total-pages="pagination.totalPages"
      :base-url="BASE_URL"
      :search-params="route.query"
    />
  </section>
</template>
