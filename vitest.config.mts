import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "jsdom",
    // Reuse one jsdom per worker instead of building a fresh one per test file, while
    // still running every file in its own VM context (so test files stay isolated).
    pool: "vmThreads",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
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
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./app"),
    },
  },
})
