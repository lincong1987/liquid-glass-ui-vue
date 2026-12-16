<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { CloudIcon, NavigationIcon } from '@hugeicons/core-free-icons'
import { computed, h, onMounted, ref } from 'vue'
import GlassCard from '@/components/liquid-glass/glass-card'

const colours = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2']
const Row = (props: { shift: number; seconds: number; reverse?: boolean }) => {
  const pills = [...colours, ...colours].map((_, i) => colours[(i + props.shift) % colours.length])
  return h('div', {
    'data-glass-marquee': '',
    class: 'flex w-max',
    style: { '--glass-marquee-duration': `${props.seconds}s`, animationDirection: props.reverse ? 'reverse' : undefined },
  }, [0, 1].map((half) => h('div', { key: half, class: 'flex gap-3 pr-3' }, pills.map((colour, i) =>
    h('span', { key: i, class: 'h-12 w-24 shrink-0 rounded-full', style: { background: colour } }),
  ))))
}
const FADE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>')}")`
const fade = { maskImage: FADE, WebkitMaskImage: FADE, maskSize: '100% 100%', WebkitMaskSize: '100% 100%', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' }
const today = ref<Date | null>(null)
onMounted(() => { today.value = new Date() })
const weekday = computed(() => today.value ? today.value.toLocaleDateString(undefined, { weekday: 'long' }) : 'Today')
const events = [
  { title: 'Design review', note: '10:00 · Studio', colour: '#0a84ff' },
  { title: 'Team standup', note: '14:30 · Room 4', colour: '#ff6b3d' },
]
</script>

<template>
  <div data-bleed class="@container relative flex w-full items-center justify-center gap-5 py-14">
    <div aria-hidden class="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden" :style="fade">
      <component :is="Row" :shift="0" :seconds="40" />
      <component :is="Row" :shift="3" :seconds="48" reverse />
    </div>
    <GlassCard live class="flex size-44 flex-col justify-between p-4">
      <div>
        <p class="flex items-center gap-1 text-[13px] font-semibold">Istanbul <HugeiconsIcon :icon="NavigationIcon" class="size-2.5 fill-current" /></p>
        <p class="mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]">16°</p>
      </div>
      <div class="text-[12px] leading-snug font-semibold">
        <HugeiconsIcon :icon="CloudIcon" class="mb-1 size-4 fill-current" />
        <p>Cloudy</p>
        <p class="opacity-60">H:19° L:15°</p>
      </div>
    </GlassCard>
    <GlassCard live class="hidden h-44 w-64 flex-col justify-between p-5 @min-[452px]:flex">
      <div class="flex items-baseline justify-between">
        <p class="text-[14px] font-semibold">{{ weekday }}</p>
        <p class="text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums">{{ today?.getDate() }}</p>
      </div>
      <ul class="flex flex-col gap-2">
        <li v-for="event in events" :key="event.title" class="flex items-stretch gap-2.5">
          <span class="w-1 shrink-0 rounded-full" :style="{ background: event.colour }" />
          <span>
            <span class="block text-[13px] leading-tight font-semibold">{{ event.title }}</span>
            <span class="block text-[11px] font-medium opacity-60">{{ event.note }}</span>
          </span>
        </li>
      </ul>
    </GlassCard>
  </div>
</template>
