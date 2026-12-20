<script setup lang="ts">
import { cn, formatBlogDate } from "@/lib/utils"
import FaCalendarAlt from "~icons/fa-solid/calendar-alt"
import FaClock from "~icons/fa-solid/clock"
import type { BlogPostProps } from "@/lib/types"

/**
 * A blog post card with a link, title, summary, date, and tags.
 */
const props = withDefaults(
  defineProps<
    BlogPostProps & {
      /** The title's heading level: 2 directly under the page `<h1>`, 3 (default) under a section `<h2>`. */
      headingLevel?: 2 | 3
    }
  >(),
  { headingLevel: 3, tags: undefined, readingTime: undefined }
)

const heading = computed(() => (props.headingLevel === 2 ? "h2" : "h3"))
// The card is one big link: name it after the title alone, not every piece of text inside it
const titleId = computed(() => `blog-card-title-${props.slug}`)
</script>

<template>
  <NuxtLink
    :to="`/blog/${slug}`"
    :aria-labelledby="titleId"
    :class="
      cn(
        'block h-full rounded-xl',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
        'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
      )
    "
  >
    <AnimatedCard
      :class="
        cn(
          'group relative h-full flex flex-col',
          'border border-gray-300 dark:border-gray-700 rounded-xl p-5 shadow-sm',
          'hover:border-accent-500 dark:hover:border-accent-500',
          'hover:shadow-xl hover:shadow-accent-500/10',
          'transition-[border-color,box-shadow,background-color] duration-200 cursor-pointer',
          'bg-gray-50 dark:bg-gray-900',
          'hover:bg-white dark:hover:bg-gray-800'
        )
      "
    >
      <!-- Title -->
      <component
        :is="heading"
        :id="titleId"
        :class="
          cn(
            'text-lg font-bold text-gray-900 dark:text-white',
            'group-hover:text-accent-600 dark:group-hover:text-accent-400',
            'transition-colors duration-200'
          )
        "
      >
        {{ title }}
      </component>

      <!-- Date and Reading Time -->
      <div
        v-if="date"
        class="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-sm text-gray-600 dark:text-gray-400"
      >
        <span class="flex items-center gap-2 whitespace-nowrap">
          <FaCalendarAlt aria-hidden="true" class="w-3.5 h-3.5 shrink-0" />
          <time :datetime="date">{{ formatBlogDate(date, "short") }}</time>
        </span>
        <span v-if="readingTime" class="flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden="true">·</span>
          <FaClock aria-hidden="true" class="w-3.5 h-3.5 shrink-0" />
          {{ readingTime }} min read
        </span>
      </div>

      <!-- Tags -->
      <div v-if="tags && tags.length > 0" class="flex flex-wrap gap-2 mt-3">
        <BlogTag v-for="tag in tags" :key="tag" :tag="tag" />
      </div>

      <!-- Summary -->
      <p class="text-gray-700 dark:text-gray-300 mt-3 line-clamp-2 leading-relaxed grow">
        {{ summary }}
      </p>

      <!-- Read More Hint -->
      <div
        class="flex items-center gap-1 mt-4 text-sm font-semibold text-accent-600 dark:text-accent-400 group-hover:gap-2 transition-all duration-200"
      >
        <span>Read article</span>
        <HoverArrow />
      </div>
    </AnimatedCard>
  </NuxtLink>
</template>
