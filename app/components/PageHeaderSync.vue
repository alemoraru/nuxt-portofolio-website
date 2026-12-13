<script setup lang="ts">
/**
 * Publishes the current page's title/subtitle via `usePageHeader()` so the mobile header
 * flip in `AppHeader` can render them. Renders nothing itself. Used by any detail page that
 * wants the mobile header title flip (blog posts, projects, work items).
 */
const props = defineProps<{
  title: string
  subtitle: string
}>()

const { setHeaderInfo } = usePageHeader()

onMounted(() => {
  watch(
    () => ({ title: props.title, subtitle: props.subtitle }),
    info => setHeaderInfo(info),
    { immediate: true }
  )
})

onBeforeUnmount(() => setHeaderInfo(null))
</script>

<template>
  <slot />
</template>
