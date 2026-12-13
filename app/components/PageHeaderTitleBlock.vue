<script setup lang="ts">
/**
 * Truncated page title (max 2 lines) plus a subtitle line, shown in place of the
 * breadcrumbs once the reader scrolls down on a detail page (mobile only).
 */
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <div class="min-w-0">
    <p class="font-semibold text-sm leading-snug line-clamp-2">{{ title }}</p>
    <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ subtitle }}</p>
  </div>
</template>
