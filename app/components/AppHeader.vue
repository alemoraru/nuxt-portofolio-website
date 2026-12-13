<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { cn } from "@/lib/utils"

/**
 * AppHeader component that serves as the top navigation bar for the portfolio.
 */

// Root path segments whose /<root>/<slug> pages get the mobile header title flip.
const DETAIL_PAGE_ROOTS = ["blog", "projects", "work"]
const DETAIL_PAGE_REGEX = new RegExp(`^/(${DETAIL_PAGE_ROOTS.join("|")})/[^/]+$`)

// Tailwind's `md` breakpoint - the flip is a mobile-only affordance.
const MOBILE_MEDIA_QUERY = "(max-width: 767px)"

// Below this scroll distance (px) the flip is always forced back to breadcrumbs.
const SCROLL_FLIP_HIDE_THRESHOLD_PX = 24

// The flip is only allowed to trigger past this larger scroll distance (px). Kept well
// above the hide threshold so the small rebound iOS produces when a pull-to-refresh
// bounce springs back near the top can't be misread as a genuine scroll-down gesture.
const SCROLL_FLIP_SHOW_THRESHOLD_PX = 80

const FLIP_TRANSITION = { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }
const FLIP_ANIMATION = {
  initial: { rotateX: -90, opacity: 0 },
  animate: { rotateX: 0, opacity: 1 },
  exit: { rotateX: 90, opacity: 0 },
  transition: FLIP_TRANSITION,
  style: { transformOrigin: "top" },
}

// The hamburger button sits outside the menu panel, so the panel's click-outside handler
// is told to ignore it (otherwise pressing it would close the menu and the click reopen it).
const mobileMenuToggle = useTemplateRef<{ $el: HTMLElement }>("mobileMenuToggle")
const mobileMenuToggleEl = computed(() => mobileMenuToggle.value?.$el ?? null)
const mobileMenuOpen = ref(false)
const isScrolled = ref(false)
const isMobile = ref(false)
const route = useRoute()
const { headerInfo } = usePageHeader()

// Whether the current page is a detail page (blog post, project, or work item). Drives both
// the mobile header title flip and the reading-progress bar. `DETAIL_PAGE_REGEX` ends in
// `[^/]+$`, so list/tag pages like `/blog/tag/<tag>` are correctly excluded.
const isDetailPage = computed(() => DETAIL_PAGE_REGEX.test(route.path))

let mediaQuery: MediaQueryList | null = null
const handleMediaChange = (e: MediaQueryListEvent) => (isMobile.value = e.matches)
onBeforeUnmount(() => mediaQuery?.removeEventListener("change", handleMediaChange))

onMounted(() => {
  mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY)
  isMobile.value = mediaQuery.matches
  mediaQuery.addEventListener("change", handleMediaChange)

  // On mobile, detail pages (blog post/project/work item) flip the breadcrumbs over to
  // reveal the page title once the reader starts scrolling down, and flip back when
  // scrolling back up.
  watch(
    [isDetailPage, headerInfo],
    (_, __, onCleanup) => {
      if (!isDetailPage.value || !headerInfo.value) {
        isScrolled.value = false
        return
      }

      let lastScrollY = window.scrollY
      let frame = 0

      // Coalesce bursts of scroll events into one check per frame; `window.scrollY` is a
      // cheap read (no forced layout) and Vue skips the re-render when the flag is unchanged.
      const evaluate = () => {
        frame = 0
        const currentScrollY = window.scrollY
        const previousScrollY = lastScrollY

        if (currentScrollY <= SCROLL_FLIP_HIDE_THRESHOLD_PX) {
          isScrolled.value = false
        } else if (
          currentScrollY > previousScrollY &&
          currentScrollY > SCROLL_FLIP_SHOW_THRESHOLD_PX
        ) {
          isScrolled.value = true
        } else if (currentScrollY < previousScrollY) {
          isScrolled.value = false
        }

        lastScrollY = currentScrollY
      }

      const handleScroll = () => {
        if (!frame) frame = requestAnimationFrame(evaluate)
      }

      window.addEventListener("scroll", handleScroll, { passive: true })
      onCleanup(() => {
        window.removeEventListener("scroll", handleScroll)
        if (frame) cancelAnimationFrame(frame)
      })
    },
    { immediate: true }
  )
})

const showTitleBlock = computed(
  () => isDetailPage.value && isMobile.value && isScrolled.value && headerInfo.value !== null
)
</script>

<template>
  <header
    id="headerPortfolio"
    :class="
      cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        'text-black dark:text-white',
        'bg-zinc-50/75 dark:bg-zinc-950/75',
        'border-b border-gray-200 dark:border-gray-900',
        'backdrop-blur-md backdrop-saturate-150',
        'shadow-sm hover:shadow-md'
      )
    "
  >
    <div
      :class="
        cn(
          'max-w-4xl mx-auto w-full px-5 py-4 md:py-5',
          'flex items-center justify-between gap-4',
          'transition-all duration-300'
        )
      "
    >
      <!-- Left side: logo or current path. On mobile, detail pages (blog post/project/
           work item) flip this over to reveal the page title once the reader scrolls down. -->
      <div class="min-w-0 flex-1 md:flex-initial" :style="{ perspective: '1000px' }">
        <AnimatePresence mode="wait" :initial="false">
          <motion.div v-if="showTitleBlock && headerInfo" key="title-block" v-bind="FLIP_ANIMATION">
            <PageHeaderTitleBlock :title="headerInfo.title" :subtitle="headerInfo.subtitle" />
          </motion.div>
          <motion.div v-else key="breadcrumbs" v-bind="FLIP_ANIMATION">
            <AppBreadcrumbs />
          </motion.div>
        </AnimatePresence>
      </div>

      <!-- Center: Segmented navigation - Hidden on mobile -->
      <NavigationMenu />

      <!-- Right side: Theme toggle + Mobile Menu Toggle -->
      <div class="flex items-center gap-3">
        <!-- Theme toggle button -->
        <ThemeToggleButton />

        <!-- Hamburger Mobile Menu toggle -->
        <MobileMenuToggle
          ref="mobileMenuToggle"
          :is-open="mobileMenuOpen"
          @toggle="mobileMenuOpen = !mobileMenuOpen"
        />
      </div>
    </div>

    <!-- Mobile Menu -->
    <MobileMenu v-model:is-open="mobileMenuOpen" :toggle-el="mobileMenuToggleEl" />

    <!-- Reading-progress bar on blog post / project / work detail pages: always shown on
         desktop, but on mobile it only appears once the reader starts scrolling (alongside
         the title flip). -->
    <div v-if="isDetailPage" :class="cn('md:block', isScrolled ? 'block' : 'hidden')">
      <ScrollProgress />
    </div>
  </header>
</template>
