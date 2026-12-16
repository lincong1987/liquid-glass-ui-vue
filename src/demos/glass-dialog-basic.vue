<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { PencilIcon } from '@hugeicons/core-free-icons'
import { ref, h, watch } from 'vue'
import { lang } from '@/i18n'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from '@/components/liquid-glass/glass-dialog'
const localizedName = () => lang.value === 'zh' ? '春季发布' : 'Spring launch'
const name = ref(localizedName())
watch(lang, () => { name.value = localizedName() })
const COLS=13, ROWS=7
const editIcon = h(HugeiconsIcon, { icon: PencilIcon })
const fade=(col:number,row:number)=>{const distance=Math.hypot((col-(COLS-1)/2)/(COLS/2),(row-(ROWS-1)/2)/(ROWS/2));return Math.min(1,Math.max(0,(1-distance)/.45))}
const save=(event:SubmitEvent)=>{name.value=String(new FormData(event.currentTarget as HTMLFormElement).get('name')).trim()}
</script>
<template>
  <div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in COLS*ROWS" :key="i" class="relative size-10" :style="{opacity:fade((i-1)%COLS,Math.floor((i-1)/COLS))}"><span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10"/><span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10"/></span>
    </div>
    <GlassDialog>
      <GlassDialogTrigger size="lg" :icon="editIcon" icon-position="start">{{name}}</GlassDialogTrigger>
      <GlassDialogContent>
        <GlassDialogTitle>Rename Board</GlassDialogTitle><GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
        <form method="dialog" class="flex flex-col gap-4" @submit="save"><input name="name" aria-label="Board name" :value="name" required autocomplete="off" class="-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]"/><GlassDialogFooter><GlassDialogClose>Cancel</GlassDialogClose><GlassDialogClose type="submit" variant="solid">Save</GlassDialogClose></GlassDialogFooter></form>
      </GlassDialogContent>
    </GlassDialog>
  </div>
</template>
