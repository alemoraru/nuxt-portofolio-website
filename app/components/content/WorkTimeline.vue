<script setup lang="ts">
import { cn } from "@/lib/utils"

/**
 * Work history timeline, used in work item content as `::work-timeline` around
 * `:::work-timeline-item` blocks (job positions, promotions, roles within a company). It draws
 * one continuous line that stays in place while the items reveal themselves over it, and fades
 * out through the last item.
 */
</script>

<template>
  <div class="relative max-w-4xl w-full">
    <span
      :class="
        cn(
          'absolute left-1.5 top-3 bottom-0 w-0.5',
          'bg-linear-to-b from-gray-300 dark:from-gray-700 from-[calc(100%-6rem)] to-transparent'
        )
      "
      aria-hidden="true"
    />
    <div role="list" aria-label="Work history timeline">
      <slot />
    </div>
  </div>
</template>
