<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, h } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { AlarmClockIcon } from '@hugeicons/core-free-icons'
import { GlassSlideToConfirm } from '../components/liquid-glass/glass-slide-to-confirm'

const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const time = ref('')
const squareIcon = h('span', { class: 'size-7 rounded-md bg-current' })
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { time.value = clock(); timer = setInterval(() => { time.value = clock() }, 1000) })
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
const noAction = () => undefined
</script>

<template>
  <div class="@container w-full max-w-2xl">
    <div class="flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between">
      <div class="flex flex-col items-center @lg:items-start">
        <p class="flex items-center gap-2 text-lg text-neutral-600 dark:text-neutral-400">
          <HugeiconsIcon :icon="AlarmClockIcon" class="size-5" />
          <span><span class="font-light">Time to</span> <span class="font-display">wake up</span></span>
        </p>
        <p :class="`mt-1 text-7xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white ${time ? '' : 'invisible'}`">{{ time || '00:00' }}</p>
      </div>
      <div class="flex w-full max-w-72 flex-col gap-3">
        <button type="button" class="h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 motion-safe:active:scale-[0.97]">Snooze</button>
        <GlassSlideToConfirm size="xl" :fill="false" :mirror="true" :icon="squareIcon" fill-class-name="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" success-label="Stopped" :reset-after="2600" :on-confirm="noAction">Slide to stop</GlassSlideToConfirm>
      </div>
    </div>
  </div>
</template>
