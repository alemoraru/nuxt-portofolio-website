import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import { defineComponent, h } from "vue"
import FilterDropdown from "@/components/FilterDropdown.vue"

describe("FilterDropdown", () => {
  const mockItems = [
    { name: "React", count: 5 },
    { name: "TypeScript", count: 3 },
    { name: "Nuxt", count: 2 },
    { name: "Tailwind", count: 4 },
  ]

  const defaultProps = {
    items: mockItems,
    selectedItems: [] as string[],
    appliedCount: 0,
    label: "Filter by tags",
  }

  const renderDropdown = (props: Partial<typeof defaultProps> = {}) =>
    renderSuspended(FilterDropdown, { props: { ...defaultProps, ...props } })

  /** How many times the dropdown emitted the given event, and with which arguments. */
  type Emitted = () => Record<string, unknown[][]>
  const calls = (emitted: Emitted, event: string) => emitted()[event] ?? []

  const getButton = () => screen.getByRole("button", { name: /Filter by tags/i })

  it("renders the dropdown button", async () => {
    await renderDropdown()

    expect(getButton()).toBeDefined()
  })

  it("displays its label", async () => {
    await renderDropdown()

    expect(screen.getByText("Filter by tags")).toBeDefined()
  })

  it("displays the applied count, not unapplied ticks", async () => {
    const { unmount } = await renderDropdown({ selectedItems: ["React", "TypeScript"] })
    expect(screen.queryByText("2")).toBeNull()
    unmount()

    await renderDropdown({ appliedCount: 2 })
    expect(screen.getByTitle("2 applied").textContent?.trim()).toBe("2")
  })

  it("dropdown is initially closed", async () => {
    await renderDropdown()

    expect(screen.queryByText("Apply")).toBeNull()
    expect(screen.queryByText("Clear")).toBeNull()
  })

  it("opens dropdown when button is clicked", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())

    expect(screen.getByText("Apply")).toBeDefined()
    expect(screen.getByText("Clear")).toBeDefined()
  })

  it("closes dropdown when button is clicked again", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    expect(screen.queryByText("Apply")).not.toBeNull()

    await fireEvent.click(getButton())
    expect(screen.queryByText("Apply")).toBeNull()
  })

  it("renders all filter items with their counts", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())

    expect(screen.getByText(/React/)).toBeDefined()
    expect(screen.getByText("5")).toBeDefined()
    expect(screen.getByText(/TypeScript/)).toBeDefined()
    expect(screen.getByText("3")).toBeDefined()
    expect(screen.getByText(/Nuxt/)).toBeDefined()
    expect(screen.getByText("2")).toBeDefined()
    expect(screen.getByText(/Tailwind/)).toBeDefined()
    expect(screen.getByText("4")).toBeDefined()
  })

  it("narrows the list to items matching the search", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.update(screen.getByRole("textbox"), "type")

    expect(screen.getAllByRole("checkbox").length).toBe(1)
    expect(screen.getByText("TypeScript")).toBeDefined()
  })

  it("shows a message when the search matches nothing", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.update(screen.getByRole("textbox"), "zzz")

    expect(screen.getByText("No matches")).toBeDefined()
  })

  it("resets the search when reopened", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.update(screen.getByRole("textbox"), "type")
    await fireEvent.click(getButton())
    await fireEvent.click(getButton())

    expect(screen.getAllByRole("checkbox").length).toBe(mockItems.length)
  })

  it("emits dismiss when closed without applying", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.keyDown(document, { key: "Escape" })

    expect(calls(emitted, "dismiss")).toHaveLength(1)
  })

  it("does not emit dismiss when applying", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getByText("Apply"))

    expect(calls(emitted, "dismiss")).toHaveLength(0)
  })

  it("renders checkboxes for all items", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())

    expect(screen.getAllByRole("checkbox").length).toBe(mockItems.length)
  })

  it("emits toggle when a checkbox is clicked", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getAllByRole("checkbox")[0])

    expect(calls(emitted, "toggle")).toEqual([["React"]])
  })

  it("emits toggle for each checkbox click", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    const checkboxes = screen.getAllByRole("checkbox")
    await fireEvent.click(checkboxes[0])
    await fireEvent.click(checkboxes[1])

    expect(calls(emitted, "toggle")).toHaveLength(2)
  })

  it("emits apply when Apply button is clicked", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getByText("Apply"))

    expect(calls(emitted, "apply")).toHaveLength(1)
  })

  it("closes dropdown after Apply is clicked", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getByText("Apply"))

    expect(screen.queryByText("Apply")).toBeNull()
  })

  it("emits clear when Clear button is clicked", async () => {
    const { emitted } = await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getByText("Clear"))

    expect(calls(emitted, "clear")).toHaveLength(1)
  })

  it("does not close dropdown after Clear is clicked", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    await fireEvent.click(screen.getByText("Clear"))

    // Dropdown should still be open
    expect(screen.queryByText("Apply")).not.toBeNull()
  })

  it("closes dropdown when clicking outside", async () => {
    const Wrapper = defineComponent({
      setup: () => () => h("div", { "data-testid": "outside" }, [h(FilterDropdown, defaultProps)]),
    })
    await renderSuspended(Wrapper)

    await fireEvent.click(getButton())
    expect(screen.queryByText("Apply")).not.toBeNull()

    await fireEvent.mouseDown(screen.getByTestId("outside"))

    expect(screen.queryByText("Apply")).toBeNull()
  })

  it("does not close dropdown when clicking inside", async () => {
    const { container } = await renderDropdown()

    await fireEvent.click(getButton())

    const dropdown = container.querySelector(".relative")
    if (dropdown) await fireEvent.mouseDown(dropdown)

    expect(screen.queryByText("Apply")).not.toBeNull()
  })

  it("closes dropdown when Escape key is pressed", async () => {
    await renderDropdown()

    await fireEvent.click(getButton())
    expect(screen.queryByText("Apply")).not.toBeNull()

    await fireEvent.keyDown(document, { key: "Escape" })

    expect(screen.queryByText("Apply")).toBeNull()
  })
})
