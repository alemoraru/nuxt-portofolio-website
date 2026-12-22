import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen, waitFor } from "@testing-library/vue"
import { describe, it, expect, vi, beforeEach } from "vitest"
import ProjectImageCarousel from "@/components/ProjectImageCarousel.vue"

// Embla mock-related functions and state
const { mockApi } = vi.hoisted(() => {
  const api = {
    scrollPrev: vi.fn(),
    scrollNext: vi.fn(),
    scrollTo: vi.fn(),
    selectedScrollSnap: vi.fn(() => 0),
    canScrollPrev: vi.fn(() => false),
    canScrollNext: vi.fn(() => false),
    on: vi.fn(),
    off: vi.fn(),
  }
  return { mockApi: api }
})

vi.mock("embla-carousel-vue", async () => {
  const { ref, shallowRef } = await import("vue")
  return { default: () => [ref(), shallowRef(mockApi)] }
})

// Fixture data
const ONE_IMAGE = [{ src: "/a.jpg", alt: "Alpha" }]
const TWO_IMAGES = [
  { src: "/a.jpg", alt: "Alpha" },
  { src: "/b.jpg", alt: "Beta" },
]
const EIGHT_IMAGES = Array.from({ length: 8 }, (_, i) => ({
  src: `/img${i + 1}.jpg`,
  alt: `Image ${i + 1}`,
}))
const NINE_IMAGES = Array.from({ length: 9 }, (_, i) => ({
  src: `/img${i + 1}.jpg`,
  alt: `Image ${i + 1}`,
}))

const renderCarousel = (images: { src: string; alt: string }[]) =>
  renderSuspended(ProjectImageCarousel, { props: { images } })

describe("ProjectImageCarousel", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockApi.selectedScrollSnap.mockReturnValue(0)
  })

  it("renders nothing when the images array is empty", async () => {
    await renderCarousel([])
    expect(screen.queryByRole("region")).toBeNull()
    expect(screen.queryByRole("img")).toBeNull()
  })

  it("renders all images with their alt text", async () => {
    await renderCarousel(TWO_IMAGES)
    expect(screen.getByAltText("Alpha")).toBeDefined()
    expect(screen.getByAltText("Beta")).toBeDefined()
  })

  it("does not render navigation controls for a single image", async () => {
    await renderCarousel(ONE_IMAGE)
    expect(screen.queryByLabelText("Previous slide")).toBeNull()
    expect(screen.queryByLabelText("Next slide")).toBeNull()
  })

  it("renders prev/next buttons when there are multiple images", async () => {
    await renderCarousel(TWO_IMAGES)
    expect(screen.getByLabelText("Previous slide")).toBeDefined()
    expect(screen.getByLabelText("Next slide")).toBeDefined()
  })

  it("calls scrollPrev when the previous button is clicked", async () => {
    await renderCarousel(TWO_IMAGES)
    await fireEvent.click(screen.getByLabelText("Previous slide"))
    expect(mockApi.scrollPrev).toHaveBeenCalledOnce()
  })

  it("calls scrollNext when the next button is clicked", async () => {
    await renderCarousel(TWO_IMAGES)
    await fireEvent.click(screen.getByLabelText("Next slide"))
    expect(mockApi.scrollNext).toHaveBeenCalledOnce()
  })

  it("steps through the slides with the arrow keys", async () => {
    await renderCarousel(TWO_IMAGES)
    const region = screen.getByRole("region")

    await fireEvent.keyDown(region, { key: "ArrowRight" })
    expect(mockApi.scrollNext).toHaveBeenCalledOnce()

    await fireEvent.keyDown(region, { key: "ArrowLeft" })
    expect(mockApi.scrollPrev).toHaveBeenCalledOnce()
  })

  describe("pill indicators (≤ 8 images)", () => {
    it("renders one pill per image", async () => {
      await renderCarousel(EIGHT_IMAGES)
      EIGHT_IMAGES.forEach((_, i) => {
        expect(screen.getByLabelText(`Go to slide ${i + 1}`)).toBeDefined()
      })
    })

    it("calls scrollTo with the correct index when a pill is clicked", async () => {
      await renderCarousel(TWO_IMAGES)
      await fireEvent.click(screen.getByLabelText("Go to slide 2"))
      expect(mockApi.scrollTo).toHaveBeenCalledWith(1)
    })
  })

  describe("lightbox", () => {
    it("opens the current slide in a modal dialog", async () => {
      mockApi.selectedScrollSnap.mockReturnValue(1)
      await renderCarousel(TWO_IMAGES)

      await fireEvent.click(screen.getByLabelText("Expand image: Beta"))

      expect(await screen.findByRole("dialog", { name: "Image preview: Beta" })).toBeDefined()
      expect(screen.getByText("Image 2 of 2")).toBeDefined()
    })

    it("scrolls the carousel to the image the reader stopped on when it closes", async () => {
      await renderCarousel(TWO_IMAGES)

      await fireEvent.click(screen.getByLabelText("Expand image: Alpha"))
      await fireEvent.click(await screen.findByRole("button", { name: "Next image" }))
      await fireEvent.click(screen.getByRole("button", { name: "Close image preview" }))

      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      expect(mockApi.scrollTo).toHaveBeenCalledWith(1)
    })

    it("returns focus to the expand button when it closes", async () => {
      await renderCarousel(TWO_IMAGES)
      const expand = screen.getByLabelText("Expand image: Alpha")

      await fireEvent.click(expand)
      await screen.findByRole("dialog")
      await fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })

      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
      await waitFor(() => expect(document.activeElement).toBe(expand))
    })
  })

  describe("numeric counter (> 8 images)", () => {
    it("shows a counter instead of pills", async () => {
      await renderCarousel(NINE_IMAGES)
      expect(screen.queryByLabelText("Go to slide 1")).toBeNull()
      expect(screen.getByText(/1 \/ 9/)).toBeDefined()
    })
  })
})
