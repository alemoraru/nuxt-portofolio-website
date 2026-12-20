import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import ViewAllHeader from "@/components/ViewAllHeader.vue"

describe("ViewAllHeader", () => {
  it("renders the section title as a heading", async () => {
    await renderSuspended(ViewAllHeader, {
      props: {
        title: "Recent Blog Posts",
        pageUrl: "/blog",
        itemCount: 12,
        itemLabel: "blog posts",
      },
    })
    expect(screen.getByRole("heading", { level: 2, name: "Recent Blog Posts" })).toBeDefined()
  })

  it("names the link after what it lists, not just the count", async () => {
    await renderSuspended(ViewAllHeader, {
      props: {
        title: "Recent Blog Posts",
        pageUrl: "/blog",
        itemCount: 12,
        itemLabel: "blog posts",
      },
    })
    const link = screen.getByRole("link", { name: "View all 12 blog posts" })
    expect(link.getAttribute("href")).toBe("/blog")
  })
})
