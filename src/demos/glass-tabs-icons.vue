<script setup lang="ts">
import { h, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { LayoutGridIcon, ListIcon, Rows3Icon } from '@hugeicons/core-free-icons'
import GlassTabs from '@/components/liquid-glass/glass-tabs'

const layouts = {
  list: { blocks: 4, columns: 'grid-cols-1', block: 'h-6' },
  grid: { blocks: 6, columns: 'grid-cols-3', block: 'h-14' },
  rows: { blocks: 2, columns: 'grid-cols-1', block: 'h-14' },
}
const layout = ref<keyof typeof layouts>('grid')
const options = [
  { value: 'list', label: 'List', icon: h(HugeiconsIcon, { icon: ListIcon }) },
  { value: 'grid', label: 'Grid', icon: h(HugeiconsIcon, { icon: LayoutGridIcon }) },
  { value: 'rows', label: 'Rows', icon: h(HugeiconsIcon, { icon: Rows3Icon }) },
]
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <div aria-hidden :class="`grid h-[120px] w-72 content-start gap-2 ${layouts[layout].columns}`">
      <span v-for="i in layouts[layout].blocks" :key="i" :class="`rounded-lg bg-black/10 dark:bg-white/10 ${layouts[layout].block}`" />
    </div>
    <GlassTabs aria-label="Layout" size="lg" :value="layout" :options="options" :on-value-change="(value) => layout = value as keyof typeof layouts" />
  </div>
</template>
