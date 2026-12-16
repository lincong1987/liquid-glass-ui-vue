<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Link02Icon } from '@hugeicons/core-free-icons'
import { h, ref } from 'vue'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from '@/components/liquid-glass/glass-dialog'
const photos=['#0a84ff','#ff6b3d','#ffd60a','#30d158','#bf5af2','#ff375f','#64d2ff','#ff9f0a'],copied=ref(false),linkIcon=h(HugeiconsIcon,{icon:Link02Icon})
</script>
<template><div class="relative isolate flex h-[26rem] w-full max-w-xl items-end justify-center overflow-clip rounded-[28px] bg-white pb-8 text-neutral-900 dark:bg-neutral-900 dark:text-white">
  <div aria-hidden class="absolute inset-0 -z-10 flex flex-col p-5"><div class="flex items-baseline justify-between px-1 pb-4"><span class="text-lg font-semibold tracking-tight">Lisbon, May</span><span class="text-sm opacity-60">8 photos</span></div><div class="grid flex-1 grid-cols-4 gap-3"><span v-for="colour in photos" :key="colour" class="rounded-2xl" :style="{background:colour}"/></div></div>
  <GlassDialog modal="trap-focus"><GlassDialogTrigger size="lg" :icon="linkIcon" icon-position="start">{{copied?'Link copied':'Share album'}}</GlassDialogTrigger><GlassDialogContent inline><GlassDialogTitle>Share This Album</GlassDialogTitle><GlassDialogDescription>Anyone with the link can see all 8 photos. You can turn it off at any time.</GlassDialogDescription><GlassDialogFooter><GlassDialogClose>Not Now</GlassDialogClose><GlassDialogClose variant="solid" @click="copied=true">Copy Link</GlassDialogClose></GlassDialogFooter></GlassDialogContent></GlassDialog>
</div></template>
