import type { MaybeRefOrGetter } from "vue"

/**
 * Adds a JSON-LD structured-data `<script>` tag to the page's <head>.
 *
 * The payload is serialized with `JSON.stringify` and every `<` is replaced with its
 * `\u003c` Unicode escape so that a string value can never break out of the `<script>`
 * element (e.g. a title containing a literal closing script tag), which would otherwise
 * be an XSS vector.
 *
 * @param data - The structured-data object (typically a `schema-dts` `WithContext<...>`).
 */
export function useJsonLd(data: MaybeRefOrGetter<object>) {
  useHead({
    script: [
      {
        key: "json-ld",
        type: "application/ld+json",
        innerHTML: () => JSON.stringify(toValue(data)).replace(/</g, "\\u003c"),
      },
    ],
  })
}
