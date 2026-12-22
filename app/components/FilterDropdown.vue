<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v"
import { cn } from "@/lib/utils"
import FaCheck from "~icons/fa-solid/check"
import FaChevronDown from "~icons/fa-solid/chevron-down"
import FaTag from "~icons/fa-solid/tag"

/**
 * A dropdown for filtering items: users can search for and tick multiple items, then apply or
 * clear the filters.
 */
const props = defineProps<{
  items: { name: string; count: number }[]
  /** The items ticked in the panel, which only take effect once applied. */
  selectedItems: string[]
  /** How many filters are currently applied, shown as a badge on the button. */
  appliedCount: number
  label: string
}>()

const emit = defineEmits<{
  /** An item was ticked or unticked. */
  toggle: [item: string]
  /** The ticked items should be applied. */
  apply: []
  /** Every filter should be cleared. */
  clear: []
  /** The panel closed without applying, so unapplied ticks can be discarded. */
  dismiss: []
}>()

const isDropdownOpen = ref(false)
const query = ref("")
const dropdownRef = useTemplateRef<HTMLDivElement>("dropdown")

const closeDropdown = () => {
  isDropdownOpen.value = false
  query.value = ""
}

const handleDismiss = () => {
  closeDropdown()
  emit("dismiss")
}

useClickOutside(dropdownRef, handleDismiss, { enabled: isDropdownOpen })

// Close the dropdown when filters are applied
const handleApply = () => {
  emit("apply")
  closeDropdown()
}

const visibleItems = computed(() =>
  props.items.filter(({ name }) => name.toLowerCase().includes(query.value.trim().toLowerCase()))
)
</script>

<template>
  <div ref="dropdown" class="relative">
    <button
      type="button"
      :aria-expanded="isDropdownOpen"
      :class="
        cn(
          'relative cursor-pointer inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border',
          'text-sm font-medium text-gray-800 dark:text-gray-200',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          'hover:border-gray-400 dark:hover:border-gray-600',
          'transition-colors duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
          'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black',
          isDropdownOpen
            ? 'bg-gray-100 dark:bg-gray-800 border-gray-400 dark:border-gray-600'
            : 'border-gray-300 dark:border-gray-700'
        )
      "
      @click="isDropdownOpen ? handleDismiss() : (isDropdownOpen = true)"
    >
      <FaTag aria-hidden="true" class="w-3.5 h-3.5" />
      <span class="truncate">{{ label }}</span>
      <FaChevronDown
        aria-hidden="true"
        :class="cn('w-3 h-3 transition-transform duration-200', isDropdownOpen && 'rotate-180')"
      />
      <span
        v-if="appliedCount > 0"
        :class="
          cn(
            'absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full',
            'inline-flex items-center justify-center',
            'bg-accent-600 dark:bg-accent-500 text-white text-xs font-bold',
            'shadow-md border border-white dark:border-black'
          )
        "
        :title="`${appliedCount} applied`"
      >
        {{ appliedCount }}
      </span>
    </button>

    <AnimatePresence>
      <motion.div
        v-if="isDropdownOpen"
        :initial="{ opacity: 0, scale: 0.95, y: -10 }"
        :animate="{ opacity: 1, scale: 1, y: 0 }"
        :exit="{ opacity: 0, scale: 0.95, y: -10 }"
        :transition="{ duration: 0.15, ease: 'easeOut' }"
        :class="
          cn(
            'origin-top-left absolute z-10 mt-2 w-80 max-w-[calc(100vw-4rem)] overflow-hidden',
            'bg-white dark:bg-gray-800',
            'border border-gray-300 dark:border-gray-700',
            'rounded-xl shadow-xl'
          )
        "
      >
        <div class="relative">
          <input
            v-model="query"
            type="text"
            :placeholder="`Search ${label.toLowerCase()}`"
            :aria-label="`Search ${label.toLowerCase()}`"
            :class="
              cn(
                'peer block w-full h-11 px-3.5 bg-transparent',
                'border-b border-gray-300 dark:border-gray-700',
                'text-base sm:text-sm text-gray-800 dark:text-gray-200',
                'placeholder:text-gray-500 dark:placeholder:text-gray-400',
                'focus:outline-none'
              )
            "
          />
          <!-- Accent underline that grows from the center outwards while focused -->
          <span
            :class="
              cn(
                'absolute bottom-0 inset-x-0 h-0.5 bg-accent-500 pointer-events-none',
                'scale-x-0 peer-focus:scale-x-100 origin-center',
                'transition-transform duration-300 ease-out motion-reduce:transition-none'
              )
            "
            aria-hidden="true"
          />
        </div>

        <div class="max-h-64 overflow-y-auto p-1.5 custom-scrollbar">
          <p
            v-if="visibleItems.length === 0"
            class="px-2 py-2 text-sm text-gray-600 dark:text-gray-400"
          >
            No matches
          </p>
          <label
            v-for="{ name, count } in visibleItems"
            :key="name"
            :class="
              cn(
                'flex items-center gap-2.5 min-h-9 px-2 cursor-pointer group',
                'rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/50',
                'transition-colors duration-200'
              )
            "
          >
            <span class="relative inline-block w-[18px] h-[18px] shrink-0">
              <input
                type="checkbox"
                :checked="selectedItems.includes(name)"
                class="peer absolute opacity-0 w-full h-full z-10 cursor-pointer"
                @change="emit('toggle', name)"
              />
              <span
                :class="
                  cn(
                    'block w-full h-full rounded border border-gray-400 dark:border-gray-500',
                    'peer-checked:bg-accent-600 peer-checked:border-accent-600',
                    'peer-focus-visible:ring-2 peer-focus-visible:ring-accent-500 peer-focus-visible:ring-offset-1',
                    'transition-all duration-200'
                  )
                "
              />
              <FaCheck
                aria-hidden="true"
                class="absolute top-0 left-0 w-full h-full p-1 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200 pointer-events-none"
              />
            </span>
            <span
              class="text-gray-800 dark:text-gray-200 text-sm font-medium group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors"
            >
              {{ name }}
            </span>
            <span class="ml-auto text-xs text-gray-600 dark:text-gray-400">{{ count }}</span>
          </label>
        </div>

        <div
          class="flex justify-between items-center p-2 border-t border-gray-300 dark:border-gray-700"
        >
          <button
            type="button"
            :class="
              cn(
                'h-9 px-2 rounded-xl cursor-pointer',
                'text-sm font-medium text-gray-600 dark:text-gray-300',
                'hover:text-gray-900 dark:hover:text-white hover:underline',
                'transition-colors duration-200',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800'
              )
            "
            title="Clear filters"
            @click="emit('clear')"
          >
            Clear
          </button>
          <button
            type="button"
            :class="
              cn(
                'h-9 px-4 rounded-xl cursor-pointer text-sm font-semibold',
                'bg-accent-600 dark:bg-accent-500 text-white',
                'hover:bg-accent-700 dark:hover:bg-accent-600',
                'transition-colors duration-200',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800'
              )
            "
            @click="handleApply"
          >
            Apply
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
</template>
