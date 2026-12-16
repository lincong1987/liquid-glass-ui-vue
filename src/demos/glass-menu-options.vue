<script setup lang="ts">
import { ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import { GlassMenu, GlassMenuCheckboxItem, GlassMenuContent, GlassMenuGroup, GlassMenuItem, GlassMenuLabel, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuSeparator, GlassMenuShortcut, GlassMenuTrigger } from '../components/liquid-glass/glass-menu'

const COLS = 13
const ROWS = 11
const sidebar = ref(true)
const preview = ref(false)
const sort = ref('name')
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[32rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassMenu>
      <GlassMenuTrigger><HugeiconsIcon :icon="SlidersHorizontalIcon" />View</GlassMenuTrigger>
      <GlassMenuContent align="center" class="min-w-56">
        <GlassMenuGroup>
          <GlassMenuLabel>Show</GlassMenuLabel>
          <GlassMenuCheckboxItem value="sidebar" :checked="sidebar" @checked-change="sidebar = $event">Sidebar</GlassMenuCheckboxItem>
          <GlassMenuCheckboxItem value="preview" :checked="preview" @checked-change="preview = $event">Preview</GlassMenuCheckboxItem>
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuGroup>
          <GlassMenuLabel>Sort by</GlassMenuLabel>
          <GlassMenuRadioGroup :value="sort" @value-change="sort = $event">
            <GlassMenuRadioItem value="name">Name</GlassMenuRadioItem>
            <GlassMenuRadioItem value="date">Date modified</GlassMenuRadioItem>
            <GlassMenuRadioItem value="size">Size</GlassMenuRadioItem>
          </GlassMenuRadioGroup>
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuItem shortcut="Mod+R">Refresh<GlassMenuShortcut /></GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  </div>
</template>
