import { renderSuspended } from "@nuxt/test-utils/runtime"
import { fireEvent, screen, waitFor } from "@testing-library/vue"
import { describe, expect, it } from "vitest"
import { defineComponent, h, ref, type PropType } from "vue"
import ImageLightbox, { type LightboxImage } from "@/components/ImageLightbox.vue"

const ONE_IMAGE: LightboxImage[] = [{ src: "/a.jpg", alt: "Alpha" }]
const THREE_IMAGES: LightboxImage[] = [
  { src: "/a.jpg", alt: "Alpha" },
  { src: "/b.jpg", alt: "Beta" },
  { src: "/c.jpg", alt: "Gamma" },
]

/** Renders the lightbox with real open/index state and a labelled trigger button. */
const Harness = defineComponent({
  props: {
    images: { type: Array as PropType<LightboxImage[]>, required: true },
    browsable: { type: Boolean, default: true },
  },
  setup(props) {
    const open = ref(false)
    const index = ref(0)
    return () => [
      h("button", { type: "button" }, "Before"),
      h(
        ImageLightbox,
        {
          images: props.images,
          open: open.value,
          "onUpdate:open": (value: boolean) => (open.value = value),
          index: index.value,
          // Without an index binding, the lightbox only shows the image at `index`.
          ...(props.browsable && { "onUpdate:index": (value: number) => (index.value = value) }),
        },
        { trigger: () => h("button", { type: "button" }, "Expand") }
      ),
    ]
  },
})

const renderHarness = (images: LightboxImage[], browsable = true) =>
  renderSuspended(Harness, { props: { images, browsable } })

const openLightbox = () => fireEvent.click(screen.getByRole("button", { name: "Expand" }))

describe("ImageLightbox", () => {
  it("is closed until the trigger is pressed", async () => {
    await renderHarness(ONE_IMAGE)
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("opens a dialog named after the image and hides the page behind it", async () => {
    await renderHarness(ONE_IMAGE)
    expect(screen.getByRole("button", { name: "Before" })).toBeDefined()
    await openLightbox()

    expect(screen.getByRole("dialog", { name: "Image preview: Alpha" })).toBeDefined()
    // The dialog marks everything outside it aria-hidden, so it drops out of the a11y tree.
    await waitFor(() => expect(screen.queryByRole("button", { name: "Before" })).toBeNull())
    expect(screen.getByRole("img", { name: "Alpha" })).toBeDefined()
    expect(screen.getByRole("link", { name: "Download image" }).getAttribute("href")).toBe("/a.jpg")
  })

  it("moves focus into the dialog, onto the close button", async () => {
    await renderHarness(ONE_IMAGE)
    await openLightbox()

    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Close image preview" })
      )
    )
  })

  it("closes on Escape and returns focus to the trigger", async () => {
    await renderHarness(ONE_IMAGE)
    const trigger = screen.getByRole("button", { name: "Expand" })
    await openLightbox()
    await waitFor(() => expect(screen.getByRole("dialog")).toBeDefined())

    await fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it("closes from the close button and returns focus to the trigger", async () => {
    await renderHarness(ONE_IMAGE)
    const trigger = screen.getByRole("button", { name: "Expand" })
    await openLightbox()

    await fireEvent.click(screen.getByRole("button", { name: "Close image preview" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it("closes when the backdrop is clicked, but not when the image is", async () => {
    await renderHarness(ONE_IMAGE)
    await openLightbox()

    await fireEvent.click(screen.getByRole("img", { name: "Alpha" }))
    expect(screen.getByRole("dialog")).toBeDefined()

    await fireEvent.click(screen.getByRole("dialog"))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("has no browsing controls or description for a single image", async () => {
    await renderHarness(ONE_IMAGE)
    await openLightbox()

    expect(screen.queryByRole("button", { name: "Next image" })).toBeNull()
    expect(screen.getByRole("dialog").hasAttribute("aria-describedby")).toBe(false)
  })

  it("has no browsing controls when no index binding is given", async () => {
    await renderHarness(THREE_IMAGES, false)
    await openLightbox()

    expect(screen.queryByRole("button", { name: "Next image" })).toBeNull()
  })

  describe("with several images", () => {
    it("describes the position and steps with the buttons, wrapping around", async () => {
      await renderHarness(THREE_IMAGES)
      await openLightbox()

      const dialog = screen.getByRole("dialog")
      expect(dialog.getAttribute("aria-describedby")).toBeTruthy()
      expect(screen.getByText("Image 1 of 3")).toBeDefined()

      await fireEvent.click(screen.getByRole("button", { name: "Next image" }))
      expect(screen.getByRole("dialog", { name: "Image preview: Beta" })).toBeDefined()
      expect(screen.getByText("Image 2 of 3")).toBeDefined()

      await fireEvent.click(screen.getByRole("button", { name: "Previous image" }))
      await fireEvent.click(screen.getByRole("button", { name: "Previous image" }))
      await waitFor(() => expect(screen.getByRole("img", { name: "Gamma" })).toBeDefined())
    })

    it("steps with the arrow keys", async () => {
      await renderHarness(THREE_IMAGES)
      await openLightbox()
      const dialog = screen.getByRole("dialog")

      await fireEvent.keyDown(dialog, { key: "ArrowRight" })
      await waitFor(() => expect(screen.getByRole("img", { name: "Beta" })).toBeDefined())

      await fireEvent.keyDown(dialog, { key: "ArrowLeft" })
      await waitFor(() => expect(screen.getByRole("img", { name: "Alpha" })).toBeDefined())
    })

    it("announces position changes politely", async () => {
      await renderHarness(THREE_IMAGES)
      await openLightbox()
      expect(screen.getByText("Image 1 of 3").getAttribute("aria-live")).toBe("polite")
    })
  })
})
