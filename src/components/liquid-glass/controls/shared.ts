import { onMounted, onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark'

// Mirrors a prop into local state so a component stays interactive without a handler,
// yet still follows the prop when it changes.
export function useSyncedState<T>(value: MaybeRefOrGetter<T>, onChange?: (value: T) => void) {
  const state = ref(toValue(value)) as Ref<T>
  watch(() => toValue(value), (next) => { state.value = next })
  const update = (next: T) => {
    state.value = next
    onChange?.(next)
  }
  return [state, update] as const
}

export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]'

// Tracks an element's border-box size (0 × 0 until mounted). A template ref on a UI SDK
// component yields a component instance, so resolve its root element ($el) as well.
const asElement = (value: unknown): HTMLElement | null => {
  if (typeof Element !== 'undefined' && value instanceof Element) return value as HTMLElement
  const el = (value as { $el?: unknown } | null)?.$el
  return typeof Element !== 'undefined' && el instanceof Element ? (el as HTMLElement) : null
}

export function useElementSize<T extends HTMLElement>() {
  const element = ref<T | null>(null)
  const size = ref({ width: 0, height: 0 })
  let observer: ResizeObserver | undefined
  let watched: HTMLElement | null = null
  const update = () => {
    const el = asElement(element.value)
    if (el) size.value = { width: el.offsetWidth, height: el.offsetHeight }
  }
  const attach = () => {
    const el = asElement(element.value)
    if (el && el !== watched) {
      observer?.disconnect()
      watched = el
      observer = new ResizeObserver(update)
      observer.observe(el)
    }
  }
  onMounted(() => {
    update()
    attach()
  })
  watch(element, () => { update(); attach() }, { flush: 'post' })
  onScopeDispose(() => observer?.disconnect())
  return [element, size] as const
}
