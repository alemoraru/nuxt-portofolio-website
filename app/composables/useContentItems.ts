/**
 * Every blog post's card data (no body), newest first. Fetched once from `/api/blog` and shared
 * by every component that asks for it.
 */
export function useBlogPosts() {
  return useFetch("/api/blog", { key: "blog-posts", default: () => [] })
}

/**
 * Every work item's card data (no body), most recent role first. Fetched once from `/api/work`
 * and shared by every component that asks for it.
 */
export function useWorkItems() {
  return useFetch("/api/work", { key: "work-items", default: () => [] })
}

/**
 * Every project's card data (no body), in content order. Fetched once from `/api/projects` and
 * shared by every component that asks for it.
 */
export function useProjects() {
  return useFetch("/api/projects", { key: "projects", default: () => [] })
}
