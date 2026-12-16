import {
  Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuItemIndicator,
  MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuShortcut, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger,
} from '@ui-sdk/vue/menu'
import { defineComponent, h, inject, provide, type CSSProperties } from 'vue'
import type { GlassTempo } from './engine'
import { GlassCard } from './glass-card'
import { GlassPopupAnchor, GlassPopupContext, GlassPopupNull, GlassPopupSurface, SURFACE_CARD, useGlassPopup } from './glass-popup'

const ROW = 'relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 [&_svg]:size-4 [&_svg]:shrink-0'
const SURFACE = 'min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900'
const iconProps = { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const GlassMenu = defineComponent({
  name: 'GlassMenu',
  props: { tempo: { type: String as () => GlassTempo | undefined, default: undefined }, open: { type: Boolean, default: undefined }, defaultOpen: { type: Boolean, default: undefined }, modal: { type: [Boolean, String], default: undefined } },
  setup(props, { slots, attrs }) {
    const popup = useGlassPopup({ opening: 'grow', tempo: props.tempo })
    provide(GlassPopupContext, popup)
    return () => h(Menu, { ...attrs, open: props.open, defaultOpen: props.defaultOpen, modal: props.modal } as any, { default: () => slots.default?.() ?? [] })
  },
})

export const GlassMenuTrigger = defineComponent({
  name: 'GlassMenuTrigger', inheritAttrs: false,
  props: { asChild: { type: Boolean, default: false }, class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    return () => {
      const children = slots.default?.() ?? []
      if (props.asChild || !popup) return h(MenuTrigger as any, { ...attrs, ...(props.asChild ? { class: 'contents' } : {}) }, { default: () => children })
      return h(MenuTrigger, {
        ...attrs, 'data-glass-host': '',
        class: `inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-[15px] font-medium whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${props.class}`,
      } as any, { default: () => [h(GlassPopupAnchor, { popup }), h('span', { class: 'inline-flex items-center gap-[inherit]' }, children)] })
    }
  },
})

export const GlassMenuContent = defineComponent({
  name: 'GlassMenuContent', inheritAttrs: false,
  props: { class: { type: String, default: '' }, side: { type: String, default: 'bottom' }, align: { type: String, default: 'start' }, sideOffset: { type: Number, default: 8 } },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    return () => h(MenuContent, {
      ...attrs, 'data-glass-popup': '', 'data-glass-skip': '', side: props.side, align: props.align, sideOffset: props.sideOffset,
      class: `group/glass ${SURFACE} ${props.class}`,
    } as any, { default: () => [
      ...(popup ? [h(GlassPopupSurface, { popup })] : []),
      h(GlassPopupNull, null, { default: () => h('div', { 'data-glass-list': '', class: 'flex flex-col' }, slots.default?.() ?? []) }),
    ] })
  },
})

function part(name: string, comp: any, makeClass: (className: string) => string, extra: Record<string, any> = {}) {
  return defineComponent({
    name, inheritAttrs: false,
    props: { class: { type: String, default: '' }, ...extra },
    setup(props, { slots, attrs }) {
      return () => h(comp, { ...attrs, ...Object.fromEntries(Object.entries(props).filter(([key]) => key !== 'class')), class: makeClass(props.class) } as any, { default: () => slots.default?.() ?? [] })
    },
  })
}

export const GlassMenuItem = part('GlassMenuItem', MenuItem, (c) => `${ROW} data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 ${c}`)

export const GlassMenuCheckboxItem = defineComponent({
  name: 'GlassMenuCheckboxItem', inheritAttrs: false, props: { class: { type: String, default: '' }, value: { type: String, required: true } },
  setup(props, { slots, attrs }) {
    return () => h(MenuCheckboxItem, { ...attrs, value: props.value, 'data-glass-item': '', class: `${ROW} ${props.class}` } as any, { default: () => [
      ...(slots.default?.() ?? []),
      h(MenuItemIndicator, { class: 'ml-auto pl-4' }, { default: () => h('svg', { ...iconProps, strokeWidth: 2.4 }, [h('path', { d: 'M5 12.5l4.5 4.5L19 7.5' })]) }),
    ] })
  },
})

export const GlassMenuRadioGroup = part('GlassMenuRadioGroup', MenuRadioGroup, (c) => `flex flex-col ${c}`)

export const GlassMenuRadioItem = defineComponent({
  name: 'GlassMenuRadioItem', inheritAttrs: false, props: { class: { type: String, default: '' }, value: { type: String, required: true } },
  setup(props, { slots, attrs }) {
    return () => h(MenuRadioItem, { ...attrs, value: props.value, 'data-glass-item': '', class: `${ROW} ${props.class}` } as any, { default: () => [
      ...(slots.default?.() ?? []),
      h(MenuItemIndicator, { class: 'ml-auto pl-4' }, { default: () => h('span', { 'aria-hidden': true, class: 'block size-2 rounded-full bg-current' }) }),
    ] })
  },
})

export const GlassMenuGroup = part('GlassMenuGroup', MenuGroup, (c) => `flex flex-col ${c}`)
export const GlassMenuLabel = part('GlassMenuLabel', MenuGroupLabel, (c) => `px-3.5 pt-2 pb-1 text-xs font-medium opacity-55 select-none ${c}`)
export const GlassMenuShortcut = part('GlassMenuShortcut', MenuShortcut, (c) => `ml-auto pl-6 text-[13px] font-normal tracking-wide opacity-50 ${c}`)

export const GlassMenuSeparator = defineComponent({
  name: 'GlassMenuSeparator', inheritAttrs: false, props: { class: { type: String, default: '' } },
  setup(props, { attrs }) { return () => h(MenuSeparator, { ...attrs, class: `mx-3.5 my-1 h-px shrink-0 bg-current/15 ${props.class}` } as any) },
})

export const GlassMenuSub = defineComponent({
  name: 'GlassMenuSub', props: { open: { type: Boolean, default: undefined }, defaultOpen: { type: Boolean, default: undefined }, delay: Number, loop: Boolean },
  setup(props, { slots, attrs }) { return () => h(MenuSub, { ...attrs, ...props } as any, { default: () => slots.default?.() ?? [] }) },
})

export const GlassMenuSubTrigger = defineComponent({
  name: 'GlassMenuSubTrigger', inheritAttrs: false, props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    return () => h(MenuSubTrigger, { ...attrs, 'data-glass-item': '', class: `${ROW} data-[open]:bg-current/10 ${props.class}` } as any, { default: () => [
      ...(slots.default?.() ?? []),
      h('svg', { ...iconProps, class: 'ml-auto opacity-50 rtl:-scale-x-100' }, [h('path', { d: 'M9 6l6 6-6 6' })]),
    ] })
  },
})

export const GlassMenuSubContent = defineComponent({
  name: 'GlassMenuSubContent', inheritAttrs: false,
  props: { class: { type: String, default: '' }, sideOffset: { type: Number, default: 14 }, alignOffset: { type: Number, default: -6 } },
  setup(props, { slots, attrs }) {
    const tone = 'data-[glass-tone=dark]:[&_[data-destructive]]:text-red-400'
    return () => h(MenuSubContent, {
      ...attrs, 'data-glass-skip': '', sideOffset: props.sideOffset, alignOffset: props.alignOffset,
      class: 'overflow-visible! origin-(--transform-origin)',
    } as any, { default: () => h(GlassCard as any, {
      ...SURFACE_CARD,
      class: `${SURFACE} overflow-visible! origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[ending-style]:duration-100 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:scale-100! ${tone} ${props.class}`,
    }, { default: () => h('div', { class: 'flex flex-col' }, slots.default?.() ?? []) }) })
  },
})

export default GlassMenu
