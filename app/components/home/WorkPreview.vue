<script setup lang="ts">
import { motion } from "motion-v"
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/components/home/animations"
import { homeIntroConfig } from "@/data/content"
import { sortWorkItems } from "@/lib/utils"
import type { WorkItemProps } from "@/lib/types"

/** The most recent roles, with a link to the full work page. */
const props = defineProps<{ work: WorkItemProps[] }>()

const items = computed(() =>
  sortWorkItems(props.work, "newest").slice(0, homeIntroConfig.workItemsToShow)
)
</script>

<template>
  <motion.div
    initial="hidden"
    while-in-view="visible"
    :variants="fadeUpVariants"
    :in-view-options="{ once: true, margin: '-100px' }"
    class="mt-20"
  >
    <ViewAllHeader
      title="Work Experience"
      page-url="/work"
      :item-count="work.length"
      item-label="roles"
    />
    <motion.div
      initial="hidden"
      while-in-view="visible"
      :variants="staggerContainerVariants"
      :in-view-options="{ once: true, margin: '-50px' }"
      class="grid gap-4"
    >
      <motion.div v-for="job in items" :key="job.slug" :variants="staggerItemVariants">
        <WorkItem v-bind="job" />
      </motion.div>
    </motion.div>
  </motion.div>
</template>
