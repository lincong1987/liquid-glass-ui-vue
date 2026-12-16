<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowDown02Icon, ArrowLeft02Icon, ArrowRight02Icon, ArrowUp02Icon } from '@hugeicons/core-free-icons'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from '../components/liquid-glass/glass-menu'

const COLS = 13
const ROWS = 11
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
const sides = [
  { side: 'top', label: 'Open above', icon: ArrowUp02Icon, place: 'col-start-2 row-start-1' },
  { side: 'left', label: 'Open to the left', icon: ArrowLeft02Icon, place: 'col-start-1 row-start-2' },
  { side: 'right', label: 'Open to the right', icon: ArrowRight02Icon, place: 'col-start-3 row-start-2' },
  { side: 'bottom', label: 'Open below', icon: ArrowDown02Icon, place: 'col-start-2 row-start-3' },
] as const
</script>

<template>
  <div class="relative isolate flex h-[34rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <div class="grid grid-cols-3 grid-rows-3 gap-2">
      <div v-for="entry in sides" :key="entry.side" :class="entry.place">
        <GlassMenu>
          <GlassMenuTrigger :aria-label="entry.label" class="w-12 px-0"><HugeiconsIcon :icon="entry.icon" /></GlassMenuTrigger>
          <GlassMenuContent :side="entry.side" align="center">
            <GlassMenuItem>Rename</GlassMenuItem>
            <GlassMenuItem>Duplicate</GlassMenuItem>
            <GlassMenuItem>Archive</GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </div>
  </div>
</template>
