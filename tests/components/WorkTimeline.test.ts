import { renderSuspended } from "@nuxt/test-utils/runtime"
import { screen } from "@testing-library/vue"
import { describe, it, expect, vi } from "vitest"
import { defineComponent, h } from "vue"
import WorkTimeline from "@/components/content/WorkTimeline.vue"
import WorkTimelineItem from "@/components/content/WorkTimelineItem.vue"

// jsdom has no IntersectionObserver, which motion's `whileInView` relies on
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
)

const defaultProps = {
  title: "Software Engineer",
  duration: "05/2022 - 06/2023",
  location: "Remote",
}

/** Renders a single timeline item with the given props and text content. */
const renderItem = (props: Partial<typeof defaultProps> = {}, content = "Content") =>
  renderSuspended(WorkTimelineItem, {
    props: { ...defaultProps, ...props },
    slots: { default: () => content },
  })

describe("WorkTimelineItem", () => {
  it("renders the title, location and content", async () => {
    await renderItem({}, "Built things")

    expect(screen.getByRole("heading", { name: "Software Engineer" })).toBeDefined()
    expect(screen.getByText("Remote")).toBeDefined()
    expect(screen.getByText("Built things")).toBeDefined()
  })

  it("formats month/year durations", async () => {
    await renderItem()

    expect(screen.getByText("May 2022 – Jun 2023")).toBeDefined()
  })

  it("formats durations that are still ongoing", async () => {
    await renderItem({ duration: "02/2025 - Present" })

    expect(screen.getByText("Feb 2025 – Present")).toBeDefined()
  })

  it("displays durations in other formats as written", async () => {
    await renderItem({ duration: "Jan 2020 - Mar 2021" })

    expect(screen.getByText("Jan 2020 - Mar 2021")).toBeDefined()
  })

  it("tags a role that is still ongoing as current", async () => {
    await renderItem({ duration: "02/2025 - Present" })

    expect(screen.getByText("Current")).toBeDefined()
  })

  it("does not tag a past role as current", async () => {
    await renderItem()

    expect(screen.queryByText("Current")).toBeNull()
  })
})

describe("WorkTimeline", () => {
  it("exposes the items as a labelled list", async () => {
    const Example = defineComponent({
      setup: () => () =>
        h(WorkTimeline, null, () => [
          h(
            WorkTimelineItem,
            { title: "One", duration: "05/2022 - 06/2023", location: "Remote" },
            () => "Content"
          ),
          h(
            WorkTimelineItem,
            { title: "Two", duration: "01/2021 - 04/2022", location: "Remote" },
            () => "Content"
          ),
        ]),
    })
    await renderSuspended(Example)

    expect(screen.getByRole("list", { name: "Work history timeline" })).toBeDefined()
    expect(screen.getAllByRole("listitem").length).toBe(2)
  })
})
