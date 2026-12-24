<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { homeIntroConfig, paginationConfig } from "@/data/content"
import { filterWorkItems, paginateItems, sortWorkItems } from "@/lib/utils"
import FaFrown from "~icons/fa-solid/frown"

/**
 * The main page for browsing work experience, accessed at the "/work" URL. Its state lives in
 * the URL: `page`, `sort` ("newest", the default, or "oldest") and `company` (comma-separated).
 */
const BASE_URL = "/work"
const ALLOWED_SORTS = ["newest", "oldest"] as const
type SortOrder = (typeof ALLOWED_SORTS)[number]

const { data: work } = await useWorkItems()
const { route, currentPage, updateQuery } = useListQuery(BASE_URL)

// An invalid sort order is rewritten to the default one in the URL.
const sortParam = firstQueryValue(route.query.sort)
if (sortParam && !(ALLOWED_SORTS as readonly string[]).includes(sortParam)) {
  const companies = listQueryValues(route.query.company)
  const query = {
    ...route.query,
    sort: "newest",
    ...(companies.length > 0 && { company: companies.join(",") }),
  }
  await navigateTo({ path: BASE_URL, query }, { redirectCode: 307, replace: true })
}

const sortOrder = computed<SortOrder>(() =>
  firstQueryValue(route.query.sort) === "oldest" ? "oldest" : "newest"
)

const selectedCompanies = computed(() => listQueryValues(route.query.company))

// Unique companies (with their role counts) for the filter dropdown
const uniqueCompanies = computed(() => {
  const companyCounts: Record<string, number> = {}
  work.value.forEach(item => {
    companyCounts[item.company] = (companyCounts[item.company] || 0) + 1
  })
  return Object.entries(companyCounts)
    .map(([company, count]) => ({ name: company, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
})

// Filter and sort work items, then take the current page's
const filteredWorkItems = computed(() =>
  sortWorkItems(filterWorkItems(work.value, selectedCompanies.value), sortOrder.value)
)
const pagination = computed(() =>
  paginateItems(filteredWorkItems.value, currentPage.value, paginationConfig.workItemsPerPage)
)
const isOutOfBounds = computed(
  () =>
    currentPage.value < 1 ||
    (pagination.value.totalPages > 0 && currentPage.value > pagination.value.totalPages)
)

// Draft state for company selection: ticks only take effect once applied
const companyDrafts = ref<string[]>([...selectedCompanies.value])
watch(selectedCompanies, companies => (companyDrafts.value = [...companies]))

const handleToggleCompany = (company: string) => {
  companyDrafts.value = companyDrafts.value.includes(company)
    ? companyDrafts.value.filter(c => c !== company)
    : [...companyDrafts.value, company]
}

const applyCompanies = (companies: string[]) =>
  updateQuery({ company: companies.length > 0 ? companies.join(",") : undefined })

const handleApplyFilters = () => applyCompanies(companyDrafts.value)

const handleClearFilters = () => {
  companyDrafts.value = []
  return applyCompanies([])
}

const handleRemoveCompany = (company: string) => {
  // Remove the company from the drafts and apply immediately
  companyDrafts.value = companyDrafts.value.filter(c => c !== company)
  return applyCompanies(companyDrafts.value)
}

const handleSortChange = (order: SortOrder) => updateQuery({ sort: order })

useListPageSeo(
  BASE_URL,
  `Work | ${homeIntroConfig.name}`,
  "Explore my professional work experience and career journey.",
  currentPage
)
useOgImage("/work/opengraph-image", "Work Experience")
</script>

<template>
  <PageNotFound
    v-if="isOutOfBounds"
    heading="Work page not found"
    description="The page you requested does not exist. Please return to the first page of work experience."
    back-href="/work"
    back-label="Back to /work"
  />
  <section v-else class="px-4 max-w-4xl mx-auto flex flex-col flex-1">
    <!-- No visible page title in this design (the nav marks the section), so give assistive tech one -->
    <h1 class="sr-only">Work</h1>
    <FilterToolbar :result-count="filteredWorkItems.length" result-label="role">
      <template #filter>
        <FilterDropdown
          :items="uniqueCompanies"
          :selected-items="companyDrafts"
          :applied-count="selectedCompanies.length"
          label="Company"
          @toggle="handleToggleCompany"
          @apply="handleApplyFilters"
          @clear="handleClearFilters"
          @dismiss="companyDrafts = [...selectedCompanies]"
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
      :filters="selectedCompanies"
      clearable
      @remove="handleRemoveCompany"
      @clear-all="handleClearFilters"
    />

    <!-- Work Items List or No Results Message -->
    <AnimatePresence mode="wait">
      <motion.div
        v-if="filteredWorkItems.length > 0"
        key="work-items"
        class="space-y-6 grid"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
      >
        <WorkItem
          v-for="item in pagination.items"
          :key="item.slug"
          v-bind="item"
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
        <p class="text-lg md:text-xl lg:text-2xl font-semibold">No work items found</p>
        <p class="text-sm md:text-base lg:text-lg mt-2 max-w-2xl">
          The combination of selected company filters didn't match any work items. Try changing or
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
