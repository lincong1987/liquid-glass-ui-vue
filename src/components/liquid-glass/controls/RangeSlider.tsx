// Behaviour (keyboard steps, the label, screen-reader gestures, the hidden input a form
// reads) comes from UI SDK's slider; the drag is the glass's own.

import { Field, FieldLabel } from '@ui-sdk/vue/field'
import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/vue/slider'
import { defineComponent, h, ref, type PropType, type VNode } from 'vue'

import { GlassCounter } from '../glass-counter'
import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './glass/physics'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { Icon, type IconName } from './Icon'
import { useElementSize, useSyncedState, type Theme } from './shared'

export type RangeSliderProps = {
  value?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  /** Submits the value with the form around it under this name. */
  name?: string
  theme?: Theme
  /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showValue?: boolean
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  /** Size of the lens while held: 1 (default) is the full lens, down to 0.57, where it is no taller than the thumb at rest. Its optics shrink with it. */
  lensScale?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}

// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 80, top: 80, bottom: 220 }
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }

export const RangeSlider = defineComponent({
  name: 'RangeSlider',
  props: {
    value: { type: Number, default: 50 },
    onChange: { type: Function as PropType<(value: number) => void>, default: undefined },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    label: { type: String, default: 'Volume' },
    name: { type: String, default: undefined },
    theme: { type: String as PropType<Theme>, default: undefined },
    color: { type: String, default: undefined },
    size: { type: String as PropType<'sm' | 'md' | 'lg' | 'xl'>, default: 'md' },
    startIcon: { type: String as PropType<IconName | 'none'>, default: 'none' },
    endIcon: { type: String as PropType<IconName | 'none'>, default: 'none' },
    showValue: { type: Boolean, default: true },
    restFrost: { type: Number, default: 1 },
    lensScale: { type: Number, default: 1 },
    refraction: { type: Number, default: 37 },
    dispersion: { type: Number, default: 0.12 },
    rimIntensity: { type: Number, default: 0.55 },
    magnification: { type: Number, default: 0 },
    motionStretch: { type: Number, default: 3 },
    motionSmoothing: { type: Number, default: 30 },
    pressSpeed: { type: Number, default: PRESS.omega },
    pressBounce: { type: Number, default: 1 - PRESS.zeta },
  },
  setup(props) {
    const [current, setCurrent] = useSyncedState(() => props.value, props.onChange)
    const [areaRef, areaSize] = useElementSize<HTMLDivElement>()
    const unit = () => trackHeights[props.size] / TRACK
    const length = () => Math.max(areaSize.value.width / unit(), 1)
    const areaH = () => REST.h * unit() + 8
    const fraction = () => props.max > props.min ? saturate((current.value - props.min) / (props.max - props.min)) : 0

    const sim = ref({ value: { x: fraction(), v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false })
    // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
    const drag = ref<{ id: number; startX: number; startFraction: number; before: number; moved: boolean } | null>(null)
    const scale = () => Math.min(1, Math.max(MIN_LENS, props.lensScale)) || 1
    const optics = () => {
      const full = { ...sliderOptics, refraction: props.refraction, dispersion: props.dispersion, rimIntensity: props.rimIntensity, magnification: props.magnification }
      return scale() === 1 ? full : scaleOptics(full, scale())
    }
    const held = () => scale() === 1 ? LENS : { w: LENS.w * scale(), h: LENS.h * scale() }

    const glassCenter = () => {
      const s = sim.value
      const lens = pressedLens(s.press.x, REST, held(), props.restFrost, optics())
      const pc = saturate(s.press.x)
      const inset = lens.hx * (1 - 0.44 * pc)
      return { lens, x: Math.min(length() - inset, Math.max(inset, s.value.x * length() - PRESS_LEAD * scale() * pc)) }
    }

    const { canvasRef } = useGlassCanvas(() => ({
      width: areaSize.value.width + MARGIN.x * 2 * unit(),
      height: (MARGIN.top + MARGIN.bottom) * unit(),
      unit: unit(),
      cursorLight: true,
      step(dt, reduced) {
        const s = sim.value
        const pressTarget = s.pressed ? 1 : 0
        if (reduced) {
          s.value = { x: fraction(), v: 0 }
          s.press = { x: pressTarget, v: 0 }
          s.stretch = 0
          return false
        }
        const moving = stepSpring(s.value, fraction(), Math.max(props.motionSmoothing, 0.01), 1, dt)
        // Velocity-driven squash & stretch
        const speed = s.value.v * length()
        const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * props.motionStretch))
        s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
        const zeta = Math.min(1, Math.max(0.05, 1 - props.pressBounce))
        const pressing = stepSpring(s.press, pressTarget, Math.max(props.pressSpeed, 0.01), zeta, dt)
        return moving || pressing || Math.abs(s.stretch) > 1e-4
      },
      draw(bg, _fg, tokens) {
        const s = sim.value
        drawTrack(bg, {
          x: MARGIN.x * unit(),
          y: MARGIN.top * unit(),
          length: areaSize.value.width,
          height: TRACK * unit(),
          fillEnd: (MARGIN.x + s.value.x * length()) * unit(),
          track: tokens.track,
          accent: props.color ?? tokens.accent,
        })
        const { lens, x } = glassCenter()
        return {
          ...lens,
          x: MARGIN.x + x,
          y: MARGIN.top,
          stretchX: 1 + Math.abs(s.stretch),
          stretchY: 1 - Math.abs(s.stretch) * 0.45,
          shiftX: s.stretch * -60,
          // The resting thumb is a white pill in both themes; it turns to glass only while held.
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }))

    const setFraction = (f: number) => {
      const raw = props.min + saturate(f) * (props.max - props.min)
      setCurrent(Math.min(props.max, Math.max(props.min, Math.round(raw / props.step) * props.step)))
    }
    const localX = (e: PointerEvent) => e.clientX - (e.currentTarget as HTMLDivElement).getBoundingClientRect().left

    const onPointerDown = (e: PointerEvent) => {
      const target = e.currentTarget as HTMLDivElement
      if (e.button !== 0 || drag.value) return
      target.setPointerCapture(e.pointerId)
      sim.value.pressed = true
      const x = localX(e)
      const { lens, x: gx } = glassCenter()
      let start = fraction()
      // Clicked the track rather than the glass: jump there, then drag relative to it.
      if (Math.abs(x / unit() - gx) > lens.hx + 8) {
        start = x / areaSize.value.width
        setFraction(start)
      }
      drag.value = { id: e.pointerId, startX: x, startFraction: start, before: current.value, moved: false }
      e.preventDefault()
    }
    const onPointerMove = (e: PointerEvent) => {
      const d = drag.value
      if (!d || e.pointerId !== d.id) return
      const dx = localX(e) - d.startX
      if (Math.abs(dx) > 3) d.moved = true
      setFraction(d.startFraction + dx / areaSize.value.width)
    }
    const onPointerUp = (e: PointerEvent) => {
      const d = drag.value
      if (d && e.pointerId !== d.id) return
      // A touch the page took for a scroll leaves the value as it found it.
      if (d && e.type === 'pointercancel' && !d.moved) setCurrent(d.before)
      drag.value = null
      sim.value.pressed = false
    }

    return () => {
      const children: VNode[] = []
      if (props.startIcon !== 'none') children.push(h(Icon, { name: props.startIcon, size: Math.max(14, trackHeights[props.size] + 4), class: 'relative z-10' }))
      children.push(h(SliderTrack as any, {
        ref: areaRef,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        class: 'relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]',
        style: { height: `${areaH()}px` },
      }, {
        default: () => [
          h('canvas', {
            ref: canvasRef,
            'aria-hidden': 'true',
            class: 'pointer-events-none absolute',
            style: {
              left: -MARGIN.x * unit(),
              top: areaH() / 2 - MARGIN.top * unit(),
              width: areaSize.value.width + MARGIN.x * 2 * unit(),
              height: (MARGIN.top + MARGIN.bottom) * unit(),
            },
          }),
          // The thumb carries the input that takes focus; the canvas draws the glass.
          h(SliderThumb, { class: 'pointer-events-none size-px' }),
        ],
      }))
      if (props.endIcon !== 'none') children.push(h(Icon, { name: props.endIcon, size: Math.max(14, trackHeights[props.size] + 4), class: 'relative z-10' }))

      const slider = h(Slider as any, {
        value: current.value,
        onValueChange: (next: number | number[]) => setCurrent(next as number),
        min: props.min,
        max: props.max,
        step: props.step,
        largeStep: (props.max - props.min) / 10,
        name: props.name,
        class: 'flex items-center gap-4 text-neutral-500',
      }, { default: () => children })
      const content: VNode[] = []
      if (props.label || props.showValue) {
        content.push(h('div', { class: 'flex items-center justify-between px-1 text-[13px] font-medium' }, [
          h(FieldLabel, { class: 'text-neutral-900 dark:text-white' }, { default: () => props.label }),
          ...(props.showValue ? [h(GlassCounter, { value: Math.round(current.value), follow: true, class: 'text-neutral-500' })] : []),
        ]))
      }
      content.push(slider)
      return h(Field as any, { 'data-theme': props.theme, class: 'flex w-full max-w-md flex-col gap-2' }, { default: () => content })
    }
  },
})

export default RangeSlider
