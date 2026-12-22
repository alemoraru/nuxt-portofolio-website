import { renderSuspended } from "@nuxt/test-utils/runtime"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/vue"
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { defineComponent, h } from "vue"
import TableOfContents from "@/components/TableOfContents.vue"

/** Articles added to the page by a test, removed again after it. */
const addedArticles: HTMLElement[] = []

/** Adds an `<article>` with the given children to the page. */
function addArticle(...children: HTMLElement[]) {
  const article = document.createElement("article")
  article.append(...children)
  document.body.appendChild(article)
  addedArticles.push(article)
  return article
}

/** Creates a heading element with the given level, text and (optional) id. */
function heading(level: number, text: string, id?: string) {
  const element = document.createElement(`h${level}`)
  if (id) element.id = id
  element.textContent = text
  return element
}

describe("TableOfContents", () => {
  /**
   * Adds a mock article with various heading levels, to test the component's ability to find and
   * render headings in the ToC.
   */
  const createMockArticle = () =>
    addArticle(
      heading(1, "Introduction", "heading-1"),
      heading(2, "Getting Started", "heading-2"),
      heading(3, "Installation", "heading-3"),
      heading(2, "Configuration", "heading-4")
    )

  const getToggle = () => screen.getByLabelText("Toggle table of contents")

  const openPanel = async () => {
    await fireEvent.click(await screen.findByLabelText("Toggle table of contents"))
    await screen.findByText("CONTENTS")
  }

  /** The ToC panel's button for a heading (the article itself has the same text). */
  const getPanelButton = (text: string) =>
    screen.getAllByText(text).find(el => el.tagName === "BUTTON") as HTMLElement

  beforeEach(() => {
    // Mock IntersectionObserver
    window.IntersectionObserver = class IntersectionObserver {
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
    } as unknown as typeof IntersectionObserver

    // Mock window.scrollTo
    window.scrollTo = vi.fn()
  })

  afterEach(() => {
    // Unmount first: the ToC is teleported to <body>, so it must go before the page is reset.
    cleanup()
    addedArticles.splice(0).forEach(article => article.remove())
    vi.clearAllMocks()
  })

  it("renders nothing when no headings are found", async () => {
    await renderSuspended(TableOfContents)
    expect(screen.queryByLabelText("Toggle table of contents")).toBeNull()
  })

  it("renders table of contents when article with headings exists", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await waitFor(() => expect(getToggle()).toBeDefined())
  })

  it("displays horizontal lines for each heading", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await waitFor(() => {
      // The ToC is teleported to <body>, so query the document rather than the container
      const lines = document.body.querySelectorAll(".h-0\\.5")
      expect(lines.length).toBe(4) // 4 headings
    })
  })

  it("toggle button is initially collapsed", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await screen.findByLabelText("Toggle table of contents")
    expect(screen.queryByText("CONTENTS")).toBeNull()
  })

  it("expands panel when toggle button is clicked", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await openPanel()

    expect(screen.getByText("CONTENTS")).toBeDefined()
  })

  it("displays all headings in expanded panel", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await openPanel()

    // Use getAllByText since headings appear both in article and ToC
    expect(screen.getAllByText("Introduction").length).toBeGreaterThan(1)
    expect(screen.getAllByText("Getting Started").length).toBeGreaterThan(1)
    expect(screen.getAllByText("Installation").length).toBeGreaterThan(1)
    expect(screen.getAllByText("Configuration").length).toBeGreaterThan(1)
  })

  it("closes panel when toggle button is clicked again", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)
    await openPanel()

    await fireEvent.click(getToggle())

    await waitFor(() => expect(screen.queryByText("CONTENTS")).toBeNull())
  })

  it("closes panel when clicking outside", async () => {
    createMockArticle()
    const Wrapper = defineComponent({
      setup: () => () => h("div", { "data-testid": "outside" }, [h(TableOfContents)]),
    })
    await renderSuspended(Wrapper)
    await openPanel()

    await fireEvent.mouseDown(screen.getByTestId("outside"))

    await waitFor(() => expect(screen.queryByText("CONTENTS")).toBeNull())
  })

  it("does not close panel when clicking inside the panel", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)
    await openPanel()

    const panel = screen.getByText("CONTENTS").closest("div")
    if (panel) await fireEvent.mouseDown(panel)

    expect(screen.queryByText("CONTENTS")).not.toBeNull()
  })

  it("scrolls to heading when heading is clicked", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)
    await openPanel()

    await fireEvent.click(getPanelButton("Getting Started"))

    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }))
  })

  it("jumps to the heading instead of smooth-scrolling when reduced motion is on", async () => {
    createMockArticle()
    const matchMediaSpy = vi.spyOn(window, "matchMedia").mockImplementation(
      query =>
        ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
        }) as MediaQueryList
    )

    await renderSuspended(TableOfContents)
    await openPanel()
    await fireEvent.click(getPanelButton("Getting Started"))

    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }))
    matchMediaSpy.mockRestore()
  })

  it("closes panel after clicking a heading", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)
    await openPanel()

    await fireEvent.click(getPanelButton("Getting Started"))

    await waitFor(() => expect(screen.queryByText("CONTENTS")).toBeNull())
  })

  it("excludes headings inside section elements", async () => {
    // A section with a heading that should be excluded
    const section = document.createElement("section")
    section.appendChild(heading(2, "Section Heading", "section-heading"))
    addArticle(heading(2, "Main Heading", "main-heading"), section)

    await renderSuspended(TableOfContents)
    await openPanel()

    // "Main Heading" should appear both in article and ToC
    expect(screen.getAllByText("Main Heading").length).toBeGreaterThan(1)
    // "Section Heading" should only appear once (in the section, not in ToC)
    expect(screen.queryAllByText("Section Heading").length).toBe(1)
  })

  it("assigns IDs to headings without IDs", async () => {
    const h2 = heading(2, "Heading Without ID")
    addArticle(h2)

    await renderSuspended(TableOfContents)

    await waitFor(() => {
      expect(h2.id).toBeTruthy()
      expect(h2.id).toMatch(/heading-\d+/)
    })
  })

  it("renders heading text buttons in the expanded panel", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)
    await openPanel()

    // Should have 5 buttons total: 1 toggle button + 4 heading buttons
    expect(screen.getAllByRole("button").length).toBe(5)
  })

  it("hides on mobile and tablet (lg breakpoint)", async () => {
    createMockArticle()
    await renderSuspended(TableOfContents)

    await waitFor(() => {
      expect(getToggle().className).toContain("hidden")
      expect(getToggle().className).toContain("lg:block")
    })
  })
})
