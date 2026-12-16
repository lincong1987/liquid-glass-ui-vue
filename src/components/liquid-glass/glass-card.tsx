import { computed, defineComponent, h, type CSSProperties } from 'vue'

import { GlassLayer, type GlassMaterial, type GlassOptics } from './glass-layer'

export type GlassCardProps = {
  material?: GlassMaterial
  tint?: number
  blur?: number
  live?: boolean
  optics?: GlassOptics
  class?: string
}

const CARD_OPTICS: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}
const SHADOW = '0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)'
const TINT = 0.85
const DARK = { tintColor: '#282828', tint: 0.62, borderColor: '#ffffff', borderAlpha: 0.45, outlineColor: '#000000', outlineAlpha: 0.17 }
const BLUR = 3
const fallback: Record<GlassMaterial, string> = {
  clear: 'border border-transparent bg-white/(--glass-card-tint) text-neutral-900 backdrop-blur-(--glass-card-blur) backdrop-saturate-150 dark:border-white/45 dark:bg-[#282828]/(--glass-card-tint-dark) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export const GlassCard = defineComponent({
  name: 'GlassCard',
  inheritAttrs: false,
  props: {
    material: { type: String as () => GlassMaterial, default: 'clear' },
    tint: { type: Number, default: undefined },
    blur: { type: Number, default: BLUR },
    live: { type: Boolean, default: false },
    optics: { type: Object as () => GlassOptics | undefined, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const glass = computed<GlassOptics>(() => ({
      ...CARD_OPTICS,
      ...props.optics,
      dark: {
        tintColor: DARK.tintColor,
        tint: props.tint ?? DARK.tint,
        borderColor: props.optics?.borderColor ?? DARK.borderColor,
        borderAlpha: props.optics?.borderAlpha ?? DARK.borderAlpha,
        outlineColor: props.optics?.outlineColor ?? DARK.outlineColor,
        outlineAlpha: props.optics?.outlineAlpha ?? DARK.outlineAlpha,
        ...props.optics?.dark,
      },
    }))
    return () => {
      const className = (attrs.class as string) ?? ''
      const rest: Record<string, unknown> = { ...attrs }
      delete rest.class
      const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]'
      const look = {
        '--glass-card-tint': `${Math.min(1, Math.max(0, props.tint ?? TINT)) * 100}%`,
        '--glass-card-tint-dark': `${Math.min(1, Math.max(0, props.tint ?? DARK.tint)) * 100}%`,
        '--glass-card-blur': `${Math.max(0, props.blur)}px`,
      } as CSSProperties
      return h('div', {
        ...rest,
        'data-glass-host': '',
        class: `${corners} ${fallback[props.material]} ${className}`,
        style: [look, attrs.style as CSSProperties | undefined],
      }, [
        h(GlassLayer, { material: props.material, tint: props.tint ?? TINT, blur: props.blur, live: props.live, swell: false, optics: glass.value }),
        h('span', { 'aria-hidden': true, class: 'pointer-events-none absolute inset-0 rounded-[inherit]', style: { zIndex: -2, boxShadow: SHADOW } }),
        ...(slots.default?.() ?? []),
      ])
    }
  },
})

export default GlassCard
