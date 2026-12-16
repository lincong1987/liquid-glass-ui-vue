import { onMounted, onScopeDispose, onUpdated, ref, toValue, type MaybeRefOrGetter } from 'vue'

import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './runtime'

/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 */
export function useGlassCanvas(spec: MaybeRefOrGetter<GlassViewSpec>) {
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  let handle: GlassViewHandle | null = null
  let disposed = false

  onMounted(() => {
    const canvas = canvasRef.value
    if (!canvas) return
    // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
    import('./runtime')
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => toValue(spec)))
      .then((view) => {
        if (disposed) view.dispose()
        else handle = view
      })
      .catch((error) => console.warn('Liquid glass renderer unavailable', error))
  })

  onUpdated(() => handle?.invalidate())
  onScopeDispose(() => {
    disposed = true
    handle?.dispose()
    handle = null
  })

  const invalidate = () => handle?.invalidate()
  /** Running totals of GPU passes for this canvas (zero until the renderer is up). */
  const stats = (): GlassViewStats => handle?.stats() ?? { renders: 0, ms: 0 }
  return { canvasRef, invalidate, stats }
}
