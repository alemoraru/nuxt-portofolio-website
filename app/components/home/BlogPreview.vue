<script setup lang="ts">
import { motion } from "motion-v"
import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/components/home/animations"
import { homeIntroConfig } from "@/data/content"
import type { BlogPostProps } from "@/lib/types"

/** The most recent blog posts, with a link to the full blog page. */
const props = defineProps<{ blog: BlogPostProps[] }>()

const posts = computed(() =>
  props.blog
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, homeIntroConfig.blogPostsToShow)
)
</script>

<template>
  <motion.div
    initial="hidden"
    while-in-view="visible"
    :variants="fadeUpVariants"
    :in-view-options="{ once: true, margin: '-100px' }"
    class="mt-20 mb-12"
  >
    <ViewAllHeader
      title="Recent Blog Posts"
      page-url="/blog"
      :item-count="blog.length"
      item-label="blog posts"
    />
    <div class="@container">
      <motion.div
        initial="hidden"
        while-in-view="visible"
        :variants="staggerContainerVariants"
        :in-view-options="{ once: true, margin: '-50px' }"
        class="grid gap-4 @[800px]:grid-cols-3"
      >
        <motion.div v-for="post in posts" :key="post.slug" :variants="staggerItemVariants">
          <BlogPost v-bind="post" />
        </motion.div>
      </motion.div>
    </div>
  </motion.div>
</template>
