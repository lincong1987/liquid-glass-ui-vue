<script setup lang="ts">
import { h } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { PlusIcon } from '@hugeicons/core-free-icons'
import { GlassActionButton } from '../components/liquid-glass/glass-action-button'

const plusIcon = h(HugeiconsIcon, { icon: PlusIcon })
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const fail = () => wait(900).then(() => Promise.reject(new Error('Offline')))
const actionError = (error: unknown) => console.warn(error)
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
    <GlassActionButton size="lg" material="tinted" class="bg-blue-600 text-white" :icon="plusIcon" pending-label="Adding" success-label="Added" :reset-after="2400" :on-action="() => wait(900)">
      Add to cart
    </GlassActionButton>
    <GlassActionButton size="lg" material="tinted" class="bg-rose-600 text-white" pending-label="Sending" error-label="Not sent, retry" :on-action="fail" :on-action-error="actionError">
      Send (fails)
    </GlassActionButton>
  </div>
</template>
