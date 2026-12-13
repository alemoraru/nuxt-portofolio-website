<script setup lang="ts">
import { footerConfig, socialIconMap } from "@/data/content"
import { appVersion, NEW_TAB_HINT } from "@/lib/constants"
import { SocialPlatform } from "@/lib/types"
import { cn } from "@/lib/utils"
import FaCodeBranch from "~icons/fa-solid/code-branch"

/**
 * Site-wide footer, rendered from `footerConfig`. It shows the owner's name, the copyright notice
 * and the social links, in a row on desktop and centered and stacked on phones. Below them, a
 * status strip shows the app version and attribution, unless `showVersionAndAttribution` is off.
 */

/**
 * The social links to display, ready to render as `{ icon, label, href }` objects.
 *
 * `footerConfig.socialLinks` only holds each platform's URL, while its icon and label live in
 * `socialIconMap`, so this list combines the two:
 * 1. Takes the configured `[platform, url]` pairs, keeping their order so that reordering the
 *    config also reorders the footer. The cast is needed because `Object.entries` types keys as
 *    plain strings.
 * 2. Drops platforms whose URL is empty or blank, which is how a link is hidden.
 * 3. Merges each platform's icon and label with its final `href`.
 */
const socialLinks = (Object.entries(footerConfig.socialLinks) as [SocialPlatform, string][])
  .filter(([, url]) => url?.trim())
  .map(([platform, url]) => ({
    ...socialIconMap[platform],
    // Add mailto: prefix for email if not already present
    href: platform === SocialPlatform.Email && !url.startsWith("mailto:") ? `mailto:${url}` : url,
  }))

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer id="footerPortfolio" class="mt-6">
    <div class="border-t border-gray-100 dark:border-transparent bg-zinc-50 dark:bg-zinc-950">
      <!-- Name, Copyright & Social Links -->
      <div
        :class="
          cn(
            'max-w-4xl mx-auto w-full px-5 py-6',
            'flex flex-col items-center md:flex-row md:justify-between gap-4'
          )
        "
      >
        <div class="text-center md:text-left">
          <p class="text-lg font-bold text-black dark:text-white">
            {{ footerConfig.copyrightName }}
          </p>
          <p class="text-[0.8125rem] mt-0.5 text-gray-600 dark:text-gray-400">
            © {{ currentYear }} All rights reserved.
          </p>
        </div>

        <div
          class="max-w-72 flex flex-wrap justify-center md:max-w-none md:-mr-2 md:flex-nowrap md:gap-0.5"
        >
          <NuxtLink
            v-for="{ icon, label, href } in socialLinks"
            :key="label"
            :to="href"
            :aria-label="href.startsWith('mailto') ? `${label} ${NEW_TAB_HINT}` : label"
            :target="href.startsWith('mailto') ? '_blank' : undefined"
            :class="
              cn(
                'flex items-center justify-center size-11 rounded-xl',
                'text-gray-600 dark:text-gray-400',
                'hover:bg-gray-200 dark:hover:bg-gray-800',
                'hover:text-accent-600 dark:hover:text-accent-400',
                'transition-colors duration-200',
                'active:scale-95',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                'focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black'
              )
            "
          >
            <component :is="icon" aria-hidden="true" class="size-[24px] md:size-[22px]" />
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Version & Attribution - Terminal style status strip, one quiet step from the band above -->
    <div
      v-if="footerConfig.showVersionAndAttribution"
      :class="
        cn(
          'py-2 bg-zinc-100 dark:bg-[#050506]',
          'text-xs font-mono text-gray-500 dark:text-gray-400'
        )
      "
    >
      <div class="max-w-4xl mx-auto w-full px-5 flex items-center justify-between gap-4">
        <NuxtLink
          :to="`https://github.com/alemoraru/nuxt-portofolio-website/releases/tag/v${appVersion}`"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 hover:underline"
        >
          <FaCodeBranch aria-hidden="true" class="w-3 h-3" />
          <span class="sr-only">Release notes for version</span>{{ " " }}
          <span class="font-semibold text-accent-600 dark:text-accent-400">{{ appVersion }}</span>
        </NuxtLink>

        <span>
          built by
          <NuxtLink
            to="https://github.com/alemoraru"
            rel="noopener noreferrer"
            class="font-semibold hover:text-accent-500 dark:hover:text-accent-400 transition-colors duration-200"
          >
            @alemoraru
          </NuxtLink>
        </span>
      </div>
    </div>
  </footer>
</template>
