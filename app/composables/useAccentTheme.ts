import { siteMetadata } from "@/data/metadata"
import { THEME_OPTIONS } from "@/lib/og-theme"
import type { Theme } from "@/lib/types"

const ACCENT_THEME_STORAGE_KEY = "accent-theme"

function isValidTheme(value: string | null): value is Theme {
  return value !== null && (THEME_OPTIONS as string[]).includes(value)
}

/**
 * Reads the accent theme from `localStorage` and, if it's a recognized theme, sets it
 * as the `data-theme` attribute on `<html>`. No-ops if nothing valid is stored, or if
 * `localStorage` is unavailable (e.g. disabled storage, private browsing).
 *
 * @param storageKey - The `localStorage` key the accent theme is persisted under.
 * @param validThemes - The set of recognized theme values; anything else stored is ignored.
 */
function applyStoredAccentTheme(storageKey: string, validThemes: string[]) {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored && validThemes.indexOf(stored) !== -1) {
      document.documentElement.setAttribute("data-theme", stored)
    }
  } catch {
    // localStorage may be unavailable (e.g. disabled storage, private browsing).
  }
}

// Serializes `applyStoredAccentTheme` as a real function (rather than a hand-built string
// of JS) so its logic stays type-checked and reviewable; only the JSON-serialized arguments
// below are spliced into the emitted script, never raw code fragments. Runs synchronously in
// <head>, before the page is painted or hydrated, so the stored accent color applies from the
// first frame; otherwise the page briefly flashes the server-rendered default
// (`siteMetadata.theme`) before switching to the visitor's saved choice.
const NO_FLASH_SCRIPT = `(${applyStoredAccentTheme.toString()})(${JSON.stringify(
  ACCENT_THEME_STORAGE_KEY
)}, ${JSON.stringify(THEME_OPTIONS)})`

/**
 * Reading and updating the current accent color theme. Falls back to `siteMetadata.theme` when
 * no (valid) value has been stored yet. The state is shared app-wide.
 */
export function useAccentTheme() {
  const theme = useState<Theme>("accent-theme", () => siteMetadata.theme)

  const setTheme = (value: Theme) => {
    theme.value = value
  }

  return { theme: readonly(theme), setTheme }
}

/**
 * Wires the accent color theme into the document: applies it as the `data-theme` attribute on
 * `<html>` (which selects the accent CSS variables in main.css), restores the visitor's saved
 * choice from `localStorage`, and persists every change. Call once, from the root component.
 */
export function useAccentThemeSetup() {
  const theme = useState<Theme>("accent-theme", () => siteMetadata.theme)

  useHead({
    htmlAttrs: { "data-theme": theme },
    script: [{ key: "accent-theme-no-flash", innerHTML: NO_FLASH_SCRIPT, tagPosition: "head" }],
  })

  if (import.meta.client) {
    try {
      const stored = localStorage.getItem(ACCENT_THEME_STORAGE_KEY)
      if (isValidTheme(stored)) theme.value = stored
    } catch {
      // localStorage may be unavailable (e.g. disabled storage, private browsing).
    }

    watch(theme, value => {
      try {
        localStorage.setItem(ACCENT_THEME_STORAGE_KEY, value)
      } catch {
        // localStorage may be unavailable (e.g. disabled storage, private browsing).
      }
    })
  }
}
