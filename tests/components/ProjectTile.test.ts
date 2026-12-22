import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import ProjectTile from "@/components/ProjectTile.vue"

describe("ProjectTile", () => {
  const defaultProps = {
    slug: "test-project",
    title: "Test Project",
    image: "/test-image.png",
    description: "This is a test project description",
    techStack: ["React", "TypeScript", "Nuxt"],
    startDate: "Jan 2024",
    endDate: "Mar 2024",
  }

  it("renders the project title", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByText("Test Project")).toBeDefined()
  })

  it("renders the project link with correct href", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    const link = screen.getByText("Test Project").closest("a")
    expect(link?.getAttribute("href")).toBe("/projects/test-project")
  })

  it("renders the project image as decorative (the title already names it)", async () => {
    const { container } = await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    const image = container.querySelector("img")
    // Served through the image optimizer, from the original file
    expect(image?.getAttribute("src")).toContain("/test-image.png")
    expect(image?.getAttribute("alt")).toBe("")
  })

  it("renders the project description when provided", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByText("This is a test project description")).toBeDefined()
  })

  it("does not render description when not provided", async () => {
    const { container } = await renderSuspended(ProjectTile, {
      props: { ...defaultProps, description: undefined },
    })
    expect(container.textContent).not.toContain("This is a test project description")
  })

  it("renders the date range when both dates are provided", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByText(/Jan 2024 – Mar 2024/)).toBeDefined()
  })

  it("renders YYYY-MM dates in a friendly format", async () => {
    await renderSuspended(ProjectTile, {
      props: { ...defaultProps, startDate: "2023-01", endDate: "2023-06" },
    })
    expect(screen.getByText("Jan – Jun 2023")).toBeDefined()
  })

  it("renders the tech stack badges", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByText("React")).toBeDefined()
    expect(screen.getByText("TypeScript")).toBeDefined()
    expect(screen.getByText("Nuxt")).toBeDefined()
  })

  it("limits tech badges to 5 and shows remaining count", async () => {
    const manyTechStack = [
      "React",
      "TypeScript",
      "Nuxt",
      "Tailwind",
      "Node.js",
      "PostgreSQL",
      "Docker",
    ]
    await renderSuspended(ProjectTile, { props: { ...defaultProps, techStack: manyTechStack } })

    // Should show first 5
    expect(screen.getByText("React")).toBeDefined()
    expect(screen.getByText("TypeScript")).toBeDefined()
    expect(screen.getByText("Nuxt")).toBeDefined()
    expect(screen.getByText("Tailwind")).toBeDefined()
    expect(screen.getByText("Node.js")).toBeDefined()

    // Should show "+ 2 more" for remaining
    expect(screen.getByText("+ 2 more")).toBeDefined()
  })

  it("does not render dates when not provided", async () => {
    const { container } = await renderSuspended(ProjectTile, {
      props: { ...defaultProps, startDate: undefined, endDate: undefined },
    })
    expect(container.querySelector("time")).toBeNull()
  })

  it("does not render tech stack when empty", async () => {
    const { container } = await renderSuspended(ProjectTile, {
      props: { ...defaultProps, techStack: [] },
    })
    // TechBadge components should not be rendered
    expect(container.textContent).not.toContain("React")
  })

  it("titles the card with an <h3> by default (cards under a section <h2>)", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByRole("heading", { level: 3, name: "Test Project" })).toBeDefined()
  })

  it("titles the card with an <h2> when it sits right under the page <h1>", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps, headingLevel: 2 } })
    expect(screen.getByRole("heading", { level: 2, name: "Test Project" })).toBeDefined()
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull()
  })

  it("names the card link after its title alone, not all of its text", async () => {
    await renderSuspended(ProjectTile, { props: { ...defaultProps } })
    expect(screen.getByRole("link").getAttribute("aria-labelledby")).toBeTruthy()
    expect(screen.getByRole("link", { name: "Test Project" })).toBeDefined()
  })
})
