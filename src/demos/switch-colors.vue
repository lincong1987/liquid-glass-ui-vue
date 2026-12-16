<script setup lang="ts">
import GlassSwitch from '@/components/liquid-glass/controls/Switch'
</script>

<template>
  <div class="flex flex-col gap-5">
    <GlassSwitch label="Blue" checked />
    <GlassSwitch label="Green" color="#34c759" checked />
    <GlassSwitch label="Orange" color="#ff9500" checked />
    <GlassSwitch label="Pink" color="#ff2d55" checked />
  </div>
</template>
