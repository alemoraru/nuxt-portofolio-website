<script setup lang="ts">
import { cn } from "@/lib/utils"

/**
 * A "Back to Page" link to a specified page. Classes given to it are merged after the defaults
 * (e.g. `mb-0` to drop the bottom margin).
 */
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** The URL to which the link points (e.g., "/projects"). */
  pageUrl: string
}>()

// Classes given to the component are merged after the defaults, so they can override them.
const attrs = useAttrs()

const capitalizedName = computed(() => {
  const pageName = props.pageUrl.split("/").filter(Boolean).pop() || "page"
  return pageName.charAt(0).toUpperCase() + pageName.slice(1)
})
</script>

<template>
  <NuxtLink
    :to="pageUrl"
    :class="
      cn(
        'group inline-flex items-center gap-2 mb-8',
        'text-sm font-semibold text-accent-600 dark:text-accent-400',
        'hover:gap-3 transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-accent-500 focus-visible:ring-offset-2',
        'dark:focus-visible:ring-offset-black rounded-sm',
        attrs.class as string
      )
    "
  >
    <HoverArrow direction="left" class="text-base" />
    <span>Back to {{ capitalizedName }}</span>
  </NuxtLink>
</template>
