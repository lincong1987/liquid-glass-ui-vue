import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@ui-sdk/vue/menu'
import { defineComponent, h, inject, provide, type InjectionKey, type CSSProperties } from 'vue'
import type { GlassTempo } from './engine'
import { GlassPopupAnchor, GlassPopupContext, GlassPopupSurface, OVER_CENTER, OVER_EDGE, spellLabel, useGlassPopup } from './glass-popup'

export type GlassDropdownMenuProps = { over?: 'center' | 'edge'; from?: 'top' | 'bottom'; tempo?: GlassTempo }
const OverContext: InjectionKey<'center' | 'edge' | undefined> = Symbol('GlassDropdownMenuOver')

export const GlassDropdownMenu = defineComponent({
  name: 'GlassDropdownMenu',
  props: {
    over: { type: String as () => 'center' | 'edge' | undefined, default: undefined },
    from: { type: String as () => 'top' | 'bottom', default: 'top' },
    tempo: { type: String as () => GlassTempo | undefined, default: undefined },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    modal: { type: [Boolean, String], default: undefined },
  },
  setup(props, { slots }) {
    const popup = useGlassPopup({ opening: props.over ? 'morph' : 'stretch', from: props.from, tempo: props.tempo })
    provide(OverContext, props.over)
    provide(GlassPopupContext, popup)
    return () => h(Menu, { open: props.open, defaultOpen: props.defaultOpen, modal: props.modal } as any, { default: () => slots.default?.() ?? [] })
  },
})

export const GlassDropdownMenuTrigger = defineComponent({
  name: 'GlassDropdownMenuTrigger',
  inheritAttrs: false,
  props: { asChild: { type: Boolean, default: false }, class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    const over = inject(OverContext, undefined)
    return () => {
      const children = slots.default?.() ?? []
      if (props.asChild || !popup) return h(MenuTrigger as any, { ...attrs, ...(props.asChild ? { class: 'contents' } : {}) }, { default: () => children })
      return h(MenuTrigger, {
        ...attrs, 'data-glass-host': '',
        class: `inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-white/60 px-5 text-sm font-semibold whitespace-nowrap text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 [&_svg]:size-4 [&_svg]:shrink-0 ${props.class}`,
      } as any, { default: () => [h(GlassPopupAnchor, { popup }), h('span', { class: 'inline-flex items-center gap-[inherit]' }, over ? spellLabel(children) : children)] })
    }
  },
})

export const GlassDropdownMenuContent = defineComponent({
  name: 'GlassDropdownMenuContent',
  inheritAttrs: false,
  props: { class: { type: String, default: '' }, sideOffset: { type: Number, default: undefined }, align: { type: String as () => 'start' | 'center' | 'end', default: 'center' } },
  setup(props, { slots, attrs }) {
    const popup = inject(GlassPopupContext, null)
    const over = inject(OverContext, undefined)
    return () => {
      const centered = over === 'center'
      return h(MenuContent, {
        ...attrs, 'data-glass-popup': '', 'data-glass-skip': '',
        sideOffset: props.sideOffset ?? (over ? 0 : 12), align: props.align,
        class: `group/glass min-w-44 rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${over && props.sideOffset === undefined ? (centered ? OVER_CENTER : OVER_EDGE) : ''} ${props.class}`,
        ...(centered ? { side: 'bottom' } : {}),
      } as any, {
        default: () => [
          ...(popup ? [h(GlassPopupSurface, { popup })] : []),
          h('div', { 'data-glass-list': '', class: 'flex flex-col' }, slots.default?.() ?? []),
        ],
      })
    }
  },
})

export const GlassDropdownMenuItem = defineComponent({
  name: 'GlassDropdownMenuItem', inheritAttrs: false,
  props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    return () => h(MenuItem, { ...attrs, class: `relative flex h-10 cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 font-medium whitespace-nowrap outline-none select-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-current/10 data-[destructive]:text-red-600 group-data-[glass-tone=dark]/glass:data-[destructive]:text-red-400 [&_svg]:size-4 [&_svg]:shrink-0 ${props.class}` } as any, { default: () => slots.default?.() ?? [] })
  },
})

export const GlassDropdownMenuSeparator = defineComponent({
  name: 'GlassDropdownMenuSeparator', inheritAttrs: false,
  props: { class: { type: String, default: '' }, style: { type: Object as () => CSSProperties | undefined, default: undefined } },
  setup(props, { attrs }) { return () => h(MenuSeparator, { ...attrs, 'data-glass-item': '', style: props.style, class: `mx-3.5 my-1 h-px shrink-0 bg-current/15 ${props.class}` } as any) },
})

export default GlassDropdownMenu
