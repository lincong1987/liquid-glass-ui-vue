import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/vue/segmented-control'
import { defineComponent, h, type VNode } from 'vue'

import { GlassLens } from './glass-lens'

export type GlassTabOption<T extends string> = { value: T; label: VNode | string; icon?: VNode; 'aria-label'?: string }
export type GlassTabsProps<T extends string> = {
  options: readonly GlassTabOption<T>[]
  value: T | null
  onValueChange: (value: T) => void
  'aria-label': string
  orientation?: 'horizontal' | 'vertical'
  name?: string
  size?: 'sm' | 'md' | 'lg'
  highlightClassName?: string
  class?: string
}

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5 [&_svg]:size-3.5',
  md: 'h-8 px-3.5 text-[13px] gap-1.5 [&_svg]:size-4',
  lg: 'h-10 px-4 text-sm gap-2 [&_svg]:size-4',
}
const stacked = { sm: 'rounded-[18px]', md: 'rounded-[20px]', lg: 'rounded-[24px]' }

export const GlassTabs = defineComponent({
  name: 'GlassTabs',
  inheritAttrs: false,
  props: {
    options: { type: Array as () => readonly GlassTabOption<string>[], required: true },
    value: { type: [String, null] as unknown as () => string | null, required: true },
    onValueChange: { type: Function as unknown as () => ((value: string) => void) | undefined, default: undefined },
    'aria-label': { type: String, required: true },
    orientation: { type: String as () => 'horizontal' | 'vertical', default: 'horizontal' },
    name: { type: String, default: undefined },
    size: { type: String as () => 'sm' | 'md' | 'lg', default: 'md' },
    highlightClassName: { type: String, default: 'bg-white dark:bg-neutral-700' },
  },
  setup(props, { attrs }) {
    return () => {
      const vertical = props.orientation === 'vertical'
      const className = (attrs.class as string) ?? ''
      const corners = /(^|\s)!?rounded-/.test(className) ? '' : vertical ? stacked[props.size] : 'rounded-full'
      const classes = `relative isolate inline-flex ${vertical ? 'flex-col items-stretch' : 'items-center'} gap-1 ${corners} bg-black/[0.05] p-1 dark:bg-white/[0.08] ${className}`
      return h(SegmentedControl as any, {
        ...attrs,
        'aria-label': props['aria-label'],
        value: props.value,
        onValueChange: (next: string | null) => {
          if (next !== null) props.onValueChange?.(next)
        },
        orientation: props.orientation,
        name: props.name,
        'data-glass-host': '',
        class: classes,
      }, {
        default: () => [
          h(GlassLens, { value: props.value, orientation: props.orientation }),
          ...props.options.map((o) => {
            const selected = o.value === props.value
            const children: VNode[] = []
            if (selected) {
              children.push(h('span', {
                'aria-hidden': true,
                'data-glass-highlight': '',
                class: `absolute inset-0 rounded-full [[data-glass-moving]_&]:opacity-0 ${props.highlightClassName}`,
              }))
            }
            if (o.icon) children.push(h('span', { class: 'relative z-20 flex' }, [o.icon]))
            if (o.label !== undefined && o.label !== null && o.label !== '') children.push(h('span', { class: 'relative z-20' }, [o.label]))
            return h(SegmentedControlItem as any, {
              key: o.value,
              value: o.value,
              'aria-label': o['aria-label'],
              class: `relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold whitespace-nowrap transition-colors duration-200 outline-none [[data-glass-moving]_&]:transition-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:shrink-0 ${sizes[props.size]} ${selected ? 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-neutral-500 dark:[[data-glass-traveling]_&]:text-neutral-400' : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'}`,
            }, { default: () => children })
          }),
        ],
      })
    }
  },
})

export default GlassTabs
