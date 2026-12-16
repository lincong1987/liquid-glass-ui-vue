import { FieldError } from '@ui-sdk/vue/field'
import { Input, InputGroup, createInputController, type InputController } from '@ui-sdk/vue/input'
import { cloneVNode, computed, defineComponent, h, isVNode, onMounted, onScopeDispose, ref, watch, type PropType, type VNode, type VNodeChild } from 'vue'

import { GlassLayer, type GlassMaterial, type GlassOptics } from './glass-layer'

export type GlassInputSize = 'sm' | 'md' | 'lg'
export type GlassInputProps = {
  size?: GlassInputSize
  start?: unknown
  end?: unknown
  clearable?: boolean
  clearLabel?: string
  shake?: boolean
  material?: GlassMaterial
  tint?: number
  blur?: number
  optics?: GlassOptics
  class?: string
  inputClassName?: string
  controller?: InputController
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: unknown) => void
  disabled?: boolean
  readOnly?: boolean
}

const sizes: Record<GlassInputSize, { h: number; pad: number; text: string; icon: string }> = {
  sm: { h: 32, pad: 12, text: 'text-[16px] sm:text-[13px]', icon: '[&_svg]:size-3.5' },
  md: { h: 40, pad: 16, text: 'text-[16px] sm:text-sm', icon: '[&_svg]:size-4' },
  lg: { h: 48, pad: 18, text: 'text-[16px]', icon: '[&_svg]:size-[18px]' },
}
const APART = 1.25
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
const ease = 'ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none'
export const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(.42,0,1,1)' }
export const INPUT_ERROR = {
  from: { y: 20, scale: 0.9, blur: 4 },
  spring: { bounce: 0.2, visualDuration: 0.2 },
  hideAfter: 2000,
  leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0,0,.58,1)' },
}
function springCurve({ bounce, visualDuration }: { bounce: number; visualDuration: number }) {
  const omega = (2 * Math.PI) / (visualDuration * 1.2)
  const zeta = Math.min(1, Math.max(0.05, 1 - bounce))
  const damped = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const left = (t: number) => Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
  const seconds = Math.log(1000 * Math.hypot(1, (zeta * omega) / damped)) / (zeta * omega)
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : 1 - left((seconds * i) / steps)).toFixed(4))
  return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` }
}
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
function now(animation: Animation) {
  const time = document.timeline.currentTime
  if (time !== null) animation.startTime = time
  return animation
}
const Cross = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.25, strokeLinecap: 'round', 'aria-hidden': true }, [h('path', { d: 'M7 7l10 10M17 7 7 17' })])
const cloneChildren = (value: unknown): VNodeChild => Array.isArray(value) ? value.map(cloneChildren) : isVNode(value) ? cloneVNode(value) : value as VNodeChild

export const GlassInput = defineComponent({
  name: 'GlassInput',
  inheritAttrs: false,
  props: {
    size: { type: String as PropType<GlassInputSize>, default: 'md' },
    start: { type: Object as PropType<VNode | string>, default: undefined },
    end: { type: Object as PropType<VNode | string>, default: undefined },
    clearable: { type: Boolean, default: true },
    clearLabel: { type: String, default: 'Clear' },
    shake: { type: Boolean, default: true },
    material: { type: String as PropType<GlassMaterial>, default: 'clear' },
    tint: { type: Number, default: 0.74 },
    blur: { type: Number, default: 3.5 },
    optics: { type: Object as PropType<GlassOptics>, default: undefined },
    class: { type: String, default: '' },
    inputClassName: { type: String, default: '' },
    controller: { type: Object as PropType<InputController>, default: undefined },
    value: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    onValueChange: { type: Function as PropType<GlassInputProps['onValueChange']>, default: undefined },
    disabled: { type: Boolean, default: undefined },
    readOnly: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    const size = computed(() => sizes[props.size])
    const glass = computed<GlassOptics>(() => ({ ...OPTICS, ...props.optics, dark: { ...OPTICS.dark, ...props.optics?.dark } }))
    const own = createInputController()
    const field = computed(() => props.controller ?? own)
    const typed = ref((props.defaultValue ?? '') !== '')
    const filled = computed(() => props.value !== undefined ? props.value !== '' : typed.value)
    const out = computed(() => props.clearable && filled.value && !props.disabled && !props.readOnly)
    const host = ref<HTMLElement | null>(null)
    const setHost = (value: any) => { host.value = value instanceof HTMLElement ? value : value?.$el instanceof HTMLElement ? value.$el : null }

    watch([host, () => props.shake], ([glassHost, enabled], _, onCleanup) => {
      const input = glassHost?.querySelector('input')
      const el = glassHost?.closest<HTMLElement>('[data-slot="field"]') ?? glassHost
      if (!enabled || !el || !input) return
      let running: Animation | undefined
      const play = () => {
        if (reduced()) return
        if (running?.playState === 'running' && Number(running.currentTime ?? 0) < 60) return
        running?.cancel()
        running = now(el.animate(INPUT_SHAKE.x.map((x) => ({ transform: `translateX(${x}px)`, easing: INPUT_SHAKE.ease })), { duration: INPUT_SHAKE.ms }))
      }
      let was = input.getAttribute('aria-invalid') === 'true'
      const observer = new MutationObserver(() => { const invalid = input.getAttribute('aria-invalid') === 'true'; if (invalid && !was) play(); was = invalid })
      observer.observe(input, { attributes: true, attributeFilter: ['aria-invalid'] })
      input.addEventListener('invalid', play)
      onCleanup(() => { observer.disconnect(); input.removeEventListener('invalid', play); running?.cancel() })
    }, { immediate: true, flush: 'post' })

    const clear = (event: MouseEvent) => { field.value.clear({ reason: 'clear-press', event }); field.value.focus() }
    return () => {
      const s = size.value
      const width = /(^|\s)!?(w-|max-w-full)/.test(props.class) ? '' : 'w-72 max-w-full'
      const inputAttrs = { ...attrs }
      delete (inputAttrs as any).class
      return <InputGroup
        ref={setHost}
        data-glass-host=""
        style={{ height: s.h, paddingLeft: s.pad, paddingRight: s.pad }}
        class={`group/glass relative inline-flex shrink-0 cursor-text items-center gap-2 rounded-full has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-40 ${s.text} ${s.icon} ${width} ${fallback[props.material]} ${props.class}`}
      >
        <GlassLayer material={props.material} tint={props.tint} blur={props.blur} swell={false} droplet={props.clearable ? (out.value ? 'apart' : 'merged') : 'none'} optics={glass.value} />
        {props.start && <span class="flex shrink-0 items-center whitespace-nowrap opacity-60 select-none">{props.start as any}</span>}
        <Input
          controller={field.value}
          value={props.value}
          defaultValue={props.defaultValue}
          disabled={props.disabled}
          readOnly={props.readOnly}
          onValueChange={(next: string, details: unknown) => { props.onValueChange?.(next, details); queueMicrotask(() => { typed.value = field.value.getValue() !== '' }) }}
          class={`h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-current/50 disabled:cursor-not-allowed ${props.inputClassName}`}
          {...inputAttrs}
        />
        {props.end && <span class="flex shrink-0 items-center whitespace-nowrap opacity-60 select-none">{props.end as any}</span>}
        {props.clearable && <>
          <span aria-hidden class={`-ml-2 shrink-0 transition-[width] duration-300 ${ease}`} style={{ width: out.value ? s.h * APART - s.pad / 2 : 0 }} />
          <button type="button" data-glass-drop="" aria-label={props.clearLabel} aria-hidden={!out.value || undefined} tabindex={out.value ? 0 : -1} onClick={clear} style={{ width: s.h, height: s.h }} class={`absolute top-1/2 -translate-y-1/2 ${props.material === 'clear' ? '-right-px' : 'right-0'} grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] ${out.value ? '' : 'pointer-events-none'}`}>
            <span aria-hidden class={`grid place-items-center transition-[opacity,scale,filter] ${ease} ${out.value ? 'scale-100 opacity-70 blur-none delay-150 duration-300' : 'scale-[.4] opacity-0 blur-[6px] duration-150 motion-reduce:scale-100 motion-reduce:blur-none'}`}>{Cross()}</span>
          </button>
        </>}
      </InputGroup>
    }
  },
})

export type GlassInputErrorProps = {
  match?: boolean | string
  hideAfter?: number
  onShownChange?: (shown: boolean) => void
  class?: string
}
type Pill = { key: number; content: unknown; leaving: boolean }

const ErrorPill = defineComponent({
  name: 'GlassInputErrorPill',
  props: { content: { type: null as unknown as PropType<unknown>, default: undefined }, leaving: Boolean, class: { type: String, default: '' } },
  emits: ['gone'],
  setup(props, { emit }) {
    const el = ref<HTMLSpanElement>()
    const arrival = ref<Animation | null>(null)
    let out: Animation | undefined
    onMounted(() => {
      const node = el.value
      if (!node) return
      const { from, spring } = INPUT_ERROR
      const curve = springCurve(spring)
      arrival.value = reduced() ? node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' }) : now(node.animate([
        { opacity: 0, transform: `translateY(${from.y}px) scale(${from.scale})`, filter: `blur(${from.blur}px)` },
        { opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' },
      ], { duration: curve.ms, easing: curve.easing }))
    })
    watch(() => props.leaving, (leaving) => {
      const node = el.value
      if (!leaving || !node) return
      const { leave } = INPUT_ERROR
      const coming = arrival.value
      if (coming && coming.playState !== 'finished') coming.commitStyles()
      coming?.cancel()
      out = reduced() ? node.animate([{ opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' }) : now(node.animate([{ opacity: 0, transform: `translateY(${leave.y}px) scale(${leave.scale})`, filter: `blur(${leave.blur}px)` }], { duration: leave.ms, easing: leave.ease, fill: 'forwards' }))
      out.onfinish = () => emit('gone')
    }, { flush: 'post' })
    onScopeDispose(() => { arrival.value?.cancel(); out?.cancel() })
    return () => <span ref={el} class={`[grid-area:1/1] rounded-full bg-[#CE2C3C1F] px-3.5 py-1.5 text-sm leading-5 tracking-[0.02em] whitespace-nowrap text-[#A12D39] backdrop-blur-[3px] dark:bg-[#FF5C6C29] dark:text-[#FFA3AC] ${props.class}`}>{cloneChildren(props.content) as any}</span>
  },
})

export const GlassInputError = defineComponent({
  name: 'GlassInputError',
  props: {
    match: { type: [Boolean, String] as PropType<boolean | string>, default: undefined },
    hideAfter: { type: Number, default: INPUT_ERROR.hideAfter },
    onShownChange: { type: Function as PropType<GlassInputErrorProps['onShownChange']>, default: undefined },
    class: { type: String, default: '' },
  },
  setup(props, { slots }) {
    const carrier = ref<HTMLElement | null>(null)
    const anchor = ref<HTMLDivElement>()
    const pills = ref<Pill[]>([])
    let count = 0
    let born = -Infinity
    const content = computed(() => slots.default?.() ?? [])
    const replace = (next?: unknown) => {
      if (next !== undefined) born = performance.now()
      pills.value = [...pills.value.map((p) => p.leaving ? p : { ...p, leaving: true }), ...(next !== undefined ? [{ key: ++count, content: next, leaving: false }] : [])]
    }
    const matchRef = computed(() => props.match)
    onMounted(() => {
      const control = anchor.value?.closest('[data-slot="field"]')?.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')
      if (!control) return
      const failed = () => {
        const match = matchRef.value
        const mine = match === undefined ? !control.validity.valid : typeof match === 'string' ? Boolean((control.validity as any)[match]) : false
        if (mine && performance.now() - born > 100) replace(content.value)
      }
      control.addEventListener('invalid', failed)
      onScopeDispose(() => control.removeEventListener('invalid', failed))
    })
    watch(carrier, (value) => {
      if (!value) return replace()
      if (performance.now() - born > 150) replace(content.value)
    }, { flush: 'post' })
    const newest = computed(() => [...pills.value].reverse().find((p) => !p.leaving))
    let hideTimer: ReturnType<typeof setTimeout> | undefined
    watch([newest, () => props.hideAfter], ([pill, delay], _, onCleanup) => {
      if (!pill || !delay) return
      hideTimer = setTimeout(() => { pills.value = pills.value.map((p) => p.key === pill.key ? { ...p, leaving: true } : p) }, delay)
      onCleanup(() => clearTimeout(hideTimer))
    })
    const shown = computed(() => pills.value.some((p) => !p.leaving))
    watch(shown, (value, old) => { if (value !== old) props.onShownChange?.(value) }, { flush: 'sync' })
    return () => <div ref={anchor} class="relative h-0">
      <FieldError match={props.match as any} ref={(el: any) => { carrier.value = el?.$el ?? el }} class="sr-only">{cloneChildren(content.value) as any}</FieldError>
      <div aria-hidden class="pointer-events-none absolute inset-x-0 top-1 z-10 grid justify-items-center">
        {pills.value.map((pill) => <ErrorPill key={pill.key} content={pill.content as any} leaving={pill.leaving} class={props.class} onGone={() => { pills.value = pills.value.filter((p) => p.key !== pill.key) }} />)}
      </div>
    </div>
  },
})
export default GlassInput
