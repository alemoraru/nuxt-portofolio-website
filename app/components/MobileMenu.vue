<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { navItems } from "@/lib/constants"
import { cn } from "@/lib/utils"

/**
 * MobileMenu component that displays a collapsible menu for mobile devices.
 * Its open state is bound with `v-model:is-open`; it closes itself on outside presses and
 * when a link is followed.
 */
const props = defineProps<{
  /**
   * The button that opens and closes the menu; presses on it don't count as "outside", so the
   * button alone decides whether the menu opens or closes.
   */
  toggleEl?: HTMLElement | null
}>()

/** Whether the menu is open. */
const isOpen = defineModel<boolean>("isOpen", { required: true })

const route = useRoute()
const menuRef = useTemplateRef<{ $el: HTMLElement }>("menu")

const menuEl = computed(() => menuRef.value?.$el ?? null)
const toggleEl = computed(() => props.toggleEl ?? null)

useClickOutside([menuEl, toggleEl], () => (isOpen.value = false), {
  enabled: isOpen,
  closeOnEscape: false,
})

// Prevent scroll when menu is open
const applyBodyOverflow = (open: boolean) => {
  document.body.style.overflow = open ? "hidden" : ""
}
onMounted(() => {
  applyBodyOverflow(isOpen.value)
  watch(isOpen, applyBodyOverflow)
})
onBeforeUnmount(() => {
  document.body.style.overflow = ""
})

const listVariants = {
  open: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  closed: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
}

const itemVariants = {
  open: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
  closed: {
    opacity: 0,
    x: -20,
  },
} as const
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="isOpen"
      ref="menu"
      :initial="{ opacity: 0, height: 0 }"
      :animate="{ opacity: 1, height: 'auto' }"
      :exit="{ opacity: 0, height: 0 }"
      :transition="{ duration: 0.2, ease: 'easeInOut' }"
      class="md:hidden overflow-hidden border-t border-gray-200 dark:border-gray-800 bg-zinc-50/95 dark:bg-black/95 backdrop-blur-md"
    >
      <motion.ul
        class="flex flex-col gap-2 px-4 py-4"
        initial="closed"
        animate="open"
        exit="closed"
        :variants="listVariants"
      >
        <motion.li v-for="({ name, path }, idx) in navItems" :key="name" :variants="itemVariants">
          <NuxtLink
            :to="path"
            :class="
              cn(
                'block w-full px-4 py-3.5 rounded-xl text-base font-medium',
                'transition-all duration-200 border active:scale-98',
                route.path === path
                  ? 'bg-accent-500 dark:bg-accent-600 text-white border-accent-600 dark:border-accent-500 shadow-md'
                  : 'text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800/50'
              )
            "
            @click="isOpen = false"
          >
            <span class="flex items-center gap-2">
              <span
                :class="
                  cn(
                    'font-mono text-xs text-gray-500 dark:text-gray-400 select-none',
                    route.path === path ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'
                  )
                "
              >
                0{{ idx + 1 }}
              </span>
              {{ name }}
            </span>
          </NuxtLink>
        </motion.li>
      </motion.ul>
    </motion.div>
  </AnimatePresence>
</template>
