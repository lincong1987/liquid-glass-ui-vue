<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Cancel01Icon, FileEditIcon } from '@hugeicons/core-free-icons'
import { h, ref } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import { createAlertDialogController, GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
const close=createAlertDialogController(), said=ref<'save'|'discard'|null>(null)
const names={save:'Saved and closed',discard:'Closed without saving'}
const ask=async()=>{const result=await close.open();if(result.returnValue==='save'||result.returnValue==='discard')said.value=result.returnValue}
const COLS=13,ROWS=7,fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
const openIcon=h(HugeiconsIcon,{icon:Cancel01Icon}),editIcon=h(HugeiconsIcon,{icon:FileEditIcon})
</script>
<template><div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
  <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"><span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span></div>
  <GlassButton v-if="said" size="lg" :icon="editIcon" icon-position="start" @click="said=null">{{names[said]}}</GlassButton><GlassButton v-else size="lg" :icon="openIcon" icon-position="start" @click="void ask()">Close Draft</GlassButton>
  <GlassDialog alert :controller="close"><GlassDialogContent><GlassDialogTitle>Save the changes to “Spring launch”?</GlassDialogTitle><GlassDialogDescription>If you don’t, they will be lost.</GlassDialogDescription><GlassDialogFooter><GlassDialogClose>Cancel</GlassDialogClose><GlassDialogClose variant="destructive" value="discard">Don’t Save</GlassDialogClose><GlassDialogClose variant="solid" value="save">Save</GlassDialogClose></GlassDialogFooter></GlassDialogContent></GlassDialog>
</div></template>
