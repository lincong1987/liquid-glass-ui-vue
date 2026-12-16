<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Mail01Icon } from '@hugeicons/core-free-icons'
import { h, onBeforeUnmount, ref } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import { createToaster, GlassToast, GlassToastAction, GlassToastDescription, GlassToastTitle, GlassToaster } from '@/components/liquid-glass/glass-toast'
type Sender={initials:string;color:string}
const toaster=createToaster({duration:8000}),replied=ref(''),count=ref(0),icon=h(HugeiconsIcon,{icon:Mail01Icon}),receive=()=>{const message=MESSAGES[count.value++%MESSAGES.length];toaster({...message,action:{label:'Reply',onAction:()=>replied.value=message.title}})}
onBeforeUnmount(()=>void toaster.dismiss())
const COLS=13,ROWS=7,fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
const MESSAGES=[{title:'Hollis Grant',description:'Can you review the draft before noon?',data:{initials:'HG',color:'#2563eb'}},{title:'Inès Moreau',description:'The invoice went out this morning.',data:{initials:'IM',color:'#db2777'}},{title:'Tomás Rey',description:'Lunch at one? The usual place.',data:{initials:'TR',color:'#059669'}}]
</script>
<template><div class="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-4"><div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"><span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span></div><GlassButton size="lg" :icon="icon" icon-position="start" @click="receive">New message</GlassButton><p aria-live="polite" class="h-5 text-sm text-neutral-500 dark:text-neutral-400">{{replied&&`Replying to ${replied}`}}</p>
<GlassToaster :toaster="toaster" side="bottom" align="center" aria-label="Messages"><template #default="{item}"><GlassToast :icon="h('span',{ 'aria-hidden':true,class:'grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white',style:{background:(item.data as Sender).color}},(item.data as Sender).initials)"><div class="flex min-w-0 flex-1 flex-col gap-0.5"><GlassToastTitle/><GlassToastDescription/></div><GlassToastAction/></GlassToast></template></GlassToaster></div></template>
