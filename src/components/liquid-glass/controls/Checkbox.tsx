// Behaviour (role, keyboard, the hidden input a form reads) comes from UI SDK's checkbox.

import { Checkbox as CheckboxControl } from '@ui-sdk/vue/checkbox'
import { defineComponent, h, ref, useId, type PropType } from 'vue'

import { roundRect, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from './glass/physics'
import type { GlassTokens } from './glass/tokens'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { focusRing, useSyncedState, type Theme } from './shared'

export type CheckboxProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  theme?: Theme
  /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  shape?: 'rounded' | 'circle'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  /** Submits with the form around it under this name while checked. */
  name?: string
  /** Lens swell while pressed. */
  swell?: number
}

const boxSizes = { sm: 18, md: 22, lg: 28 }
// A 100-unit glass cap over a recessed box.
const BOX = 100
const MARGIN = { x: 40, top: 40, bottom: 120 }
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2
const REST_BEND = 0.55

/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
export function useGlassCap({
  box,
  radius,
  on,
  pressed,
  swell,
  color,
  drawMark,
}: {
  box: () => number
  radius: () => number
  on: () => boolean
  pressed: () => boolean
  swell: () => number
  color: () => string | undefined
  drawMark: (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void
}) {
  const unit = () => box() / BOX
  const size = () => ({ width: (BOX + MARGIN.x * 2) * unit(), height: (BOX + MARGIN.top + MARGIN.bottom) * unit() })
  const sim = ref({ fill: { x: on() ? 1 : 0, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring })

  const { canvasRef } = useGlassCanvas(() => ({
    ...size(),
    unit: unit(),
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.value
      if (reduced) {
        s.fill = { x: on() ? 1 : 0, v: 0 }
        s.press = { x: pressed() ? 1 : 0, v: 0 }
        return false
      }
      const a = stepSpring(s.fill, on() ? 1 : 0, 18, 1, dt)
      const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.value
      const x = MARGIN.x * unit()
      const y = MARGIN.top * unit()
      const r = (radius() / BOX) * box()
      // Recessed box, accent fill, then the mark — all beneath the glass.
      roundRect(bg, x, y, box(), box(), r)
      bg.fillStyle = tokens.well
      bg.fill()
      const p = saturate(s.fill.x)
      if (p > 0) {
        bg.save()
        bg.globalAlpha = p
        roundRect(bg, x, y, box(), box(), r)
        bg.fillStyle = color() ?? tokens.accent
        bg.fill()
        drawMark(bg, p, x + box() / 2, y + box() / 2, box(), tokens)
        bg.restore()
      }
      const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell()) / 120)
      const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius() * CAP * swell() }
      const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell(), h: BOX * CAP * swell() }, 0, o)
      lens.radius = radius() * (lens.hy / (BOX / 2))
      return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 }
    },
  }))

  return { canvasRef, unit, size }
}

export const Checkbox = defineComponent({
  name: 'GlassCheckbox',
  props: {
    checked: { type: Boolean, default: true },
    onChange: { type: Function as PropType<(checked: boolean) => void>, default: undefined },
    label: { type: String, default: 'Remember this device' },
    description: { type: String, default: undefined },
    theme: { type: String as PropType<Theme>, default: undefined },
    color: { type: String, default: undefined },
    shape: { type: String as PropType<'rounded' | 'circle'>, default: 'rounded' },
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    swell: { type: Number, default: 1.18 },
  },
  setup(props) {
    const id = useId()
    const [on, setOn] = useSyncedState(() => props.checked, props.onChange)
    const box = () => boxSizes[props.size]
    const pressedRef = ref(false)
    const glass = useGlassCap({
      box,
      radius: () => props.shape === 'circle' ? BOX / 2 : 30,
      on: () => on.value,
      pressed: () => pressedRef.value,
      swell: () => props.swell,
      color: () => props.color,
      drawMark(ctx, progress, cx, cy, b) {
        if (progress <= 0.02) return
        // The check stroke draws itself in as the fill arrives.
        const pts = [
          [-0.27, 0.02],
          [-0.08, 0.2],
          [0.29, -0.2],
        ].map(([px, py]) => [cx + px * b, cy + py * b])
        const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
        const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
        ctx.save()
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = b * 0.13
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.setLineDash([l1 + l2, l1 + l2])
        ctx.lineDashOffset = (l1 + l2) * (1 - progress)
        ctx.beginPath()
        ctx.moveTo(pts[0][0], pts[0][1])
        ctx.lineTo(pts[1][0], pts[1][1])
        ctx.lineTo(pts[2][0], pts[2][1])
        ctx.stroke()
        ctx.restore()
      },
    })

    return () => h('div', { 'data-theme': props.theme, class: 'inline-flex items-start gap-3' }, [
      h(CheckboxControl as any, {
        id,
        checked: on.value,
        onCheckedChange: (next: unknown) => setOn(next === true),
        disabled: props.disabled,
        name: props.name,
        onPointerDown: () => (pressedRef.value = true),
        onPointerUp: () => (pressedRef.value = false),
        onPointerLeave: () => (pressedRef.value = false),
        onPointerCancel: () => (pressedRef.value = false),
        class: `relative shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`,
        style: {
          width: `${box()}px`,
          height: `${box()}px`,
          borderRadius: props.shape === 'circle' ? `${box() / 2}px` : `${box() * 0.3}px`,
        },
      }, {
        default: () => [h('canvas', {
          ref: glass.canvasRef,
          'aria-hidden': 'true',
          class: 'pointer-events-none absolute',
          style: {
            left: -MARGIN.x * glass.unit(),
            top: -MARGIN.top * glass.unit(),
            width: glass.size().width,
            height: glass.size().height,
          },
        })],
      }),
      ...(props.label ? [h('label', { for: id, class: 'relative flex cursor-pointer flex-col justify-center select-none', style: { minHeight: `${box()}px` } }, [
        h('span', { class: 'text-[13px] leading-5 font-medium text-neutral-900 dark:text-white' }, props.label),
        ...(props.description ? [h('span', { class: 'text-[12px] text-neutral-500' }, props.description)] : []),
      ])] : []),
    ])
  },
})

export default Checkbox
