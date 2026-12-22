<script setup lang="ts">
import { cn, prefersReducedMotion } from "@/lib/utils"

/**
 * A table of contents built from the headings of an article, positioned on the left side of the
 * page with a Substack-style design: a column of short lines (one per heading) that expands into
 * a panel listing the headings. Hidden on mobile/tablet screens.
 * Teleported to `<body>` so it stays fixed to the viewport at all times.
 */
const props = withDefaults(
  defineProps<{
    /**
     * CSS selector of the element whose headings are listed. Defaults to the page's `article`.
     * Use it to skip page chrome headings (e.g. the title or "Tech Stack") and only list the
     * Markdown content's.
     */
    contentSelector?: string
  }>(),
  { contentSelector: "article" }
)

/** A single heading in the article. */
interface TocItem {
  id: string
  text: string
  level: number
}

/** Caps how tall the collapsed line-index can grow, regardless of article length. */
const MAX_LINES_CONTAINER_HEIGHT = "50vh"

/** Gradient that fades the last ~30% of the line-index to transparent when it overflows. */
const OVERFLOW_FADE_MASK = "linear-gradient(to bottom, black 0%, black 70%, transparent 100%)"

const headings = ref<TocItem[]>([])
const isExpanded = ref(false)
const activeId = ref("")
const isLineIndexOverflowing = ref(false)
const buttonRef = useTemplateRef<HTMLButtonElement>("button")
const panelRef = useTemplateRef<HTMLDivElement>("panel")
const lineIndexRef = useTemplateRef<HTMLDivElement>("lineIndex")
let observer: IntersectionObserver | null = null

onMounted(async () => {
  const container = document.querySelector(props.contentSelector)
  if (!container) return

  const tocItems: TocItem[] = []
  container.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading, index) => {
    // Exclude headings that are inside a section element (e.g., "Other posts that might interest you")
    if (heading.closest("section")) return

    if (!heading.id) heading.id = `heading-${index}`

    // Exclude the "#" anchor link added to each heading
    const clone = heading.cloneNode(true) as HTMLElement
    clone.querySelectorAll(".anchor-link").forEach(el => el.remove())

    tocItems.push({
      id: heading.id,
      text: clone.textContent?.trim() || "",
      level: parseInt(heading.tagName.substring(1)),
    })
  })
  headings.value = tocItems
  if (tocItems.length === 0) return

  // Track the active heading based on scroll position
  observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) activeId.value = entry.target.id
      })
    },
    { rootMargin: "-20% 0px -35% 0px", threshold: 0 }
  )
  tocItems.forEach(({ id }) => {
    const element = document.getElementById(id)
    if (element) observer?.observe(element)
  })

  // Show the fade-out mask only when the line-index overflows its max height, i.e. when
  // there's actually more content below the fold.
  await nextTick()
  const lines = lineIndexRef.value
  if (lines) isLineIndexOverflowing.value = lines.scrollHeight > lines.clientHeight
})

onBeforeUnmount(() => observer?.disconnect())

// Close the ToC when clicking outside
useClickOutside([buttonRef, panelRef], () => (isExpanded.value = false), {
  enabled: isExpanded,
  closeOnEscape: false,
})

const scrollToHeading = (id: string) => {
  const element = document.getElementById(id)
  if (!element) return
  const offset = 80
  const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset

  window.scrollTo({ top: offsetPosition, behavior: prefersReducedMotion() ? "auto" : "smooth" })
  isExpanded.value = false
}

// The shallowest heading level is the baseline for indentation
const minLevel = computed(() => Math.min(...headings.value.map(h => h.level)))

/** Indent of a heading in the expanded panel. */
const getIndentClass = (level: number) =>
  ["pl-0", "pl-6", "pl-12", "pl-16"][level - minLevel.value] ?? "pl-20"

/** Width of a heading's line in the collapsed line-index. */
const getLineWidthClass = (level: number) => ["w-4", "w-3"][level - minLevel.value] ?? "w-2"
</script>

<template>
  <!-- Teleported to <body>: `fixed` positioning breaks inside transformed ancestors (e.g. the
       animated article), which made the ToC appear in the content before jumping left. -->
  <Teleport v-if="headings.length > 0" to="body">
    <!-- Horizontal lines - always visible on the left -->
    <button
      ref="button"
      :class="
        cn(
          'hidden lg:block fixed left-5 top-1/2 -translate-y-1/2 z-50 px-2 py-3 cursor-pointer',
          'rounded-xl transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:scale-105'
        )
      "
      aria-label="Toggle table of contents"
      @click="isExpanded = !isExpanded"
    >
      <div
        ref="lineIndex"
        class="space-y-3 flex flex-col items-end overflow-hidden"
        :style="{
          maxHeight: MAX_LINES_CONTAINER_HEIGHT,
          maskImage: isLineIndexOverflowing ? OVERFLOW_FADE_MASK : undefined,
          WebkitMaskImage: isLineIndexOverflowing ? OVERFLOW_FADE_MASK : undefined,
        }"
      >
        <div
          v-for="heading in headings"
          :key="heading.id"
          :class="
            cn(
              'h-0.5 rounded-full transition-all duration-200 shrink-0',
              getLineWidthClass(heading.level),
              heading.id === activeId
                ? 'bg-gray-800 dark:bg-gray-200'
                : 'bg-gray-400 dark:bg-gray-600'
            )
          "
        />
      </div>
    </button>

    <!-- Expanded panel -->
    <div
      v-if="isExpanded"
      ref="panel"
      :class="
        cn(
          'hidden lg:block fixed left-16 top-1/2 -translate-y-1/2 z-50 w-60 max-h-[75vh] shadow-2xl p-6',
          'overflow-y-auto custom-scrollbar bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700'
        )
      "
    >
      <h2 class="text-xs font-semibold tracking-wider text-gray-900 dark:text-gray-100 mb-6">
        CONTENTS
      </h2>

      <nav class="space-y-1">
        <button
          v-for="heading in headings"
          :key="heading.id"
          :class="
            cn(
              'flex items-start w-full text-left py-1 rounded transition-colors cursor-pointer text-sm',
              getIndentClass(heading.level),
              heading.id === activeId
                ? 'text-gray-900 dark:text-gray-100'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            )
          "
          @click="scrollToHeading(heading.id)"
        >
          {{ heading.text }}
        </button>
      </nav>
    </div>
  </Teleport>
</template>
