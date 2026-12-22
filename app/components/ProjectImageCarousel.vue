<script setup lang="ts">
import emblaCarouselVue from "embla-carousel-vue"
import { cn } from "@/lib/utils"
import FaChevronLeft from "~icons/fa-solid/chevron-left"
import FaChevronRight from "~icons/fa-solid/chevron-right"
import FaExpand from "~icons/fa6-solid/expand"

/**
 * A carousel of images with navigation controls and indicators: prev/next buttons and a pill per
 * image (or a "current / total" counter past 8 images). Arrow keys step through it while it has
 * focus. The expand button opens the current slide in a full-screen lightbox; on close, the
 * carousel follows to whichever image the reader stopped on.
 */
const props = defineProps<{
  /** The images to show, each with its URL and alt text. */
  images: { src: string; alt: string }[]
}>()

const [emblaRef, emblaApi] = emblaCarouselVue({ align: "start", loop: true })

const current = ref(0)
const isOpen = ref(false)
const lightboxIndex = ref(0)

const onSelect = () => {
  if (emblaApi.value) current.value = emblaApi.value.selectedScrollSnap()
}

watch(
  emblaApi,
  (api, previous) => {
    previous?.off("select", onSelect)
    if (!api) return
    onSelect()
    api.on("select", onSelect)
  },
  { immediate: true }
)

onBeforeUnmount(() => emblaApi.value?.off("select", onSelect))

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault()
    emblaApi.value?.scrollPrev()
  } else if (event.key === "ArrowRight") {
    event.preventDefault()
    emblaApi.value?.scrollNext()
  }
}

// When the lightbox closes, follow to the image the reader stopped on
watch(isOpen, open => {
  const api = emblaApi.value
  if (!open && api && api.selectedScrollSnap() !== lightboxIndex.value) {
    api.scrollTo(lightboxIndex.value)
  }
})

const expandLabel = computed(() => {
  const alt = props.images[current.value]?.alt
  return alt ? `Expand image: ${alt}` : "Expand image"
})

const navButtonClasses = cn(
  "flex items-center justify-center w-7 h-7 rounded-full cursor-pointer border",
  "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600",
  "dark:text-gray-300 hover:border-accent-500 hover:text-accent-500 transition-all"
)
</script>

<template>
  <div v-if="images.length > 0" class="w-full max-w-4xl mx-auto mb-8">
    <div class="group relative">
      <div
        class="relative w-full"
        role="region"
        aria-roledescription="carousel"
        @keydown.capture="handleKeyDown"
      >
        <div ref="emblaRef" class="overflow-hidden">
          <div class="flex -ml-4">
            <div
              v-for="(image, index) in images"
              :key="index"
              role="group"
              aria-roledescription="slide"
              class="min-w-0 shrink-0 grow-0 basis-full pl-4"
            >
              <div
                class="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800"
              >
                <NuxtPicture
                  :src="image.src"
                  sizes="xs:100vw md:50vw xl:33vw"
                  :loading="index === 0 ? 'eager' : 'lazy'"
                  :preload="index === 0"
                  :img-attrs="{
                    alt: image.alt,
                    decoding: 'async',
                    class: 'absolute inset-0 h-full w-full object-contain select-none',
                  }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ImageLightbox v-model:open="isOpen" v-model:index="lightboxIndex" :images="images">
        <template #trigger>
          <button
            type="button"
            :aria-label="expandLabel"
            :class="
              cn(
                'absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md',
                'border border-transparent bg-black/60 text-white backdrop-blur-sm',
                'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
                'hover:border-accent-500 dark:hover:border-accent-400 hover:text-accent-400',
                'transition-all duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500'
              )
            "
            @click="lightboxIndex = current"
          >
            <FaExpand class="h-4 w-4" aria-hidden="true" />
          </button>
        </template>
      </ImageLightbox>
    </div>

    <!-- Controls: prev button, pill indicators, next button -->
    <div v-if="images.length > 1" class="flex items-center justify-center gap-3 mt-4">
      <button :class="navButtonClasses" aria-label="Previous slide" @click="emblaApi?.scrollPrev()">
        <FaChevronLeft class="w-3 h-3" />
      </button>

      <!-- Up to 8 images get pill indicators; more get a "current / total" counter -->
      <div v-if="images.length <= 8" class="flex items-center gap-2">
        <button
          v-for="(_, index) in images"
          :key="index"
          :class="
            cn(
              'h-2 rounded-full transition-all',
              index === current
                ? 'w-8 bg-accent-500'
                : 'size-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 cursor-pointer hover:scale-120'
            )
          "
          :aria-label="`Go to slide ${index + 1}`"
          @click="emblaApi?.scrollTo(index)"
        />
      </div>
      <span
        v-else
        class="text-sm tabular-nums text-gray-500 dark:text-gray-400 min-w-12 text-center"
      >
        {{ current + 1 }} / {{ images.length }}
      </span>

      <button :class="navButtonClasses" aria-label="Next slide" @click="emblaApi?.scrollNext()">
        <FaChevronRight class="w-3 h-3" />
      </button>
    </div>
  </div>
</template>
