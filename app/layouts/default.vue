<script setup lang="ts">
/**
 * Default layout wrapping every page: renders the page inside the site's <main> container.
 */
</script>

<template>
  <main class="grow container mx-auto px-4 py-6 flex flex-col *:w-full">
    <slot />
  </main>
</template>
