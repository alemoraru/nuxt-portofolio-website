<script setup lang="ts">
/**
 * Root component that wraps the entire application: renders the active layout
 * (app/layouts/default.vue) around the current page.
 */
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
