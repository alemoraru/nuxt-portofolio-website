import path from "node:path"
import { defineVitestProject } from "@nuxt/test-utils/config"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      include: ["app/**/*.{ts,vue}"],
      exclude: [
        "app/**/*.d.ts",
        "app/**/*.config.ts",
        "app/pages/**",
        "app/layouts/**",
        "app/app.vue",
        "app/error.vue",
        "app/types/**",
        "app/components/ui/**",
      ],
    },
    projects: [
      {
        // Plain TypeScript modules (app/lib/*): no Nuxt runtime needed.
        resolve: {
          alias: {
            "@": path.resolve(import.meta.dirname, "./app"),
          },
        },
        test: {
          name: "unit",
          include: ["tests/lib/**/*.test.ts"],
          environment: "jsdom",
          // Reuse one jsdom per worker instead of building a fresh one per test file, while
          // still running every file in its own VM context (so test files stay isolated).
          pool: "vmThreads",
          globals: true,
          setupFiles: ["./vitest.setup.ts"],
        },
      },
      // Components and composables, run inside a real Nuxt app (auto-imports, <NuxtLink>,
      // useState, color mode, ...) on top of jsdom.
      await defineVitestProject({
        test: {
          name: "nuxt",
          include: ["tests/components/**/*.test.ts"],
          environment: "nuxt",
          environmentOptions: {
            nuxt: { domEnvironment: "jsdom" },
          },
          globals: true,
          setupFiles: ["./vitest.setup.ts"],
        },
      }),
    ],
  },
})
