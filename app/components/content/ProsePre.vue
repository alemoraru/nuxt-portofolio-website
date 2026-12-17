<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { cn } from "@/lib/utils"
import FaCheck from "~icons/fa6-solid/check"
import FaClipboard from "~icons/fa6-solid/clipboard"

/**
 * Code block from Markdown content: a header with the block's language and a copy-to-clipboard
 * button, above the horizontally scrollable, syntax-highlighted code.
 */
const props = defineProps<{
  /** The block's raw source code, copied to the clipboard by the copy button. */
  code?: string
  /** The language given after the opening fence (e.g. "bash"); shown as "text" when absent. */
  language?: string | null
}>()

const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | null = null

const languageLabel = computed(() => props.language || "text")

// Copy to clipboard functionality
const handleCopy = async () => {
  await navigator.clipboard.writeText(props.code ?? "")
  copied.value = true
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => (copied.value = false), 2500)
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})

const swap = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { duration: 0.15 },
}
</script>

<template>
  <div
    :class="
      cn(
        'rounded-xl overflow-hidden w-full max-w-full',
        'border border-gray-700/50 bg-[#0d1117]',
        'shadow-lg text-sm'
      )
    "
  >
    <!-- Code Block Header -->
    <div
      :class="
        cn(
          'flex items-center justify-between px-4 py-2.5',
          'bg-gray-800/90 border-b border-gray-700/50',
          'text-gray-100'
        )
      "
    >
      <span class="text-xs font-mono font-semibold uppercase tracking-wider text-gray-300">
        {{ languageLabel }}
      </span>
      <button
        :class="
          cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md cursor-pointer',
            'text-xs font-medium transition-all duration-200',
            'focus-visible:outline-none focus-visible:ring-2',
            'focus-visible:ring-accent-500 focus-visible:ring-offset-2',
            'focus-visible:ring-offset-gray-800',
            'active:scale-95',
            copied
              ? 'text-accent-400 bg-accent-400/10'
              : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
          )
        "
        :aria-label="copied ? 'Copied to clipboard' : 'Copy code to clipboard'"
        @click="handleCopy"
      >
        <AnimatePresence mode="wait" :initial="false">
          <motion.div v-if="copied" key="check" v-bind="swap" class="flex items-center gap-1.5">
            <FaCheck class="w-4 h-4" />
            <span>Copied!</span>
          </motion.div>
          <motion.div v-else key="clipboard" v-bind="swap" class="flex items-center gap-1.5">
            <FaClipboard class="w-4 h-4" />
            <span>Copy</span>
          </motion.div>
        </AnimatePresence>
      </button>
    </div>

    <!-- Scrollable code container -->
    <div class="overflow-x-auto w-full custom-scrollbar">
      <pre class="min-w-full p-0 whitespace-pre"><slot /></pre>
    </div>
  </div>
</template>
