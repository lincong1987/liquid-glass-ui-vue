import { Command, CommandEmpty, CommandInput, CommandItem, CommandList, createCommandController } from '@ui-sdk/vue/command'
import { cloneVNode, computed, defineComponent, h, isVNode, onBeforeUnmount, ref, watch, type CSSProperties, type PropType, type VNode } from 'vue'

import { getGlassEngine, stepSpring, type GlassTempo, type Spring } from './engine'
import { GlassLayer, useGlassTempo, type GlassMaterial, type GlassOptics } from './glass-layer'

export type GlassSearchItem = {
  value: string
  label: string
  description?: string
  icon?: VNode | unknown
  keywords?: string[]
  disabled?: boolean
}

export type GlassSearchLayer = {
  value: string
  label: string
  icon: VNode | unknown
  items?: GlassSearchItem[]
  search?: (query: string, signal: AbortSignal) => Promise<GlassSearchItem[]>
}

export type GlassSearchProps = {
  layers: GlassSearchLayer[]
  label: string
  placeholder?: string
  onAction?: (item: GlassSearchItem, layer: GlassSearchLayer) => unknown
  onQueryChange?: (query: string) => void
  defaultLayer?: string | null
  onLayerChange?: (layer: string | null) => void
  layersAfter?: number
  arrive?: boolean
  empty?: unknown
  limit?: number
  material?: GlassMaterial
  tint?: number
  blur?: number
  optics?: GlassOptics
  tempo?: GlassTempo
  class?: string
}

const HEIGHT = 48
const DROPLETS = 4
export const SEARCH_QUICK = {
  opening: { mass: 1, stiffness: 545, damping: 47 },
  closing: { mass: 1, stiffness: 841, damping: 58 },
  rowMs: 250,
  rowBackMs: 200,
}
export const SEARCH = {
  gap: 8,
  bodyMin: 120,
  opening: { mass: 7, stiffness: 586, damping: 132 },
  closing: { mass: 4, stiffness: 307, damping: 132 },
  meltMs: 91,
  rowMs: 500,
  rowBackMs: 248,
  iconFrom: 0.7,
  iconTo: 0.99,
  iconScale: 0.4,
  iconBlur: 7,
  flowSpeed: 44,
  flowGap: 40,
  arriveMs: 149,
  arriveScale: 1.1,
}
const FLOW_FADE = 'linear-gradient(to right,transparent,#000 14px,#000 calc(100% - 14px),transparent)'
const FLOW_MASK: CSSProperties = { maskImage: FLOW_FADE, WebkitMaskImage: FLOW_FADE }
const ARRIVE_CSS = `
@keyframes glass-search-in{from{opacity:0;scale:var(--glass-search-from,1.1);filter:blur(4px)}}
[data-glass-arrive]{animation:glass-search-in var(--glass-search-ms,149ms) cubic-bezier(.2,.9,.3,1.12)}
@keyframes glass-search-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-arrive]{animation:glass-search-fade .15s ease-out}}
`
const OPTICS: GlassOptics = {
  outlineColor: '#000000', outlineAlpha: 0.13, outlineWidth: 0.85,
  inner: 0.25, reflection: 0.25, caustic: 0.25, rim: 0.75,
  mirror: 0.25, saturation: 2, shadow: 1.74, shadowSoftness: 4.17,
  shadowOffset: 1.82, shadowFlush: true,
}
const fallback: Record<GlassMaterial, string> = {
  clear: 'border border-black/10 bg-white/70 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}
const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
const Lens = () => h('svg', { ...svg, class: 'size-[18px] shrink-0 opacity-60' }, [h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm20 20-3.5-3.5' })])
const renderNode = (value: unknown): any => isVNode(value) ? cloneVNode(value) : value
const fold = (text: string) => text.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase()
function rank(item: GlassSearchItem, typed: string) {
  if (!typed) return 1
  const text = fold(item.label)
  if (text.startsWith(typed)) return 5
  if (text.split(/[\s\-_./]+/).some((word) => word.startsWith(typed))) return 4
  if (text.includes(typed)) return 3
  if (item.keywords?.some((word) => fold(word).includes(typed))) return 2
  return 0
}
type Row = { key: string; item: GlassSearchItem; layer: GlassSearchLayer; score: number }

export const GlassSearch = defineComponent({
  name: 'GlassSearch',
  inheritAttrs: false,
  props: {
    layers: { type: Array as PropType<GlassSearchLayer[]>, required: true },
    label: { type: String, required: true },
    placeholder: String,
    onAction: { type: Function as PropType<GlassSearchProps['onAction']>, default: undefined },
    onQueryChange: { type: Function as PropType<GlassSearchProps['onQueryChange']>, default: undefined },
    defaultLayer: { type: String as PropType<string | null>, default: null },
    onLayerChange: { type: Function as PropType<GlassSearchProps['onLayerChange']>, default: undefined },
    layersAfter: { type: Number, default: 2000 },
    arrive: { type: Boolean, default: false },
    empty: { type: null as unknown as PropType<unknown>, default: 'No results' },
    limit: { type: Number, default: 50 },
    material: { type: String as PropType<GlassMaterial>, default: 'clear' },
    tint: { type: Number, default: 0.74 },
    blur: { type: Number, default: 3.5 },
    optics: { type: Object as PropType<GlassOptics>, default: undefined },
    tempo: { type: String as PropType<GlassTempo | undefined>, default: undefined },
    class: { type: String, default: '' },
  },
  setup(props, { attrs }) {
    const tempo = useGlassTempo(props.tempo)
    const time = computed(() => tempo.value === 'quick' ? SEARCH_QUICK : SEARCH)
    const glass = computed<GlassOptics>(() => ({ ...OPTICS, ...props.optics, dark: { ...OPTICS.dark, ...props.optics?.dark } }))
    const controller = createCommandController()
    const query = ref('')
    const layer = ref<string | null>(props.defaultLayer)
    const chosen = computed(() => props.layers.find((l) => l.value === layer.value) ?? null)
    const active = computed(() => query.value !== '' || chosen.value !== null)
    const pick = (next: string | null) => { layer.value = next; props.onLayerChange?.(next); controller.focus() }
    const type = (next: string) => { query.value = next; props.onQueryChange?.(next) }

    const remote = ref<Record<string, GlassSearchItem[]>>({})
    const waiting = ref(0)
    watch([query, layer, active, () => props.layers], (_, __, onCleanup) => {
      if (!active.value) { remote.value = {}; return }
      const asked = props.layers.filter((l) => l.search && (!layer.value || l.value === layer.value))
      if (!asked.length) return
      const abort = new AbortController()
      let live = true
      waiting.value = asked.length
      for (const l of asked) {
        Promise.resolve().then(() => l.search!(query.value, abort.signal)).then(
          (items) => { if (live) remote.value = { ...remote.value, [l.value]: items } },
          () => {},
        ).finally(() => { if (live) waiting.value -= 1 })
      }
      onCleanup(() => { live = false; abort.abort(); waiting.value = 0 })
    }, { immediate: true })

    const computedRows = computed<{ rows: Row[]; answered: Set<GlassSearchLayer> }>(() => {
      if (!active.value) return { rows: [], answered: new Set() }
      const typed = fold(query.value.trim())
      const seen = new Set<string>()
      const found: Row[] = []
      for (const l of props.layers) {
        if (chosen.value && l !== chosen.value) continue
        const own = (l.items ?? []).map((item) => ({ item, score: rank(item, typed) }))
        const sent = (remote.value[l.value] ?? []).map((item) => ({ item, score: Math.max(1, rank(item, typed)) }))
        for (const { item, score } of [...own, ...sent]) {
          const key = `${l.value}:${item.value}`
          if (score <= 0 || seen.has(key)) continue
          seen.add(key)
          found.push({ key, item, layer: l, score })
        }
      }
      return { rows: found.sort((a, b) => b.score - a.score).slice(0, Math.max(1, props.limit)), answered: new Set(found.map((row) => row.layer)) }
    })
    const rows = computed(() => computedRows.value.rows)
    const chips = computed(() => chosen.value ? [] : props.layers.filter((l) => computedRows.value.answered.has(l)))
    const top = computed(() => rows.value[0])
    const completion = computed(() => top.value && query.value && query.value.length < 32 && top.value.item.label.length > query.value.length && fold(top.value.item.label.slice(0, query.value.length)) === fold(query.value) ? top.value.item.label.slice(query.value.length) : '')
    const loading = computed(() => waiting.value > 0)
    const open = computed(() => active.value && (rows.value.length > 0 || !loading.value))
    const was = ref(open.value)
    const leaving = ref(false)
    watch(open, (next) => { if (was.value !== next) { was.value = next; leaving.value = !next } })
    const last = ref<{ rows: Row[]; chips: GlassSearchLayer[]; root: boolean }>({ rows: [], chips: [], root: !chosen.value })
    watch([rows, chips, chosen], () => { if (open.value) last.value = { rows: rows.value, chips: chips.value, root: !chosen.value } }, { immediate: true })
    const shown = computed(() => open.value ? { rows: rows.value, chips: chips.value, root: !chosen.value } : last.value)

    const body = ref<HTMLDivElement>()
    const bodyHeight = ref(0)
    const width = ref(0)
    let bodyObserver: ResizeObserver | undefined
    const measureBody = () => { if (body.value) { bodyHeight.value = body.value.offsetHeight; const host = body.value.closest<HTMLElement>('[data-glass-host]'); if (host) width.value = host.offsetWidth } }
    watch(body, (el, _, onCleanup) => {
      if (!el) return
      const host = el.closest<HTMLElement>('[data-glass-host]')
      if (!host) return
      bodyObserver = new ResizeObserver(measureBody); bodyObserver.observe(el); bodyObserver.observe(host); measureBody()
      onCleanup(() => bodyObserver?.disconnect())
    }, { flush: 'post' })

    const focused = ref(false), hovered = ref(false), rested = ref(false)
    const fit = computed(() => Math.min(DROPLETS, Math.floor((width.value - SEARCH.bodyMin) / (HEIGHT + SEARCH.gap))))
    const droplets = computed(() => props.layers.length > 1 && fit.value > 1 ? props.layers.slice(0, fit.value) : [])
    const waitable = computed(() => (focused.value || hovered.value) && !active.value && droplets.value.length > 0)
    let restTimer: ReturnType<typeof setTimeout> | undefined
    watch([waitable, () => props.layersAfter], ([ready, delay], _, onCleanup) => {
      if (!ready) { rested.value = false; return }
      restTimer = setTimeout(() => { rested.value = true }, Math.max(0, delay))
      onCleanup(() => clearTimeout(restTimer))
    }, { immediate: true })
    const apart = computed(() => waitable.value && rested.value)
    const room = computed(() => droplets.value.length * (HEIGHT + SEARCH.gap))
    const wasApart = ref(apart.value), melting = ref(false)
    watch(apart, (next) => { if (wasApart.value !== next) { wasApart.value = next; melting.value = !next } })
    let meltTimer: ReturnType<typeof setTimeout> | undefined
    watch(melting, (isMelting, _, onCleanup) => {
      if (!isMelting) return
      meltTimer = setTimeout(() => { melting.value = false }, SEARCH.meltMs)
      onCleanup(() => clearTimeout(meltTimer))
    })

    const host = ref<HTMLDivElement>()
    const clip = ref<HTMLDivElement>()
    const tall = { current: { x: HEIGHT, v: 0 } as Spring }
    const goal = computed(() => HEIGHT + (open.value && !melting.value ? bodyHeight.value : 0))
    let cancelHeight: (() => void) | undefined
    watch([goal, open, time], ([target, isOpen, timing], _, onCleanup) => {
      const el = host.value, inside = clip.value
      if (!el || !inside) return
      const spring = tall.current
      const land = () => { spring.x = target; spring.v = 0; el.style.height = inside.style.height = `${target}px`; el.dispatchEvent(new Event('glass-measure')); if (!isOpen) leaving.value = false }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { land(); return }
      const growing = Math.abs(spring.v) > 0.5
      if (isOpen && !growing && spring.x > HEIGHT + 0.5) { land(); return }
      const advance = (dt: number) => {
        const { mass, stiffness, damping } = isOpen ? timing.opening : timing.closing
        const m = Math.max(0.05, mass), k = Math.max(1, stiffness)
        const moving = stepSpring(spring, target, { omega: Math.sqrt(k / m), zeta: Math.max(0.05, damping) / (2 * Math.sqrt(k * m)) }, Math.min(dt, 1 / 30))
        inside.style.height = el.style.height
        el.style.height = `${Math.max(HEIGHT * 0.85, spring.x).toFixed(2)}px`
        el.dispatchEvent(new Event('glass-measure'))
        if (!moving) land()
        return moving
      }
      let done = false
      const engine = getGlassEngine()
      if (engine) { cancelHeight = engine.drive((dt) => !done && advance(dt)); onCleanup(() => { done = true; cancelHeight?.(); cancelHeight = undefined }); return }
      let raf = 0, last = 0
      const tick = (now: number) => { const dt = last ? (now - last) / 1000 : 1 / 60; last = now; if (advance(dt)) raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
      onCleanup(() => cancelAnimationFrame(raf))
    }, { flush: 'post', immediate: true })

    const room2 = ref<HTMLDivElement>(), sizer = ref<HTMLSpanElement>()
    const flow = ref(0)
    let flowObserver: ResizeObserver | undefined
    watch([room2, sizer], ([box, text], _, onCleanup) => {
      if (!box || !text) return
      const measure = () => { flow.value = text.offsetWidth > box.clientWidth + 0.5 ? text.offsetWidth : 0 }
      flowObserver = new ResizeObserver(measure); flowObserver.observe(box); flowObserver.observe(text); measure()
      onCleanup(() => flowObserver?.disconnect())
    }, { flush: 'post' })
    onBeforeUnmount(() => { bodyObserver?.disconnect(); flowObserver?.disconnect(); clearTimeout(restTimer); clearTimeout(meltTimer); cancelHeight?.() })

    const onKeyDown = (e: KeyboardEvent) => {
      const input = e.currentTarget as HTMLInputElement
      const atEnd = input.selectionStart === query.value.length && input.selectionEnd === query.value.length
      if (completion.value && top.value && ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && atEnd))) { e.preventDefault(); type(top.value.item.label) }
      else if (e.key === 'Backspace' && !query.value && chosen.value) { e.preventDefault(); pick(null) }
      else if (e.key === 'Escape' && (query.value || chosen.value)) { e.preventDefault(); if (query.value) type(''); else pick(null) }
    }
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest('button, input, [role="option"]')) return
      e.preventDefault(); controller.focus()
    }
    const line = (row: Row, rootList: boolean) => <>
      <span aria-hidden class="grid size-7 shrink-0 place-items-center [&_svg]:size-5">{renderNode(row.item.icon ?? row.layer.icon)}</span>
      <span class="min-w-0 flex-1"><span class="block truncate text-[15px] leading-5 font-medium">{row.item.label}</span>{row.item.description && <span class="block truncate text-xs leading-4 opacity-60">{row.item.description}</span>}</span>
      {rootList && <span class="shrink-0 pr-1 text-xs opacity-50">{row.layer.label}</span>}
    </>
    const rowClass = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-1.5 outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-current/10 data-[pending]:opacity-60'

    return () => <Command
      controller={controller}
      query={query.value}
      onQueryChange={(value: string) => type(value)}
      filter={false}
      status={loading.value ? 'loading' : 'idle'}
      onAction={(value: string) => {
        const row = rows.value.find((r) => r.key === value)
        if (!row) return
        const result = props.onAction?.(row.item, row.layer)
        Promise.resolve(result).then(() => type(''), () => {})
        return result
      }}
      onFocus={() => { focused.value = true }}
      onBlur={(e: FocusEvent) => { const target = e.currentTarget as HTMLElement; if (!target.contains(e.relatedTarget as Node | null)) focused.value = false }}
      onPointerenter={(e: PointerEvent) => { if (e.pointerType === 'mouse') hovered.value = true }}
      onPointerleave={() => { hovered.value = false }}
      data-glass-arrive={props.arrive ? '' : undefined}
      style={props.arrive ? { '--glass-search-from': SEARCH.arriveScale, '--glass-search-ms': `${SEARCH.arriveMs}ms` } as CSSProperties : undefined}
      class={`relative h-12 w-80 max-w-full ${open.value || leaving.value ? 'z-20' : ''} ${props.class}`}
      {...attrs}
    >
      {props.arrive && <style>{ARRIVE_CSS}</style>}
      <div ref={host} data-glass-host="" data-state={open.value ? 'open' : 'closed'} onPointerdown={onPointerDown} class={`group/glass absolute inset-x-0 top-0 h-12 cursor-text rounded-[24px] text-[16px] ${fallback[props.material]}`}>
        <GlassLayer material={props.material} tint={props.tint} blur={props.blur} swell={false} droplet={apart.value ? 'apart' : 'merged'} restHeight={HEIGHT} optics={glass.value} />
        <div ref={clip} class="absolute inset-x-0 top-0 h-12 overflow-hidden rounded-[inherit]">
          <div class="flex h-12 items-center gap-2.5 pl-4 transition-[padding] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ paddingRight: apart.value ? room.value + 8 : 14, transitionDuration: `${apart.value ? time.value.rowMs : time.value.rowBackMs}ms` }}>
            {Lens()}
            {chosen.value && <button type="button" aria-label={chosen.value.label} aria-pressed="true" onClick={() => pick(null)} class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pr-2.5 pl-2 text-[13px] font-medium outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0">{renderNode(chosen.value.icon)}{chosen.value.label}</button>}
            <div ref={room2} class="relative h-full min-w-0 flex-1">
              <CommandInput aria-label={props.label} aria-expanded={open.value} placeholder={props.placeholder} onKeydown={onKeyDown} autocomplete="off" autocorrect="off" spellcheck={false} enterkeyhint="search" class="relative h-full w-full bg-transparent font-medium outline-none placeholder:text-transparent" />
              {props.placeholder && <span aria-hidden class="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre text-current/50" style={flow.value && !query.value ? FLOW_MASK : undefined}>
                <span ref={sizer} class="invisible absolute">{props.placeholder}</span>
                {query.value ? null : flow.value ? <span data-glass-marquee="" class="flex w-max" style={{ '--glass-marquee-duration': `${((flow.value + SEARCH.flowGap) / Math.max(1, SEARCH.flowSpeed)).toFixed(2)}s` } as CSSProperties}>{[0, 1].map((half) => <span key={half} style={{ paddingRight: SEARCH.flowGap }}>{props.placeholder}</span>)}</span> : props.placeholder}
              </span>}
              {completion.value && <span aria-hidden class="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-medium whitespace-pre"><span class="invisible">{query.value}</span><span class="rounded-[5px] bg-current/15">{completion.value}</span><span class="truncate font-normal opacity-50"> — {top.value?.layer.label}</span></span>}
            </div>
            {open.value && top.value && !melting.value && <span key={top.value.key} aria-hidden class="grid size-6 shrink-0 place-items-center [&_svg]:size-5">{renderNode(top.value.item.icon ?? top.value.layer.icon)}</span>}
          </div>
          <div ref={body}>
            {(open.value || leaving.value) && <div aria-hidden class="mx-4 h-px bg-current/10" />}
            {(open.value || leaving.value) && shown.value.chips.length > 1 && <div class="flex gap-1.5 overflow-x-auto px-3 pt-2.5 [scrollbar-width:none]">{shown.value.chips.map((l) => <button key={l.value} type="button" data-glass-pick="" aria-pressed="false" tabindex={open.value ? 0 : -1} onClick={() => pick(l.value)} class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-current/10 pr-2.5 pl-2 text-[13px] font-medium whitespace-nowrap outline-none select-none hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-3.5 [&_svg]:shrink-0">{renderNode(l.icon)}{l.label}</button>)}</div>}
            <CommandList class={`max-h-[min(20rem,60vh)] overflow-y-auto overscroll-contain outline-none ${open.value && rows.value.length ? 'p-1.5' : ''}`}>
              {open.value && rows.value.map((row) => <CommandItem key={row.key} value={row.key} label={row.item.label} disabled={row.item.disabled} data-glass-item="" class={rowClass}>{line(row, shown.value.root)}</CommandItem>)}
            </CommandList>
            {leaving.value && shown.value.rows.length > 0 && <div aria-hidden class="max-h-[min(20rem,60vh)] overflow-hidden p-1.5">{shown.value.rows.map((row, i) => <div key={row.key} data-highlighted={i === 0 ? '' : undefined} class={rowClass}>{line(row, shown.value.root)}</div>)}</div>}
            {open.value && !loading.value && rows.value.length === 0 && <CommandEmpty class="px-4 py-6 text-center text-sm opacity-60">{props.empty as any}</CommandEmpty>}
          </div>
        </div>
        {droplets.value.map((l, i) => <button key={l.value} type="button" data-glass-drop="" aria-label={l.label} title={l.label} aria-pressed="false" aria-hidden={!apart.value || undefined} tabindex={apart.value ? 0 : -1} onClick={() => pick(l.value)} style={{ right: (droplets.value.length - 1 - i) * (HEIGHT + SEARCH.gap), translate: 'var(--glass-drop-x, 0px) 0', scale: 'var(--glass-drop-size, 1)' }} class={`absolute top-0 grid size-12 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] [&_svg]:size-5 ${apart.value ? '' : 'pointer-events-none [[data-glass-host]:not([data-glass-ready])_&]:opacity-0'}`}>
          <span aria-hidden data-glass-fallback="" class="absolute inset-0 -z-10 rounded-full border border-black/10 bg-white/70 backdrop-blur-md dark:border-white/15 dark:bg-neutral-900/70" />
          <span aria-hidden class="grid place-items-center" style={{ opacity: `clamp(0, (var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}, 1)`, scale: `calc(${SEARCH.iconScale} + ${1 - SEARCH.iconScale} * clamp(0, (var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}, 1))`, filter: `blur(calc((1 - clamp(0, (var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}, 1)) * ${SEARCH.iconBlur}px))` }}>{renderNode(l.icon)}</span>
        </button>)}
      </div>
    </Command>
  },
})
export default GlassSearch
