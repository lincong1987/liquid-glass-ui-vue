<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import GlassTabs from '@/components/liquid-glass/glass-tabs'
import GlassCounter from '@/components/liquid-glass/glass-counter'

const distance = { day: 8.4, week: 52.1, month: 214, year: 2480 }
const range = ref<keyof typeof distance>('week')
const narrow = ref(false)
const media = '(max-width: 359px)'
let query: MediaQueryList | undefined
const updateNarrow = () => { narrow.value = query?.matches ?? false }
onMounted(() => {
  query = matchMedia(media)
  updateNarrow()
  query.addEventListener('change', updateNarrow)
})
onBeforeUnmount(() => query?.removeEventListener('change', updateNarrow))
const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
]
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <div class="text-center">
      <p class="text-6xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">
        <GlassCounter :value="distance[range]" locales="en-US" />
        <span class="ml-1.5 text-2xl font-medium text-neutral-500">km</span>
      </p>
      <p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Distance this {{ range }}</p>
    </div>
    <GlassTabs aria-label="Range" :size="narrow ? 'sm' : 'lg'" :value="range" :options="options" :on-value-change="(value) => range = value as keyof typeof distance" />
  </div>
</template>
