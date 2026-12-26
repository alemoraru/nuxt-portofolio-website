# Agent guide

Conventions for working on this repository (a Nuxt 4 + Vue 3 portfolio template). See README.md for what the site does.

## Setup and checks

- Install with `pnpm install --ignore-scripts`, then run `pnpm nuxt:prepare`: it generates `.nuxt/` (types, tsconfigs and
  the ESLint config), which linting, type checking and tests all need. Re-run it after changing `nuxt.config.ts` or
  adding modules.
- Before finishing a change, all of these must pass (CI runs the same): `pnpm format:check`, `pnpm lint:check`,
  `pnpm types:check`, `pnpm test`, `pnpm build`.
- Dependencies are pinned to exact versions (`pnpm add -E`).

## Code conventions

- Inside `app/`, import with the `@/` alias, never with relative paths (ESLint enforces it). Files outside `app/`
  (`nuxt.config.ts`, `content.config.ts`, `modules/`) import `app/` code with relative paths, since the alias isn't set
  up when they load.
- Don't silence ESLint with `eslint-disable` comments; change the code instead.
- Component names are multi-word (Vue's lint rule), e.g. `AppHeader`, not `Header`.
- Icons are components imported from `~icons/<collection>/<icon>` (unplugin-icons), using the installed Font Awesome sets
  (`fa-solid`, `fa-brands`, `fa6-solid`, `fa6-brands`).
- Raster images use `<NuxtPicture>`. Its `sizes` are keyed by screen breakpoint, from that breakpoint up (e.g.
  `xs:100vw md:50vw xl:33vw`); a size without a breakpoint key breaks the srcset.
- `app/lib/` holds framework-independent logic (schemas, sorting/filtering, generated file builders) with unit tests in
  `tests/lib/`; components are tested in `tests/components/` with `@nuxt/test-utils` (`renderSuspended`).

## Content

- Blog posts, projects and work items are Markdown files in `content/`, validated against the Zod schemas in
  `app/lib/schemas.ts` (an invalid file fails the production build).
- Content is only queried on the server (`server/api/`, `server/utils/content.ts`); pages fetch it with
  `useBlogPosts()`, `useWorkItems()` and `useProjects()`.
