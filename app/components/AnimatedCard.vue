<script setup lang="ts">
import { motion } from "motion-v"

/**
 * Shared entrance/hover/tap animation wrapper used by the blog/work/project card components.
 * Classes given to it apply to the animated card element.
 */
</script>

<template>
  <motion.div
    :initial="{ opacity: 0 }"
    :animate="{ opacity: 1 }"
    :transition="{ opacity: { duration: 0.8 } }"
    :while-hover="{
      scale: 1.04,
      transition: { type: 'tween', ease: [0.22, 1, 0.36, 1], duration: 0.6 },
    }"
    :while-press="{
      scale: 0.98,
      transition: { type: 'tween', ease: 'easeOut', duration: 0.15 },
    }"
  >
    <slot />
  </motion.div>
</template>
