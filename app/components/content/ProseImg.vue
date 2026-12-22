<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaExpand from "~icons/fa6-solid/expand"

/**
 * Renders images in Markdown content with a card/shadow treatment, a hover-revealed expand
 * button, and a full-screen lightbox (with download) on click.
 *
 * Images are optimized (resized, served as AVIF/WebP). Give an image its intrinsic size to also
 * reserve its space while it loads (no layout shift), with MDC attributes after the image:
 * `![Alt text](/path.png){width="1200" height="800"}`. Without them it fills the content width.
 */
const props = defineProps<{
  src?: string
  alt?: string
  title?: string
  width?: string | number
  height?: string | number
}>()

const isOpen = ref(false)
const container = useTemplateRef<HTMLDivElement>("container")

const numericWidth = computed(() => Number(props.width) || undefined)
const numericHeight = computed(() => Number(props.height) || undefined)
const hasIntrinsicSize = computed(() => Boolean(numericWidth.value && numericHeight.value))

const imageShadow =
  "shadow-[0_0_18px_2px_rgba(0,0,0,0.15)] dark:shadow-[0_0_18px_2px_rgba(0,0,0,0.5)]"

const expandLabel = computed(() => (props.alt ? `Expand image: ${props.alt}` : "Expand image"))

// Clicking anywhere on the image opens it for mouse users; the expand button is the
// keyboard/screen-reader entry point and the element focus returns to on close. Only clicks
// that really land on the image (inside this element in the DOM) open it.
const handleClick = (event: MouseEvent) => {
  if (container.value?.contains(event.target as Node)) isOpen.value = true
}
</script>

<template>
  <div
    v-if="src"
    ref="container"
    class="not-prose group relative my-6 w-fit max-w-full cursor-zoom-in p-4"
    @click="handleClick"
  >
    <!-- Optimized (resized, AVIF/WebP); with an intrinsic size it also loads without layout shift -->
    <NuxtPicture
      :src="src"
      :width="numericWidth"
      :height="numericHeight"
      sizes="xs:100vw md:720px"
      loading="lazy"
      :img-attrs="{
        alt: alt ?? '',
        title,
        decoding: 'async',
        class: cn(
          'block h-auto max-w-full rounded-xl',
          hasIntrinsicSize ? 'w-auto' : 'w-full',
          imageShadow
        ),
      }"
    />

    <ImageLightbox v-model:open="isOpen" :images="[{ src, alt: alt ?? '' }]">
      <template #trigger>
        <button
          type="button"
          :aria-label="expandLabel"
          :class="
            cn(
              'absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md',
              'border border-transparent bg-black/60 text-white backdrop-blur-sm',
              'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
              'hover:border-accent-500 dark:hover:border-accent-400 hover:text-accent-400',
              'transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500'
            )
          "
          @click.stop
        >
          <FaExpand class="h-4 w-4" aria-hidden="true" />
        </button>
      </template>
    </ImageLightbox>
  </div>
</template>
