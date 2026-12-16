<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import { createToaster, GlassToaster } from '@/components/liquid-glass/glass-toast'
const toaster=createToaster()
onBeforeUnmount(()=>void toaster.dismiss())
let uploads=0
const upload=()=>new Promise<void>((resolve,reject)=>setTimeout(++uploads%2?resolve:()=>reject(new Error('Network error')),2000))
const send=()=>{toaster.promise(upload,{loading:'Uploading photos…',success:{title:'Photos uploaded',description:'12 photos added to Summer trip'},error:{title:'Upload failed',description:'Check your connection and try again.',action:{label:'Retry',onAction:send}}})}
const COLS=13,ROWS=7,fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
</script>
<template><div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center"><div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"><span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span></div><div class="flex max-w-sm flex-wrap justify-center gap-3"><GlassButton @click="toaster.success('Changes saved')">Success</GlassButton><GlassButton @click="toaster.info('A new version is ready',{description:'Reload the page to use it.'})">Info</GlassButton><GlassButton @click="toaster.warning('Storage is almost full')">Warning</GlassButton><GlassButton @click="toaster.error('Changes not saved',{description:'You are offline. Reconnect, then try again.'})">Error</GlassButton><GlassButton @click="send">Promise</GlassButton></div><GlassToaster :toaster="toaster" side="bottom" align="end"/></div></template>
