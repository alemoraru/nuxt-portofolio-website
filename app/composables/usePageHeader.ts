/**
 * Title + subtitle for the currently viewed detail page (blog post, project, or work
 * item), needed to render the mobile header flip. The subtitle's meaning is left up to
 * the caller - e.g. "Jane Doe's Blog · Apr 18, 2025" for a post, "Acme Corp · 2022 - 2024"
 * for a work item.
 */
export interface PageHeaderInfo {
  title: string
  subtitle: string
}

/**
 * Reading and updating the current detail page's header info (title + subtitle), so that
 * `AppHeader`, which lives outside the page content in the layout, can render its mobile
 * header flip without needing the page data passed down as props. The state is shared
 * app-wide.
 */
export function usePageHeader() {
  const headerInfo = useState<PageHeaderInfo | null>("page-header-info", () => null)

  const setHeaderInfo = (info: PageHeaderInfo | null) => {
    headerInfo.value = info
  }

  return { headerInfo: readonly(headerInfo), setHeaderInfo }
}
