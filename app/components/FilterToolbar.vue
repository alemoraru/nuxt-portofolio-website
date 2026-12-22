<script setup lang="ts">
/**
 * Toolbar shown above listing pages, with the filter control (`filter` slot) on the left and the
 * sort control (`sort` slot) on the right. On desktop, the result count sits next to the filter
 * control.
 */
defineProps<{
  /** The number of results matching the active filters. */
  resultCount: number
  /** Singular name of a result (e.g. "post"), pluralized as needed. */
  resultLabel: string
}>()
</script>

<template>
  <div class="flex items-center gap-3 mb-6 w-full">
    <div class="relative z-20"><slot name="filter" /></div>
    <p class="hidden md:block text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
      <span class="font-semibold text-gray-900 dark:text-white">{{ resultCount }}</span>
      {{ resultLabel }}{{ resultCount === 1 ? "" : "s" }}
    </p>
    <div class="ml-auto"><slot name="sort" /></div>
  </div>
</template>
