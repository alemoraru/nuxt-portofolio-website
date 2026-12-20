<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaTag from "~icons/fa-solid/tag"

/**
 * A blog tag with an icon and the tag name; a link when `href` is given.
 */
const props = defineProps<{
  /** The name of the tag to display. */
  tag: string
  /** Optional link to make the tag clickable. */
  href?: string
}>()

const classes = computed(() =>
  cn(
    "flex items-center text-xs px-3 py-1 rounded-full transition duration-300 cursor-pointer",
    "bg-accent-500/15 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400",
    "group-hover:bg-accent-500/25 dark:group-hover:bg-accent-500/25",
    props.href &&
      "hover:scale-105 hover:bg-accent-500/25 hover:shadow-md dark:hover:bg-accent-500/25"
  )
)
</script>

<template>
  <NuxtLink v-if="href" :to="href">
    <span :class="classes"><FaTag aria-hidden="true" class="w-3 h-3 mr-1" />{{ tag }}</span>
  </NuxtLink>
  <span v-else :class="classes"><FaTag aria-hidden="true" class="w-3 h-3 mr-1" />{{ tag }}</span>
</template>
