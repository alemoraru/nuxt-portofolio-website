<script setup lang="ts" generic="T extends string">
import { cn } from "@/lib/utils"
import FaChevronDown from "~icons/fa-solid/chevron-down"

/**
 * Shows the current sort order (e.g., newest first) as a compact button. Clicking it switches to
 * the next option, and the chevron flips with the direction.
 */
const props = defineProps<{
  /** The current sort order. */
  sortOrder: T
  /** The sorting options, with labels and values. */
  options: { label: string; value: T }[]
}>()

const emit = defineEmits<{
  /** The newly chosen sort order. */
  change: [order: T]
}>()

const currentIndex = computed(() =>
  props.options.findIndex(option => option.value === props.sortOrder)
)
const label = computed(() => props.options[currentIndex.value]?.label || "Sort")

const handleClick = () =>
  emit("change", props.options[(currentIndex.value + 1) % props.options.length].value)
</script>

<template>
  <button
    type="button"
    :aria-label="`${label}, change sort order`"
    :class="
      cn(
        'cursor-pointer inline-flex items-center gap-1.5 h-10 px-2.5 -mr-2.5 rounded-xl',
        'text-sm font-medium whitespace-nowrap text-gray-800 dark:text-gray-200',
        'hover:bg-gray-100 dark:hover:bg-gray-800',
        'hover:text-gray-900 dark:hover:text-white',
        'transition-colors duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
        'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
      )
    "
    @click="handleClick"
  >
    {{ label }}
    <FaChevronDown
      aria-hidden="true"
      :class="cn('w-3 h-3 transition-transform duration-200', currentIndex > 0 && 'rotate-180')"
    />
  </button>
</template>
