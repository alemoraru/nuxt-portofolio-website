<script setup lang="ts">
/**
 * Renders `<code>` elements from Markdown content. Code inside a fenced code block carries its
 * highlighting classes (`hljs language-*`) and is shown as-is, laid out by `ProsePre`; any other
 * code is inline, and gets a subtle pill background.
 */
defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const isBlockCode = computed(() => Boolean(attrs.class))
</script>

<template>
  <code v-if="isBlockCode" v-bind="attrs" class="block"><slot /></code>
  <code
    v-else
    v-bind="attrs"
    class="bg-gray-100 text-sm px-1.5 py-0.5 rounded-md font-mono text-gray-800 dark:bg-gray-800 dark:text-gray-100"
    ><slot
  /></code>
</template>
