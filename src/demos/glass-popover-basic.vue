<script setup lang="ts">
import { computed, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { AlarmClockIcon, MoonIcon, SunriseIcon } from '@hugeicons/core-free-icons'
import { GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverDescription, GlassPopoverTitle, GlassPopoverTrigger } from '../components/liquid-glass/glass-popover'

const times = [
  { id: 'hour', label: 'In an hour', icon: AlarmClockIcon },
  { id: 'tonight', label: 'Tonight at 8', icon: MoonIcon },
  { id: 'tomorrow', label: 'Tomorrow morning', icon: SunriseIcon },
]
const COLS = 13
const ROWS = 7
const picked = ref<string | null>(null)
const pickedLabel = computed(() => times.find((time) => time.id === picked.value)?.label ?? 'Remind me')
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassPopover>
      <GlassPopoverTrigger><HugeiconsIcon :icon="AlarmClockIcon" />{{ pickedLabel }}</GlassPopoverTrigger>
      <GlassPopoverContent>
        <GlassPopoverTitle>Remind me</GlassPopoverTitle>
        <GlassPopoverDescription>We will send one notification, then leave you alone.</GlassPopoverDescription>
        <div class="flex flex-col gap-1.5">
          <GlassPopoverClose v-for="time in times" :key="time.id" class="justify-start px-4" @click="picked = time.id">
            <HugeiconsIcon :icon="time.icon" />{{ time.label }}
          </GlassPopoverClose>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  </div>
</template>
