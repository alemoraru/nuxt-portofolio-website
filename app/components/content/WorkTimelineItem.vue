<script setup lang="ts">
import { motion } from "motion-v"
import { PRESENT } from "@/lib/constants"
import { cn, formatDuration } from "@/lib/utils"
import FaCalendarAlt from "~icons/fa-solid/calendar-alt"
import FaMapMarkerAlt from "~icons/fa-solid/map-marker-alt"

/**
 * A single item in the work history timeline, i.e., a single role within a company, used in
 * work item content as `:::work-timeline-item{title="..." duration="..." location="..."}` with
 * the role's details (e.g. a bulleted list of responsibilities) as its content.
 * Its marker and content rise into view together as the reader scrolls to them, and a role that
 * is still ongoing gets a bright marker and a "Current" tag.
 */
const props = defineProps<{
  /** The title of the role. */
  title: string
  /** The duration of the role, e.g., "02/2025 - Present". */
  duration: string
  /** The location of the role, e.g., "New York, NY". */
  location: string
}>()

/**
 * Formats a role's "MM/YYYY - MM/YYYY" duration the same way as the rest of the site.
 * Durations in any other format are displayed as written.
 * @param duration the duration of the role, e.g., "02/2025 - Present"
 * @returns the formatted duration, e.g., "Feb 2025 – Present"
 */
function formatRoleDuration(duration: string) {
  const [start, end] = duration
    .split(" - ")
    .map(date => date.replace(/^(\d{2})\/(\d{4})$/, "$2-$1"))
  const isMonthYear = (date?: string) => /^\d{4}-\d{2}$/.test(date ?? "")

  return isMonthYear(start) && (isMonthYear(end) || end === PRESENT)
    ? formatDuration(start, end)
    : duration
}

const isCurrent = computed(() => props.duration.endsWith(PRESENT))
</script>

<template>
  <motion.div
    role="listitem"
    :initial="{ opacity: 0, y: 50 }"
    :while-in-view="{ opacity: 1, y: 0 }"
    :in-view-options="{ once: true, amount: 0.1 }"
    :transition="{ duration: 0.5, ease: 'easeOut' }"
    class="relative pb-9 last:pb-0 pl-9"
  >
    <!-- Faded colors are mixed with the background so the line doesn't show through the marker -->
    <span
      :class="
        cn(
          'absolute left-0 top-1.5 size-3.5 rounded-full border-2',
          isCurrent
            ? 'bg-accent-500 border-accent-500 ring-4 ring-accent-500/20'
            : cn(
                'bg-[color-mix(in_srgb,var(--accent-500)_25%,var(--background))]',
                'border-[color-mix(in_srgb,var(--accent-500)_50%,var(--background))]'
              )
        )
      "
      aria-hidden="true"
    />

    <h3 class="mt-0 mb-1.5 text-lg sm:text-xl font-semibold leading-snug">
      {{ title }}
      <span
        v-if="isCurrent"
        :class="
          cn(
            'inline-block ml-2 px-2 py-px rounded-full align-[2px] text-xs font-medium',
            'bg-accent-500/15 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400'
          )
        "
      >
        Current
      </span>
    </h3>
    <div
      class="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-gray-600 dark:text-gray-400"
    >
      <span class="flex items-center gap-1.5">
        <FaCalendarAlt class="w-3.5 h-3.5 shrink-0" />
        <span>{{ formatRoleDuration(duration) }}</span>
      </span>
      <span class="flex items-center gap-1.5">
        <FaMapMarkerAlt class="w-3.5 h-3.5 shrink-0" />
        <span>{{ location }}</span>
      </span>
    </div>
    <div class="text-gray-700 dark:text-gray-300 text-sm sm:text-base"><slot /></div>
  </motion.div>
</template>
