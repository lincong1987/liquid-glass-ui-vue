<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Home01Icon, LibraryIcon, Search01Icon, ShoppingBag01Icon } from '@hugeicons/core-free-icons'
import GlassBadge from '@/components/liquid-glass/glass-badge'

const items = [
  { label: 'Home', icon: Home01Icon, active: true },
  { label: 'Search', icon: Search01Icon },
  { label: 'Library', icon: LibraryIcon },
  { label: 'Store', icon: ShoppingBag01Icon, badge: 'New' },
]
</script>

<template>
  <nav aria-label="Dock" class="flex items-center gap-1.5 rounded-full bg-white p-2 dark:bg-neutral-800">
    <button
      v-for="item in items"
      :key="item.label"
      type="button"
      :aria-label="item.label"
      :class="`relative flex size-14 items-center justify-center rounded-full ${item.active ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'text-neutral-500 dark:text-neutral-400'}`"
    >
      <HugeiconsIcon :icon="item.icon" class="size-6" />
      <GlassBadge v-if="item.badge" class="absolute -top-3 left-8 bg-orange-500" dot-color="#fff7ed">{{ item.badge }}</GlassBadge>
    </button>
  </nav>
</template>
