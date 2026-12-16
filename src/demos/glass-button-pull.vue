<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Mic01Icon, PlusIcon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'

const TICKS = 61
const tickOpacity = (i: number) => Math.min(1, (1 - Math.abs(i - (TICKS - 1) / 2) / ((TICKS - 1) / 2)) / 0.4)
</script>

<template>
  <div class="relative isolate flex h-72 w-full max-w-xl items-center justify-center gap-4 overflow-hidden">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[7px]">
      <span
        v-for="i in TICKS"
        :key="i"
        class="w-px bg-black/15 dark:bg-white/15"
        :class="(i - 1) % 10 === 0 ? 'h-28' : (i - 1) % 5 === 0 ? 'h-20' : 'h-10'"
        :style="{ opacity: tickOpacity(i - 1) }"
      />
    </div>
    <GlassButton size="lg" :tint="0.2" aria-label="Add" class="w-12 !px-0">
      <HugeiconsIcon :icon="PlusIcon" />
    </GlassButton>
    <GlassButton size="lg" :tint="0.2">Hold and drag</GlassButton>
    <GlassButton size="lg" material="tinted" aria-label="Record" class="w-12 bg-neutral-900 !px-0 text-white dark:bg-white dark:text-neutral-900">
      <HugeiconsIcon :icon="Mic01Icon" />
    </GlassButton>
  </div>
</template>
