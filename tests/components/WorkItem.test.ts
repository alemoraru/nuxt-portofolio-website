import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import WorkItem from "@/components/WorkItem.vue"

describe("WorkItem", () => {
  const defaultProps = {
    slug: "test-work-item",
    company: "Test Company",
    title: "Senior Software Engineer",
    start: "Jan 2023",
    end: "Dec 2023",
    description: "This is a test work item description with details about the role.",
    locations: ["San Francisco, CA", "Remote"],
    logoUrl: "/company-logo.png",
  }

  it("renders the work item title and company", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(screen.getByText("Senior Software Engineer @ Test Company")).toBeDefined()
  })

  it("renders the work item link with correct href", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    const link = screen.getByText("Senior Software Engineer @ Test Company").closest("a")
    expect(link?.getAttribute("href")).toBe("/work/test-work-item")
  })

  it("renders the company logo as decorative (the title already names the company)", async () => {
    const { container } = await renderSuspended(WorkItem, { props: { ...defaultProps } })
    const logo = container.querySelector("img")
    // Served through the image optimizer, from the original file
    expect(logo?.getAttribute("src")).toContain("/company-logo.png")
    expect(logo?.getAttribute("alt")).toBe("")
  })

  it("does not render company logo when not provided", async () => {
    const { container } = await renderSuspended(WorkItem, {
      props: { ...defaultProps, logoUrl: undefined },
    })
    expect(container.querySelector("img")).toBeNull()
  })

  it("renders the start and end dates", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(screen.getByText(/Jan 2023 – Dec 2023/)).toBeDefined()
  })

  it("renders the work item description", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(
      screen.getByText("This is a test work item description with details about the role.")
    ).toBeDefined()
  })

  it("renders locations when provided", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(screen.getByText("San Francisco, CA, Remote")).toBeDefined()
  })

  it("does not render locations when array is empty", async () => {
    const { container } = await renderSuspended(WorkItem, {
      props: { ...defaultProps, locations: [] },
    })
    // Should not render the location section
    expect(container.querySelector(".flex.items-center.mt-1")).toBeNull()
  })

  it("renders the calendar icon", async () => {
    const { container } = await renderSuspended(WorkItem, { props: { ...defaultProps } })
    // FaCalendarAlt should be rendered (checking for the presence of svg or icon class)
    const calendarIcon = container.querySelector("svg")
    expect(calendarIcon).not.toBeNull()
  })

  it("renders the map marker icon when locations are provided", async () => {
    const { container } = await renderSuspended(WorkItem, { props: { ...defaultProps } })
    // Should have at least 2 icons (calendar + map marker)
    const icons = container.querySelectorAll("svg")
    expect(icons.length).toBeGreaterThanOrEqual(2)
  })

  it("renders duration between start and end dates", async () => {
    const { container } = await renderSuspended(WorkItem, { props: { ...defaultProps } })
    // The calculateDuration function should return something like "1 yr" or "12 mos"
    // We're testing that the parent container has both dates and the separator
    const datesContainer = container.querySelector(".flex.items-center.gap-2")
    expect(datesContainer?.textContent).toMatch(/Jan 2023 – Dec 2023/)
    expect(datesContainer?.textContent).toMatch(/·/)
  })

  it("titles the card with an <h3> by default (cards under a section <h2>)", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(
      screen.getByRole("heading", { level: 3, name: "Senior Software Engineer @ Test Company" })
    ).toBeDefined()
  })

  it("titles the card with an <h2> when it sits right under the page <h1>", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps, headingLevel: 2 } })
    expect(
      screen.getByRole("heading", { level: 2, name: "Senior Software Engineer @ Test Company" })
    ).toBeDefined()
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull()
  })

  it("names the card link after its title alone, not all of its text", async () => {
    await renderSuspended(WorkItem, { props: { ...defaultProps } })
    expect(screen.getByRole("link").getAttribute("aria-labelledby")).toBeTruthy()
    expect(
      screen.getByRole("link", { name: "Senior Software Engineer @ Test Company" })
    ).toBeDefined()
  })
})
