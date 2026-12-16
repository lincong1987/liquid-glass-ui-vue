<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Delete02Icon, RotateCcwIcon } from '@hugeicons/core-free-icons'
import { computed, ref } from 'vue'
import { h } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import { createConfirm, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogIcon, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
const ask=createConfirm(), emptied=ref(false), suppress=ref(false), asking=ref(true)
const deleteIcon=h(HugeiconsIcon,{icon:Delete02Icon}), restoreIcon=h(HugeiconsIcon,{icon:RotateCcwIcon})
const empty=async()=>{if(!asking.value){emptied.value=true;return}if(!(await ask()))return;emptied.value=true;if(suppress.value)asking.value=false}
const COLS=13,ROWS=7,fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
</script>
<template>
<div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
  <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"><span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span></div>
  <GlassButton v-if="emptied" size="lg" :icon="restoreIcon" icon-position="start" @click="emptied=false">Put them back</GlassButton>
  <GlassButton v-else size="lg" :icon="deleteIcon" icon-position="start" @click="void empty()">Empty Trash</GlassButton>
  <GlassDialog alert :controller="ask.controller">
    <GlassDialogContent><GlassDialogIcon><HugeiconsIcon :icon="Delete02Icon"/></GlassDialogIcon><GlassDialogTitle>Empty the trash?</GlassDialogTitle><GlassDialogDescription>Three boards will be deleted for good. You can’t undo this.</GlassDialogDescription>
      <label class="flex items-center gap-2"><input v-model="suppress" type="checkbox" class="size-4 accent-blue-600"/>Don’t ask again</label>
      <GlassDialogFooter><GlassDialogClose>Cancel</GlassDialogClose><GlassDialogClose variant="solid" value="confirm">Empty Trash</GlassDialogClose></GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>
</div>
</template>
