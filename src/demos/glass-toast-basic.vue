<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Notification01Icon } from '@hugeicons/core-free-icons'
import { h, onBeforeUnmount, ref } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import { createToaster, GlassToaster } from '@/components/liquid-glass/glass-toast'
const toaster=createToaster(),count=ref(0),notify=()=>{const news=NEWS[count.value++%NEWS.length];toaster(news.title,{description:news.description,action:{label:news.action}})}
onBeforeUnmount(()=>void toaster.dismiss())
const icon=h(HugeiconsIcon,{icon:Notification01Icon}),COLS=13,ROWS=7,fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
const NEWS=[{title:'Event created',description:'Friday, June 12 at 10:00',action:'Undo'},{title:'Message sent',description:'To the whole design team',action:'Undo'},{title:'Hollis joined the board',description:'They can edit the launch plan',action:'Open'},{title:'Invoice sent',description:'Inès Moreau · $240.00',action:'View'}]
</script>
<template><div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center"><div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"><span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span></div><GlassButton size="lg" :icon="icon" icon-position="start" @click="notify">Notify</GlassButton><GlassToaster :toaster="toaster" title="Notifications"/></div></template>
