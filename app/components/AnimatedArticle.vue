<script setup lang="ts">
import { motion } from "motion-v"

/**
 * Wraps a detail page's content in an `<article>` that fades in while rising into place.
 */
</script>

<template>
  <motion.article
    :initial="{ opacity: 0, y: 20 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: 1.0 }"
    class="mx-auto px-4 max-w-4xl flex flex-col items-center justify-center text-left"
  >
    <slot />
  </motion.article>
</template>
