import { defineComponent, h, nextTick, onBeforeUnmount, ref, watch, type CSSProperties, type PropType, type VNode } from 'vue'

import { GlassLayer, type GlassMaterial } from './glass-layer'
import { sweepFrom, sweepPage, SWEEP, type SweepFrom } from './glass-sweep'

export type GlassActionState = 'idle' | 'pending' | 'success'
export type GlassActionSweep = {
  change?: () => unknown
  from?: SweepFrom
  colors?: readonly string[] | null
  tune?: Partial<typeof SWEEP>
}

const sizes = {
  sm: { host: 'h-8 pl-4 text-[13px]', drop: 'size-8 [&_svg]:size-3.5', apart: 52, merged: 30, cap: 32 },
  md: { host: 'h-10 pl-5 text-sm', drop: 'size-10 [&_svg]:size-4', apart: 65, merged: 36, cap: 40 },
  lg: { host: 'h-12 pl-6 text-[15px]', drop: 'size-12 [&_svg]:size-[18px]', apart: 78, merged: 42, cap: 48 },
} as const
const MERGED_SHIFT = 3
const fallback: Record<GlassMaterial, string> = {
  clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}
const LETTER = { duration: 0.25, gap: 0.01 }
const RISE = 0.25
const CHECK = 0.54
const SUCCESS_WAIT = 0.6
const LETTERS_CSS = `
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-glass-letter]{animation:glass-fade .15s ease-out both}}
`
const fade = (to: string) => `linear-gradient(${to},transparent,#000 8px,#000 calc(100% - 8px),transparent)`
const LABEL_MASK: CSSProperties = { maskImage: `${fade('to right')},${fade('to bottom')}`, maskComposite: 'intersect', WebkitMaskImage: `${fade('to right')},${fade('to bottom')}`, WebkitMaskComposite: 'source-in' }
const BEND: CSSProperties = { scale: 'var(--glass-bend, 1)' }
const ease = 'duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none'
const svg: any = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true }
const Arrow = () => <svg {...svg} stroke-width="2"><path d="M4 12h14"/><path d="m11 5 7 7-7 7"/></svg>
const Spinner = () => <svg {...svg} stroke-width="2.5" data-glass-spin=""><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>
const Check = () => <svg {...svg} stroke-width="2.5"><path data-glass-draw="" d="M4.5 12.75l6 6 9-13.5"/></svg>

export const GlassActionButton: any = defineComponent({
  name: 'GlassActionButton',
  inheritAttrs: false,
  props: {
    onAction: { type: Function as PropType<() => unknown>, required: true },
    onActionError: { type: Function as PropType<(error: unknown) => void>, default: undefined },
    pendingLabel: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, default: undefined },
    successLabel: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, default: undefined },
    errorLabel: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, default: undefined },
    resetAfter: { type: Number, default: 0 },
    resetKey: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, default: undefined },
    icon: { type: null as unknown as PropType<VNode | undefined>, default: undefined },
    sweep: { type: [Boolean, Object] as PropType<boolean | GlassActionSweep>, default: false },
    material: { type: String as PropType<GlassMaterial>, default: 'clear' },
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    tint: { type: Number, default: undefined },
    disabled: { type: Boolean, default: false },
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { slots, attrs }) {
    const state = ref<GlassActionState>('idle')
    const failed = ref(false)
    const touched = ref(false)
    const labelWidth = ref<number>()
    const landed = ref(0)
    const sizer = ref<HTMLElement | null>(null)
    let observer: ResizeObserver | undefined
    let resetTimer: ReturnType<typeof setTimeout> | undefined
    let alive = true
    let runId = 0
    let previousKey = props.resetKey
    onBeforeUnmount(() => { alive = false; observer?.disconnect(); if (resetTimer) clearTimeout(resetTimer) })
    watch(sizer, async (el) => {
      observer?.disconnect()
      if (!el) return
      await nextTick()
      const readWidth = () => { labelWidth.value = el.offsetWidth }
      observer = new ResizeObserver(readWidth)
      observer.observe(el)
      readWidth()
    }, { flush: 'post' })
    watch(() => props.resetKey, (key) => {
      if (Object.is(previousKey, key)) return
      previousKey = key
      runId++
      state.value = 'idle'
      failed.value = false
    })
    watch([state, () => props.resetAfter], ([current, delay]) => {
      if (resetTimer) clearTimeout(resetTimer)
      if (current === 'success' && delay) resetTimer = setTimeout(() => { state.value = 'idle' }, delay)
    })

    const run = (host: HTMLButtonElement) => {
      if (state.value !== 'idle' || props.disabled) return
      const id = ++runId
      const current = () => alive && id === runId
      touched.value = true
      failed.value = false
      state.value = 'pending'
      const work = new Promise<unknown>((done) => done(props.onAction()))
      const land = () => {
        if (!current()) return
        state.value = 'success'
        landed.value++
      }
      const fail = (error: unknown) => {
        if (current()) { state.value = 'idle'; failed.value = true }
        props.onActionError?.(error)
      }
      const turn = props.sweep === true ? {} : props.sweep || null
      if (!turn) { void work.then(land, fail); return }
      const change = async () => {
        land()
        await nextTick()
        return turn.change?.()
      }
      const from = sweepFrom(host, turn.from)
      if (props.material === 'clear') from.under = null
      if (sweepPage({ ...from, colors: turn.colors, tune: turn.tune, work, change })) void work.catch(fail)
      else void work.then(change, fail)
    }

    return () => {
      const s = sizes[props.size]
      const children = slots.default?.() ?? []
      const idleLabel = children.length === 1 && typeof children[0].children === 'string' ? children[0].children : children
      const label = state.value === 'pending' ? (props.pendingLabel ?? idleLabel) : state.value === 'success' ? (props.successLabel ?? idleLabel) : failed.value ? (props.errorLabel ?? idleLabel) : idleLabel
      const spelled = typeof label === 'string'
      const entrance = !touched.value ? 0 : spelled ? LETTER.duration + LETTER.gap * Math.max(0, Array.from(label as string).length - 1) : RISE
      const swollen = Math.max(entrance, touched.value ? CHECK : 0) + SUCCESS_WAIT
      const swap = touched.value ? { 'data-glass-in': '' } : {}
      const content = typeof label === 'string'
        ? <span key={state.value}>{Array.from(label, (char, i) => <span key={i} {...(touched.value ? { 'data-glass-letter': '' } : {})} style={{ '--glass-c': i } as CSSProperties}>{char}</span>)}</span>
        : <span key={state.value} {...swap}>{label}</span>
      const className = `inline-flex shrink-0 cursor-pointer items-center rounded-full font-semibold whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-default ${s.host} ${fallback[props.material]} ${String(attrs.class ?? '')}`
      return <button {...attrs} type={props.type} data-glass-host="" data-glass-tempo="quick" data-state={state.value} aria-busy={state.value === 'pending'} aria-disabled={state.value !== 'idle' || undefined} disabled={props.disabled} onClick={(event: MouseEvent) => run(event.currentTarget as HTMLButtonElement)} style={{ ...(attrs.style as CSSProperties ?? {}), paddingRight: `${s.merged}px` }} class={className}>
        <GlassLayer material={props.material} tint={props.tint} droplet={state.value === 'idle' ? 'apart' : 'merged'} pulse={landed.value as any} pulseHold={swollen}/>
        <style>{LETTERS_CSS}</style>
        <span aria-hidden class={`relative -m-4 box-content inline-flex overflow-hidden p-4 transition-[width] ${ease}`} style={{ width: labelWidth.value == null ? undefined : `${labelWidth.value}px`, ...LABEL_MASK, ...BEND }}>
          <span ref={sizer} class="invisible absolute">{label}</span>{content}
        </span>
        <span aria-hidden class={`shrink-0 transition-[width] ${ease}`} style={{ width: state.value === 'idle' ? `${s.apart - s.merged}px` : '0px' }}/>
        {state.value === 'idle' && <span aria-hidden data-glass-fallback="" class="pointer-events-none absolute inset-y-2 w-px bg-current opacity-20" style={{ right: `${s.cap}px` }}/>}
        <span aria-hidden data-glass-drop="" class={`pointer-events-none absolute top-0 right-0 flex items-center justify-center transition-[translate] [&_svg]:shrink-0 ${ease} ${s.drop}`} style={{ ...BEND, translate: state.value === 'idle' ? undefined : `${-MERGED_SHIFT}px` }}>
          <span key={state.value} class="flex" {...swap}>{state.value === 'pending' ? <Spinner/> : state.value === 'success' ? <Check/> : props.icon ?? <Arrow/>}</span>
        </span>
        <span class="sr-only">{children}</span>
        <span role="status" class="sr-only">{state.value === 'pending' ? (props.pendingLabel ?? '') : state.value === 'success' ? (props.successLabel ?? '') : failed.value ? (props.errorLabel ?? '') : ''}</span>
      </button>
    }
  },
})

export default GlassActionButton
