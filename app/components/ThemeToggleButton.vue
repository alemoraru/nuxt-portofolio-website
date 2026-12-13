<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { cn, prefersReducedMotion } from "@/lib/utils"
import FaChevronDown from "~icons/fa-solid/chevron-down"
import FaMoon from "~icons/fa6-solid/moon"
import FaSun from "~icons/fa6-solid/sun"
import type { Theme } from "@/lib/types"

/**
 * A functional component that renders a button to toggle between light and dark themes.
 * Right-clicking (or long-pressing on touch devices) opens a menu to switch the accent color
 * theme instead; a small caret provides the same menu via keyboard/click.
 */

const LONG_PRESS_DURATION_MS = 500
const LONG_PRESS_MOVE_THRESHOLD_PX = 10

/**
 * Runs `apply` inside a circular view-transition reveal centered at (x, y),
 * falling back to applying it immediately if the browser doesn't support the API
 * or the visitor has asked to reduce motion (the reveal sweeps the whole screen).
 * Returns a promise that resolves once the transition has fully finished — callers
 * should defer any other state changes (e.g. closing the color menu) until then,
 * since updates made while the transition is in flight are hidden inside its
 * frozen before/after snapshots and won't visibly animate.
 *
 * The update callback waits for Vue to flush `apply`'s DOM change (the theme class)
 * before the transition captures its "new" snapshot; without that, the snapshot captures
 * the old theme, and the reveal appears to freeze before the theme abruptly pops in.
 */
function runViewTransitionReveal(x: number, y: number, apply: () => void): Promise<void> {
  if (!document.startViewTransition || prefersReducedMotion()) {
    apply()
    return Promise.resolve()
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const transition = document.startViewTransition(async () => {
    apply()
    await nextTick()
  })

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
      },
      {
        duration: 500,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    )
  })

  return transition.finished
}

const colorMode = useColorMode()
const { theme: accentTheme, setTheme: setAccentTheme } = useAccentTheme()

const isColorMenuOpen = ref(false)
const resolvedTheme = computed(() => colorMode.value)

const containerRef = useTemplateRef<HTMLDivElement>("container")
let longPressTimeout: ReturnType<typeof setTimeout> | null = null
let longPressFired = false
let suppressNextClick = false
let touchStart: { x: number; y: number } | null = null

useClickOutside(containerRef, () => (isColorMenuOpen.value = false))

/** Toggles light/dark mode with a circular reveal; closes the color menu once the reveal finishes. */
const handleToggle = (event: MouseEvent) => {
  if (suppressNextClick) {
    suppressNextClick = false
    return
  }

  const nextTheme = resolvedTheme.value === "dark" ? "light" : "dark"
  const wasColorMenuOpen = isColorMenuOpen.value

  // Center the reveal on the button itself. Touch- and keyboard-generated clicks
  // often report clientX/clientY as 0, which would otherwise anchor the ripple to
  // the top-left of the viewport instead of the button.
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const originX = rect.left + rect.width / 2
  const originY = rect.top + rect.height / 2

  runViewTransitionReveal(originX, originY, () => (colorMode.preference = nextTheme)).then(() => {
    if (wasColorMenuOpen) isColorMenuOpen.value = false
  })
}

/** Applies the chosen accent color immediately and closes the color menu. */
const handleColorSelect = (theme: Theme) => {
  isColorMenuOpen.value = false
  setAccentTheme(theme)
}

/** Opens the accent color menu on right-click instead of showing the native context menu. */
const handleContextMenu = (event: MouseEvent) => {
  event.preventDefault()
  isColorMenuOpen.value = true
}

/** Cancels any pending long-press timer. */
const clearLongPressTimer = () => {
  if (longPressTimeout) {
    clearTimeout(longPressTimeout)
    longPressTimeout = null
  }
}

/** Starts tracking a touch and schedules the long-press to open the color menu. */
const handleTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  touchStart = { x: touch.clientX, y: touch.clientY }
  longPressFired = false

  longPressTimeout = setTimeout(() => {
    longPressFired = true
    isColorMenuOpen.value = true
    navigator.vibrate?.(10)
  }, LONG_PRESS_DURATION_MS)
}

/** Cancels the long-press if the touch moves too far (treated as a scroll, not a hold). */
const handleTouchMove = (event: TouchEvent) => {
  if (!touchStart) return
  const touch = event.touches[0]
  const distance = Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y)
  if (distance > LONG_PRESS_MOVE_THRESHOLD_PX) {
    clearLongPressTimer()
  }
}

/** Ends the touch, clearing any pending timer and suppressing the trailing click if a long-press already fired. */
const handleTouchEnd = () => {
  clearLongPressTimer()
  if (longPressFired) {
    suppressNextClick = true
    longPressFired = false
  }
  touchStart = null
}

onBeforeUnmount(clearLongPressTimer)
</script>

<template>
  <!-- The resolved light/dark mode is only known in the browser, so render a placeholder on
       the server (and until hydration) instead of a button showing the wrong icon. -->
  <ClientOnly>
    <div ref="container" class="relative">
      <button
        :class="
          cn(
            'relative w-11 h-11 rounded-xl transition-all duration-200',
            'border border-gray-300 dark:border-gray-700',
            'bg-gray-100 dark:bg-gray-900',
            'hover:bg-gray-200 dark:hover:bg-gray-700',
            'hover:border-gray-400 dark:hover:border-gray-600',
            'active:scale-95',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
            'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black',
            'flex items-center justify-center',
            'cursor-pointer shadow-sm hover:shadow-md'
          )
        "
        :aria-label="`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode. Right-click or long-press to change accent color.`"
        @click="handleToggle"
        @contextmenu="handleContextMenu"
        @touchstart.passive="handleTouchStart"
        @touchmove.passive="handleTouchMove"
        @touchend="handleTouchEnd"
        @touchcancel="handleTouchEnd"
      >
        <AnimatePresence mode="wait" :initial="false">
          <motion.div
            :key="resolvedTheme"
            :initial="{ rotate: -90, opacity: 0, scale: 0.6 }"
            :animate="{ rotate: 0, opacity: 1, scale: 1 }"
            :exit="{ rotate: 90, opacity: 0, scale: 0.6 }"
            :transition="{ type: 'spring', stiffness: 500, damping: 25, mass: 0.5 }"
            class="absolute pointer-events-none"
          >
            <FaSun v-if="resolvedTheme === 'dark'" class="w-5 h-5 text-yellow-500" />
            <FaMoon v-else class="w-5 h-5 text-gray-600" />
          </motion.div>
        </AnimatePresence>
      </button>

      <!-- Small caret trigger: keyboard/click-accessible equivalent of right-click/long-press -->
      <button
        type="button"
        aria-label="Choose accent color"
        aria-haspopup="true"
        :aria-expanded="isColorMenuOpen"
        :class="
          cn(
            'absolute -bottom-1 -right-1 w-4 h-4 rounded-full transition-all duration-200',
            'bg-white dark:bg-gray-900',
            'border border-gray-300 dark:border-gray-600',
            'hover:scale-125 hover:border-accent-500 dark:hover:border-accent-400',
            'active:scale-90',
            'flex items-center justify-center cursor-pointer',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500'
          )
        "
        @click="isColorMenuOpen = !isColorMenuOpen"
      >
        <motion.div
          :animate="{ rotate: isColorMenuOpen ? -180 : 0 }"
          :transition="{ duration: 0.2 }"
        >
          <FaChevronDown class="w-1.5 h-1.5 text-gray-500 dark:text-gray-400" />
        </motion.div>
      </button>

      <ThemeColorMenu
        :is-open="isColorMenuOpen"
        :active-theme="accentTheme"
        @select="handleColorSelect"
      />
    </div>

    <template #fallback>
      <div
        :class="
          cn(
            'w-11 h-11 rounded-xl border border-gray-300 dark:border-gray-700',
            'bg-gray-100 dark:bg-gray-800 animate-pulse'
          )
        "
      />
    </template>
  </ClientOnly>
</template>
