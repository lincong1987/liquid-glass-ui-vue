<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Delete02Icon, Download01Icon, EllipsisIcon, FolderInputIcon, HeartIcon, Share08Icon } from '@hugeicons/core-free-icons'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuSub, GlassMenuSubContent, GlassMenuSubTrigger, GlassMenuTrigger } from '../components/liquid-glass/glass-menu'

const COLS = 13
const ROWS = 9
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[26rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassMenu>
      <GlassMenuTrigger aria-label="More" class="w-12 px-0"><HugeiconsIcon :icon="EllipsisIcon" /></GlassMenuTrigger>
      <GlassMenuContent align="center">
        <GlassMenuItem><HugeiconsIcon :icon="HeartIcon" />Save to library</GlassMenuItem>
        <GlassMenuItem><HugeiconsIcon :icon="Share08Icon" />Share</GlassMenuItem>
        <GlassMenuItem><HugeiconsIcon :icon="Download01Icon" />Download</GlassMenuItem>
        <GlassMenuSub>
          <GlassMenuSubTrigger><HugeiconsIcon :icon="FolderInputIcon" />Move to</GlassMenuSubTrigger>
          <GlassMenuSubContent>
            <GlassMenuItem>Favourites</GlassMenuItem>
            <GlassMenuItem>Archive</GlassMenuItem>
            <GlassMenuItem>New folder…</GlassMenuItem>
          </GlassMenuSubContent>
        </GlassMenuSub>
        <GlassMenuSeparator />
        <GlassMenuItem destructive><HugeiconsIcon :icon="Delete02Icon" />Delete</GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  </div>
</template>
