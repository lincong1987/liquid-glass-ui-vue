import { DateInput, DateInputSegment, createDateInputController, type DateInputSegmentData } from '@ui-sdk/vue/date-input'
import { TimeInput, TimeInputSegment, createTimeInputController } from '@ui-sdk/vue/time-input'
import { defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties, type PropType } from 'vue'
import { rubberBand, stepSpring, type Spring } from './engine'

export type GlassDateReelMode = 'datetime' | 'date' | 'time'
type Type = DateInputSegmentData['type']
type Spec = { type: Type; min: number; count: number; step: number; cyclic: boolean; label: (value: number) => string }
type Reel = { spec: Spec; pos: number; target: number; value: number | null; motion: 'rest' | 'drag' | 'glide' | 'spring' | 'wheel'; spring: Spring; pace: { omega: number; zeta: number }; rate: number; wait: number; commit: boolean; wheelTarget: number; wheelIdle: number; drag: { y0: number; pos0: number; samples: { t: number; y: number }[]; moved: number; pointer: number } | null; el: HTMLElement | null; drum: HTMLElement[]; lens: HTMLElement[]; shown: string[] }
export type GlassDateReelProps = {
  mode?: GlassDateReelMode; value?: string | null; defaultValue?: string | null
  onValueChange?: (value: string | null, details?: unknown) => void
  min?: string; max?: string; hourCycle?: 12 | 24; locale?: string; unavailable?: unknown
  minuteStep?: 1 | 5 | 10 | 15 | 30; intro?: boolean; disabled?: boolean; readOnly?: boolean
  required?: boolean; name?: string; form?: string
  controller?: { setValue: (value: string | null) => boolean; getValue: () => string | null }
  'aria-label'?: string; 'aria-labelledby'?: string; class?: string
}

/** Reel dimensions and motion measured from Arc UI's Date reel. */
export const DATE_REEL = {
  row: 36, angle: (20 * Math.PI) / 180, radius: 3.36, depth: 4, fade: 1.5,
  drag: 42, friction: 3, spring: { omega: 17.5, zeta: 1.04 }, set: { omega: 12.75, zeta: 1.04 },
  stretch: { limit: 3, resistance: 0.5 }, wheel: 60, wheelSpring: { omega: 52.5, zeta: 1.18 },
  stagger: 0.07, intro: 6, reveal: { duration: 0.36, ease: 'cubic-bezier(.22,1,.36,1)', turn: 0.12 },
}
const SIDE = 5, NODES = SIDE * 2 + 1
const onPageLang = (change: () => void) => {
  const observer = new MutationObserver(change)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  return () => observer.disconnect()
}
const fade = (order: number) => `opacity ${DATE_REEL.reveal.duration}s ${DATE_REEL.reveal.ease} ${order * DATE_REEL.stagger}s`
const mod = (a: number, n: number) => ((a % n) + n) % n
const pad2 = (v: number) => String(v).padStart(2, '0')
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()
const index = (spec: Spec, value: number) => Math.round((value - spec.min) / spec.step)
const valueAt = (spec: Spec, i: number) => spec.min + (spec.cyclic ? mod(i, spec.count) : Math.max(0, Math.min(spec.count - 1, i))) * spec.step

function compose(segments: DateInputSegmentData[], mode: GlassDateReelMode, change: Partial<Record<Type, number>>) {
  const now = new Date(), fields: Partial<Record<Type, number>> = {}
  for (const s of segments) if (s.editable) fields[s.type] = change[s.type] ?? s.value ?? undefined
  const has = (t: Type) => segments.some((s) => s.type === t)
  const twelve = has('dayPeriod')
  const hour24 = !has('hour') ? 0 : twelve ? ((fields.hour ?? (now.getHours() % 12 || 12)) % 12) + ((fields.dayPeriod ?? (now.getHours() >= 12 ? 1 : 0)) === 1 ? 12 : 0) : (fields.hour ?? now.getHours())
  let time = `${pad2(hour24)}:${pad2(fields.minute ?? 0)}`
  if (has('second')) time += `:${pad2(fields.second ?? 0)}`
  if (mode === 'time') return time
  const year = fields.year ?? now.getFullYear(), month = fields.month ?? now.getMonth() + 1
  const day = Math.min(fields.day ?? now.getDate(), daysIn(year, month))
  const date = `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`
  return mode === 'date' ? date : `${date}T${time}`
}
function nowValue(mode: GlassDateReelMode, step: number) {
  const d = new Date(); d.setMinutes(Math.round(d.getMinutes() / step) * step, 0, 0)
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`, date = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
  return mode === 'time' ? time : mode === 'date' ? date : `${date}T${time}`
}
function specOf(segment: DateInputSegmentData, locale: string | undefined, step: number, years: [number, number]): Spec {
  const { type } = segment
  if (type === 'month') {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
    const names = Array.from({ length: 12 }, (_, m) => fmt.format(Date.UTC(2001, m, 1)))
    return { type, min: 1, count: 12, step: 1, cyclic: true, label: (v) => names[v - 1] ?? '' }
  }
  if (type === 'year') return { type, min: years[0], count: years[1] - years[0] + 1, step: 1, cyclic: false, label: String }
  if (type === 'dayPeriod') {
    const fmt = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, timeZone: 'UTC' })
    const name = (hour: number) => fmt.formatToParts(Date.UTC(2001, 0, 1, hour)).find((p) => p.type === 'dayPeriod')?.value ?? (hour < 12 ? 'AM' : 'PM')
    const names = [name(9), name(21)]
    return { type, min: 0, count: 2, step: 1, cyclic: false, label: (v) => names[v] ?? '' }
  }
  const s = type === 'minute' ? step : 1
  const twoDigits = type === 'minute' || type === 'second' || (type === 'hour' && segment.min === 0)
  return { type, min: segment.min, count: Math.floor((segment.max - segment.min) / s) + 1, step: s, cyclic: true, label: (v) => twoDigits ? pad2(v) : String(v) }
}

class Reels {
  reels = new Map<Type, Reel>(); raf = 0; last = 0; reduced = false
  commit: (type: Type, value: number) => void = () => {}; keyAt = -Infinity
  wake() { if (!this.raf && typeof window !== 'undefined') { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0 }
  frame = (now: number) => {
    this.raf = 0; const dt = Math.min(.05, Math.max(0, (now - this.last) / 1000)); this.last = now
    let moving = false
    for (const reel of this.reels.values()) { if (this.step(reel, dt)) moving = true; this.draw(reel) }
    if (moving) this.wake()
  }
  settle(reel: Reel, target: number, { commit = false, wait = 0, pace = DATE_REEL.spring } = {}) {
    reel.target = target; reel.pace = pace; reel.commit = commit; reel.wait = this.reduced ? 0 : wait; reel.motion = 'spring'; reel.spring.x = reel.pos; this.wake()
  }
  land(reel: Reel, at: number) { const i = Math.round(at); return reel.spec.cyclic ? i : Math.max(0, Math.min(reel.spec.count - 1, i)) }
  step(reel: Reel, dt: number): boolean {
    if (reel.motion === 'rest' || reel.motion === 'drag') return false
    if (reel.wait > 0) { reel.wait -= dt; return true }
    if (this.reduced) { reel.pos = reel.target; return this.rest(reel) }
    if (reel.motion === 'glide') {
      const left = (reel.target - reel.pos) * Math.exp(-reel.rate * dt); reel.pos = reel.target - left; reel.spring.v = reel.rate * left
      if (Math.abs(left) < .002) { reel.pos = reel.target; return this.rest(reel) }
      return true
    }
    if (reel.motion === 'wheel') {
      reel.wheelIdle += dt; if (reel.wheelIdle > .15) reel.wheelTarget = this.land(reel, reel.wheelTarget)
      const moving = stepSpring(reel.spring, reel.wheelTarget, DATE_REEL.wheelSpring, dt); reel.pos = reel.spring.x
      if (!moving && reel.wheelIdle > .15) { reel.target = reel.wheelTarget; return this.rest(reel) }
      return true
    }
    const moving = stepSpring(reel.spring, reel.target, reel.pace, dt); reel.pos = reel.spring.x
    return moving || !this.rest(reel)
  }
  rest(reel: Reel) {
    reel.motion = 'rest'; reel.spring.v = 0
    if (reel.spec.cyclic) { const wrapped = mod(reel.target, reel.spec.count); reel.pos += wrapped - reel.target; reel.target = wrapped }
    reel.spring.x = reel.pos
    if (reel.commit) { reel.commit = false; const value = valueAt(reel.spec, reel.target); if (value !== reel.value) { reel.value = value; this.commit(reel.spec.type, value) } }
    return false
  }
  draw(reel: Reel) {
    const { row, angle, radius, depth, fade: fadePower } = DATE_REEL, R = radius * row, D = depth * R, base = Math.round(reel.pos)
    for (let k = -SIDE; k <= SIDE; k++) {
      const i = base + k, slot = mod(i, NODES), off = i - reel.pos, theta = off * angle
      const inside = reel.spec.cyclic || (i >= 0 && i < reel.spec.count), text = inside ? reel.spec.label(valueAt(reel.spec, i)) : ''
      const visible = Math.abs(theta) < Math.PI / 2 - 1e-3, cos = Math.cos(theta)
      const transform = visible ? `translate3d(0px, ${(R * Math.sin(theta)).toFixed(2)}px, 0px) scale(${(D / (D + R * (1 - cos))).toFixed(4)}, ${((D / (D + R * (1 - cos))) * cos).toFixed(4)})` : 'scale(0)'
      const opacity = visible ? Math.pow(cos, fadePower).toFixed(3) : '0'
      for (const [nodes, lens] of [[reel.drum, false], [reel.lens, true]] as const) {
        const node = nodes[slot]; if (!node) continue
        if (reel.shown[slot + (lens ? NODES : 0)] !== text) { node.textContent = text; reel.shown[slot + (lens ? NODES : 0)] = text }
        node.style.transform = transform; node.style.opacity = lens ? (visible ? '1' : '0') : opacity
      }
    }
  }
}

const ReelColumn = defineComponent({
  name: 'GlassDateReelColumn',
  props: {
    segment: { type: Object as PropType<DateInputSegmentData>, required: true }, disabled: Boolean, readOnly: Boolean,
    order: { type: Number, required: true }, reels: { type: Object as PropType<Reels>, required: true }, locale: String,
    step: { type: Number, required: true }, years: { type: Array as unknown as PropType<[number, number]>, required: true },
    mode: { type: String as PropType<GlassDateReelMode>, required: true }, ctl: { type: Object as PropType<{ setValue: (v: string | null) => boolean }>, required: true }, height: { type: Number, required: true }, playing: Boolean,
  },
  setup(props) {
    const el = ref<HTMLElement | null>(null), drum = ref<HTMLElement | null>(null), lens = ref<HTMLElement | null>(null)
    const spec = () => specOf(props.segment, props.locale, props.step, props.years)
    const syncModel = () => {
      const { segment, reels } = props, currentSpec = spec(), raw = segment.value === null ? 0 : index(currentSpec, segment.value)
      const at = currentSpec.cyclic ? raw : Math.max(0, Math.min(currentSpec.count - 1, raw))
      let reel = reels.reels.get(segment.type)
      if (!reel) {
        reel = { spec: currentSpec, pos: at, target: at, value: segment.value, motion: 'rest', spring: { x: at, v: 0 }, pace: DATE_REEL.spring, rate: DATE_REEL.friction, wait: 0, commit: false, wheelTarget: at, wheelIdle: 0, drag: null, el: null, drum: [], lens: [], shown: [] }
        reels.reels.set(segment.type, reel)
      } else if (reel.spec !== currentSpec) { const resting = reel.motion === 'rest'; reel.spec = currentSpec; if (resting) reel.pos = reel.target = reel.spring.x = at }
      reel.el = el.value; reel.drum = Array.from(drum.value?.children ?? []) as HTMLElement[]; reel.lens = Array.from(lens.value?.children ?? []) as HTMLElement[]; reel.shown = []; reels.draw(reel)
    }
    onMounted(syncModel)
    watch(() => [props.segment.type, props.segment.min, props.segment.max, props.locale, props.step, props.years[0], props.years[1]], async () => { await nextTick(); syncModel() })
    let removeWheel: (() => void) | undefined
    onMounted(() => {
      const node = el.value
      if (!node) return
      const onWheel = (e: WheelEvent) => {
        const reel = props.reels.reels.get(props.segment.type), currentSpec = spec()
        if (!reel || props.disabled || props.readOnly) return
        e.preventDefault(); const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * node.clientHeight : e.deltaY
        if (reel.motion !== 'wheel') { reel.wheelTarget = reel.motion === 'rest' ? reel.target : reel.pos; reel.spring.x = reel.pos }
        reel.motion = 'wheel'; reel.commit = true; reel.wait = 0; reel.wheelIdle = 0; reel.wheelTarget += dy / DATE_REEL.wheel
        if (!currentSpec.cyclic) reel.wheelTarget = Math.max(0, Math.min(currentSpec.count - 1, reel.wheelTarget))
        props.reels.wake()
      }
      node.addEventListener('wheel', onWheel, { passive: false }); removeWheel = () => node.removeEventListener('wheel', onWheel)
    })
    onBeforeUnmount(() => { removeWheel?.(); props.reels.reels.delete(props.segment.type) })
    const onPointerDown = (e: PointerEvent) => {
      const reel = props.reels.reels.get(props.segment.type)
      if (!reel || props.disabled || e.button !== 0) return
      e.preventDefault(); const input = (e.currentTarget as HTMLElement).querySelector('input') as HTMLInputElement | null
      if (input) { input.dataset.pressed = ''; input.focus({ preventScroll: true }) }
      if (props.readOnly) return
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); reel.motion = 'drag'; reel.wait = 0
      reel.drag = { y0: e.clientY, pos0: reel.pos, samples: [{ t: performance.now(), y: e.clientY }], moved: 0, pointer: e.pointerId }
      ;(e.currentTarget as HTMLElement).closest('[data-slot]')?.setAttribute('data-dragging', '')
    }
    const onPointerMove = (e: PointerEvent) => {
      const reel = props.reels.reels.get(props.segment.type), drag = reel?.drag
      if (!reel || !drag || drag.pointer !== e.pointerId) return
      drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y0)); drag.samples.push({ t: performance.now(), y: e.clientY }); if (drag.samples.length > 8) drag.samples.shift()
      const raw = drag.pos0 - (e.clientY - drag.y0) / DATE_REEL.drag, { limit, resistance } = DATE_REEL.stretch, last = reel.spec.count - 1
      reel.pos = reel.spec.cyclic ? raw : raw < 0 ? -rubberBand(-raw, limit, resistance) : raw > last ? last + rubberBand(raw - last, limit, resistance) : raw
      props.reels.draw(reel)
    }
    const onPointerUp = (e: PointerEvent) => {
      const reel = props.reels.reels.get(props.segment.type), drag = reel?.drag
      if (!reel || !drag || drag.pointer !== e.pointerId) return
      reel.drag = null; (e.currentTarget as HTMLElement).closest('[data-slot]')?.removeAttribute('data-dragging')
      if (drag.moved < 4 && e.type === 'pointerup') {
        const box = (e.currentTarget as HTMLElement).getBoundingClientRect(), R = DATE_REEL.radius * DATE_REEL.row
        const y = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / R)), rows = Math.asin(y) / DATE_REEL.angle
        props.reels.settle(reel, props.reels.land(reel, reel.pos + rows), { commit: true }); return
      }
      const now = performance.now(), recent = drag.samples.filter((s) => now - s.t < 60), first = recent[0], end = recent[recent.length - 1]
      const span = first && end ? (end.t - first.t) / 1000 : 0, v = span > .004 ? -((end.y - first.y) / DATE_REEL.drag) / span : 0
      reel.spring.v = v; const past = !reel.spec.cyclic && (reel.pos < 0 || reel.pos > reel.spec.count - 1)
      if (!past && Math.abs(v) > .5) {
        const target = props.reels.land(reel, reel.pos + v / DATE_REEL.friction), rate = v / (target - reel.pos)
        if (rate > 1 && rate < 8) { reel.target = target; reel.rate = rate; reel.motion = 'glide'; reel.commit = true; reel.wait = 0; props.reels.wake(); return }
        props.reels.settle(reel, target, { commit: true }); reel.spring.v = v; return
      }
      props.reels.settle(reel, props.reels.land(reel, reel.pos), { commit: true })
    }
    const onKeyDownCapture = (e: KeyboardEvent) => {
      const segment = props.segment, currentSpec = spec(), reels = props.reels
      reels.keyAt = performance.now(); if (e.key !== 'Shift' && e.target instanceof HTMLElement) delete e.target.dataset.pressed
      if (props.readOnly || props.disabled || segment.value === null) return
      const at = index(currentSpec, segment.value); let to: number | null = null
      if (currentSpec.type === 'year') {
        const by: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }
        if (e.key === 'Home') to = 0; else if (e.key === 'End') to = currentSpec.count - 1; else if (by[e.key]) to = Math.max(0, Math.min(currentSpec.count - 1, at + by[e.key]))
      } else if (currentSpec.step > 1) { const by: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }; if (by[e.key]) to = at + by[e.key] }
      if (to === null) return
      e.preventDefault(); e.stopPropagation(); props.ctl.setValue(compose(reelSegments(reels), props.mode, { [currentSpec.type]: valueAt(currentSpec, to) }))
    }
    const onBlur = (e: FocusEvent) => {
      delete (e.currentTarget as HTMLInputElement).dataset.pressed
      const segment = props.segment, currentSpec = spec()
      if (currentSpec.step === 1 || segment.value === null || segment.value % currentSpec.step === 0) return
      props.ctl.setValue(compose(reelSegments(props.reels), props.mode, { minute: valueAt(currentSpec, index(currentSpec, segment.value)) }))
    }
    return () => {
      const segment = props.segment, currentSpec = spec(), labels = Array.from({ length: Math.min(currentSpec.count, 400) }, (_, i) => currentSpec.label(currentSpec.min + i * currentSpec.step))
      const item = 'absolute inset-x-0 top-1/2 text-center whitespace-nowrap will-change-transform'
      const itemStyle: CSSProperties = { height: DATE_REEL.row, marginTop: -DATE_REEL.row / 2, lineHeight: `${DATE_REEL.row}px`, opacity: 0 }
      return h('div', { ref: el, 'data-reel': segment.type, onPointerdown: onPointerDown, onPointermove: onPointerMove, onPointerup: onPointerUp, onPointercancel: onPointerUp, onKeydownCapture: onKeyDownCapture, class: 'relative cursor-grab touch-none px-2 text-lg tabular-nums in-data-dragging:cursor-grabbing in-data-disabled:cursor-default in-data-disabled:opacity-50', style: { height: props.height, '--reel-i': props.order } }, [
        h('span', { 'aria-hidden': true, class: 'invisible grid font-medium', style: { height: DATE_REEL.row, lineHeight: `${DATE_REEL.row}px`, marginTop: props.height / 2 - DATE_REEL.row / 2 } }, labels.map((label, i) => h('span', { key: i, class: 'col-start-1 row-start-1 whitespace-nowrap' }, label))),
        h('span', { ref: drum, 'aria-hidden': true, 'data-reel-drum': '', class: 'pointer-events-none absolute inset-x-2 inset-y-0 z-0 text-neutral-500 in-data-reel-intro:opacity-0 dark:text-neutral-400', style: { transition: fade(props.playing ? props.order : 0) } }, Array.from({ length: NODES }, (_, i) => h('span', { key: i, 'data-reel-item': '', class: item, style: itemStyle }))),
        h('span', { ref: lens, 'aria-hidden': true, 'data-reel-drum': '', 'data-reel-window': '', class: 'pointer-events-none absolute inset-x-2 z-[2] overflow-hidden font-medium text-neutral-900 in-data-reel-intro:opacity-0 in-data-invalid:text-[#FF3B30] dark:text-white dark:in-data-invalid:text-[#FF453A]', style: { top: props.height / 2 - DATE_REEL.row / 2, height: DATE_REEL.row, transition: fade(props.playing ? props.order : 0) } }, Array.from({ length: NODES }, (_, i) => h('span', { key: i, 'data-reel-item': '', class: item, style: { ...itemStyle, top: DATE_REEL.row / 2 } }))),
        h(props.mode === 'time' ? TimeInputSegment : DateInputSegment, { segment, inputMode: 'none', onBlur, class: 'absolute inset-0 z-[3] size-full cursor-[inherit] appearance-none rounded-xl bg-transparent text-transparent caret-transparent outline-none! selection:bg-transparent data-pressed:opacity-0 focus-visible:not-data-pressed:ring-2 focus-visible:not-data-pressed:ring-[#3291FF]' }),
      ])
    }
  },
})

function reelSegments(reels: Reels): DateInputSegmentData[] {
  return Array.from(reels.reels.values()).map((r) => ({ type: r.spec.type, value: r.value, editable: true, key: r.spec.type, text: '', min: r.spec.min, max: r.spec.min + (r.spec.count - 1) * r.spec.step, empty: r.value === null, label: '' }) as DateInputSegmentData)
}

export const GlassDateReel = defineComponent({
  name: 'GlassDateReel',
  inheritAttrs: false,
  props: {
    mode: { type: String as PropType<GlassDateReelMode>, default: 'datetime' }, value: { type: String as PropType<string | null>, default: undefined }, defaultValue: { type: String as PropType<string | null>, default: undefined },
    onValueChange: { type: Function as PropType<GlassDateReelProps['onValueChange']>, default: undefined }, min: String, max: String, hourCycle: Number as PropType<12 | 24>, locale: String, unavailable: null,
    minuteStep: { type: Number as PropType<1 | 5 | 10 | 15 | 30>, default: 1 }, intro: { type: Boolean, default: true }, disabled: Boolean, readOnly: Boolean, required: Boolean,
    name: String, form: String, controller: { type: Object as PropType<GlassDateReelProps['controller']>, default: undefined }, 'aria-label': String, 'aria-labelledby': String, class: { type: String, default: '' },
  },
  setup(props, { attrs }) {
    const own = ref(props.mode === 'time' ? createTimeInputController() : createDateInputController())
    const ctl = () => props.controller ?? own.value
    const reels = new Reels(), root = ref<HTMLElement | null>(null), segments = ref<DateInputSegmentData[]>([])
    const names = ref(props.locale ?? (typeof document !== 'undefined' ? document.documentElement.lang || navigator.language : 'en-US'))
    const introState = ref<'wait' | 'play' | 'done'>(props.intro ? 'wait' : 'done')
    const start = props.value === undefined && props.defaultValue === undefined ? nowValue(props.mode, props.minuteStep) : props.defaultValue
    reels.commit = (type, v) => { ctl()?.setValue(compose(segments.value, props.mode, { [type]: v })) }
    let unsubscribe: (() => void) | undefined, media: MediaQueryList | undefined, intersection: IntersectionObserver | undefined
    const readReducedMotion = () => { reels.reduced = !!media?.matches }
    watch(() => props.mode, (mode) => { own.value = mode === 'time' ? createTimeInputController() : createDateInputController() })
    onMounted(() => {
      unsubscribe = onPageLang(() => { names.value = props.locale ?? (document.documentElement.lang || navigator.language) })
      media = window.matchMedia('(prefers-reduced-motion: reduce)'); readReducedMotion(); media.addEventListener('change', readReducedMotion)
    })
    onBeforeUnmount(() => { unsubscribe?.(); media?.removeEventListener('change', readReducedMotion); intersection?.disconnect(); reels.stop() })
    watch([introState, root], ([state, host]) => {
      intersection?.disconnect()
      if (state !== 'wait' || !host || typeof IntersectionObserver === 'undefined') return
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect(); let order = 0
        for (const reel of reels.reels.values()) {
          const { spec } = reel, to = reel.target; let from = to - DATE_REEL.intro - order
          if (!spec.cyclic && from < 0) from = to + DATE_REEL.intro + order < spec.count ? to + DATE_REEL.intro + order : to === 0 ? Math.min(spec.count - 1, 1) : 0
          reel.pos = from; reel.motion = 'glide'; reel.rate = DATE_REEL.friction; reel.wait = order * DATE_REEL.stagger + DATE_REEL.reveal.turn; reel.commit = false; reels.draw(reel); order++
        }
        introState.value = 'play'; reels.wake()
      }, { threshold: .5 })
      io.observe(host); intersection = io
    }, { flush: 'post' })
    const renderRow = ({ state }: { state: { segments: DateInputSegmentData[]; disabled: boolean; readOnly: boolean } }) => {
      segments.value = state.segments
      const editable = state.segments.filter((s) => s.editable), height = 2 * DATE_REEL.radius * DATE_REEL.row
      const thisYear = new Date().getFullYear()
      const years: [number, number] = [props.min ? Number(props.min.slice(0, 4)) || thisYear - 100 : thisYear - 100, props.max ? Number(props.max.slice(0, 4)) || thisYear + 20 : thisYear + 20]
      const children = [h('div', { 'aria-hidden': true, class: 'pointer-events-none absolute inset-x-0 z-[1] rounded-xl bg-black/[0.05] dark:bg-white/[0.1]', style: { top: height / 2 - DATE_REEL.row / 2, height: DATE_REEL.row } })]
      editable.forEach((segment, order) => children.push(h(ReelColumn, { key: segment.type, segment, disabled: state.disabled || !!props.disabled, readOnly: state.readOnly || !!props.readOnly, order, reels, locale: names.value, step: props.minuteStep, years, mode: props.mode, ctl: ctl(), height, playing: introState.value === 'play' })))
      state.segments.filter((s) => !s.editable).forEach((segment) => children.push(h(props.mode === 'time' ? TimeInputSegment : DateInputSegment, { key: segment.key, segment, class: 'hidden' })))
      return children
    }
    return () => {
      const shared = { value: props.value, defaultValue: start, onValueChange: props.onValueChange, min: props.min, max: props.max, hourCycle: props.hourCycle, locale: names.value, controller: ctl(), disabled: props.disabled, readOnly: props.readOnly, required: props.required, name: props.name, form: props.form, 'aria-label': props['aria-label'], 'aria-labelledby': props['aria-labelledby'], class: 'relative isolate flex', ...attrs }
      const Input = props.mode === 'time' ? TimeInput : DateInput
      return h('div', { ref: root, 'data-reel-intro': introState.value === 'wait' ? '' : undefined, class: `relative inline-flex select-none ${props.class}` }, [h(Input as any, { ...shared, ...(props.mode === 'time' ? {} : { granularity: props.mode === 'date' ? 'day' : 'minute', unavailable: props.unavailable }) }, { default: renderRow })])
    }
  },
})
export default GlassDateReel
