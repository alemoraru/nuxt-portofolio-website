<script setup lang="ts">
import { motion } from "motion-v"
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/components/home/animations"
import { homeIntroConfig } from "@/data/content"
import { sortProjects } from "@/lib/utils"
import type { ProjectProps } from "@/lib/types"

/** The most recent projects, with a link to the full projects page. */
const props = defineProps<{ projects: ProjectProps[] }>()

const items = computed(() =>
  sortProjects(props.projects, "newest").slice(0, homeIntroConfig.projectsToShow)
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
      title="Recent Projects"
      page-url="/projects"
      :item-count="projects.length"
      item-label="projects"
    />
    <motion.div
      initial="hidden"
      while-in-view="visible"
      :variants="staggerContainerVariants"
      :in-view-options="{ once: true, margin: '-50px' }"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6"
    >
      <motion.div v-for="(proj, index) in items" :key="proj.slug" :variants="staggerItemVariants">
        <ProjectTile v-bind="proj" :priority="index === 0" />
      </motion.div>
    </motion.div>
  </motion.div>
</template>
