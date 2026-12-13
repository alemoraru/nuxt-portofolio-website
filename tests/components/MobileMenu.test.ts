import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen } from "@testing-library/vue"
import { describe, it, expect, afterEach } from "vitest"
import { defineComponent, h, ref } from "vue"
import MobileMenu from "@/components/MobileMenu.vue"
import { navItems } from "@/lib/constants"

/** The `isOpen` values the menu has asked its parent to set, via `v-model:is-open`. */
type Emitted = () => Record<string, unknown[][]>
const openUpdates = (emitted: Emitted) => (emitted()["update:isOpen"] ?? []).map(([v]) => v)

/**
 * Renders the menu as a controlled component: the parent owns `isOpen` and only records the
 * menu's requests to change it, so the menu stays as rendered unless a test re-renders it.
 */
const renderMenu = (isOpen: boolean) =>
  renderSuspended(MobileMenu, { props: { isOpen, "onUpdate:isOpen": () => {} } })

describe("MobileMenu", () => {
  afterEach(() => {
    // Clean up body overflow style after each test
    document.body.style.overflow = ""
  })

  it("renders nothing when isOpen is false", async () => {
    const { container } = await renderMenu(false)

    // AnimatePresence should not render the menu when closed
    expect(container.querySelector("ul")).toBeNull()
  })

  it("renders the menu when isOpen is true", async () => {
    await renderMenu(true)

    const menu = screen.getByRole("list")
    expect(menu).toBeDefined()
  })

  it("renders all navigation items from navItems constant", async () => {
    await renderMenu(true)

    navItems.forEach(({ name }) => {
      expect(screen.getByText(name)).toBeDefined()
    })
  })

  it("renders navigation links with correct hrefs", async () => {
    await renderMenu(true)

    navItems.forEach(({ name, path }) => {
      const link = screen.getByText(name).closest("a")
      expect(link?.getAttribute("href")).toBe(path)
    })
  })

  it("renders item numbers (01, 02, 03, 04) for each nav item", async () => {
    await renderMenu(true)

    navItems.forEach((_, idx) => {
      const number = `0${idx + 1}`
      expect(screen.getByText(number)).toBeDefined()
    })
  })

  it("asks to close when a link is clicked", async () => {
    const { emitted } = await renderMenu(true)

    await fireEvent.click(screen.getByText("Home"))

    expect(openUpdates(emitted)).toEqual([false])
  })

  it("asks to close for each link click", async () => {
    const { emitted } = await renderMenu(true)

    await fireEvent.click(screen.getByText("Home"))
    await fireEvent.click(screen.getByText("Work"))

    expect(openUpdates(emitted)).toEqual([false, false])
  })

  it("sets body overflow to hidden when menu opens", async () => {
    const { rerender } = await renderMenu(false)

    expect(document.body.style.overflow).toBe("")

    await rerender({ isOpen: true })

    expect(document.body.style.overflow).toBe("hidden")
  })

  it("resets body overflow when menu closes", async () => {
    const { rerender } = await renderMenu(true)

    expect(document.body.style.overflow).toBe("hidden")

    await rerender({ isOpen: false })

    expect(document.body.style.overflow).toBe("")
  })

  it("closes menu when clicking outside", async () => {
    const isOpen = ref(true)
    const Wrapper = defineComponent({
      setup: () => () =>
        h("div", { "data-testid": "outside" }, [
          h(MobileMenu, {
            isOpen: isOpen.value,
            "onUpdate:isOpen": (v: boolean) => (isOpen.value = v),
          }),
        ]),
    })
    await renderSuspended(Wrapper)

    await fireEvent.mouseDown(screen.getByTestId("outside"))

    expect(isOpen.value).toBe(false)
  })

  it("does not close menu when clicking inside the menu", async () => {
    const { emitted } = await renderMenu(true)

    await fireEvent.mouseDown(screen.getByRole("list"))

    // Should not ask to close when clicking inside
    expect(openUpdates(emitted)).toEqual([])
  })

  it("renders correct number of list items", async () => {
    await renderMenu(true)

    const listItems = screen.getAllByRole("listitem")
    expect(listItems.length).toBe(navItems.length)
  })
})
