<script setup lang="ts">
import { motion } from "motion-v"
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/components/home/animations"
import BlogPreview from "@/components/home/BlogPreview.vue"
import ProjectsPreview from "@/components/home/ProjectsPreview.vue"
import QuickFacts from "@/components/home/QuickFacts.vue"
import WorkPreview from "@/components/home/WorkPreview.vue"
import { homeIntroConfig } from "@/data/content"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

/**
 * The main content of the home page: the introduction section, quick facts, and the work
 * experience, projects, and blog posts previews.
 */
defineProps<{
  /** Blog posts to display in the blog preview section. */
  blog: BlogPostProps[]
  /** Work experience to display in the work preview section. */
  work: WorkItemProps[]
  /** Projects to display in the projects preview section. */
  projects: ProjectProps[]
}>()
</script>

<template>
  <section class="px-4 max-w-4xl mx-auto">
    <!-- Intro Section -->
    <motion.div
      initial="hidden"
      while-in-view="visible"
      :variants="fadeUpVariants"
      :in-view-options="{ once: true }"
      class="text-center mt-2"
    >
      <h1 class="text-3xl sm:text-4xl font-bold mb-4 text-gray-900 dark:text-gray-100">
        Hi, I'm {{ homeIntroConfig.shortName || homeIntroConfig.name }}{{ " " }}
        <motion.span
          :initial="{ rotate: 0 }"
          :animate="{ rotate: [0, 14, -8, 14, -4, 10, 0] }"
          :transition="{ duration: 1.5, delay: 0.5, ease: 'easeInOut' }"
          class="inline-block"
        >
          👋
        </motion.span>
      </h1>

      <motion.div
        initial="hidden"
        while-in-view="visible"
        :variants="staggerContainerVariants"
        :in-view-options="{ once: true }"
        class="space-y-4 max-w-3xl mx-auto mb-8"
      >
        <motion.p
          v-for="(paragraph, index) in homeIntroConfig.introParagraphs"
          :key="index"
          :variants="staggerItemVariants"
          class="text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-300 text-left"
        >
          {{ paragraph }}
        </motion.p>
      </motion.div>
    </motion.div>

    <QuickFacts />
    <WorkPreview :work="work" />
    <ProjectsPreview :projects="projects" />
    <BlogPreview :blog="blog" />
  </section>
</template>
