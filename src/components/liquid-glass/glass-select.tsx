import { Select, SelectContent, SelectItem, SelectLabel, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/vue/select'
import { defineComponent, h, provide, type CSSProperties } from 'vue'
import type { GlassTempo } from './engine'
import { GlassPopupAnchor, GlassPopupContext, GlassPopupSurface, useGlassPopup } from './glass-popup'

export type GlassSelectOption = { value: string; label: unknown; disabled?: boolean }

export const GlassSelect = defineComponent({
  name: 'GlassSelect',
  inheritAttrs: false,
  props: {
    label: { type: null, required: true },
    options: { type: Array as () => GlassSelectOption[], required: true },
    value: { type: [String, null] as unknown as () => string | null | undefined, default: undefined },
    defaultValue: { type: [String, null] as unknown as () => string | null | undefined, default: undefined },
    onValueChange: { type: Function as unknown as () => ((value: string | null) => void) | undefined, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    tempo: { type: String as () => GlassTempo | undefined, default: undefined },
    class: { type: String, default: '' },
  },
  setup(props) {
    const popup = useGlassPopup({ matchWidth: true, tempo: props.tempo })
    provide(GlassPopupContext, popup)
    return () => h(Select as any, {
      ...(props.value !== undefined ? { value: props.value } : {}),
      ...(props.defaultValue !== undefined ? { defaultValue: props.defaultValue } : {}),
      onValueChange: (next: unknown) => props.onValueChange?.((next as string | null) ?? null),
      placeholder: props.placeholder,
      disabled: props.disabled,
      name: props.name,
    }, {
      default: () => [
        h('div', { class: `flex w-64 flex-col gap-2 ${props.class}` }, [
          h(SelectLabel, { class: 'text-sm font-medium text-neutral-900 dark:text-white' }, { default: () => props.label as any }),
          h(SelectTrigger, {
            'data-glass-host': '',
            class: 'flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-black/10 bg-white/60 pr-4 pl-5 text-[15px] font-medium text-neutral-900 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
          }, {
            default: () => [
              h(GlassPopupAnchor, { popup }),
              h(SelectValue),
              h('svg', { 'aria-hidden': true, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', class: 'size-4 shrink-0 opacity-60' }, [h('path', { d: 'm6 9 6 6 6-6' })]),
            ],
          }),
        ]),
        h(SelectContent, {
          'data-glass-popup': '', 'data-glass-skip': '', sideOffset: 12,
          class: 'rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
        }, {
          default: () => [
            h(GlassPopupSurface, { popup }),
            h(SelectList, { class: 'max-h-72 overflow-y-auto rounded-[18px] outline-none' }, {
              default: () => props.options.map((option, i) => h(SelectItem as any, {
                key: option.value, value: option.value, disabled: option.disabled,
                style: { '--glass-i': i } as CSSProperties,
                class: 'relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12',
              }, { default: () => option.label as any })),
            }),
          ],
        }),
      ],
    })
  },
})

export default GlassSelect
