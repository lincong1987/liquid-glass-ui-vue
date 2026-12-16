<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { CropIcon, Cursor01Icon, Layers01Icon, TextIcon } from '@hugeicons/core-free-icons'
import GlassTabs from '@/components/liquid-glass/glass-tabs'

const say = (en: string, tr: string) => h('span', [
  h('span', { class: '[&:lang(tr)]:hidden' }, en),
  h('span', { class: 'hidden [&:lang(tr)]:inline' }, tr),
])
const tools = {
  select: { title: say('Select', 'Seç'), hint: say('Move, align and resize layers', 'Katmanları taşı, hizala, boyutlandır') },
  crop: { title: say('Crop', 'Kırp'), hint: say('Trim frame to 16:9 or 4:5', 'Kareyi 16:9 ya da 4:5 olarak kırp') },
  text: { title: say('Type', 'Yazı'), hint: say('Add heading or caption text', 'Başlık ya da alt yazı ekle') },
  layers: { title: say('Layers', 'Katmanlar'), hint: say('Group, mask and reorder', 'Grupla, maskele, yeniden sırala') },
}
const tool = ref<keyof typeof tools>('select')
const current = computed(() => tools[tool.value])
const options = [
  { value: 'select', label: tools.select.title, icon: h(HugeiconsIcon, { icon: Cursor01Icon }) },
  { value: 'crop', label: tools.crop.title, icon: h(HugeiconsIcon, { icon: CropIcon }) },
  { value: 'text', label: tools.text.title, icon: h(HugeiconsIcon, { icon: TextIcon }) },
  { value: 'layers', label: tools.layers.title, icon: h(HugeiconsIcon, { icon: Layers01Icon }) },
]
</script>

<template>
  <div class="flex items-center gap-8">
    <GlassTabs aria-label="Tools" orientation="vertical" size="lg" :value="tool" :options="options" :on-value-change="(value) => tool = value as keyof typeof tools" />
    <div class="w-44 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06]">
      <p class="text-sm font-semibold text-neutral-900 dark:text-white"><component :is="current.title" /></p>
      <p class="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"><component :is="current.hint" /></p>
    </div>
  </div>
</template>
