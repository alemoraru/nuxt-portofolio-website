import { renderSuspended } from "@nuxt/test-utils/runtime"
import userEvent from "@testing-library/user-event"
import { fireEvent, screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import AppHeader from "@/components/AppHeader.vue"
import { homeIntroConfig } from "@/data/content"
import { getInitials } from "@/lib/utils"

// The accent theme and the current detail page's title/subtitle that AppHeader reads are
// app-wide state (`useAccentTheme()`, `usePageHeader()`), available without any wrapper.
const renderHeader = () => renderSuspended(AppHeader)

describe("AppHeader", () => {
  it("renders the header element with the correct id", async () => {
    await renderHeader()
    const header = document.getElementById("headerPortfolio")
    expect(header).not.toBeNull()
    expect(header?.tagName).toBe("HEADER")
  })

  it("renders the site name from breadcrumbs", async () => {
    await renderHeader()
    expect(screen.getByText(homeIntroConfig.name)).toBeDefined()
  })

  it("renders the initials for mobile breadcrumbs", async () => {
    await renderHeader()
    const initials = getInitials(homeIntroConfig.name)
    expect(screen.getByText(initials)).toBeDefined()
  })

  it("renders navigation items", async () => {
    await renderHeader()
    // "Home" isn't part of the desktop nav - the site name/initials link already covers it
    expect(screen.getByText("Work")).toBeDefined()
    expect(screen.getByText("Projects")).toBeDefined()
    expect(screen.getByText("Blog")).toBeDefined()
  })

  it("renders navigation links with correct hrefs", async () => {
    await renderHeader()
    const workLink = screen.getByText("Work").closest("a")
    const projectsLink = screen.getByText("Projects").closest("a")
    const blogLink = screen.getByText("Blog").closest("a")

    expect(workLink?.getAttribute("href")).toBe("/work")
    expect(projectsLink?.getAttribute("href")).toBe("/projects")
    expect(blogLink?.getAttribute("href")).toBe("/blog")
  })

  it("renders the theme toggle button", async () => {
    await renderHeader()
    const themeButton = screen.getByLabelText(/switch to (dark|light) mode/i)
    expect(themeButton).toBeDefined()
  })

  it("renders the mobile menu toggle button", async () => {
    await renderHeader()
    const menuButton = screen.getByLabelText("Open menu")
    expect(menuButton).toBeDefined()
  })

  it("toggles the mobile menu toggle aria-label on click", async () => {
    await renderHeader()
    const menuButton = screen.getByLabelText("Open menu")

    await fireEvent.click(menuButton)

    // After toggle, the aria-label should change
    expect(screen.getByLabelText("Close menu")).toBeDefined()
  })

  it("opens and closes the mobile menu from the keyboard", async () => {
    const user = userEvent.setup()
    await renderHeader()
    const menuButton = screen.getByLabelText("Open menu")

    menuButton.focus()
    await user.keyboard("{Enter}")
    expect(menuButton.getAttribute("aria-expanded")).toBe("true")

    await user.keyboard("{Enter}")
    expect(menuButton.getAttribute("aria-expanded")).toBe("false")
  })

  it("closes the open menu with one press of its button, without reopening it", async () => {
    const user = userEvent.setup()
    await renderHeader()
    const menuButton = screen.getByLabelText("Open menu")

    // A real pointer press: mousedown (seen by the menu's click-outside listener) then click
    await user.click(menuButton)
    expect(menuButton.getAttribute("aria-expanded")).toBe("true")

    await user.click(menuButton)
    expect(menuButton.getAttribute("aria-expanded")).toBe("false")
  })

  it("closes the open menu when pressing elsewhere on the page", async () => {
    const user = userEvent.setup()
    await renderHeader()
    const menuButton = screen.getByLabelText("Open menu")

    await user.click(menuButton)
    expect(menuButton.getAttribute("aria-expanded")).toBe("true")

    await fireEvent.mouseDown(document.body)
    expect(menuButton.getAttribute("aria-expanded")).toBe("false")
  })

  it("does not mark any navigation item as active on the home page", async () => {
    await renderHeader()
    // On "/", no desktop nav item should be active since "Home" isn't one of them
    const links = screen.getAllByRole("link")
    const currentPageLinks = links.filter(link => link.getAttribute("aria-current") === "page")
    expect(currentPageLinks.length).toBe(0)
  })
})
