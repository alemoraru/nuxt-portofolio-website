import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen, waitFor } from "@testing-library/vue"
import { describe, it, expect, beforeEach, vi } from "vitest"
import ShareButton from "@/components/ShareButton.vue"

const URL = "https://example.com/blog/my-post"
const TITLE = "My Post & More"

const renderShareButton = () => renderSuspended(ShareButton, { props: { url: URL, title: TITLE } })
const openPopover = () => fireEvent.click(screen.getByRole("button", { name: /share/i }))

describe("ShareButton", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true })
  })

  it("keeps the popover closed until clicked", async () => {
    await renderShareButton()
    expect(screen.queryByText("LinkedIn")).toBeNull()
  })

  it("opens a popover with LinkedIn, X, Email and copy options", async () => {
    await renderShareButton()
    await openPopover()

    const linkedin = await screen.findByRole("link", { name: /linkedin/i })
    expect(linkedin.getAttribute("href")).toContain(encodeURIComponent(URL))
    expect(linkedin.getAttribute("target")).toBe("_blank")
    expect(screen.getByRole("link", { name: /x \(twitter\)/i }).getAttribute("href")).toContain(
      encodeURIComponent(TITLE)
    )
    expect(screen.getByRole("link", { name: /email/i }).getAttribute("href")).toMatch(/^mailto:/)
    expect(screen.getByRole("button", { name: /copy link/i })).toBeDefined()
  })

  it("tells screen readers which share links open in a new tab", async () => {
    await renderShareButton()
    await openPopover()

    expect(await screen.findByRole("link", { name: "LinkedIn (opens in a new tab)" })).toBeDefined()
    expect(screen.getByRole("link", { name: "X (Twitter) (opens in a new tab)" })).toBeDefined()
    // Email opens the mail app in place, so it gets no hint
    expect(screen.getByRole("link", { name: "Email" })).toBeDefined()
  })

  it("closes on Escape", async () => {
    await renderShareButton()
    await openPopover()
    await screen.findByText("LinkedIn")

    await fireEvent.keyDown(document.activeElement ?? document, { key: "Escape" })
    await waitFor(() => expect(screen.queryByText("LinkedIn")).toBeNull())
  })

  it("copies the link and confirms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })

    await renderShareButton()
    await openPopover()
    await fireEvent.click(await screen.findByRole("button", { name: /copy link/i }))

    await waitFor(() => expect(screen.getByText("Link copied!")).toBeDefined())
    expect(writeText).toHaveBeenCalledWith(URL)
  })
})
