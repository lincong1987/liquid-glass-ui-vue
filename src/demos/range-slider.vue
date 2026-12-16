<script setup lang="ts">
import { ref } from 'vue'
import RangeSlider from '@/components/liquid-glass/controls/RangeSlider'

const brightness = ref(40)
const setBrightness = (value: number) => { brightness.value = value }
</script>

<template>
  <div class="w-full max-w-sm">
    <RangeSlider label="Brightness" :value="brightness" :on-change="setBrightness" start-icon="moon" end-icon="sun" />
  </div>
</template>
