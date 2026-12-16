import { AlertDialog, AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger, createAlertDialogController, createConfirm, type AlertDialogOptions as AlertDialogProps } from '@ui-sdk/vue/alert-dialog'
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, createDialogController, type DialogOptions as DialogProps } from '@ui-sdk/vue/dialog'
import { cloneVNode, computed, defineComponent, h, inject, provide, type CSSProperties, type InjectionKey, type PropType } from 'vue'

import { GlassButton } from './glass-button'
import { GlassCard } from './glass-card'
import type { GlassOptics } from './glass-layer'

export { createAlertDialogController, createConfirm, createDialogController }

export type GlassDialogProps = (Omit<DialogProps, 'presentation'> & { alert?: false }) | (AlertDialogProps & { alert: true })
export type GlassDialogTriggerProps = {
  asChild?: boolean
  class?: string
  material?: 'clear' | 'tinted'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  icon?: unknown
  iconPosition?: 'start' | 'end'
  tint?: number
  pull?: boolean
  controller?: unknown
  disabled?: boolean
  focusableWhenDisabled?: boolean
  payload?: unknown
  shortcut?: string
}
export type GlassDialogContentProps = {
  class?: string
  dim?: number
  tint?: number
  blur?: number
  optics?: GlassOptics
  inline?: boolean
  onKeyDown?: (event: KeyboardEvent) => void
  initialFocus?: unknown
  finalFocus?: unknown
  keepMounted?: boolean
  container?: Element | DocumentFragment | null
}
export type GlassDialogCloseProps = {
  variant?: 'quiet' | 'solid' | 'destructive'
  class?: string
  type?: string
  value?: string
  action?: (event: Event | undefined, details: unknown) => unknown
  onClick?: (event: MouseEvent) => void
}

const DIM = 0.3
const TINT = 0.6
const BLUR = 10.25
const PANE: GlassOptics = { borderColor: '#000000', borderAlpha: 0.08, borderWidth: 0.3, frostMix: 0.89, frostEdge: 1.15, bendDepth: 0.7, bendCurve: 12 }
const PANE_DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 }
const MOTION = '[transition:opacity_.2s_ease-out,scale_.6s_linear(0,0.094,0.303,0.54,0.752,0.914,1.02,1.076,1.094,1.089,1.07,1.048,1.027,1.011,1,0.993,0.991,0.991,0.993,0.995,1)] data-[starting-style]:scale-[0.92] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:[transition:opacity_.15s_cubic-bezier(0.23,1,0.32,1),scale_.15s_cubic-bezier(0.23,1,0.32,1)] motion-reduce:scale-100!'
const PANE_LAYOUT = 'flex-col gap-4 rounded-[38px] px-[22px] pt-[23px] pb-3.5'
const WIDTH = { dialog: 'w-[min(28rem,calc(100%-2rem))]', alert: 'w-[min(20rem,calc(100%-2rem))]' }
const ACTION = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold whitespace-nowrap outline-none transition-[background-color,scale] duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-40 data-[pending]:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0'
const LOOK = {
  quiet: 'bg-current/10 hover:bg-current/15',
  solid: 'bg-[#0088ff] text-white hover:brightness-95 group-data-[glass-tone=dark]/glass:bg-[#0091ff] group-data-[glass-tone=dark]/glass:hover:brightness-110',
  destructive: 'bg-neutral-900/10 text-[#ff383c] hover:bg-neutral-900/15 group-data-[glass-tone=dark]/glass:bg-white/10 group-data-[glass-tone=dark]/glass:text-[#ff4245] group-data-[glass-tone=dark]/glass:hover:bg-white/15',
}
type Parts = { trigger: any; backdrop: any; content: any; title: any; description: any; close: any }
const DIALOG: Parts = { trigger: DialogTrigger, backdrop: DialogBackdrop, content: DialogContent, title: DialogTitle, description: DialogDescription, close: DialogClose }
const ALERT: Parts = { trigger: AlertDialogTrigger, backdrop: AlertDialogBackdrop, content: AlertDialogContent, title: AlertDialogTitle, description: AlertDialogDescription, close: AlertDialogClose }
const PartsKey: InjectionKey<Parts> = Symbol('GlassDialogParts')
const ModalKey: InjectionKey<boolean | 'trap-focus'> = Symbol('GlassDialogModal')
const useParts = () => inject(PartsKey, DIALOG)

export const GlassDialog = defineComponent({
  name: 'GlassDialog',
  inheritAttrs: false,
  props: { alert: { type: Boolean, default: false }, modal: { type: [Boolean, String] as PropType<boolean | 'trap-focus'>, default: true } },
  setup(props, { slots, attrs }) {
    provide(PartsKey, props.alert ? ALERT : DIALOG)
    provide(ModalKey, props.alert ? true : props.modal as boolean | 'trap-focus')
    return () => {
      const children = slots.default?.() ?? []
      if (props.alert) return h(AlertDialog, attrs, { default: () => children })
      return h(Dialog, { ...attrs, modal: props.modal }, { default: () => children })
    }
  },
})

export const GlassDialogTrigger = defineComponent({
  name: 'GlassDialogTrigger',
  inheritAttrs: false,
  props: {
    asChild: { type: Boolean, default: false }, class: { type: String, default: '' }, material: { type: String, default: undefined },
    size: { type: String, default: undefined }, icon: { type: null, default: undefined }, iconPosition: { type: String, default: undefined },
    tint: { type: Number, default: undefined }, pull: { type: Boolean, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const part = useParts().trigger
    return () => {
      const children = slots.default?.() ?? []
      if (props.asChild) {
        const child = children[0]
        return h(part, { ...attrs }, {
          render: ({ props: partProps }: any) => child ? cloneVNode(child, partProps, true) : null,
        })
      }
      return h(part, { ...attrs }, {
        render: ({ props: partProps }: any) => h(GlassButton, {
          ...partProps, material: props.material, size: props.size, icon: props.icon,
          iconPosition: props.iconPosition, tint: props.tint, pull: props.pull, class: props.class,
        }, { default: () => children }),
      })
    }
  },
})

export const GlassDialogContent = defineComponent({
  name: 'GlassDialogContent',
  inheritAttrs: false,
  props: {
    class: { type: String, default: '' }, dim: { type: Number, default: DIM }, tint: { type: Number, default: TINT }, blur: { type: Number, default: BLUR },
    optics: { type: Object as () => GlassOptics | undefined, default: undefined }, inline: { type: Boolean, default: false },
  },
  setup(props, { slots, attrs }) {
    const modal = inject(ModalKey, true)
    const parts = useParts()
    const glass = computed<GlassOptics>(() => ({ ...PANE, ...props.optics, dark: { ...PANE_DARK, ...(props.optics?.borderColor ? { borderColor: props.optics.borderColor } : {}), ...(props.optics?.borderAlpha !== undefined ? { borderAlpha: props.optics.borderAlpha } : {}), ...props.optics?.dark } }))
    return () => {
      const place = props.inline ? 'absolute z-50' : 'fixed'
      const within = props.inline ? 'max-h-[calc(100%-2rem)]' : 'max-h-[calc(100dvh-2rem)]'
      const alert = parts.content === AlertDialogContent
      const result: any[] = []
      if (modal !== false && props.dim > 0) result.push(h(parts.backdrop, {
        'data-glass-skip': '', class: `${place} inset-0 m-0 size-auto border-0 bg-black/(--glass-dialog-dim) p-0 transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[starting-style]:opacity-0`,
        style: { '--glass-dialog-dim': `${Math.min(1, props.dim) * 100}%` } as CSSProperties,
      }))
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.metaKey && event.key === '.') {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))
        }
        ;(attrs.onKeyDown as ((event: KeyboardEvent) => void) | undefined)?.(event)
      }
      const classes = `group/glass ${place} inset-0 m-auto flex h-fit ${within} ${WIDTH[alert ? 'alert' : 'dialog']} ${PANE_LAYOUT} overflow-visible! text-[15px] outline-none ${MOTION} ${props.class}`
      result.push(h(parts.content, {
        ...attrs, 'data-glass-skip': '', inline: props.inline, onKeyDown,
      }, {
        render: ({ props: partProps }: any) => [h(GlassCard, { ...partProps, tint: props.tint, blur: props.blur, optics: glass.value, class: classes }, {
          default: () => [h('span', { 'aria-hidden': true, class: 'pointer-events-none absolute inset-0 -z-[3] rounded-[inherit] shadow-[0_28px_70px_rgb(0_0_0/0.16)]' }), ...(slots.default?.() ?? [])],
        })],
      }))
      return result
    }
  },
})

export const GlassDialogIcon = defineComponent({
  name: 'GlassDialogIcon',
  inheritAttrs: false,
  props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    return () => h('div', { ...attrs, 'aria-hidden': true, class: `-mb-1 flex size-12 shrink-0 items-center justify-center rounded-full bg-current/8 [&_svg]:size-6 [&_svg]:shrink-0 ${props.class}` }, slots.default?.())
  },
})

export const GlassDialogTitle = defineComponent({ name: 'GlassDialogTitle', inheritAttrs: false, props: { class: { type: String, default: '' } }, setup(props, { slots, attrs }) {
  const part = useParts().title
  return () => h(part, { ...attrs, class: `text-[17px] leading-[22px] font-semibold text-pretty ${props.class}` }, slots)
} })
export const GlassDialogDescription = defineComponent({ name: 'GlassDialogDescription', inheritAttrs: false, props: { class: { type: String, default: '' } }, setup(props, { slots, attrs }) {
  const part = useParts().description
  return () => h(part, { ...attrs, class: `-mt-2.5 text-[15px] leading-5 text-pretty opacity-70 ${props.class}` }, slots)
} })
export const GlassDialogFooter = defineComponent({ name: 'GlassDialogFooter', inheritAttrs: false, props: { class: { type: String, default: '' }, stack: { type: Boolean, default: undefined } }, setup(props, { slots, attrs }) {
  return () => {
    const children = slots.default?.() ?? []
    const stacked = props.stack ?? children.length > 2
    return h('div', { ...attrs, class: `-mx-2 mt-2.5 flex gap-2.5 ${stacked ? 'flex-col-reverse' : 'flex-wrap-reverse *:grow *:basis-[calc(50%-5px)]'} ${props.class}` }, children)
  }
} })
export const GlassDialogClose = defineComponent({
  name: 'GlassDialogClose',
  inheritAttrs: false,
  props: { variant: { type: String as () => 'quiet' | 'solid' | 'destructive', default: 'quiet' }, class: { type: String, default: '' }, type: { type: String, default: undefined }, action: { type: Function, default: undefined }, value: { type: String, default: undefined } },
  setup(props, { slots, attrs }) {
    const part = useParts().close
    return () => {
      const classes = `${ACTION} ${LOOK[props.variant]} ${props.class}`
      if (props.type === 'submit') return h('button', { ...attrs, 'data-glass-pick': '', type: 'submit', class: classes }, slots.default?.())
      return h(part, { ...attrs, 'data-glass-pick': '', action: props.action, value: props.value, class: classes }, slots)
    }
  },
})
export default GlassDialog
