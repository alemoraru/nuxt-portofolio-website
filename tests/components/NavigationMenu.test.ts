import { mockNuxtImport, renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { beforeEach, describe, expect, it, vi } from "vitest"
import NavigationMenu from "@/components/NavigationMenu.vue"
import { desktopNavItems } from "@/lib/constants"

const { mockPath } = vi.hoisted(() => ({ mockPath: { value: "/" } }))

// Mock useRoute to return different paths for different tests
mockNuxtImport("useRoute", () => () => ({ path: mockPath.value }))

describe("NavigationMenu", () => {
  beforeEach(() => {
    mockPath.value = "/"
  })

  it("renders the navigation menu", async () => {
    await renderSuspended(NavigationMenu)

    const nav = screen.getByRole("navigation")
    expect(nav).toBeDefined()
  })

  it("renders all navigation items from desktopNavItems constant", async () => {
    await renderSuspended(NavigationMenu)

    desktopNavItems.forEach(({ name }) => {
      expect(screen.getByText(name)).toBeDefined()
    })
  })

  it("renders navigation links with correct hrefs", async () => {
    await renderSuspended(NavigationMenu)

    desktopNavItems.forEach(({ name, path }) => {
      const link = screen.getByText(name).closest("a")
      expect(link?.getAttribute("href")).toBe(path)
    })
  })

  it("renders the correct number of navigation items", async () => {
    await renderSuspended(NavigationMenu)

    const links = screen.getAllByRole("link")
    expect(links.length).toBe(desktopNavItems.length)
  })

  it("does not mark any item as active on the home page", async () => {
    await renderSuspended(NavigationMenu)

    // "Home" isn't part of the desktop nav (the header's name link covers it), so no pill
    // item should be active while on "/"
    const links = screen.getAllByRole("link")
    const currentPageLinks = links.filter(link => link.getAttribute("aria-current") === "page")

    expect(currentPageLinks.length).toBe(0)
  })

  it("marks the current page with aria-current='page'", async () => {
    mockPath.value = "/work"
    await renderSuspended(NavigationMenu)

    const workLink = screen.getByText("Work").closest("a")
    expect(workLink?.getAttribute("aria-current")).toBe("page")
  })

  it("only marks one item as current page", async () => {
    mockPath.value = "/work"
    await renderSuspended(NavigationMenu)

    const links = screen.getAllByRole("link")
    const currentPageLinks = links.filter(link => link.getAttribute("aria-current") === "page")

    expect(currentPageLinks.length).toBe(1)
  })

  it("marks the parent item as active for a nested subroute", async () => {
    mockPath.value = "/work/foo"
    await renderSuspended(NavigationMenu)

    const workLink = screen.getByText("Work").closest("a")
    expect(workLink?.getAttribute("aria-current")).toBe("page")

    const links = screen.getAllByRole("link")
    const currentPageLinks = links.filter(link => link.getAttribute("aria-current") === "page")
    expect(currentPageLinks.length).toBe(1)
  })

  it("leaves navigation links in their natural tab order (no redundant tabIndex)", async () => {
    await renderSuspended(NavigationMenu)

    const links = screen.getAllByRole("link")
    links.forEach(link => {
      expect(link.hasAttribute("tabindex")).toBe(false)
    })
  })

  it("hides on mobile with md:hidden class", async () => {
    await renderSuspended(NavigationMenu)

    const nav = screen.getByRole("navigation")
    expect(nav.className).toContain("hidden")
    expect(nav.className).toContain("md:block")
  })
})
