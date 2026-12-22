import type { LocationQuery, LocationQueryValue } from "vue-router"

/** The first value of a query param, or `undefined` when it's absent. */
export function firstQueryValue(
  value: LocationQueryValue | LocationQueryValue[] | undefined
): string | undefined {
  const first = Array.isArray(value) ? value[0] : value
  return first ?? undefined
}

/**
 * The values of a comma-separated list query param (e.g. `?tags=react,css`), which may also be
 * repeated (`?tags=react&tags=css`).
 */
export function listQueryValues(
  value: LocationQueryValue | LocationQueryValue[] | undefined
): string[] {
  const values = Array.isArray(value) ? value : value != null ? [value] : []
  return values.filter((v): v is string => v != null).flatMap(v => v.split(","))
}

/**
 * Helpers for a listing page's URL state (page number, sort order, filters), shared by the
 * blog, work and projects pages. Every change navigates to the new URL, so the list can be
 * shared, bookmarked and server-rendered as shown.
 * @param path - The listing page's path (e.g. "/blog").
 */
export function useListQuery(path: string) {
  const route = useRoute()

  /** The current page number (1 when absent or not a number). */
  const currentPage = computed(() => Number(firstQueryValue(route.query.page)) || 1)

  /**
   * Navigates to the listing with some query params changed: `undefined` removes a param.
   * Every change other than to the page number goes back to the first page.
   */
  const updateQuery = (changes: Record<string, string | undefined>) => {
    const merged = { ...route.query, ...changes }
    // Drop removed params, and the page number to go back to page 1
    const query: LocationQuery = {}
    for (const [key, value] of Object.entries(merged)) {
      if (key !== "page" && value !== undefined) query[key] = value
    }
    return navigateTo({ path, query })
  }

  return { route, currentPage, updateQuery }
}
