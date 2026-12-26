# Nuxt Developer-Themed Personal Website Template

This is a custom personal website theme built using [Nuxt](https://nuxt.com) and [Vue](https://vuejs.org). It's
designed as a minimal, performance-focused starting point for showcasing your **work**, **blogs**, and **projects**.

<div align="center">

![Nuxt](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/nuxt?style=for-the-badge&logo=nuxt&color=00DC82&label=Nuxt)
![TypeScript](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/dev/typescript?style=for-the-badge&logo=typescript&color=blue&label=TypeScript)
![Vue](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/vue?style=for-the-badge&logo=vuedotjs&color=4FC08D&label=Vue)
![Tailwind CSS](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/dev/tailwindcss?style=for-the-badge&logo=tailwind-css&color=38B2AC&label=Tailwind%20CSS)
![Nuxt Content](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/@nuxt/content?style=for-the-badge&logo=markdown&color=orange&label=Nuxt%20Content)
![Vitest](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/dev/vitest?style=for-the-badge&logo=vitest&color=6E9F18&label=Vitest)
![Prettier](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/dev/prettier?style=for-the-badge&logo=prettier&color=F7B93E&label=Prettier)
![ESLint](https://img.shields.io/github/package-json/dependency-version/alemoraru/nuxt-portofolio-website/dev/eslint?style=for-the-badge&logo=eslint&color=4B32C3&label=ESLint)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</div>

<details>
<summary><b>📝 Author's Note About This Theme</b></summary>

This theme is generally aimed at developers and designers who want to create a personal website quickly and easily. Yes,
I'm aware there are many other templates and themes available..._you can literally find them all over the internet_. The
personal goal of building this theme was to get familiar with [Nuxt](https://nuxt.com), and improve skills in **Vue**
and **TypeScript**.

I also wanted to create a starter template for myself, since none of the existing templates met my exact design and
functionality needs, without requiring extensive modifications. So...here we are! Feel free to use this as a starting
point for your own personal website, or as a reference for doing the same thing I did: _building your own custom theme!_

</details>

![Screenshot Pages Phone](docs/pages-screenshots-mobile.png)

---

## 📋 Table of Contents

- [💎 Key Features](#-key-features)
- [🧱 Project Structure](#-project-structure)
- [🚀 Getting Started](#-getting-started)
- [🎨 Customization](#-customization)
- [🔍 SEO](#-seo)
- [🧭 Roadmap](#-roadmap)
- [📚 Learn More](#-learn-more)
- [▲ Deployment](#-deployment)
- [🛠 Tech Stack](#-tech-stack)
- [💎 Code Quality & Guidelines](#-code-quality--guidelines)
- [🪪 License](#-license)
- [💬 Feedback & Contributions](#-feedback--contributions)

---

## 💎 Key Features

- Main dashboard (Home page), with `/work`, `/projects`, and `/blog` links
- Markdown content (via [Nuxt Content](https://content.nuxt.com)) for blog posts, projects, and work items, with
  [MDC](https://content.nuxt.com/docs/files/markdown) components for richer layouts such as the work history timeline
- [Zod](https://zod.dev/)-validated frontmatter for all content types. Invalid files are caught at build time with
  precise field-level error messages
- Syntax highlighting for code blocks in Markdown files
- Light/dark mode toggle. The classic theme switcher ;)
- Runtime accent color picker: right-click (or long-press on touch devices) the theme toggle button to switch between
  12 accent colors on the fly. The choice is remembered across visits via `localStorage`
- Responsive design for mobile and desktop
- Optimized images (resized and served as AVIF/WebP) via [Nuxt Image](https://image.nuxt.com)
- SEO-friendly structure and metadata,
  including [JSON-LD structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
  on the home page, blog posts, projects and work items for Google rich results eligibility
- Automatic `sitemap.xml` that discovers every blog post, project, work item, and tag page at build time. No manual
  updates needed when content is added or removed! (See `app/lib/site-files.ts` for implementation details)
- Server-side rendered pagination, sorting, and filtering of blog posts, projects, and work items
- Similar blog posts recommendations
- Blog post categories pages
- [LLMs.txt](https://llmstxt.org/) route automatically generated from content metadata to help agents/crawlers discover
  your content
- RSS.xml feed automatically generated from the blog posts available on the site
- Dynamic Open Graph image generation for the home page, `/blog`, `/projects`, `/work`, and all their individual posts,
  items, and tag pages
- Easy customization through a centralized configuration file (`app/data/metadata.ts` and `app/data/content.ts`) for all
  site content and appearance settings

---

## 🧱 Project Structure

The site is organized around the following main routes/pages:

- 🏠 **Home** – `/`
- 💼 **Work** – `/work`
- 🛠️ **Projects** – `/projects`
- ✍️ **Blog** – `/blog`

Each page is intentionally _simple_ and _clean_, making it easy to customize and build upon.

The code follows Nuxt's conventions:

| Folder                  | What it holds                                                                       |
|-------------------------|-------------------------------------------------------------------------------------|
| `app/pages/`            | The routes (file-based routing)                                                     |
| `app/components/`       | Vue components; `content/` holds the ones used to render Markdown                   |
| `app/composables/`      | Shared state and helpers (`useAccentTheme`, `useListQuery`, `useJsonLd`, ...)       |
| `app/data/`             | **Your configuration**: `metadata.ts` (SEO) and `content.ts` (home page and footer) |
| `app/lib/`              | Framework-independent logic: schemas, sorting/filtering, generated files            |
| `content/`              | **Your content**: Markdown files for blog posts, projects and work items            |
| `server/`               | API routes the pages fetch content from, plus feeds and Open Graph images           |
| `modules/`              | Small local Nuxt modules (frontmatter validation, project gallery discovery)        |
| `public/`               | Static assets (images, icons)                                                       |
| `tests/`                | Unit and component tests, mirroring `app/`                                          |

### ✨ Minimal Configuration Required

This theme is designed with **simplicity** in mind. After customizing your home page, adding content is as easy as
creating `.md` files:

- **Blog Posts**: Drop a new `.md` file in `content/blog/` with frontmatter (title, summary, date, tags)
- **Work Items**: Add an `.md` file in `content/work/` with your work details
- **Projects**: Create an `.md` file in `content/projects/` with project information

That's it! No manual configuration files to update, no arrays to maintain. The site automatically discovers and renders
your content. Just write your content in Markdown, add frontmatter metadata, and the theme handles the rest: generating
pages, navigation, filtering, and search capabilities automatically.

---

## 🚀 Getting Started

After cloning the repository, install the dependencies with [`pnpm`](https://pnpm.io) (recommended):

```bash
pnpm install
```

or via `npm`:

```bash
npm install
```

This also generates Nuxt's types (`nuxt prepare`) and sets up the project's Git hooks (via
[Husky](https://typicode.github.io/husky)) automatically, no extra setup needed. See
[Code Quality & Guidelines](#-code-quality--guidelines) for what those hooks check.

> **Note:** If you install with `--ignore-scripts` (as CI does), those two steps are skipped: run `pnpm nuxt:prepare`
> afterwards, before linting, type checking or testing.

To start your development environment locally, run the following command in the root directory of the project:

```bash
pnpm dev
```

Once the server is running, open [http://localhost:3000](http://localhost:3000) in your browser to view the homepage.
Running this command starts the app in development mode with hot-reloading enabled, so any changes you make to the code
will automatically reflect in the browser without needing to restart the server.

You can also build the project for production using:

```bash
pnpm build
```

And then start the production server with:

```bash
pnpm start
```

---

## 🎨 Customization

This template is designed for easy customization! All configuration is centralized in the `app/data/` folder, and all
content lives in `content/`. Here's how to make it yours:

### 1. Update Site Metadata (`app/data/metadata.ts`)

Edit `app/data/metadata.ts` to customize your site's SEO and social media information:

- **theme**: Choose the site's _default_ accent color (e.g., `blue`, `green`, `purple`, `amber`, etc.). Visitors can
  override this at runtime by right-clicking (or long-pressing on touch devices) the theme toggle button; their choice
  is saved in `localStorage` and takes precedence over this default on their next visit
- **title**: Your site/portfolio title
- **description**: A brief description of your portfolio
- **keywords**: Array of relevant keywords for SEO
- **author**: Your name and website URL
- **siteUrl**: Your actual domain (e.g., `https://yourdomain.com`), or set the `NUXT_PUBLIC_SITE_URL` environment
  variable
- **social.twitter**: Your Twitter/X handle (e.g., `@yourhandle`)
- **ogImage**: (Optional) Path to a custom home page OG image in your `public/` folder (e.g. `"/og-image.png"`). Set to
  `null` to use the auto-generated dynamic image instead

### 2. Update Personal Information (`app/data/content.ts`)

Edit `app/data/content.ts` to customize your homepage and footer:

**Homepage Intro:**

- `name`: Your name (displayed in the heading)
- `introParagraphs`: Array of introduction paragraphs about yourself
- `facts`: Your current company, education, location, languages, and role
- `additionalFacts`: Custom facts with icons (hobbies, interests, etc.). Icons are imported from
  `~icons/<collection>/<icon>`; browse them at [icones.js.org](https://icones.js.org)

**Footer:**

- `copyrightName`: Your name for the copyright notice
- `socialLinks`: Your social media URLs (just add the URLs, icons are automatic!)
    - Supported platforms: GitHub, LinkedIn, Goodreads, Instagram, Twitter/X, Reddit, Dribbble, YouTube, Bluesky, Stack
      Overflow, Email
    - Leave any field empty (`""`) to hide that social link
- `showVersionAndAttribution`: Set to `false` to hide the template attribution (true by default). Leaving the
  attribution is appreciated but not required!

### 3. Add Your Content (`.md` files)

Create `.md` files in the respective folders to add your content:

- **Blog Posts**: `content/blog/your-post.md`
- **Projects**: `content/projects/your-project.md`
- **Work Experience**: `content/work/your-job.md`

Each `.md` file should include frontmatter with metadata (title, date, tags, etc.). The site automatically discovers and
renders all content from these files! A few extras are available inside the Markdown body:

- **Images**: `![Alt text](/path/to/image.png){width="1200" height="800"}`. Giving the size is optional; it lets the
  page reserve the image's space while it loads
- **Work history timeline** (work items): a `::work-timeline` block around one `:::work-timeline-item` block per role,
  e.g. `:::work-timeline-item{title="Senior Engineer" duration="02/2025 - Present" location="Remote"}`
- **Project gallery** (projects): put images in `public/projects/<project-slug>/` and they appear in a carousel on the
  project's page; describe each one with an `imageAlts` map in the frontmatter

> **Note:** The blog, project, and work content that comes with this template is dummy, artificially generated text. It
> only exists to showcase what the website can do, so replace or delete it with your own content.

### 4. Update Visual Assets

- **Favicon**: Replace `/public/icons/favicon.ico` with your own icon
- **OG Image** (optional): Place a 1200×630 px image in `/public/` and set `ogImage` in `app/data/metadata.ts` to its
  path to use a custom home page preview. Set `ogImage` to `null` to use the auto-generated image instead

That's it! 🎉 The template automatically uses your configuration and content throughout the site. No need to modify
components or understand the codebase!

---

## 🔍 SEO

This template ships with a comprehensive SEO setup out of the box: global metadata, Open Graph and Twitter Card tags,
dynamic OG image generation, JSON-LD structured data, a sitemap, a `robots.txt`, an RSS feed, and an `llms.txt` route.

### Dynamic Open Graph images

Every page gets a generated Open Graph image, drawn with [Satori](https://github.com/vercel/satori) and
[resvg](https://github.com/yisibl/resvg-js). When someone shares a link on social media or a messaging app, they get a
branded preview image instead of a blank card.

| Blog post                                       | Work item                                       | Project                                               |
|-------------------------------------------------|-------------------------------------------------|-------------------------------------------------------|
| ![Blog OG example](public/og-examples/blog.png) | ![Work OG example](public/og-examples/work.png) | ![Project OG example](public/og-examples/project.png) |

| Blog tag                                      | |
|-----------------------------------------------|-|
| ![Tag OG example](public/og-examples/tag.png) | |

| Route              | Image content                                                                            |
|--------------------|------------------------------------------------------------------------------------------|
| `/`                | Auto-generated (name, role, company, location), or your custom image if `ogImage` is set |
| `/blog`            | "All Posts" heading, total post count, and up to 6 most recent post titles               |
| `/projects`        | "All Projects" heading, total project count, project names, and the most common tech     |
| `/work`            | "Work Experience" heading, total company count, and up to 4 companies with their role    |
| `/blog/[slug]`     | Post title, summary, tags, and date                                                      |
| `/blog/tag/[tag]`  | Tag name, post count, and latest 3 post titles                                           |
| `/work/[slug]`     | Company name, role, description, period, and locations                                   |
| `/projects/[slug]` | Project title, description, tech stack, and duration                                     |

The home page generates a dynamic OG image by default. To use a custom static image instead, set `siteMetadata.ogImage`
in `app/data/metadata.ts` to its path in the `public/` folder (e.g. `"/og-image.png"`); set it to `null` to go back to
the generated image. All generated images pick up the accent color from `siteMetadata.theme`; changing the theme
updates the color across the entire site _and_ in all OG images automatically. Note that OG images always reflect this
default, regardless of any per-visitor accent color chosen at runtime via the theme toggle button's color picker.

With the dev server running, you can preview any of them directly:

```
http://localhost:3000/opengraph-image
http://localhost:3000/blog/opengraph-image
http://localhost:3000/projects/opengraph-image
http://localhost:3000/work/opengraph-image
http://localhost:3000/blog/your-post-slug/opengraph-image
http://localhost:3000/blog/tag/typescript/opengraph-image
http://localhost:3000/work/your-company-slug/opengraph-image
http://localhost:3000/projects/your-project-slug/opengraph-image
```

### Full SEO reference

For a complete breakdown of every SEO feature and the steps you need to take when customizing the template (setting your
domain, replacing assets, submitting to Google Search Console, validating structured data, etc.),
see **[docs/SEO.md](docs/SEO.md)**.

---

## 🧭 Roadmap

Planned improvement ideas and future features:

- [X] ❔ Add guides (i.e., READMEs) for creating blog/project/work pages
- [X] 🖼 Add theme customization options:
    - [X] Centralized config file for content and appearance settings
    - [X] Color palette options
    - [X] Runtime accent color picker (right-click/long-press the theme toggle button)
- [ ] ✨ Add layout variations for customization (e.g., sidebar, grid, etc.)

---

## 📚 Learn More

Want to dig deeper into `Nuxt`, or other resources, and see how this project was built? Check out the following
resources:

- [📘 Nuxt Documentation](https://nuxt.com/docs): Core concepts and API
- [📝 Nuxt Content Documentation](https://content.nuxt.com): Markdown content, collections and MDC components
- [🔗 GitHub – Nuxt](https://github.com/nuxt/nuxt): Source code and community discussion
- [📖 Vue Documentation](https://vuejs.org/guide/introduction.html): Learn Vue
- [🎨 Tailwind CSS Documentation](https://tailwindcss.com/docs): Utility-first CSS framework
- [🌎 MDN Web Docs](https://developer.mozilla.org/en-US/): Comprehensive web development resources
- [🛠 Vercel Documentation](https://vercel.com/docs): Deployment and hosting with Vercel

---

## ▲ Deployment

The fastest way to deploy this app is via [Vercel](https://vercel.com/new), which detects Nuxt automatically and needs
no extra configuration. For more detailed instructions (including other platforms), check out the
[Nuxt deployment guide](https://nuxt.com/docs/getting-started/deployment). If you do decide to use Vercel, this
repository includes by default Analytics and Speed Insights integration, and images are optimized by Vercel's image
optimization.

> **Note:** This does not mean you _have_ to use Vercel. You can deploy this app on any platform that supports Node.js,
> such as [Netlify](https://www.netlify.com), [Render](https://render.com), [AWS Amplify](https://aws.amazon.com/amplify/),
> or much more.

### Domain configuration (Vercel)

Search engines need **one** canonical host. The `siteUrl` in `app/data/metadata.ts` drives every canonical tag, the
sitemap, `robots.txt`, and the JSON-LD URLs, so your domain settings must redirect to that same host. If they point the
other way (e.g. the apex redirects to `www`, but pages declare the apex as canonical), Google sees a redirect loop and
leaves pages as "Discovered – currently not indexed" or "Alternative page with proper canonical tag".

In **Vercel → Project → Settings → Domains**:

1. Add both `yourdomain.com` and `www.yourdomain.com`.
2. Pick the host that matches `siteUrl` as the primary (this guide assumes the apex, `yourdomain.com`).
3. Set the other host to redirect to it with a **308 (Permanent)** redirect, not 307 (Temporary).
4. Leave `yourdomain-com.vercel.app` redirecting to the primary host. A temporary redirect is fine there since it isn't
   linked or in the sitemap, but make sure it targets the primary host directly to avoid an extra hop.

Verify (each should match):

```bash
curl -sI https://www.yourdomain.com/blog | grep -i -E "^(HTTP|location)"   # 308 → https://yourdomain.com/blog
curl -sI https://yourdomain.com/blog | grep -i -E "^HTTP"                  # 200
curl -s https://yourdomain.com/blog | grep -o '<link rel="canonical"[^>]*>' # href="https://yourdomain.com/blog"
```

If you prefer `www` as primary, set `siteUrl` to `https://www.yourdomain.com` instead and flip the redirect. Never
configure both directions. After changing domains, resubmit `sitemap.xml` in Google Search Console and use "Validate
fix" on the affected reports.

---

## 🛠 Tech Stack

This project uses:

- 💚 [Nuxt](https://nuxt.com) Vue-based framework
- 🟩 [Vue](https://vuejs.org) Progressive JavaScript framework
- 💅 [Tailwind CSS](https://tailwindcss.com) Utility-first CSS framework
- 🧱 [TypeScript](https://www.typescriptlang.org) Static typing
- 📝 [Nuxt Content](https://content.nuxt.com) Markdown content with MDC components
- 🎞️ [Motion for Vue](https://motion.dev/docs/vue) Animations
- 🧪 [Vitest](https://vitest.dev) Unit testing framework

---

## 💎 Code Quality & Guidelines

This project follows best practices for code quality and style:

- **Testing** with [Vitest](https://vitest.dev) for unit and component testing
    - Run `pnpm test` to execute all tests
    - Run `pnpm test:watch` to run tests in watch mode
    - Run `pnpm test:ui` to open the Vitest UI
    - Run `pnpm test:coverage` to generate a code coverage report (we use `v8` for fast coverage reporting). Note that
      coverage is being generated in the `coverage/` directory, and the report can be viewed by opening
      `coverage/index.html` in a browser.
    - Tests are located in the `tests/` directory: `tests/lib/` for plain unit tests, and `tests/components/` for
      component tests, which run inside a Nuxt environment
      ([`@nuxt/test-utils`](https://nuxt.com/docs/getting-started/testing))
    - Check out `vitest.config.mts` for configuration details
- **Code Formatting** using [Prettier](https://prettier.io)
    - Run `pnpm format:check` to check for formatting issues
    - Run `pnpm format:write` to automatically format the code
    - Check out `.prettierrc.json` & `.prettierignore` files for configuration details
- **Linting** with [ESLint](https://eslint.org) (via [`@nuxt/eslint`](https://eslint.nuxt.com)) to ensure code quality
    - Run `pnpm lint:check` to check for linting issues
    - Run `pnpm lint:write` to automatically fix linting issues where possible
    - Check out `eslint.config.mjs` file for configuration details
- **Type checking** with `pnpm types:check` (`nuxt typecheck`), covering Vue components, server code and tests
- **Modular and reusable** (Vue) components and composables
- **Git Hooks** via [Husky](https://typicode.github.io/husky) +
  [lint-staged](https://github.com/lint-staged/lint-staged), installed automatically on `pnpm install`, mirrors the checks
  run in CI (`.github/workflows/code-quality.yml`)
    - `pre-commit`: runs ESLint and Prettier (via `lint-staged`) on staged files only
    - `pre-push`: runs the full test suite (`pnpm test`)
    - Check out the `.husky/` directory for the hook scripts

> **Note**: To run both prettier and ESLint checks together, you can use the command: `pnpm format-lint`.

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=alemoraru/nuxt-portofolio-website&type=date&legend=top-left)](https://www.star-history.com/#alemoraru/nuxt-portofolio-website&type=date&legend=top-left)

## 🪪 License

This project is licensed under the [MIT License](LICENSE).

## 💬 Feedback & Contributions

Got suggestions, issues, or ideas for improvement? Feel free to open an issue or submit a pull request.
Contributions are always welcome! Please see the [CONTRIBUTING.md](CONTRIBUTING.md) file for more details.
