<script setup lang="ts">
import { MAX_PROJECT_TILE_TECH_BADGES, PRESENT } from "@/lib/constants"
import { calculateDuration, cn, formatDateRange, formatDuration } from "@/lib/utils"
import FaCalendarAlt from "~icons/fa-solid/calendar-alt"

/**
 * A project tile with a link, image, title, dates, duration, and tech stack.
 */
const props = withDefaults(
  defineProps<{
    /** The project's URL slug; the tile links to `/projects/{slug}`. */
    slug: string
    /** The project name, shown as the tile's heading. */
    title: string
    /** Path or URL of the cover image shown at the top of the tile. */
    image: string
    /** Short summary shown under the title, clamped to two lines. */
    description?: string
    /** Technologies shown as badges, capped at `MAX_PROJECT_TILE_TECH_BADGES` plus a "+ N more" badge. */
    techStack?: string[]
    /** Project start date; the date range and duration only show when both dates are set. */
    startDate?: string
    /** Project end date, or `PRESENT` for ongoing projects. */
    endDate?: string
    /** Loads the cover image eagerly with high priority; set it for the first, above-the-fold tile. */
    priority?: boolean
    /** The title's heading level: 2 directly under the page `<h1>`, 3 (default) under a section `<h2>`. */
    headingLevel?: 2 | 3
  }>(),
  {
    description: undefined,
    techStack: undefined,
    startDate: undefined,
    endDate: undefined,
    priority: false,
    headingLevel: 3,
  }
)

/**
 * Formats a project's dates in a friendly way, e.g., "Jan – Jun 2023". Only "YYYY-MM" dates can
 * be reformatted, so any other format is displayed as a plain range instead.
 * @param start - the start date string.
 * @param end - the end date string or "Present".
 */
function formatProjectDates(start: string, end: string) {
  const isYearMonth = (date: string) => /^\d{4}-\d{2}$/.test(date)

  return isYearMonth(start) && (isYearMonth(end) || end === PRESENT)
    ? formatDuration(start, end)
    : formatDateRange(start, end)
}

const heading = computed(() => (props.headingLevel === 2 ? "h2" : "h3"))
// The card is one big link: name it after the title alone, not every piece of text inside it
const titleId = computed(() => `project-card-title-${props.slug}`)

const visibleTechStack = computed(() =>
  (props.techStack ?? []).slice(0, MAX_PROJECT_TILE_TECH_BADGES)
)
const remainingCount = computed(() => (props.techStack?.length ?? 0) - MAX_PROJECT_TILE_TECH_BADGES)
</script>

<template>
  <NuxtLink
    :to="`/projects/${slug}`"
    :aria-labelledby="titleId"
    :class="
      cn(
        'block h-full rounded-xl',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
        'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
      )
    "
  >
    <AnimatedCard
      :class="
        cn(
          'group relative overflow-hidden rounded-xl h-full flex flex-col',
          'border border-gray-300 dark:border-gray-700',
          'bg-white dark:bg-gray-900',
          'shadow-sm hover:shadow-2xl hover:shadow-accent-500/20',
          'hover:border-accent-500 dark:hover:border-accent-500',
          'transition-[border-color,box-shadow] duration-200'
        )
      "
    >
      <!-- Image Container -->
      <div class="relative w-full h-48 overflow-hidden bg-gray-100 dark:bg-gray-900">
        <!-- Decorative: the title is right below, so naming the image would only repeat it -->
        <NuxtPicture
          :src="image"
          sizes="xs:100vw md:50vw xl:33vw"
          :loading="priority ? 'eager' : 'lazy'"
          :preload="priority ? { fetchPriority: 'high' } : false"
          :img-attrs="{
            alt: '',
            decoding: 'async',
            fetchpriority: priority ? 'high' : undefined,
            class: 'absolute inset-0 h-full w-full object-cover',
          }"
        />
      </div>

      <!-- Title, Description, and Metadata -->
      <div
        :class="
          cn(
            'flex-1 p-4',
            'bg-linear-to-b from-white to-gray-50/70',
            'dark:from-gray-900 dark:to-gray-900/65',
            'flex flex-col gap-3'
          )
        "
      >
        <div class="flex flex-col gap-2">
          <component
            :is="heading"
            :id="titleId"
            :class="
              cn(
                'text-lg font-bold text-gray-900 dark:text-white',
                'group-hover:text-accent-600 dark:group-hover:text-accent-400',
                'transition-colors duration-200 text-center'
              )
            "
          >
            {{ title }}
          </component>
          <p
            v-if="description"
            class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed text-center"
          >
            {{ description }}
          </p>
        </div>

        <!-- Date Range and Duration -->
        <div
          v-if="startDate && endDate"
          class="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400"
        >
          <FaCalendarAlt class="w-3 h-3" />
          <span>{{ formatProjectDates(startDate, endDate) }}</span>
          <span>·</span>
          <span>{{ calculateDuration(startDate, endDate) }}</span>
        </div>

        <!-- Tech Stack -->
        <div v-if="visibleTechStack.length > 0" class="flex flex-wrap justify-center gap-2">
          <TechBadge
            v-for="techName in visibleTechStack"
            :key="techName"
            :tech-name="techName"
            variant="small"
          />
          <div
            v-if="remainingCount > 0"
            :class="
              cn(
                'flex items-center bg-gray-200 dark:bg-gray-700 rounded-full',
                'gap-1.5 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-300'
              )
            "
          >
            + {{ remainingCount }} more
          </div>
        </div>
      </div>
    </AnimatedCard>
  </NuxtLink>
</template>
