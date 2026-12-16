<script setup lang="ts">
import { h } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { PlusIcon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'

const plus = h(HugeiconsIcon, { icon: PlusIcon })
</script>

<template>
  <div class="relative isolate flex h-72 w-full max-w-2xl flex-wrap items-center justify-center gap-4 overflow-hidden rounded-3xl">
    <div aria-hidden class="absolute inset-0 -z-10 flex flex-col justify-between">
      <span v-for="i in 33" :key="i" class="h-px bg-black/10 dark:bg-white/10" />
    </div>
    <GlassButton size="xl" :tint="0.3" class="rounded-2xl" :icon="plus" icon-position="start">New project</GlassButton>
    <GlassButton size="xl" material="tinted" class="rounded-2xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">Open</GlassButton>
  </div>
</template>
