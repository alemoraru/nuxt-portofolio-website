<script setup lang="ts">
import { motion } from "motion-v"
import { cn } from "@/lib/utils"

/**
 * A functional component that renders a mobile menu toggle button with an animated hamburger icon.
 * It toggles on `click`, so it works with a mouse, touch, Enter/Space, screen readers and voice
 * control alike. Its root element is the `<button>`, so a parent's template ref on this component
 * reaches it via `$el` (e.g. for a menu's click-outside handler to ignore presses on it).
 */
defineProps<{
  /** Whether the mobile menu is open; drives the icon (hamburger ↔ X), `aria-label` and `aria-expanded`. */
  isOpen: boolean
}>()

const emit = defineEmits<{
  /** Emitted on every activation (click, tap, Enter or Space) to open or close the menu. */
  toggle: []
}>()

const spring = { type: "spring", stiffness: 260, damping: 20 } as const
</script>

<template>
  <button
    type="button"
    :class="
      cn(
        'md:hidden w-11 h-11 flex items-center justify-center rounded-xl',
        'bg-gray-100 dark:bg-gray-900',
        'border border-gray-300 dark:border-gray-700',
        'hover:bg-gray-200 dark:hover:bg-gray-700',
        'hover:border-gray-400 dark:hover:border-gray-600',
        'transition-all duration-200 cursor-pointer',
        'active:scale-95',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
        'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black',
        'shadow-sm hover:shadow-md'
      )
    "
    :aria-label="isOpen ? 'Close menu' : 'Open menu'"
    :aria-expanded="isOpen"
    @click="emit('toggle')"
  >
    <motion.div
      :animate="{ rotate: isOpen ? 180 : 0 }"
      :transition="spring"
      class="relative w-6 h-6 flex flex-col items-center justify-center pointer-events-none"
    >
      <!-- Top bar -->
      <motion.span
        :animate="{ rotate: isOpen ? 45 : 0, y: isOpen ? 0 : -6 }"
        class="absolute w-5 h-0.5 bg-gray-700 dark:bg-gray-200 rounded-full"
        :transition="spring"
      />
      <!-- Middle bar - fades out -->
      <motion.span
        :animate="{ opacity: isOpen ? 0 : 1, scale: isOpen ? 0.5 : 1 }"
        class="absolute w-5 h-0.5 bg-gray-700 dark:bg-gray-200 rounded-full"
        :transition="{ duration: 0.15 }"
      />
      <!-- Bottom bar -->
      <motion.span
        :animate="{ rotate: isOpen ? -45 : 0, y: isOpen ? 0 : 6 }"
        class="absolute w-5 h-0.5 bg-gray-700 dark:bg-gray-200 rounded-full"
        :transition="spring"
      />
    </motion.div>
  </button>
</template>
