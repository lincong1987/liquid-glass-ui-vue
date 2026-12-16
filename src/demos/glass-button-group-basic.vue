<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArchiveIcon, ArrowLeft02Icon, BellOffIcon, Clock01Icon, Delete02Icon, EllipsisIcon, Flag02Icon, MailOpenIcon, Tag01Icon } from '@hugeicons/core-free-icons'
import { GlassButtonGroup, GlassButtonGroupItem } from '../components/liquid-glass/glass-button-group'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuTrigger } from '../components/liquid-glass/glass-menu'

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
      <span v-for="i in COLS * ROWS" :key="i - 1" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButtonGroup aria-label="Message">
      <GlassButtonGroup class="bg-neutral-900 text-white">
        <GlassButtonGroupItem reveal="Back"><HugeiconsIcon :icon="ArrowLeft02Icon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup>
        <GlassButtonGroupItem reveal="Archive" class="@min-[440px]:[--glass-open:1]"><HugeiconsIcon :icon="ArchiveIcon" /></GlassButtonGroupItem>
        <GlassButtonGroupItem reveal="Report" class="@min-[440px]:[--glass-open:1]"><HugeiconsIcon :icon="Flag02Icon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup material="clear">
        <GlassButtonGroupItem reveal="Snooze"><HugeiconsIcon :icon="Clock01Icon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassMenu>
        <GlassButtonGroup>
          <GlassMenuTrigger as-child>
            <GlassButtonGroupItem aria-label="More" class="px-0"><HugeiconsIcon :icon="EllipsisIcon" /></GlassButtonGroupItem>
          </GlassMenuTrigger>
        </GlassButtonGroup>
        <GlassMenuContent align="end">
          <GlassMenuItem><HugeiconsIcon :icon="MailOpenIcon" />Mark as read</GlassMenuItem>
          <GlassMenuItem><HugeiconsIcon :icon="Tag01Icon" />Add label</GlassMenuItem>
          <GlassMenuItem><HugeiconsIcon :icon="BellOffIcon" />Mute thread</GlassMenuItem>
          <GlassMenuSeparator />
          <GlassMenuItem destructive><HugeiconsIcon :icon="Delete02Icon" />Delete</GlassMenuItem>
        </GlassMenuContent>
      </GlassMenu>
    </GlassButtonGroup>
  </div>
</template>
