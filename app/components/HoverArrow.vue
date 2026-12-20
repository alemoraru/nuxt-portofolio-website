<script setup lang="ts">
import { cn } from "@/lib/utils"

/**
 * Shared arrow glyph that nudges in the given direction when its nearest `group`
 * ancestor is hovered, used by link/button affordances like "View all",
 * "Back to...", and card hover overlays.
 */
withDefaults(
  defineProps<{
    /** The direction the arrow points and moves toward on hover. */
    direction?: "left" | "right"
  }>(),
  { direction: "right" }
)
</script>

<template>
  <span
    aria-hidden="true"
    :class="
      cn(
        'inline-block transition-transform duration-200 ease-out motion-reduce:transition-none',
        direction === 'right' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'
      )
    "
  >
    {{ direction === "right" ? "→" : "←" }}
  </span>
</template>
