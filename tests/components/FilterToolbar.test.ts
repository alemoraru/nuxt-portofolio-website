import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import { h } from "vue"
import FilterToolbar from "@/components/FilterToolbar.vue"

const renderToolbar = (resultCount = 3) =>
  renderSuspended(FilterToolbar, {
    props: { resultCount, resultLabel: "post" },
    slots: {
      filter: () => h("button", "Filter"),
      sort: () => h("button", "Sort"),
    },
  })

describe("FilterToolbar", () => {
  it("renders the filter and sort controls", async () => {
    await renderToolbar()

    expect(screen.getByText("Filter")).toBeDefined()
    expect(screen.getByText("Sort")).toBeDefined()
  })

  it("pluralizes the result label", async () => {
    const { container, rerender } = await renderToolbar()
    expect(container.textContent).toContain("3 posts")

    await rerender({ resultCount: 0 })
    expect(container.textContent).toContain("0 posts")
  })

  it("uses the singular label for a single result", async () => {
    const { container } = await renderToolbar(1)

    expect(container.textContent).toContain("1 post")
    expect(container.textContent).not.toContain("1 posts")
  })
})
