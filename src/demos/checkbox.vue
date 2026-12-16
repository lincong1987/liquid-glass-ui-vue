<script setup lang="ts">
import { ref } from 'vue'
import Checkbox from '@/components/liquid-glass/controls/Checkbox'

const remember = ref(true)
const setRemember = (value: boolean) => { remember.value = value }
</script>

<template>
  <div class="flex flex-col gap-4">
    <Checkbox label="Remember this device" :checked="remember" :on-change="setRemember" />
    <Checkbox label="Circle" shape="circle" :checked="false" />
  </div>
</template>
