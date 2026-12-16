<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { createDateInputController } from '@ui-sdk/vue/date-input'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassDateReel } from '@/components/liquid-glass/glass-date-reel'

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
const at = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(9, 0, 0, 0)
  return iso(d)
}
const lang = () => document.documentElement.lang || undefined
const nextMonday = () => (8 - new Date().getDay()) % 7 || 7
const label = useId()
const send = createDateInputController()
const value = ref<string | null>(null)
const when = computed(() => value.value ? new Date(value.value) : null)
const formattedWhen = computed(() => when.value?.toLocaleString(lang(), {
  weekday: 'long', month: 'long', day: 'numeric', hour: lang() === 'tr' ? '2-digit' : 'numeric', minute: '2-digit',
}) ?? '')
const inAnHour = () => send.setValue(at(0).slice(0, 11) + pad(Math.min(23, new Date().getHours() + 1)) + ':00')
</script>

<template>
  <div class="flex h-[26rem] w-full max-w-xl flex-col items-center justify-center gap-5">
    <span :id="label" class="sr-only">
      <span class="[&:lang(tr)]:hidden">Send at</span>
      <span class="hidden [&:lang(tr)]:inline">Gönderim zamanı</span>
    </span>
    <GlassDateReel :aria-labelledby="label" :controller="send" :default-value="at(1)" :minute-step="5" :on-value-change="(next: string | null) => value = next" />
    <div class="flex flex-wrap justify-center gap-2">
      <GlassButton size="sm" material="tinted" class="bg-orange-500 text-white" @click="inAnHour">
        <span class="[&:lang(tr)]:hidden">In an hour</span><span class="hidden [&:lang(tr)]:inline">Bir saat sonra</span>
      </GlassButton>
      <GlassButton size="sm" @click="send.setValue(at(1))">
        <span class="[&:lang(tr)]:hidden">Tomorrow, 9:00</span><span class="hidden [&:lang(tr)]:inline">Yarın, 09:00</span>
      </GlassButton>
      <GlassButton size="sm" material="tinted" class="bg-purple-600 text-white" @click="send.setValue(at(nextMonday()))">
        <span class="[&:lang(tr)]:hidden">Monday, 9:00</span><span class="hidden [&:lang(tr)]:inline">Pazartesi, 09:00</span>
      </GlassButton>
    </div>
    <p aria-live="polite" class="h-5 text-sm text-neutral-500 tabular-nums dark:text-neutral-400">{{ formattedWhen }}</p>
  </div>
</template>
