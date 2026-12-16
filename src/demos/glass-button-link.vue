<script setup lang="ts">
import { computed, h } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import { lang } from '@/i18n'

const arrow = h(HugeiconsIcon, { icon: ArrowRight02Icon })
const docsHref = computed(() =>
  lang.value === 'zh'
    ? 'https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/README.zh-CN.md'
    : 'https://github.com/lincong1987/liquid-glass-ui-vue#readme',
)
</script>

<template>
  <div class="flex flex-col items-center gap-6 text-center">
    <div>
      <p class="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white">Start building</p>
      <p class="mt-2 text-base text-neutral-600 dark:text-neutral-400">Everything you need is in the docs.</p>
    </div>
    <GlassButton as-child material="tinted" size="lg" :icon="arrow" class="bg-violet-600 text-white">
      <a :href="docsHref" target="_blank" rel="noreferrer">Read the docs</a>
    </GlassButton>
  </div>
</template>
