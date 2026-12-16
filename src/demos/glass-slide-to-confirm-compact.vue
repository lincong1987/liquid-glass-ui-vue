<script setup lang="ts">
import { GlassSlideToConfirm } from '../components/liquid-glass/glass-slide-to-confirm'
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
</script>

<template>
  <GlassSlideToConfirm class="max-w-64" size="xl" pending-label="Sending" success-label="Sent" :reset-after="2600" :on-confirm="() => wait(1400)">Send</GlassSlideToConfirm>
</template>
