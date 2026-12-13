<script setup lang="ts">
import { MotionConfig } from "motion-v"

/**
 * Default layout wrapping every page (and the error page): the header, the page itself inside
 * the site's <main> container, and the footer. Also applies the site-wide <head> defaults and
 * the accent color theme, so they're in place on error pages too.
 *
 * `reduced-motion="user"` follows the visitor's "reduce motion" OS/browser setting: when it is
 * on, every motion component drops its transform and layout animations (slides, scales,
 * rotations, the header flip) while keeping opacity and color fades, which don't trigger
 * motion sickness.
 */
useSiteSeoDefaults()
useAccentThemeSetup()
</script>

<template>
  <MotionConfig reduced-motion="user">
    <AppHeader />
    <main class="grow container mx-auto px-4 py-6 flex flex-col *:w-full">
      <slot />
    </main>
    <AppFooter />
  </MotionConfig>
</template>
