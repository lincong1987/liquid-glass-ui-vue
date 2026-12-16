<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronDownIcon, CopyIcon, GitBranchIcon } from '@hugeicons/core-free-icons'
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassButtonGroupText } from '../components/liquid-glass/glass-button-group'
</script>

<template>
  <div class="flex flex-col items-center gap-10">
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup size="lg" class="bg-blue-600 text-white">
        <GlassButtonGroupItem>Follow</GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem aria-label="Follow options"><HugeiconsIcon :icon="ChevronDownIcon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup size="lg" class="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
        <GlassButtonGroupText><HugeiconsIcon :icon="GitBranchIcon" />main</GlassButtonGroupText>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem><HugeiconsIcon :icon="CopyIcon" />Copy</GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup v-for="size in ['sm', 'md', 'lg'] as const" :key="size" :size="size" class="bg-emerald-600 text-white">
        <GlassButtonGroupItem>Cut</GlassButtonGroupItem>
        <GlassButtonGroupItem>Copy</GlassButtonGroupItem>
        <GlassButtonGroupItem>Paste</GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  </div>
</template>
