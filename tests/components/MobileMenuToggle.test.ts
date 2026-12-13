import { renderSuspended } from "@nuxt/test-utils/runtime"
import userEvent from "@testing-library/user-event"
import { fireEvent, screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import MobileMenuToggle from "@/components/MobileMenuToggle.vue"

/** How many times the toggle has emitted its `toggle` event. */
type Emitted = () => Record<string, unknown[][]>
const toggleCount = (emitted: Emitted) => emitted().toggle?.length ?? 0

describe("MobileMenuToggle", () => {
  it("renders the toggle button", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    const button = screen.getByRole("button")
    expect(button).toBeDefined()
  })

  it("displays 'Open menu' aria-label when closed", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    expect(screen.getByLabelText("Open menu")).toBeDefined()
  })

  it("displays 'Close menu' aria-label when open", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: true } })

    expect(screen.getByLabelText("Close menu")).toBeDefined()
  })

  it("has aria-expanded set to false when closed", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    const button = screen.getByRole("button")
    expect(button.getAttribute("aria-expanded")).toBe("false")
  })

  it("has aria-expanded set to true when open", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: true } })

    const button = screen.getByRole("button")
    expect(button.getAttribute("aria-expanded")).toBe("true")
  })

  it("emits toggle when clicked", async () => {
    const { emitted } = await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    await fireEvent.click(screen.getByRole("button"))

    expect(toggleCount(emitted)).toBe(1)
  })

  it("emits toggle on each click", async () => {
    const { emitted } = await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    const button = screen.getByRole("button")
    await fireEvent.click(button)
    await fireEvent.click(button)
    await fireEvent.click(button)

    expect(toggleCount(emitted)).toBe(3)
  })

  it("toggles from the keyboard with Enter and Space", async () => {
    const user = userEvent.setup()
    const { emitted } = await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button"))

    await user.keyboard("{Enter}")
    expect(toggleCount(emitted)).toBe(1)

    await user.keyboard(" ")
    expect(toggleCount(emitted)).toBe(2)
  })

  it("does not toggle on mouse down alone (it waits for the click)", async () => {
    const { emitted } = await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    await fireEvent.mouseDown(screen.getByRole("button"))

    expect(toggleCount(emitted)).toBe(0)
  })

  it("is a plain button that won't submit a surrounding form", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })
    expect(screen.getByRole("button").getAttribute("type")).toBe("button")
  })

  it("renders three hamburger bars (spans)", async () => {
    await renderSuspended(MobileMenuToggle, { props: { isOpen: false } })

    // Should have 3 motion.span elements for the hamburger icon
    const spans = screen.getByRole("button").querySelectorAll("span")
    expect(spans.length).toBe(3)
  })
})
