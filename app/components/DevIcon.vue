<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaMicrochip from "~icons/fa6-solid/microchip"

/**
 * Displays a development technology icon from `public/dev/{name}.svg`, with optional text.
 * If the SVG fails to load, it falls back to a generic chip icon (with the same sizing).
 * The icon is decorative (so empty alt): it always appears next to the technology's name.
 */
const props = defineProps<{
  /** Name of the technology (used to fetch the corresponding SVG icon). */
  name: string
  /** Optional text to display alongside the icon. */
  text?: string
  /** Optional additional CSS classes for the icon. */
  iconClass?: string
}>()

const imgError = ref(false)

// A new icon name gets a fresh attempt at loading its SVG.
watch(
  () => props.name,
  () => (imgError.value = false)
)

// On a server-rendered page the image may already have failed before the error listener was
// attached during hydration, so check its state once mounted too.
const img = useTemplateRef<HTMLImageElement>("img")
onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth === 0) imgError.value = true
})
</script>

<template>
  <div v-if="text" class="flex items-center space-x-2">
    <FaMicrochip v-if="imgError" :class="cn('size-6', iconClass)" />
    <img
      v-else
      ref="img"
      :src="`/dev/${name}.svg`"
      alt=""
      width="24"
      height="24"
      :class="cn('h-6 w-6', iconClass)"
      @error="imgError = true"
    />
    <span class="font-semibold text-lg">{{ text }}</span>
  </div>
  <FaMicrochip v-else-if="imgError" :class="cn('size-6', iconClass)" />
  <img
    v-else
    ref="img"
    :src="`/dev/${name}.svg`"
    alt=""
    width="24"
    height="24"
    :class="cn('h-6 w-6', iconClass)"
    @error="imgError = true"
  />
</template>
