<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArchiveIcon, ArrowLeft02Icon, BellOffIcon, Clock01Icon, Delete02Icon, EllipsisIcon, Flag02Icon, MailOpenIcon, Tag01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, h, inject, provide, type InjectionKey } from 'vue'
import { GlassLayer } from '../components/liquid-glass/glass-layer'
import { GlassPopupAnchor, GlassPopupContext } from '../components/liquid-glass/glass-popup'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from '../components/liquid-glass/glass-dropdown-menu'

const GroupNesting: InjectionKey<boolean> = Symbol('GroupNesting')
const GlassButtonGroup = defineComponent({
  name: 'DemoGlassButtonGroup', inheritAttrs: false,
  props: { class: { type: String, default: '' }, material: { type: String, default: 'tinted' } },
  setup(props, { slots, attrs }) {
    const nested = inject(GroupNesting, false)
    const popup = inject(GlassPopupContext, null)
    provide(GroupNesting, true)
    return () => h('div', {
      ...attrs, class: `inline-flex shrink-0 items-center ${nested ? 'gap-2' : `rounded-full p-1 font-semibold whitespace-nowrap select-none ${props.material === 'clear' ? 'border border-black/10 bg-white/60 text-neutral-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white' : 'bg-white text-neutral-900'} ${props.class}`}`,
      ...(nested ? {} : { 'data-glass-host': '' }),
    }, [
      ...(!nested ? [popup ? h(GlassPopupAnchor, { popup }) : h(GlassLayer, { material: props.material as any })] : []),
      ...(slots.default?.() ?? []),
    ])
  },
})
const GlassButtonGroupItem = defineComponent({
  name: 'DemoGlassButtonGroupItem', inheritAttrs: false,
  props: { class: { type: String, default: '' } },
  setup(props, { slots, attrs }) {
    return () => h('button', { ...attrs, type: 'button', class: `inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-3.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] [&_svg]:size-4 [&_svg]:shrink-0 ${props.class}` }, slots.default?.() ?? [])
  },
})

const COLS = 13
const ROWS = 7
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
</script>

<template>
  <div class="@container relative isolate flex h-72 w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButtonGroup aria-label="Message">
      <GlassButtonGroup class="bg-neutral-900 text-white">
        <GlassButtonGroupItem aria-label="Back" class="px-0"><HugeiconsIcon :icon="ArrowLeft02Icon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup>
        <GlassButtonGroupItem class="@max-[440px]:px-0"><HugeiconsIcon :icon="ArchiveIcon" /><span class="@max-[440px]:sr-only">Archive</span></GlassButtonGroupItem>
        <GlassButtonGroupItem class="@max-[440px]:px-0"><HugeiconsIcon :icon="Flag02Icon" /><span class="@max-[440px]:sr-only">Report</span></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup material="clear">
        <GlassButtonGroupItem class="@max-[440px]:px-0"><HugeiconsIcon :icon="Clock01Icon" /><span class="@max-[440px]:sr-only">Snooze</span></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassDropdownMenu over="center">
        <GlassButtonGroup>
          <GlassDropdownMenuTrigger as-child>
            <GlassButtonGroupItem aria-label="More" class="px-0"><HugeiconsIcon :icon="EllipsisIcon" /></GlassButtonGroupItem>
          </GlassDropdownMenuTrigger>
        </GlassButtonGroup>
        <GlassDropdownMenuContent>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="MailOpenIcon" />Mark as read</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="Tag01Icon" />Add label</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="BellOffIcon" />Mute thread</GlassDropdownMenuItem>
          <GlassDropdownMenuSeparator />
          <GlassDropdownMenuItem destructive><HugeiconsIcon :icon="Delete02Icon" />Delete</GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </GlassButtonGroup>
  </div>
</template>
