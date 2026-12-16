// Behaviour (role, keyboard, the hidden input a form reads) comes from UI SDK's switch.

import { Switch as SwitchControl } from '@ui-sdk/vue/switch'
import { defineComponent, h, ref, useId, type PropType } from 'vue'

import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from './glass/physics'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { focusRing, useSyncedState, type Theme } from './shared'

export type SwitchProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: Theme
  /** Colour of the track while on: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'sm' | 'md' | 'lg'
  labelSide?: 'left' | 'right'
  disabled?: boolean
  /** Submits with the form around it under this name while on. */
  name?: string
  /** Pressed lens size relative to the resting knob. */
  lensScale?: number
  refraction?: number
  knobBounce?: number
}

// Design units: a 60-unit-tall track with a 51-unit frosted knob (iOS proportions).
const TRACK = { w: 137, h: 60 }
const KNOB = { w: 81, h: 51 }
const PAD = (TRACK.h - KNOB.h) / 2
const MARGIN = { x: 60, top: 50, bottom: 130 }
const heights = { sm: 22, md: 28, lg: 36 }
/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
const FLICK = { speed: 0.11, window: 80 }

export const Switch = defineComponent({
  name: 'GlassSwitch',
  props: {
    checked: { type: Boolean, default: false },
    onChange: { type: Function as PropType<(checked: boolean) => void>, default: undefined },
    label: { type: String, default: 'Notifications' },
    description: { type: String, default: undefined },
    theme: { type: String as PropType<Theme>, default: undefined },
    color: { type: String, default: undefined },
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    labelSide: { type: String as PropType<'left' | 'right'>, default: 'right' },
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    lensScale: { type: Number, default: 1.55 },
    refraction: { type: Number, default: 26 },
    knobBounce: { type: Number, default: 0.3 },
  },
  setup(props) {
    const id = useId()
    const [on, setOn] = useSyncedState(() => props.checked, props.onChange)
    const unit = () => heights[props.size] / TRACK.h
    const w = () => TRACK.w * unit()
    const hSize = () => TRACK.h * unit()
    const travel = TRACK.w - KNOB.w - PAD * 2

    const sim = ref({
      pos: { x: on.value ? 1 : 0, v: 0 } as Spring,
      press: { x: 0, v: 0 } as Spring,
      pressed: false,
      dragPos: null as number | null,
    })
    // One pointer at a time (a second finger changes nothing), and where it has been lately: a flick toggles whatever the knob's place.
    const drag = ref<{ id: number; startX: number; startPos: number; moved: boolean; trail: { x: number; t: number }[] } | null>(null)
    const pointerToggled = ref(false)

    const { canvasRef } = useGlassCanvas(() => ({
      width: (TRACK.w + MARGIN.x * 2) * unit(),
      height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit(),
      unit: unit(),
      cursorLight: true,
      step(dt, reduced) {
        const s = sim.value
        const target = s.dragPos ?? (on.value ? 1 : 0)
        if (reduced) {
          s.pos = { x: target, v: 0 }
          s.press = { x: s.pressed ? 1 : 0, v: 0 }
          return false
        }
        // The knob swells into the clear lens while it crosses the track, then settles.
        const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08
        const a = s.dragPos !== null ? stepSpring(s.pos, target, 40, 1, dt) : stepSpring(s.pos, target, 15, 1 - props.knobBounce, dt)
        const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return a || b
      },
      draw(bg, _fg, tokens) {
        const s = sim.value
        drawTrack(bg, {
          x: MARGIN.x * unit(),
          y: (MARGIN.top + TRACK.h / 2) * unit(),
          length: w(),
          height: hSize(),
          fillEnd: (MARGIN.x + TRACK.w) * unit(),
          track: tokens.track,
          accent: props.color ?? tokens.accent,
          fillOpacity: saturate(s.pos.x),
        })
        const k = (KNOB.h * props.lensScale) / 120
        const o = { ...scaleOptics(sliderOptics, k), refraction: props.refraction, cornerRadius: 999 }
        const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * props.lensScale, h: KNOB.h * props.lensScale }, 1, o)
        return {
          ...lens,
          x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
          y: MARGIN.top + TRACK.h / 2,
          stretchX: 1,
          stretchY: 1,
          shiftX: 0,
          // The resting knob stays a white pill in both themes.
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }))

    const localX = (e: PointerEvent) => e.clientX - (e.currentTarget as HTMLButtonElement).getBoundingClientRect().left
    const onPointerDown = (e: PointerEvent) => {
      const target = e.currentTarget as HTMLButtonElement
      if (props.disabled || e.button !== 0 || drag.value) return
      target.setPointerCapture(e.pointerId)
      sim.value.pressed = true
      drag.value = { id: e.pointerId, startX: localX(e), startPos: on.value ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] }
    }
    const onPointerMove = (e: PointerEvent) => {
      const d = drag.value
      if (!d || e.pointerId !== d.id) return
      d.trail.push({ x: localX(e), t: e.timeStamp })
      while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window) d.trail.shift()
      const dx = localX(e) - d.startX
      if (!d.moved && Math.abs(dx) < 3) return
      d.moved = true
      sim.value.dragPos = saturate(d.startPos + dx / (travel * unit()))
    }
    const onPointerUp = (e: PointerEvent) => {
      const d = drag.value
      if (d && e.pointerId !== d.id) return
      drag.value = null
      const s = sim.value
      s.pressed = false
      if (!d) return
      // Taken by the browser (a scroll, a system gesture): nothing is toggled.
      if (e.type === 'pointercancel') {
        s.dragPos = null
        return
      }
      const first = d.trail[0]
      const span = e.timeStamp - first.t
      const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0
      const next = !d.moved ? !on.value : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5
      s.dragPos = null
      pointerToggled.value = true
      setOn(next)
    }

    return () => {
      const control = h(SwitchControl as any, {
        id,
        checked: on.value,
        // Pointer presses toggle on pointerup; keyboard and label clicks only arrive here.
        onCheckedChange: (next: boolean, details: { cancel: () => void }) => {
          if (!pointerToggled.value) return setOn(next)
          pointerToggled.value = false
          details.cancel()
        },
        disabled: props.disabled,
        name: props.name,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        class: `relative shrink-0 cursor-pointer touch-none rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`,
        style: { width: `${w()}px`, height: `${hSize()}px` },
      }, {
        default: () => [h('canvas', {
          ref: canvasRef,
          'aria-hidden': 'true',
          class: 'pointer-events-none absolute',
          style: {
            left: -MARGIN.x * unit(),
            top: -MARGIN.top * unit(),
            width: (TRACK.w + MARGIN.x * 2) * unit(),
            height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit(),
          },
        })],
      })
      if (!props.label) return h('span', { 'data-theme': props.theme, class: 'inline-flex' }, [control])
      return h('div', { 'data-theme': props.theme, class: `inline-flex items-center gap-3 ${props.labelSide === 'left' ? 'flex-row-reverse' : ''}` }, [
        control,
        h('label', { for: id, class: 'relative flex cursor-pointer flex-col select-none' }, [
          h('span', { class: 'text-[13px] font-medium text-neutral-900 dark:text-white' }, props.label),
          ...(props.description ? [h('span', { class: 'text-[12px] text-neutral-500' }, props.description)] : []),
        ]),
      ])
    }
  },
})

export default Switch
