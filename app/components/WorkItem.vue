<script setup lang="ts">
import { calculateDuration, cn, formatDateRange } from "@/lib/utils"
import FaCalendarAlt from "~icons/fa-solid/calendar-alt"
import FaMapMarkerAlt from "~icons/fa-solid/map-marker-alt"
import type { WorkItemProps } from "@/lib/types"

/**
 * A work item card with a link, title, company, start and end dates, description, and locations.
 */
const props = withDefaults(
  defineProps<
    WorkItemProps & {
      /** The title's heading level: 2 directly under the page `<h1>`, 3 (default) under a section `<h2>`. */
      headingLevel?: 2 | 3
    }
  >(),
  { headingLevel: 3, logoUrl: undefined, companyUrl: undefined, techStack: undefined }
)

const heading = computed(() => (props.headingLevel === 2 ? "h2" : "h3"))
// The card is one big link: name it after the title alone, not every piece of text inside it
const titleId = computed(() => `work-card-title-${props.slug}`)
</script>

<template>
  <NuxtLink
    :to="`/work/${slug}`"
    :aria-labelledby="titleId"
    :class="
      cn(
        'block group rounded-xl',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
        'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
      )
    "
  >
    <AnimatedCard
      :class="
        cn(
          'border border-gray-300 dark:border-gray-700 rounded-xl p-4 shadow-sm',
          'hover:border-accent-500 transition-colors duration-200 cursor-pointer',
          'bg-gray-100 dark:bg-gray-900',
          'hover:bg-gray-200 dark:hover:bg-gray-800'
        )
      "
    >
      <div class="flex items-center">
        <!-- Company Logo -->
        <div v-if="logoUrl" class="mr-4 flex items-center">
          <!-- Decorative: the company name is in the title right next to it -->
          <NuxtPicture
            :src="logoUrl"
            width="25"
            height="25"
            sizes="xs:25px"
            loading="lazy"
            :img-attrs="{ alt: '', class: 'rounded-sm h-[25px] w-auto' }"
          />
        </div>
        <component
          :is="heading"
          :id="titleId"
          class="text-xl font-semibold group-hover:text-accent-500 transition"
        >
          {{ title }} @ {{ company }}
        </component>
      </div>

      <!-- Duration and Locations -->
      <div class="mt-2 text-gray-500 flex flex-col sm:flex-row sm:items-center">
        <div class="flex items-center gap-2">
          <FaCalendarAlt class="w-4 h-4" />
          <span>{{ formatDateRange(start, end) }}</span>
          <span>·</span>
          <span>{{ calculateDuration(start, end) }}</span>
        </div>
        <div
          v-if="locations && locations.length > 0"
          class="flex items-center mt-1 sm:mt-0 sm:ml-2"
        >
          <span class="hidden sm:inline mx-2">|</span>
          <FaMapMarkerAlt class="w-4 h-4 mr-1" />
          <span>{{ locations.join(", ") }}</span>
        </div>
      </div>

      <p class="mt-2 text-gray-700 dark:text-gray-300">{{ description }}</p>
    </AnimatedCard>
  </NuxtLink>
</template>
