import { Button } from '@ui-sdk/vue/button'
import { cloneVNode, defineComponent, h, type VNode } from 'vue'

import type { GlassTempo } from './engine'
import { GlassLayer, GlassSwap, type GlassMaterial } from './glass-layer'

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl'

const sizes: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
}

const fallback: Record<GlassMaterial, string> = {
  clear:
    'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export const GlassButton = defineComponent({
  name: 'GlassButton',
  inheritAttrs: false,
  props: {
    material: { type: String as () => GlassMaterial, default: 'clear' },
    size: { type: String as () => GlassButtonSize, default: 'md' },
    icon: { type: null, default: undefined },
    iconPosition: { type: String as () => 'start' | 'end', default: 'end' },
    tint: { type: Number, default: undefined },
    pull: { type: Boolean, default: true },
    asChild: { type: Boolean, default: false },
    tempo: { type: String as () => GlassTempo | undefined, default: undefined },
    type: { type: String, default: 'button' },
  },
  setup(props, { slots, attrs }) {
    return () => {
      const children = slots.default?.() ?? []
      const className = (attrs.class as string) ?? ''
      const rest: Record<string, unknown> = { ...attrs }
      delete rest.class
      const child = props.asChild ? children[0] : undefined
      const childProps = child ? ((child.props ?? {}) as Record<string, unknown>) : undefined
      const own = props.asChild ? `${(childProps?.class as string) ?? ''} ${className}` : className
      const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full'
      const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0 ${sizes[props.size]} ${fallback[props.material]}`

      const content = (label: unknown[]): VNode[] => {
        const nodes: VNode[] = [h(GlassLayer, { material: props.material, tint: props.tint, pull: props.pull })]
        if (props.icon && props.iconPosition === 'start') {
          nodes.push(h(GlassSwap, null, { default: () => [props.icon as VNode] }))
        }
        nodes.push(h(GlassSwap, null, { default: () => label }))
        if (props.icon && props.iconPosition === 'end') {
          nodes.push(h(GlassSwap, null, { default: () => [props.icon as VNode] }))
        }
        return nodes
      }

      if (props.asChild && child) {
        const original = (child.children ?? []) as unknown
        const label = Array.isArray(original) ? original : original == null ? [] : [original]
        const merged: Record<string, unknown> = {
          ...(childProps ?? {}),
          ...rest,
          'data-glass-host': '',
          'data-glass-tempo': props.tempo,
          class: `${classes} ${childProps?.class ?? ''} ${className}`,
        }
        if (typeof child.type === 'string') {
          return h(child.type, merged, content(label))
        }
        return cloneVNode(child, merged, true)
      }

      return h(
        Button as any,
        {
          ...rest,
          'data-glass-host': '',
          'data-glass-tempo': props.tempo,
          type: props.type,
          class: `${classes} ${className}`,
        },
        { default: () => content(children) },
      )
    }
  },
})

export default GlassButton
