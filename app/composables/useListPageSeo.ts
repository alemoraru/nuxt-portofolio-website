import { siteMetadata } from "@/data/metadata"
import type { MaybeRefOrGetter } from "vue"

/**
 * Title, description and canonical URL for a paginated listing page (e.g. /blog). The canonical
 * URL reflects the current page number only; sort and filter params are left out of it to avoid
 * duplicate-content issues.
 * @param path - The listing page's path (e.g. "/blog").
 * @param title - The page title.
 * @param description - The page description.
 * @param page - The current page number.
 */
export function useListPageSeo(
  path: string,
  title: string,
  description: string,
  page: MaybeRefOrGetter<number>
) {
  const canonical = computed(() => {
    const current = toValue(page)
    return `${siteMetadata.siteUrl}${current > 1 ? `${path}?page=${current}` : path}`
  })

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: "website",
    ogUrl: canonical,
  })
  useHead({ link: [{ rel: "canonical", key: "canonical", href: canonical }] })
}
