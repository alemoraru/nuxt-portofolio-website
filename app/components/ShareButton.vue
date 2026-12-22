<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, Separator } from "reka-ui"
import { NEW_TAB_HINT } from "@/lib/constants"
import { cn } from "@/lib/utils"
import FaLinkedin from "~icons/fa-brands/linkedin"
import FaCheck from "~icons/fa-solid/check"
import FaEnvelope from "~icons/fa-solid/envelope"
import FaLink from "~icons/fa-solid/link"
import FaShareAlt from "~icons/fa-solid/share-alt"
import FaXTwitter from "~icons/fa6-brands/x-twitter"

/**
 * "Share" button for blog posts. On touch devices that support the Web Share API it opens the
 * native share sheet; elsewhere it opens a popover with LinkedIn, X, email and copy-link options.
 * Uses plain share-intent URLs so no third-party scripts or trackers are loaded.
 */
const props = defineProps<{
  /** Absolute, canonical URL of the page being shared. */
  url: string
  /** Title of the page, used as the share text / email subject. */
  title: string
}>()

/** How long (ms) the "Copied" confirmation stays visible. */
const COPIED_RESET_MS = 2000

const itemClasses = cn(
  "flex w-full items-center gap-3 px-3 py-2 rounded-lg cursor-pointer",
  "text-sm font-medium text-gray-800 dark:text-gray-200",
  "hover:bg-gray-100 dark:hover:bg-gray-700",
  "hover:text-accent-600 dark:hover:text-accent-400",
  "transition-colors duration-200",
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
)

const isOpen = ref(false)
const copied = ref(false)
let copyTimeout: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => clearTimeout(copyTimeout))

const links = computed(() => {
  const encodedUrl = encodeURIComponent(props.url)
  const encodedTitle = encodeURIComponent(props.title)
  return [
    {
      label: "LinkedIn",
      icon: FaLinkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      external: true,
    },
    {
      label: "X (Twitter)",
      icon: FaXTwitter,
      href: `https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`,
      external: true,
    },
    {
      label: "Email",
      icon: FaEnvelope,
      href: `mailto:?subject=${encodedTitle}&body=${encodedTitle}%0A${encodedUrl}`,
      external: false,
    },
  ]
})

const handleOpenChange = async (open: boolean) => {
  const prefersNativeSheet =
    open &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    window.matchMedia?.("(pointer: coarse)").matches

  if (prefersNativeSheet) {
    try {
      await navigator.share({ title: props.title, url: props.url })
    } catch {
      // The user dismissed the share sheet; nothing to do.
    }
    return
  }
  isOpen.value = open
}

const handleCopy = async () => {
  try {
    await navigator.clipboard.writeText(props.url)
    copied.value = true
    clearTimeout(copyTimeout)
    copyTimeout = setTimeout(() => (copied.value = false), COPIED_RESET_MS)
  } catch {
    // Clipboard access can be denied; leave the button unchanged.
  }
}
</script>

<template>
  <PopoverRoot :open="isOpen" @update:open="handleOpenChange">
    <PopoverTrigger as-child>
      <button
        type="button"
        :class="
          cn(
            'inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border cursor-pointer',
            'text-sm font-medium text-gray-800 dark:text-gray-200',
            'hover:bg-gray-100 dark:hover:bg-gray-800',
            'hover:border-gray-400 dark:hover:border-gray-600',
            'transition-colors duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
            'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black',
            isOpen
              ? 'bg-gray-100 dark:bg-gray-800 border-gray-400 dark:border-gray-600'
              : 'border-gray-300 dark:border-gray-700'
          )
        "
      >
        <FaShareAlt class="w-3.5 h-3.5" />
        <span>Share</span>
      </button>
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        align="start"
        :side-offset="8"
        :class="
          cn(
            'z-50 w-56 p-0 outline-hidden',
            'bg-white dark:bg-gray-800',
            'border border-gray-300 dark:border-gray-700',
            'rounded-xl shadow-xl',
            'origin-(--reka-popover-content-transform-origin)',
            'data-[state=open]:animate-[popover-in_150ms_ease-out]',
            'data-[state=closed]:animate-[popover-out_150ms_ease-out]',
            'motion-reduce:animate-none'
          )
        "
      >
        <div class="p-1.5">
          <a
            v-for="{ label, icon, href, external } in links"
            :key="label"
            :href="href"
            :class="itemClasses"
            v-bind="external ? { target: '_blank', rel: 'noopener noreferrer' } : {}"
            @click="isOpen = false"
          >
            <component :is="icon" class="w-4 h-4 shrink-0" />
            <span>{{ label }}</span>
            <template v-if="external">
              {{ " " }}<span class="sr-only">{{ NEW_TAB_HINT }}</span>
            </template>
          </a>
        </div>
        <Separator class="shrink-0 bg-gray-200 dark:bg-gray-700 h-px w-full" />
        <div class="p-1.5">
          <button type="button" :class="itemClasses" @click="handleCopy">
            <FaCheck v-if="copied" class="w-4 h-4 shrink-0 text-accent-600 dark:text-accent-400" />
            <FaLink v-else class="w-4 h-4 shrink-0" />
            <span aria-live="polite">{{ copied ? "Link copied!" : "Copy link" }}</span>
          </button>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
