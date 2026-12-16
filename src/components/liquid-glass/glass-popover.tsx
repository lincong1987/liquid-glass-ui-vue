import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@ui-sdk/vue/popover'
import { defineComponent, h, inject, provide } from 'vue'
import type { GlassTempo } from './engine'
import { GlassPopupAnchor, GlassPopupContext, GlassPopupNull, GlassPopupSurface, OVER_CENTER, OVER_EDGE, spellLabel, useGlassPopup } from './glass-popup'

export const GlassPopover = defineComponent({
  name: 'GlassPopover',
  props: {
    from: { type: String as () => 'top' | 'bottom', default: 'bottom' },
    tempo: { type: String as () => GlassTempo | undefined, default: undefined },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    modal: { type: [Boolean, String], default: undefined },
  },
  setup(props, { slots, attrs }) {
    const popup = useGlassPopup({ opening: 'morph', from: props.from, tempo: props.tempo })
    provide(GlassPopupContext, popup)
    return () => h(Popover, { ...attrs, open: props.open, defaultOpen: props.defaultOpen, modal: props.modal } as any, { default: () => slots.default?.() ?? [] })
  },
})

export const GlassPopoverTrigger = defineComponent({
  name: 'GlassPopoverTrigger', inheritAttrs: false,
  props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    return () => h(PopoverTrigger, {
      ...attrs, 'data-glass-host': '',
      class: `inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${props.class}`,
    } as any, { default: () => [
      ...(popup ? [h(GlassPopupAnchor, { popup })] : []),
      h('span', { class: 'inline-flex items-center gap-[inherit]' }, spellLabel(slots.default?.() ?? [])),
    ] })
  },
})

export const GlassPopoverContent = defineComponent({
  name: 'GlassPopoverContent', inheritAttrs: false,
  props: {
    class: { type: String, default: '' }, over: { type: String as () => 'center' | 'edge', default: 'center' },
    side: { type: String as () => 'top' | 'bottom', default: 'bottom' }, align: { type: String as () => 'start' | 'center' | 'end', default: 'center' },
    sideOffset: { type: Number, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    return () => h(PopoverContent, {
      ...attrs, 'data-glass-popup': '', 'data-glass-skip': '',
      side: props.over === 'center' ? 'bottom' : props.side, align: props.align,
      sideOffset: props.sideOffset ?? 0,
      class: `group/glass w-72 max-w-[calc(100vw-1rem)] rounded-[26px] p-4 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${props.sideOffset === undefined ? (props.over === 'center' ? OVER_CENTER : OVER_EDGE) : ''} ${props.class}`,
    } as any, {
      default: () => [
        ...(popup ? [h(GlassPopupSurface, { popup })] : []),
        h(GlassPopupNull, null, { default: () => h('div', { 'data-glass-list': '', class: 'flex flex-col gap-3' }, slots.default?.() ?? []) }),
      ],
    })
  },
})

export const GlassPopoverTitle = defineComponent({
  name: 'GlassPopoverTitle', inheritAttrs: false, props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) { return () => h(PopoverTitle, { ...attrs, class: `px-1 text-base font-semibold tracking-tight ${props.class}` } as any, { default: () => slots.default?.() ?? [] }) },
})

export const GlassPopoverDescription = defineComponent({
  name: 'GlassPopoverDescription', inheritAttrs: false, props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) { return () => h(PopoverDescription, { ...attrs, class: `-mt-2 px-1 text-sm leading-relaxed opacity-70 ${props.class}` } as any, { default: () => slots.default?.() ?? [] }) },
})

export const GlassPopoverClose = defineComponent({
  name: 'GlassPopoverClose', inheritAttrs: false,
  props: { variant: { type: String as () => 'quiet' | 'solid', default: 'quiet' }, class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    return () => {
      const look = props.variant === 'solid'
        ? 'bg-neutral-900 text-white hover:bg-neutral-800 group-data-[glass-tone=dark]/glass:bg-white group-data-[glass-tone=dark]/glass:text-neutral-900 group-data-[glass-tone=dark]/glass:hover:bg-neutral-200'
        : 'bg-current/10 hover:bg-current/15'
      return h(PopoverClose, {
        ...attrs, 'data-glass-pick': '',
        class: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4 [&_svg]:shrink-0 ${look} ${props.class}`,
      } as any, { default: () => slots.default?.() ?? [] })
    }
  },
})

export default GlassPopover
