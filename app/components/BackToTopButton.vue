<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { cn, prefersReducedMotion } from "@/lib/utils"
import FaArrowUp from "~icons/fa-solid/arrow-up"

/**
 * Floating "back to top" button shown on long detail pages (blog post / project / work item).
 * Fades in once the reader has scrolled past `SHOW_THRESHOLD_PX` and smoothly scrolls back to the
 * top of the page. Pinned to the bottom-right of the viewport.
 *
 * Teleported to `<body>`: `fixed` positioning breaks inside transformed ancestors (e.g. the
 * animated article), which made the button jump into place.
 */

/** Scroll distance (px) past which the button becomes visible. */
const SHOW_THRESHOLD_PX = 400

const isVisible = ref(false)
let frame = 0

const updateVisibility = () => {
  frame = 0
  isVisible.value = window.scrollY > SHOW_THRESHOLD_PX
}

const onScroll = () => {
  if (frame) return
  frame = window.requestAnimationFrame(updateVisibility)
}

onMounted(() => {
  updateVisibility()
  window.addEventListener("scroll", onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll)
  if (frame) window.cancelAnimationFrame(frame)
})

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <AnimatePresence>
        <motion.button
          v-if="isVisible"
          type="button"
          aria-label="Back to top"
          :initial="{ opacity: 0, y: 12 }"
          :animate="{ opacity: 1, y: 0 }"
          :exit="{ opacity: 0, y: 12 }"
          :while-press="{ scale: 0.95 }"
          :transition="{ duration: 0.2, ease: 'easeOut' }"
          :class="
            cn(
              'fixed bottom-6 right-6 z-40 w-11 h-11 rounded-xl',
              'flex items-center justify-center cursor-pointer',
              'border border-gray-300 dark:border-gray-700',
              'bg-gray-100 dark:bg-gray-900',
              'text-gray-600 dark:text-gray-300',
              'shadow-sm hover:shadow-md',
              'transition-colors duration-200',
              'hover:bg-gray-200 dark:hover:bg-gray-700',
              'hover:border-gray-400 dark:hover:border-gray-600',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
              'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
            )
          "
          @click="scrollToTop"
        >
          <FaArrowUp class="w-4 h-4" />
        </motion.button>
      </AnimatePresence>
    </Teleport>
  </ClientOnly>
</template>
