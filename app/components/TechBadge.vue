<script setup lang="ts">
import { techToIconName } from "@/lib/devIcons"
import { cn } from "@/lib/utils"

/**
 * A reusable badge for displaying a technology stack item with its icon.
 * Supports two variants: default and small.
 */
const props = withDefaults(
  defineProps<{
    techName: string
    variant?: "default" | "small"
  }>(),
  { variant: "default" }
)

const isSmall = computed(() => props.variant === "small")
</script>

<template>
  <div
    :class="
      cn(
        'flex items-center bg-gray-200 dark:bg-gray-800 rounded-full',
        isSmall ? 'gap-1.5 px-2 py-0.5 text-xs' : 'gap-2 px-3 py-1 text-sm'
      )
    "
  >
    <DevIcon :name="techToIconName(techName)" :icon-class="isSmall ? 'size-4' : undefined" />
    <span>{{ techName }}</span>
  </div>
</template>
