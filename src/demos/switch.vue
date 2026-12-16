<script setup lang="ts">
import { ref } from 'vue'
import GlassSwitch from '@/components/liquid-glass/controls/Switch'

const on = ref(true)
const setOn = (value: boolean) => { on.value = value }
</script>

<template>
  <GlassSwitch label="Notifications" description="Banners and sounds" :checked="on" :on-change="setOn" />
</template>
