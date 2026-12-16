import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from '@ui-sdk/vue/toolbar'
import { cloneVNode, defineComponent, h, inject, isVNode, provide, ref, type InjectionKey, type PropType } from 'vue'

import type { GlassTempo } from './engine'
import { GLASS_REVEAL, GlassLayer, GlassReveal, GlassSwap, followGlass, type GlassMaterial } from './glass-layer'
import { GlassPopupAnchor, GlassPopupContext } from './glass-popup'

export type GlassButtonGroupSize = 'sm' | 'md' | 'lg'
export type GlassButtonGroupOrientation = 'horizontal' | 'vertical'
type Group = { size: GlassButtonGroupSize; vertical: boolean }
const GroupContext: InjectionKey<Group> = Symbol('GlassButtonGroupContext')
const Bar: InjectionKey<boolean> = Symbol('GlassButtonGroupBar')
const defaultGroup: Group = { size: 'md', vertical: false }
const bodies: Record<GlassButtonGroupSize, { pad: string; stacked: string }> = {
  sm: { pad: 'p-0.5', stacked: 'rounded-[16px]' }, md: { pad: 'p-1', stacked: 'rounded-[20px]' }, lg: { pad: 'p-1', stacked: 'rounded-[24px]' },
}
const rules: Record<GlassButtonGroupSize, string> = { sm: 'h-3.5', md: 'h-4', lg: 'h-5' }
const items: Record<GlassButtonGroupSize, string> = {
  sm: 'h-7 min-w-7 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5', md: 'h-8 min-w-8 gap-2 px-3.5 text-sm [&_svg]:size-4', lg: 'h-10 min-w-10 gap-2 px-4.5 text-[15px] [&_svg]:size-[18px]',
}
const pads: Record<GlassButtonGroupSize, number> = { sm: 12, md: 14, lg: 18 }
const gaps: Record<GlassButtonGroupSize, number> = { sm: 6, md: 8, lg: 8 }
const TOUCH_HOLD = 1200
const STACKED = { shadowOffset: 0.35, shadowSoftness: 0.35 }
const WHITE = 'bg-white text-neutral-900'
const fallback: Record<GlassMaterial, string> = {
  clear: 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export const GlassButtonGroup = defineComponent({
  name: 'GlassButtonGroup',
  inheritAttrs: false,
  props: {
    orientation: { type: String as PropType<GlassButtonGroupOrientation>, default: 'horizontal' },
    size: { type: String as PropType<GlassButtonGroupSize>, default: 'md' },
    material: { type: String as PropType<GlassMaterial>, default: 'tinted' },
    tint: { type: Number, default: undefined },
    disabled: { type: Boolean, default: undefined },
    loop: { type: Boolean, default: undefined },
    tempo: { type: String as PropType<GlassTempo>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const nested = inject(Bar, false)
    const popup = inject(GlassPopupContext, null)
    provide(GroupContext, { get size() { return props.size }, get vertical() { return props.orientation === 'vertical' } })
    provide(Bar, true)
    const vertical = () => props.orientation === 'vertical'
    return () => {
      const children = slots.default?.() ?? []
      const ownClass = String(attrs.class ?? '')
      const rest = { ...attrs } as Record<string, unknown>
      delete rest.class
      if (children.some((child) => isVNode(child) && child.type === GlassButtonGroup)) {
        const cls = `inline-flex shrink-0 gap-2 ${vertical() ? 'flex-col items-stretch' : 'items-center'} ${ownClass}`
        return nested
          ? <ToolbarGroup disabled={props.disabled} {...rest} class={cls}>{children}</ToolbarGroup>
          : <Toolbar orientation={props.orientation} disabled={props.disabled} loop={props.loop} data-glass-tempo={props.tempo} {...rest} class={cls}>{children}</Toolbar>
      }
      const white = props.material === 'tinted' && !/(^|\s)!?bg-/.test(ownClass) ? WHITE : ''
      const corners = /(^|\s)!?rounded-/.test(ownClass) ? '' : vertical() ? bodies[props.size].stacked : 'rounded-full'
      const cls = `inline-flex shrink-0 ${vertical() ? 'flex-col items-stretch' : 'items-center'} ${corners} ${bodies[props.size].pad} font-semibold whitespace-nowrap select-none ${fallback[props.material]} ${white} ${ownClass}`
      const layer = popup ? <GlassPopupAnchor popup={popup}/> : <GlassLayer material={props.material} tint={props.tint} optics={vertical() ? STACKED : undefined}/>
      const body = <>{layer}{children}</>
      const frameAttrs = { ...rest, 'data-glass-host': '', 'data-glass-tempo': props.tempo, 'data-glass-fill': popup && props.material === 'tinted' ? '' : undefined, class: cls }
      return nested
        ? <ToolbarGroup disabled={props.disabled} {...frameAttrs}>{body}</ToolbarGroup>
        : <Toolbar orientation={props.orientation} disabled={props.disabled} loop={props.loop} {...frameAttrs}>{body}</Toolbar>
    }
  },
})

export const GlassButtonGroupItem = defineComponent({
  name: 'GlassButtonGroupItem',
  inheritAttrs: false,
  props: {
    asChild: { type: Boolean, default: false },
    reveal: { type: String, default: undefined },
    type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
  },
  setup(props, { slots, attrs }) {
    const group = inject(GroupContext, defaultGroup)
    const bar = inject(Bar, false)
    const open = ref(false)
    let closing = 0
    const clearClosing = () => { if (closing) window.clearTimeout(closing); closing = 0 }
    const turn = (el: Element, next: boolean, after = 0) => {
      clearClosing()
      const go = () => {
        open.value = next
        followGlass(el.closest('[role="toolbar"]') ?? el.closest('[data-glass-host]') ?? el)
      }
      if (after) closing = window.setTimeout(go, after)
      else go()
    }
    return () => {
      const children = slots.default?.() ?? []
      const className = String(attrs.class ?? '')
      const rest = { ...attrs } as Record<string, any>
      delete rest.class
      const opening = props.reveal !== undefined && !props.asChild
      const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full ${items[group.size]} outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:shrink-0`
      const { onPointerenter, onPointerleave, onFocus, onBlur, style, ...plain } = rest
      const reach: Record<string, any> = opening ? {
        'aria-label': props.reveal,
        ...plain,
        style: { '--glass-gap': `${gaps[group.size]}px`, ...style, paddingInline: `calc(${pads[group.size]}px * max(var(--glass-open, 0), ${open.value ? 1 : 0}))` },
        onPointerenter: (event: PointerEvent) => { onPointerenter?.(event); turn(event.currentTarget as Element, true) },
        onPointerleave: (event: PointerEvent) => { onPointerleave?.(event); turn(event.currentTarget as Element, false, event.pointerType === 'touch' ? TOUCH_HOLD : 0) },
        onFocus: (event: FocusEvent) => { onFocus?.(event); if ((event.currentTarget as Element).matches(':focus-visible')) turn(event.currentTarget as Element, true) },
        onBlur: (event: FocusEvent) => { onBlur?.(event); turn(event.currentTarget as Element, false) },
      } : rest
      const shape = opening ? `transition-[padding] ${GLASS_REVEAL}` : ''
      const face = opening
        ? <GlassReveal word={props.reveal as any} shown={open.value} keep>{children}</GlassReveal>
        : <GlassSwap>{children}</GlassSwap>
      const child = children[0]
      if (bar) {
        const childProps = child && isVNode(child) ? (child.props ?? {}) : {}
        const render = props.asChild && child && isVNode(child) ? h(child.type as any, { ...childProps, ...rest, class: `${classes} ${shape} ${className}` }, child.children as any) : undefined
        return h(ToolbarButton as any, { render, type: props.type, class: `${classes} ${shape} ${className}`, ...reach }, props.asChild ? undefined : { default: () => [face] })
      }
      if (props.asChild && child && isVNode(child)) {
        return cloneVNode(child, { ...rest, class: `${classes} ${(child.props as any)?.class ?? ''} ${className}` }, true)
      }
      return <button type={props.type} class={`${classes} ${shape} ${className}`} {...reach}>{face}</button>
    }
  },
})

export const GlassButtonGroupSeparator = defineComponent({
  name: 'GlassButtonGroupSeparator',
  inheritAttrs: false,
  setup(_props, { attrs }) {
    const group = inject(GroupContext, defaultGroup)
    const bar = inject(Bar, false)
    return () => {
      const cls = String(attrs.class ?? '')
      const line = <span {...attrs} role="separator" aria-orientation={group.vertical ? 'horizontal' : 'vertical'} class={`shrink-0 bg-current opacity-20 ${group.vertical ? 'mx-2.5 my-0.5 h-px' : `mx-0.5 ${rules[group.size]} w-px`} ${cls}`}/>
      return bar ? h(ToolbarSeparator as any, { render: line }) : line
    }
  },
})

export const GlassButtonGroupText = defineComponent({
  name: 'GlassButtonGroupText',
  inheritAttrs: false,
  setup(_props, { slots, attrs }) {
    const group = inject(GroupContext, defaultGroup)
    return () => <span {...attrs} class={`inline-flex shrink-0 items-center justify-center ${items[group.size]} font-medium opacity-70 ${String(attrs.class ?? '')}`}>{slots.default?.()}</span>
  },
})

export default GlassButtonGroup
