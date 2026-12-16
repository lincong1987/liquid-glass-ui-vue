<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { sweepFrom, sweepPage, type SweepFrom } from '@/components/liquid-glass/glass-sweep'

const SETS: { name: string; colors: string[] | null }[] = [
  { name: 'Kit', colors: null },
  { name: 'Green', colors: ['#0d4d1e', '#3fae2a', '#86d44a', '#e4f5dc'] },
  { name: 'Ocean', colors: ['#18c8ff', '#2f6bff', '#5b3dff', '#19e0c4'] },
  { name: 'Sunset', colors: ['#ffc233', '#ff7a2f', '#ff3d6e', '#b45cff'] },
  { name: 'Candy', colors: ['#ff5ac8', '#ffc233', '#30d5ff', '#8a5cff'] },
  { name: 'Mono', colors: ['#f0f0f5', '#b9bcc8', '#f0f0f5', '#8f93a3'] },
]
const KIT = ['#35d6f2', '#2f7dff', '#5a4bff', '#9a4dff']
const same = (a: string[] | null, b: string[] | null) => (a && b ? a.join() === b.join() : a === b)
const COLS = 13
const ROWS = 9
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
const from = ref<SweepFrom>('top')
const colors = ref<string[] | null>(SETS[2].colors)
const turned = ref(false)
let turning = false

const setFrom = (v: string) => { from.value = v as SweepFrom }
const setColor = (i: number, value: string) => {
  colors.value = (colors.value ?? KIT).map((was, j) => (j === i ? value : was))
}
const play = (event: MouseEvent) => {
  const button = event.currentTarget as Element
  if (turning) return
  turning = true
  const work = new Promise<void>((done) => setTimeout(done, 300))
  const change = async () => {
    turning = false
    turned.value = !turned.value
    await nextTick()
  }
  if (!sweepPage({ ...sweepFrom(button, from.value), colors: colors.value, work, change })) work.then(change)
}
</script>

<template>
  <div class="relative isolate grid h-[27rem] w-full max-w-xl grid-rows-[1fr_auto_1fr] justify-items-center text-neutral-900 dark:text-white">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <div class="flex flex-col items-center justify-end gap-3 pb-6">
      <GlassTabs
        aria-label="Where the wave comes from"
        size="sm"
        :value="from"
        :on-value-change="setFrom"
        :options="[
          { value: 'top', label: 'Top' },
          { value: 'bottom', label: 'Bottom' },
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
          { value: 'center', label: 'Button' },
        ]"
      />
      <div role="group" aria-label="Colours" class="flex max-w-[13rem] flex-wrap justify-center gap-1 sm:max-w-none">
        <button
          v-for="set in SETS"
          :key="set.name"
          type="button"
          :aria-pressed="same(colors, set.colors)"
          class="h-7 rounded-full px-3 text-xs font-medium transition-colors"
          :class="same(colors, set.colors) ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'bg-black/[0.05] text-neutral-600 hover:text-neutral-900 dark:bg-white/[0.08] dark:text-neutral-400 dark:hover:text-white'"
          @click="colors = set.colors"
        >
          {{ set.name }}
        </button>
      </div>
      <div class="flex h-9 items-center gap-2">
        <input
          v-for="(color, i) in colors ?? KIT"
          :key="i"
          type="color"
          :aria-label="`Colour ${i + 1}`"
          :value="color"
          class="size-9 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
          @input="(e) => setColor(i, (e.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <GlassButton size="lg" @click="play">
      {{ turned ? 'Play it back' : 'Play' }}
    </GlassButton>
    <div class="flex flex-col items-center gap-3 px-4 pt-6 text-center">
      <p class="text-sm font-medium">{{ turned ? 'Page two' : 'Page one' }}</p>
      <code class="max-w-full font-mono text-xs break-words text-neutral-600 dark:text-neutral-400">
        sweepPage({'{'} ...sweepFrom(button, '{from}'), colors: {{ colors ? `['${colors.join("', '")}']` : 'null' }}, work, change {'}'})
      </code>
    </div>
  </div>
</template>
