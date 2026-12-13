import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect } from "vitest"
import AppFooter from "@/components/AppFooter.vue"
import { footerConfig } from "@/data/content"
import { appVersion } from "@/lib/constants"

describe("AppFooter", () => {
  it("renders the footer element with the correct id", async () => {
    await renderSuspended(AppFooter)
    const footer = document.getElementById("footerPortfolio")
    expect(footer).not.toBeNull()
    expect(footer?.tagName).toBe("FOOTER")
  })

  it("renders the copyright text with the current year", async () => {
    await renderSuspended(AppFooter)
    const year = new Date().getFullYear()
    expect(screen.getByText(new RegExp(`© ${year}`))).toBeDefined()
  })

  it("renders the copyright name", async () => {
    await renderSuspended(AppFooter)
    expect(screen.getByText(new RegExp(footerConfig.copyrightName))).toBeDefined()
  })

  it("renders social links with correct aria-labels", async () => {
    await renderSuspended(AppFooter)
    expect(screen.getByLabelText("GitHub")).toBeDefined()
    expect(screen.getByLabelText("LinkedIn")).toBeDefined()
    // Email opens in a new tab, and says so
    expect(screen.getByLabelText("Email (opens in a new tab)")).toBeDefined()
  })

  it("renders the email link with a mailto: prefix", async () => {
    await renderSuspended(AppFooter)
    const emailLink = screen.getByLabelText("Email (opens in a new tab)")
    const expectedEmail = footerConfig.socialLinks.email.startsWith("mailto:")
      ? footerConfig.socialLinks.email
      : `mailto:${footerConfig.socialLinks.email}`
    expect(emailLink.getAttribute("href")).toBe(expectedEmail)
  })

  it("renders the version number", async () => {
    await renderSuspended(AppFooter)
    expect(screen.getByText(appVersion)).toBeDefined()
  })

  it("renders social links as anchor elements", async () => {
    await renderSuspended(AppFooter)
    const githubLink = screen.getByLabelText("GitHub")
    expect(githubLink.tagName).toBe("A")
  })
})
