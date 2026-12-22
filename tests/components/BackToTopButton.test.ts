import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen, waitFor } from "@testing-library/vue"
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import BackToTopButton from "@/components/BackToTopButton.vue"

/**
 * Drives the window scroll position and dispatches the matching scroll event.
 * The component listens via `requestAnimationFrame`, which jsdom runs on a timer,
 * so callers wait for the button afterwards.
 */
const setScrollY = (value: number) => {
  Object.defineProperty(window, "scrollY", { value, configurable: true, writable: true })
  return fireEvent.scroll(window)
}

describe("BackToTopButton", () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true, writable: true })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it("is hidden when the page is at the top", async () => {
    await renderSuspended(BackToTopButton)
    expect(screen.queryByRole("button", { name: /back to top/i })).toBeNull()
  })

  it("appears after scrolling past the threshold", async () => {
    await renderSuspended(BackToTopButton)

    await setScrollY(800)

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /back to top/i })).toBeDefined()
    })
  })

  it("smoothly scrolls to the top when clicked", async () => {
    await renderSuspended(BackToTopButton)

    await setScrollY(800)
    const button = await screen.findByRole("button", { name: /back to top/i })
    await fireEvent.click(button)

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" })
  })
})
