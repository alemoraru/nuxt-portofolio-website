<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaTimes from "~icons/fa-solid/times"

/**
 * Active filter chips, each with a remove button, plus a "Clear all" button when more than one
 * filter is active and `clearable` is set.
 */
withDefaults(
  defineProps<{
    filters: string[]
    /** Whether to offer the "Clear all" button (shown only with more than one filter). */
    clearable?: boolean
    clearAllLabel?: string
  }>(),
  { clearable: false, clearAllLabel: "Clear all" }
)

const emit = defineEmits<{
  remove: [filter: string]
  clearAll: []
}>()
</script>

<template>
  <div v-if="filters.length > 0" class="flex flex-row flex-wrap items-center gap-2 mb-6">
    <span
      v-for="filter in filters"
      :key="filter"
      :class="
        cn(
          'flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-[0.8125rem] font-medium',
          'bg-accent-500/15 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400'
        )
      "
    >
      {{ filter }}
      <button
        type="button"
        :aria-label="`Remove filter ${filter}`"
        :class="
          cn(
            'flex items-center justify-center size-5 rounded-full cursor-pointer',
            'hover:bg-accent-500/25 transition-colors duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500'
          )
        "
        @click="emit('remove', filter)"
      >
        <FaTimes aria-hidden="true" class="w-3 h-3" />
      </button>
    </span>

    <button
      v-if="clearable && filters.length > 1"
      type="button"
      :class="
        cn(
          'px-1.5 py-1 rounded cursor-pointer text-[0.8125rem] font-medium',
          'text-gray-600 dark:text-gray-400',
          'hover:text-gray-900 dark:hover:text-white hover:underline',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500'
        )
      "
      @click="emit('clearAll')"
    >
      {{ clearAllLabel }}
    </button>
  </div>
</template>
