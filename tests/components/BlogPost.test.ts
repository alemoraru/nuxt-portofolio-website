import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import BlogPost from "@/components/BlogPost.vue"

describe("BlogPost", () => {
  const defaultProps = {
    slug: "test-blog-post",
    title: "Test Blog Post",
    summary: "This is a test blog post summary with some content.",
    date: "2024-01-15",
    tags: ["React", "TypeScript", "Testing"],
  }

  it("renders the blog post title", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByText("Test Blog Post")).toBeDefined()
  })

  it("renders the blog post link with correct href", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    const link = screen.getByText("Test Blog Post").closest("a")
    expect(link?.getAttribute("href")).toBe("/blog/test-blog-post")
  })

  it("renders the blog post summary", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByText("This is a test blog post summary with some content.")).toBeDefined()
  })

  it("renders the formatted date", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    // The date "2024-01-15" should be formatted as "Jan 15, 2024" (short month)
    expect(screen.getByText("Jan 15, 2024")).toBeDefined()
  })

  it("renders the date with correct datetime attribute", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    const timeElement = screen.getByText("Jan 15, 2024")
    expect(timeElement.tagName).toBe("TIME")
    expect(timeElement.getAttribute("datetime")).toBe("2024-01-15")
  })

  it("renders all tags when provided", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByText("React")).toBeDefined()
    expect(screen.getByText("TypeScript")).toBeDefined()
    expect(screen.getByText("Testing")).toBeDefined()
  })

  it("does not render tags section when tags array is empty", async () => {
    const { container } = await renderSuspended(BlogPost, { props: { ...defaultProps, tags: [] } })
    // No tags should be rendered
    expect(container.querySelector(".flex.flex-wrap.gap-2.mt-3")).toBeNull()
  })

  it("does not render tags section when tags is undefined", async () => {
    const { container } = await renderSuspended(BlogPost, {
      props: { ...defaultProps, tags: undefined },
    })
    // No tags should be rendered
    expect(container.querySelector(".flex.flex-wrap.gap-2.mt-3")).toBeNull()
  })

  it("renders the 'Read article' call-to-action", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByText("Read article")).toBeDefined()
  })

  it("renders the arrow indicator", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByText("→")).toBeDefined()
  })

  it("does not render date when not provided", async () => {
    const { container } = await renderSuspended(BlogPost, { props: { ...defaultProps, date: "" } })
    expect(container.querySelector("time")).toBeNull()
  })

  it("titles the card with an <h3> by default (cards under a section <h2>)", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByRole("heading", { level: 3, name: "Test Blog Post" })).toBeDefined()
  })

  it("titles the card with an <h2> when it sits right under the page <h1>", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps, headingLevel: 2 } })
    expect(screen.getByRole("heading", { level: 2, name: "Test Blog Post" })).toBeDefined()
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull()
  })

  it("names the card link after its title alone, not all of its text", async () => {
    await renderSuspended(BlogPost, { props: { ...defaultProps } })
    expect(screen.getByRole("link").getAttribute("aria-labelledby")).toBeTruthy()
    expect(screen.getByRole("link", { name: "Test Blog Post" })).toBeDefined()
  })
})
