<script setup lang="ts">
import { cn } from "@/lib/utils"
import FaChevronLeft from "~icons/fa-solid/chevron-left"
import FaChevronRight from "~icons/fa-solid/chevron-right"

/** Query params to carry over to page links: single or repeated values. */
type QueryParams = Record<string, string | null | undefined | (string | null)[]>

/**
 * Accessible pagination nav with prev/next buttons, always-visible first and last pages,
 * and a window around the current page, collapsed with ellipses.
 * Page numbers read as "Page N"; the current page and the Previous/Next arrows on the first/last
 * page aren't links, so keyboard users don't land on controls that go nowhere.
 * It sits at the bottom of its flex-column parent (`mt-auto`) and wraps on narrow screens.
 */
const props = defineProps<{
  /** The currently active page (1-indexed). */
  currentPage: number
  /** The total number of pages. Nothing is rendered when this is 1 or less. */
  totalPages: number
  /** The path that page links point to (e.g. "/blog"). */
  baseUrl: string
  /** Current query params (sort, filters, ...) to preserve across page links. */
  searchParams?: QueryParams
}>()

/**
 * Builds the URL for a given page, preserving all other query params.
 * Page 1 omits the `page` param so it maps to the canonical base URL.
 * @param page - The target page number.
 */
function buildPageUrl(page: number) {
  const params = new URLSearchParams()
  Object.entries(props.searchParams ?? {}).forEach(([key, value]) => {
    if (key === "page") return // We'll set page below
    if (Array.isArray(value)) {
      value.forEach(v => v != null && params.append(key, v))
    } else if (value != null) {
      params.set(key, value)
    }
  })
  if (page > 1) {
    params.set("page", page.toString())
  }
  const query = params.toString()
  return query ? `${props.baseUrl}?${query}` : props.baseUrl
}

/** Shared box for every pagination item. */
const ITEM_BASE = "w-9 h-9 flex items-center justify-center rounded-xl"

/** Focus ring for the items that are links. */
const FOCUS_RING = cn(
  "focus-visible:outline-none focus-visible:ring-2",
  "focus-visible:ring-accent-500 focus-visible:ring-offset-2",
  "dark:focus-visible:ring-offset-black"
)

/** Look of a page number you can go to. */
const PAGE_LINK_CLASSES = cn(
  ITEM_BASE,
  "border border-gray-300 dark:border-gray-700",
  "bg-gray-100 dark:bg-gray-800",
  "text-gray-700 dark:text-gray-200",
  "text-sm font-semibold transition-all duration-200",
  "hover:bg-gray-200 dark:hover:bg-gray-700",
  "hover:border-gray-400 dark:hover:border-gray-600",
  "active:scale-95",
  FOCUS_RING
)

/** Look of the current page. */
const CURRENT_PAGE_CLASSES = cn(
  ITEM_BASE,
  "bg-accent-600 dark:bg-accent-500 text-white",
  "border border-accent-600 dark:border-accent-500",
  "text-sm font-semibold cursor-default shadow-sm"
)

/** Look of the Previous/Next arrows (`disabled` greys them out on the first/last page). */
const arrowClasses = (disabled: boolean) =>
  cn(
    ITEM_BASE,
    "border border-gray-300 dark:border-gray-700",
    "bg-gray-100 dark:bg-gray-800",
    "text-gray-700 dark:text-gray-200",
    "transition-all duration-200",
    disabled
      ? "opacity-40 cursor-not-allowed"
      : cn(
          "hover:bg-gray-200 dark:hover:bg-gray-700",
          "hover:border-gray-400 dark:hover:border-gray-600",
          "active:scale-95",
          FOCUS_RING
        )
  )

/**
 * The items between the arrows, in order: the first page, then the window around the current
 * page, then the last page, with "···" gaps where pages are skipped.
 */
const items = computed(() => {
  const { currentPage: page, totalPages: total } = props
  const list: Array<{ type: "page"; page: number } | { type: "gap"; key: string }> = []
  list.push({ type: "page", page: 1 })
  if (page > 3) list.push({ type: "gap", key: "gap-start" })
  if (page > 2) list.push({ type: "page", page: page - 1 })
  if (page !== 1 && page !== total) list.push({ type: "page", page })
  if (page < total - 1) list.push({ type: "page", page: page + 1 })
  if (page < total - 2) list.push({ type: "gap", key: "gap-end" })
  list.push({ type: "page", page: total })
  return list
})

const hasPrevious = computed(() => props.currentPage - 1 >= 1)
const hasNext = computed(() => props.currentPage + 1 <= props.totalPages)
</script>

<template>
  <nav
    v-if="totalPages > 1"
    aria-label="Pagination"
    class="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-auto pt-10 pb-2"
  >
    <NuxtLink
      v-if="hasPrevious"
      :to="buildPageUrl(currentPage - 1)"
      :class="arrowClasses(false)"
      aria-label="Previous page"
    >
      <FaChevronLeft aria-hidden="true" class="w-3.5 h-3.5" />
    </NuxtLink>
    <!-- Nowhere to go: keep the arrow for the layout, but out of the tab order and the a11y tree -->
    <span v-else :class="arrowClasses(true)" aria-hidden="true">
      <FaChevronLeft aria-hidden="true" class="w-3.5 h-3.5" />
    </span>

    <template v-for="item in items" :key="item.type === 'page' ? item.page : item.key">
      <!-- The "···" between page numbers; purely visual -->
      <span
        v-if="item.type === 'gap'"
        class="px-1 sm:px-2 text-gray-500 dark:text-gray-400 select-none"
        aria-hidden="true"
      >
        ···
      </span>
      <!-- Visible as just the number; read as "Page N" -->
      <span v-else-if="item.page === currentPage" :class="CURRENT_PAGE_CLASSES" aria-current="page">
        <span class="sr-only">Page</span> {{ item.page }}
      </span>
      <NuxtLink v-else :to="buildPageUrl(item.page)" :class="PAGE_LINK_CLASSES">
        <span class="sr-only">Page</span> {{ item.page }}
      </NuxtLink>
    </template>

    <NuxtLink
      v-if="hasNext"
      :to="buildPageUrl(currentPage + 1)"
      :class="arrowClasses(false)"
      aria-label="Next page"
    >
      <FaChevronRight aria-hidden="true" class="w-3.5 h-3.5" />
    </NuxtLink>
    <span v-else :class="arrowClasses(true)" aria-hidden="true">
      <FaChevronRight aria-hidden="true" class="w-3.5 h-3.5" />
    </span>
  </nav>
</template>
