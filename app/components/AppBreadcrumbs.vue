<script setup lang="ts">
import { homeIntroConfig } from "@/data/content"
import { cn, getInitials } from "@/lib/utils"

// Path prefixes that have no page of their own (only children), so they must not be links.
const nonRoutableHrefs = ["/blog/tag"]

// Only show breadcrumbs for /blog, /projects, /work and their subpaths
const allowedRoots = ["blog", "projects", "work"]

// Generate initials from the name
const initials = getInitials(homeIntroConfig.name)

const route = useRoute()

/**
 * The crumbs to show after the name/initials: each with its label, href, whether it can be
 * linked to, and whether it's the last (and so the only truncatable) one.
 */
const crumbs = computed(() => {
  const segments = route.path.split("/").filter(Boolean)

  // Show breadcrumbs for allowed root paths and their subpaths
  // Note: We don't validate slugs here as invalid slugs will 404 at the page level
  const showBreadcrumbs = segments.length > 0 && allowedRoots.includes(segments[0])
  if (!showBreadcrumbs) return []

  // On individual detail pages (/blog/<slug>, /projects/<slug>, /work/<slug>), the mobile
  // header flips to show the page title once the reader scrolls (see AppHeader), so keep the
  // crumb trail down to just the root segment here instead of also spelling out the slug.
  const isDetailPage = segments.length === 2 && allowedRoots.includes(segments[0])
  const displaySegments = isDetailPage ? segments.slice(0, 1) : segments

  return displaySegments.map((segment, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/")

    // Route segments (e.g. a tag slug) can be URL-encoded - decode before
    // formatting so labels read as text instead of raw "%20"-style escapes.
    let decodedSegment = segment
    try {
      decodedSegment = decodeURIComponent(segment)
    } catch {
      // Malformed escape sequence - fall back to the raw segment
    }
    const label = decodedSegment.replace(/[-_]/g, " ").replace(/\b\w/g, l => l.toUpperCase())

    return {
      href,
      label,
      // Last segment is the only one that can be arbitrarily long (e.g. a tag
      // name), so it's the only one that needs to shrink/truncate.
      isLastSegment: i === displaySegments.length - 1,
      // Some segments only exist as a URL prefix (e.g. /blog/tag has no page of
      // its own), so render them as plain text instead of a link that would 404.
      isLinkable: !nonRoutableHrefs.includes(href),
    }
  })
})
</script>

<template>
  <!-- The "breadcrumbs" component that displays the current path as a series of links. -->
  <div class="flex items-center gap-2 min-w-0 text-lg text-black dark:text-white my-auto">
    <NuxtLink
      to="/"
      :class="
        cn(
          'shrink-0 hover:text-accent-500 dark:hover:text-accent-400 font-semibold',
          'transition-all duration-200 hover:scale-105 active:scale-95'
        )
      "
    >
      <!-- Initials on mobile -->
      <span class="block md:hidden text-lg">{{ initials }}</span>
      <!-- Full name on desktop -->
      <span class="hidden md:inline text-lg">{{ homeIntroConfig.name }}</span>
    </NuxtLink>

    <!-- Crumbs part: show only on mobile, not on desktop -->
    <span class="flex md:hidden items-center gap-1.5 min-w-0">
      <span
        v-for="crumb in crumbs"
        :key="crumb.href"
        :class="cn('flex items-center gap-1.5', crumb.isLastSegment && 'min-w-0')"
      >
        <span class="text-gray-400 dark:text-gray-600 font-mono text-sm shrink-0">/</span>
        <span v-if="!crumb.isLinkable" class="text-sm font-medium text-gray-500 dark:text-gray-400">
          {{ crumb.label }}
        </span>
        <NuxtLink
          v-else
          :to="crumb.href"
          :class="
            cn(
              'text-sm font-medium text-black dark:text-white',
              'hover:text-accent-500 dark:hover:text-accent-400',
              'transition-all duration-200 hover:underline',
              'underline-offset-2 decoration-accent-500/50',
              crumb.isLastSegment && 'truncate min-w-0'
            )
          "
        >
          {{ crumb.label }}
        </NuxtLink>
      </span>
    </span>
  </div>
</template>
