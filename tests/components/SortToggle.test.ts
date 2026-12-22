import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import SortToggle from "@/components/SortToggle.vue"

describe("SortToggle", () => {
  const options = [
    { label: "Newest first", value: "newest" },
    { label: "Oldest first", value: "oldest" },
  ]

  const renderToggle = (sortOrder = "newest") =>
    renderSuspended(SortToggle, { props: { sortOrder, options } })

  /** The sort orders the toggle has asked for, in order. */
  const changes = (emitted: () => Record<string, unknown[][]>) =>
    (emitted().change ?? []).map(([order]) => order)

  it("displays the currently selected option label", async () => {
    const { rerender } = await renderToggle()
    expect(screen.getByText("Newest first")).toBeDefined()

    await rerender({ sortOrder: "oldest" })
    expect(screen.getByText("Oldest first")).toBeDefined()
  })

  it("shows 'Sort' as fallback when no matching option is found", async () => {
    const { container } = await renderToggle("invalid")

    expect(container.textContent).toContain("Sort")
  })

  it("names the current order and the action for assistive technology", async () => {
    await renderToggle()

    expect(screen.getByRole("button", { name: "Newest first, change sort order" })).toBeDefined()
  })

  it("switches to the other option when clicked", async () => {
    const { emitted } = await renderToggle()

    await fireEvent.click(screen.getByRole("button"))

    expect(changes(emitted)).toEqual(["oldest"])
  })

  it("wraps around to the first option from the last", async () => {
    const { emitted } = await renderToggle("oldest")

    await fireEvent.click(screen.getByRole("button"))

    expect(changes(emitted)).toEqual(["newest"])
  })

  it("flips the chevron for the second option only", async () => {
    const { container, rerender } = await renderToggle()
    expect(container.querySelector("svg")?.getAttribute("class")).not.toContain("rotate-180")

    await rerender({ sortOrder: "oldest" })
    expect(container.querySelector("svg")?.getAttribute("class")).toContain("rotate-180")
  })
})
