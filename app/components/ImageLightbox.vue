<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "reka-ui"
import { cn } from "@/lib/utils"
import FaChevronLeft from "~icons/fa6-solid/chevron-left"
import FaChevronRight from "~icons/fa6-solid/chevron-right"
import FaDownload from "~icons/fa6-solid/download"
import FaXmark from "~icons/fa6-solid/xmark"

export interface LightboxImage {
  src: string
  alt: string
}

/**
 * Full-screen image viewer built on Reka UI's Dialog, shared by Markdown body images and the
 * project gallery. The dialog supplies the semantics (`role="dialog"`, `aria-modal`, a title),
 * moves focus inside on open, keeps Tab inside while open, hides the rest of the page from
 * assistive tech, locks page scroll, closes on Escape, and returns focus to the trigger on close.
 *
 * The button that opens it goes in the `trigger` slot. Bind `v-model:open` for its open state,
 * and `v-model:index` to let the viewer step between several images; without an `index`
 * binding it only shows the image at `index`.
 */
const props = defineProps<{
  /** Every image the lightbox can show. */
  images: LightboxImage[]
}>()

/** Whether the lightbox is open. */
const open = defineModel<boolean>("open", { default: false })
/** Index of the image currently shown. */
const index = defineModel<number>("index", { default: 0 })

// Browsing needs several images and a parent that tracks the index (`v-model:index`).
const vnodeProps = getCurrentInstance()?.vnode.props ?? {}
const tracksIndex = "onUpdate:index" in vnodeProps

const image = computed(() => props.images[index.value])
const canBrowse = computed(() => props.images.length > 1 && tracksIndex)

const showPrev = () => (index.value = (index.value - 1 + props.images.length) % props.images.length)
const showNext = () => (index.value = (index.value + 1) % props.images.length)

const handleKeyDown = (event: KeyboardEvent) => {
  if (!canBrowse.value) return
  if (event.key === "ArrowLeft") {
    event.preventDefault()
    showPrev()
  } else if (event.key === "ArrowRight") {
    event.preventDefault()
    showNext()
  }
}

// The content fills the screen so the controls can sit at its edges; a click that is on
// the content itself (not the image or a control) is a click on the backdrop.
const handleBackdropClick = (event: MouseEvent) => {
  if (event.target === event.currentTarget) open.value = false
}

const controlButtonClasses = cn(
  "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full",
  "bg-white/90 text-gray-900 shadow-lg transition-colors hover:bg-white",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
  "focus-visible:ring-offset-2"
)

const fadeClasses = cn(
  "data-[state=open]:animate-[lightbox-in_150ms_ease-out]",
  "data-[state=closed]:animate-[lightbox-out_150ms_ease-in]",
  "motion-reduce:animate-none"
)
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogPortal v-if="image">
      <!-- Dark in both themes on purpose: screenshots and photos stand out against it. -->
      <DialogOverlay :class="cn('fixed inset-0 z-60 bg-black/90', fadeClasses)" />
      <DialogContent
        v-bind="canBrowse ? {} : { 'aria-describedby': undefined }"
        :class="
          cn(
            'image-lightbox-overlay fixed inset-0 z-60 flex items-center justify-center',
            'p-4 md:p-10 outline-none',
            fadeClasses
          )
        "
        @keydown="handleKeyDown"
        @click="handleBackdropClick"
      >
        <DialogTitle class="sr-only">
          {{ image.alt ? `Image preview: ${image.alt}` : "Image preview" }}
        </DialogTitle>
        <DialogDescription v-if="canBrowse" class="sr-only" aria-live="polite">
          Image {{ index + 1 }} of {{ images.length }}
        </DialogDescription>

        <AnimatePresence mode="wait" :initial="false">
          <motion.img
            :key="index"
            :src="image.src"
            :alt="image.alt"
            :initial="{ opacity: 0, scale: 0.97 }"
            :animate="{ opacity: 1, scale: 1 }"
            :exit="{ opacity: 0, scale: 0.97 }"
            :transition="{ duration: 0.18, ease: 'easeOut' }"
            class="max-h-[90vh] max-w-[90vw] select-none rounded-md object-contain shadow-2xl"
          />
        </AnimatePresence>

        <DialogClose
          aria-label="Close image preview"
          :class="cn(controlButtonClasses, 'absolute left-2 top-2 md:left-6 md:top-6')"
        >
          <FaXmark class="h-5 w-5" aria-hidden="true" />
        </DialogClose>

        <a
          :href="image.src"
          download
          aria-label="Download image"
          :class="cn(controlButtonClasses, 'absolute right-4 top-4 md:right-6 md:top-6')"
        >
          <FaDownload class="h-5 w-5" aria-hidden="true" />
        </a>

        <template v-if="canBrowse">
          <button
            type="button"
            aria-label="Previous image"
            :class="cn(controlButtonClasses, 'absolute left-2 top-1/2 -translate-y-1/2 md:left-6')"
            @click="showPrev"
          >
            <FaChevronLeft class="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Next image"
            :class="
              cn(controlButtonClasses, 'absolute right-2 top-1/2 -translate-y-1/2 md:right-6')
            "
            @click="showNext"
          >
            <FaChevronRight class="h-5 w-5" aria-hidden="true" />
          </button>

          <span
            aria-hidden="true"
            class="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm tabular-nums text-white/80 md:bottom-6"
          >
            {{ index + 1 }} / {{ images.length }}
          </span>
        </template>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
