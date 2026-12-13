import { mockNuxtImport, renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen, waitFor } from "@testing-library/vue"
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest"
import ThemeToggleButton from "@/components/ThemeToggleButton.vue"

/** The color mode the mocked `useColorMode()` reports, and a spy on what the button sets. */
const { colorMode } = vi.hoisted(() => ({
  colorMode: {
    value: "light" as "light" | "dark",
    setPreference: (() => {}) as (preference: string) => void,
  },
}))

// Mock the color mode to provide different theme states
mockNuxtImport("useColorMode", () => () => ({
  get value() {
    return colorMode.value
  },
  get preference() {
    return colorMode.value
  },
  set preference(preference: string) {
    colorMode.setPreference(preference)
  },
}))

/** Renders the button in the given color mode, recording every mode it switches to. */
async function renderThemeToggleButton(mode: "light" | "dark" = "light") {
  colorMode.value = mode
  const setPreference = vi.fn<(preference: string) => void>()
  colorMode.setPreference = setPreference
  const result = await renderSuspended(ThemeToggleButton)
  return { ...result, setPreference }
}

const getToggleButton = () => screen.getByRole("button", { name: /switch to (dark|light) mode/i })

describe("ThemeToggleButton", () => {
  beforeEach(() => {
    colorMode.value = "light"
  })

  it("renders the component", async () => {
    const { container } = await renderThemeToggleButton()

    // Component should render
    expect(container.firstChild).not.toBeNull()
  })

  it("renders the toggle button after mounting", async () => {
    await renderThemeToggleButton()

    await waitFor(() => {
      expect(getToggleButton()).toBeDefined()
    })
  })

  it("displays correct aria-label for light theme", async () => {
    await renderThemeToggleButton("light")

    await waitFor(() => {
      expect(screen.getByLabelText(/switch to dark mode/i)).toBeDefined()
    })
  })

  it("displays correct aria-label for dark theme", async () => {
    await renderThemeToggleButton("dark")

    await waitFor(() => {
      expect(screen.getByLabelText(/switch to light mode/i)).toBeDefined()
    })
  })

  it("switches to 'dark' when in light mode", async () => {
    const { setPreference } = await renderThemeToggleButton("light")

    await fireEvent.click(getToggleButton())

    expect(setPreference).toHaveBeenCalledWith("dark")
    expect(setPreference).toHaveBeenCalledTimes(1)
  })

  it("switches to 'light' when in dark mode", async () => {
    const { setPreference } = await renderThemeToggleButton("dark")

    await fireEvent.click(getToggleButton())

    expect(setPreference).toHaveBeenCalledWith("light")
    expect(setPreference).toHaveBeenCalledTimes(1)
  })

  it("renders sun icon when in dark mode", async () => {
    await renderThemeToggleButton("dark")

    await waitFor(() => {
      // Check for SVG icon (sun icon should be present)
      const icon = getToggleButton().querySelector("svg")
      expect(icon).not.toBeNull()
    })
  })

  it("renders moon icon when in light mode", async () => {
    await renderThemeToggleButton("light")

    await waitFor(() => {
      // Check for SVG icon (moon icon should be present)
      const icon = getToggleButton().querySelector("svg")
      expect(icon).not.toBeNull()
    })
  })

  it("button is clickable multiple times", async () => {
    const { setPreference } = await renderThemeToggleButton("light")

    const button = getToggleButton()
    await fireEvent.click(button)
    await fireEvent.click(button)
    await fireEvent.click(button)

    expect(setPreference).toHaveBeenCalledTimes(3)
  })

  it("opens the accent color menu from the caret button", async () => {
    await renderThemeToggleButton()

    await fireEvent.click(screen.getByRole("button", { name: "Choose accent color" }))

    expect(screen.getByRole("button", { name: "Switch to rose theme" })).toBeDefined()
  })

  it("opens the accent color menu on right-click", async () => {
    await renderThemeToggleButton()

    await fireEvent.contextMenu(getToggleButton())

    expect(screen.getByRole("button", { name: "Switch to rose theme" })).toBeDefined()
  })
})

describe("ThemeToggleButton circular reveal", () => {
  /** Stubs `matchMedia` so only the reduced-motion query matches when `reduce` is true. */
  const stubReducedMotion = (reduce: boolean) =>
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: reduce && query === "(prefers-reduced-motion: reduce)",
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as MediaQueryList
    )

  /** Installs a fake View Transitions API that runs the update callback straight away. */
  const stubViewTransition = () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update()
      return { ready: Promise.resolve(), finished: Promise.resolve() } as ViewTransition
    })
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      value: startViewTransition,
    })
    document.documentElement.animate = vi.fn() as unknown as typeof document.documentElement.animate
    return startViewTransition
  }

  afterEach(() => {
    vi.restoreAllMocks()
    delete (document as { startViewTransition?: unknown }).startViewTransition
  })

  it("plays the reveal when motion is allowed", async () => {
    stubReducedMotion(false)
    const startViewTransition = stubViewTransition()
    const { setPreference } = await renderThemeToggleButton("light")

    await fireEvent.click(getToggleButton())

    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(setPreference).toHaveBeenCalledWith("dark")
  })

  it("switches the theme instantly, without the reveal, when reduced motion is on", async () => {
    stubReducedMotion(true)
    const startViewTransition = stubViewTransition()
    const { setPreference } = await renderThemeToggleButton("light")

    await fireEvent.click(getToggleButton())

    expect(startViewTransition).not.toHaveBeenCalled()
    expect(setPreference).toHaveBeenCalledWith("dark")
  })
})
