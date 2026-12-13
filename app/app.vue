<script setup lang="ts">
/**
 * Root component that wraps the entire application. Sets the site-wide <head> defaults and
 * renders the active layout (app/layouts/default.vue) around the current page.
 */
useSiteSeoDefaults()
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
