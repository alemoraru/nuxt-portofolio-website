<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { homeIntroConfig, paginationConfig } from "@/data/content"
import { filterProjects, paginateItems, sortProjects } from "@/lib/utils"
import FaFrown from "~icons/fa-solid/frown"

/**
 * The main page for browsing projects, accessed at the "/projects" URL. Its state lives in the
 * URL: `page`, `sort` ("newest", the default, or "oldest") and `tech` (comma-separated).
 */
const BASE_URL = "/projects"
const ALLOWED_SORTS = ["newest", "oldest"] as const
type SortOrder = (typeof ALLOWED_SORTS)[number]

const { data: projects } = await useProjects()
const { route, currentPage, updateQuery } = useListQuery(BASE_URL)

// An invalid sort order is rewritten to the default one in the URL.
const sortParam = firstQueryValue(route.query.sort)
if (sortParam && !(ALLOWED_SORTS as readonly string[]).includes(sortParam)) {
  const techStack = listQueryValues(route.query.tech)
  const query = {
    ...route.query,
    sort: "newest",
    ...(techStack.length > 0 && { tech: techStack.join(",") }),
  }
  await navigateTo({ path: BASE_URL, query }, { redirectCode: 307, replace: true })
}

const sortOrder = computed<SortOrder>(() =>
  firstQueryValue(route.query.sort) === "oldest" ? "oldest" : "newest"
)

const selectedTechStack = computed(() => listQueryValues(route.query.tech))

// Unique technologies (with their project counts) for the filter dropdown
const uniqueTechStack = computed(() => {
  const techStackCounts: Record<string, number> = {}
  projects.value.forEach(project => {
    ;(project.techStack || []).forEach(tech => {
      techStackCounts[tech] = (techStackCounts[tech] || 0) + 1
    })
  })
  return Object.entries(techStackCounts)
    .map(([tech, count]) => ({ name: tech, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
})

// Filter and sort projects, then take the current page's
const filteredProjects = computed(() =>
  sortProjects(filterProjects(projects.value, selectedTechStack.value), sortOrder.value)
)
const pagination = computed(() =>
  paginateItems(filteredProjects.value, currentPage.value, paginationConfig.projectsPerPage)
)
const isOutOfBounds = computed(
  () =>
    currentPage.value < 1 ||
    (pagination.value.totalPages > 0 && currentPage.value > pagination.value.totalPages)
)

// Draft state for tech stack selection: ticks only take effect once applied
const techDrafts = ref<string[]>([...selectedTechStack.value])
watch(selectedTechStack, techStack => (techDrafts.value = [...techStack]))

const handleToggleTech = (tech: string) => {
  techDrafts.value = techDrafts.value.includes(tech)
    ? techDrafts.value.filter(t => t !== tech)
    : [...techDrafts.value, tech]
}

const applyTechStack = (techStack: string[]) =>
  updateQuery({ tech: techStack.length > 0 ? techStack.join(",") : undefined })

const handleApplyFilters = () => applyTechStack(techDrafts.value)

const handleClearFilters = () => {
  techDrafts.value = []
  return applyTechStack([])
}

const handleRemoveTech = (tech: string) => {
  // Remove the technology from the drafts and apply immediately
  techDrafts.value = techDrafts.value.filter(t => t !== tech)
  return applyTechStack(techDrafts.value)
}

const handleSortChange = (order: SortOrder) => updateQuery({ sort: order })

useListPageSeo(
  BASE_URL,
  `Projects | ${homeIntroConfig.name}`,
  "Browse my portfolio of projects, side projects, and technical work.",
  currentPage
)
useOgImage("/projects/opengraph-image", "Projects")
</script>

<template>
  <PageNotFound
    v-if="isOutOfBounds"
    heading="Projects page not found"
    description="The page you requested does not exist. Please return to the first page of projects."
    back-href="/projects"
    back-label="Back to /projects"
  />
  <section v-else class="px-4 max-w-4xl mx-auto flex flex-col flex-1">
    <!-- No visible page title in this design (the nav marks the section), so give assistive tech one -->
    <h1 class="sr-only">Projects</h1>
    <FilterToolbar :result-count="filteredProjects.length" result-label="project">
      <template #filter>
        <FilterDropdown
          :items="uniqueTechStack"
          :selected-items="techDrafts"
          :applied-count="selectedTechStack.length"
          label="Tech"
          @toggle="handleToggleTech"
          @apply="handleApplyFilters"
          @clear="handleClearFilters"
          @dismiss="techDrafts = [...selectedTechStack]"
        />
      </template>
      <template #sort>
        <SortToggle
          :sort-order="sortOrder"
          :options="[
            { label: 'Newest first', value: 'newest' },
            { label: 'Oldest first', value: 'oldest' },
          ]"
          @change="handleSortChange"
        />
      </template>
    </FilterToolbar>

    <!-- Active Filter Chips -->
    <ActiveFilterChips
      :filters="selectedTechStack"
      clearable
      @remove="handleRemoveTech"
      @clear-all="handleClearFilters"
    />

    <!-- Projects Grid or No Results Message -->
    <AnimatePresence mode="wait">
      <motion.div
        v-if="filteredProjects.length > 0"
        key="projects"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ duration: 0.2 }"
      >
        <ProjectTile
          v-for="(project, index) in pagination.items"
          :key="project.slug"
          v-bind="project"
          :priority="index === 0"
          :heading-level="2"
        />
      </motion.div>
      <motion.div
        v-else
        key="no-results"
        class="flex flex-col items-center text-center text-gray-600 dark:text-gray-300 mt-12 px-4"
        :initial="{ opacity: 0, y: 10 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: 10 }"
        :transition="{ duration: 0.3, ease: 'easeOut' }"
      >
        <FaFrown class="text-4xl md:text-5xl mb-3 text-gray-400 dark:text-gray-500" />
        <p class="text-lg md:text-xl lg:text-2xl font-semibold">No projects found</p>
        <p class="text-sm md:text-base lg:text-lg mt-2 max-w-2xl">
          The combination of selected tech stack filters didn't match any projects. Try changing or
          clearing your filters.
        </p>
      </motion.div>
    </AnimatePresence>

    <!-- Pagination Controls -->
    <PaginationControls
      :current-page="currentPage"
      :total-pages="pagination.totalPages"
      :base-url="BASE_URL"
      :search-params="route.query"
    />
  </section>
</template>
