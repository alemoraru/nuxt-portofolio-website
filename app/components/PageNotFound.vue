<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaArrowLeft from "~icons/fa-solid/arrow-left"
import FaExclamationCircle from "~icons/fa-solid/exclamation-circle"

/**
 * Generic 404 message used by the blog/work/projects list pages when a requested
 * page number is out of bounds, with a link back to the first page.
 */
defineProps<{
  /** The heading text to display (e.g., "Page Not Found"). */
  heading: string
  /** The description text to display (e.g., "The page you requested does not exist."). */
  description: string
  /** The URL to which the "Back" button should link (e.g., "/work"). */
  backHref: string
  /** The label for the "Back" button (e.g., "Back to /work"). */
  backLabel: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
    <FaExclamationCircle aria-hidden="true" class="text-5xl text-accent-500 mb-4" />
    <h1 class="text-2xl font-bold mb-2">{{ heading }}</h1>
    <p class="mb-6 text-gray-600 dark:text-gray-300">{{ description }}</p>
    <NuxtLink
      :to="backHref"
      :class="
        cn(
          'inline-block bg-accent-500 hover:bg-accent-600 text-white font-semibold',
          'px-6 py-2 rounded transition-colors shadow',
          'focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2'
        )
      "
    >
      <FaArrowLeft aria-hidden="true" class="inline-block mr-2" /> {{ backLabel }}
    </NuxtLink>
  </div>
</template>
