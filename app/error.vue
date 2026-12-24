<script setup lang="ts">
import { motion } from "motion-v"
import { cn } from "@/lib/utils"
import type { NuxtError } from "#app"

/**
 * Error page, shown inside the default layout. A missing page (404) gets a playful
 * "page not found" message; any other error gets a short generic one. Both link back home.
 */
const props = defineProps<{ error: NuxtError }>()

const isNotFound = computed(() => props.error.statusCode === 404)

const funLines = [
  'echo "Oops! This page is 404 not found-ish"',
  'echo "404: This is not the page you are looking for!"',
  'echo "cd /dev/null # Page not found"',
  'echo "cat ~/nowhere # No such file or directory"',
  'echo "git checkout --the-missing-page"',
  'echo "rm -rf ./this-page # Already gone!"',
  'echo "curl -I /404 | grep not-found"',
  'echo "find . -name missing-page # 0 results"',
  'echo "ls ~/404 # Not found"',
  'echo "exit 404 # Page not found-ish"',
  'echo "// TODO: Implement this page"',
  'echo "¯\\_(ツ)_/¯ # 404 not found"',
]

const line = ref(funLines[0])

onMounted(() => {
  line.value = funLines[Math.floor(Math.random() * funLines.length)]
})

// The layout applies the site-wide defaults (including `robots: index, follow`) after this
// page, so give its `noindex` priority over them.
useSeoMeta({ robots: "noindex" }, { tagPriority: "high" })
</script>

<template>
  <NuxtLayout>
    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <motion.div
        :initial="{ scale: 0.5, opacity: 0 }"
        :animate="{ scale: 1, opacity: 1 }"
        :transition="{ type: 'spring', stiffness: 200, damping: 20, duration: 0.6 }"
        class="text-6xl md:text-8xl font-extrabold text-accent-600 dark:text-accent-500 mb-4 select-none"
      >
        {{ error.statusCode }}
      </motion.div>

      <motion.h1
        :initial="{ y: 20, opacity: 0 }"
        :animate="{ y: 0, opacity: 1 }"
        :transition="{ delay: 0.2, duration: 0.4 }"
        class="text-xl md:text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100"
      >
        {{ isNotFound ? "Page Not Found" : "Something Went Wrong" }}
      </motion.h1>

      <motion.div
        :initial="{ y: 20, opacity: 0 }"
        :animate="{ y: 0, opacity: 1 }"
        :transition="{ delay: 0.3, duration: 0.4 }"
        :class="
          cn(
            'mb-8 px-4 py-3 rounded-xl',
            'border border-gray-300 dark:border-gray-700',
            'bg-gray-50 dark:bg-gray-900',
            'shadow-sm'
          )
        "
      >
        <span
          class="inline-block font-mono text-sm md:text-base text-accent-600 dark:text-accent-400"
        >
          $ {{ isNotFound ? line : `echo "${error.statusMessage || "Unexpected error"}"` }}
        </span>
      </motion.div>

      <motion.div
        :initial="{ y: 20, opacity: 0 }"
        :animate="{ y: 0, opacity: 1 }"
        :transition="{ delay: 0.4, duration: 0.4 }"
      >
        <NuxtLink
          to="/"
          :class="
            cn(
              'group inline-flex items-center gap-2 px-6 py-2 rounded-xl',
              'bg-accent-600 dark:bg-accent-500 text-white font-semibold',
              'hover:bg-accent-700 dark:hover:bg-accent-600',
              'transition-all duration-200 shadow-md hover:shadow-lg',
              'active:scale-95',
              'focus-visible:outline-none focus-visible:ring-2',
              'focus-visible:ring-accent-500 focus-visible:ring-offset-2',
              'dark:focus-visible:ring-offset-black'
            )
          "
          @click.prevent="clearError({ redirect: '/' })"
        >
          <span>Go Home</span>
          <motion.span
            :initial="{ x: 0 }"
            :animate="{ x: 0 }"
            :while-hover="{ x: 4 }"
            :transition="{ type: 'spring', stiffness: 400, damping: 20 }"
            class="text-lg"
          >
            →
          </motion.span>
        </NuxtLink>
      </motion.div>
    </div>
  </NuxtLayout>
</template>
