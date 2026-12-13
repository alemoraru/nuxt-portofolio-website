import type { MaybeRefOrGetter, Ref } from "vue"

interface UseClickOutsideOptions {
  /** Whether the listeners are active. Defaults to `true`. */
  enabled?: MaybeRefOrGetter<boolean>
  /** Whether an Escape keypress also triggers `onOutside`. Defaults to `true`. */
  closeOnEscape?: boolean
}

type ElementRef = Readonly<Ref<HTMLElement | null | undefined>>

/**
 * Calls `onOutside` when a mousedown lands outside all given element refs, and (by default)
 * when Escape is pressed. Used to close dropdowns/menus/panels on outside interaction.
 * Listeners are attached on mount (client only) and removed on unmount or when disabled.
 * @param refs - One or more element refs whose contents should NOT count as "outside".
 * @param onOutside - Called on outside mousedown or Escape keydown.
 * @param options - Optional configuration for enabling/disabling the listeners and Escape behavior.
 */
export function useClickOutside(
  refs: ElementRef | ElementRef[],
  onOutside: () => void,
  { enabled = true, closeOnEscape = true }: UseClickOutsideOptions = {}
) {
  const refList = Array.isArray(refs) ? refs : [refs]

  const handleClickOutside = (e: MouseEvent) => {
    const isInside = refList.some(ref => ref.value?.contains(e.target as Node))
    if (!isInside) onOutside()
  }

  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") onOutside()
  }

  const attach = () => {
    document.addEventListener("mousedown", handleClickOutside)
    if (closeOnEscape) document.addEventListener("keydown", handleEscape)
  }

  const detach = () => {
    document.removeEventListener("mousedown", handleClickOutside)
    if (closeOnEscape) document.removeEventListener("keydown", handleEscape)
  }

  onMounted(() => {
    watch(
      () => toValue(enabled),
      isEnabled => (isEnabled ? attach() : detach()),
      { immediate: true }
    )
  })

  onBeforeUnmount(detach)
}
