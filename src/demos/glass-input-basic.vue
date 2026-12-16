<script setup lang="ts">
import { computed, h, nextTick, ref, watch } from 'vue'
import { Field, FieldLabel } from '@ui-sdk/vue/field'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Mail01Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input'
import { followGlass } from '@/components/liquid-glass/glass-layer'

const COLS = 13
const ROWS = 7
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
const subscribed = ref('')
const missing = ref(false)
const mismatch = ref(false)
const room = computed(() => missing.value || mismatch.value)
const slot = ref<HTMLElement | null>(null)
watch(room, async () => {
  await nextTick()
  if (slot.value) followGlass(slot.value)
}, { flush: 'post', immediate: true })
const onSubmit = (event: Event) => {
  event.preventDefault()
  const form = event.currentTarget as HTMLFormElement
  subscribed.value = String(new FormData(form).get('email'))
}
const onValueChange = () => { subscribed.value = '' }
const mail = h(HugeiconsIcon, { icon: Mail01Icon })
</script>

<template>
  <div class="@container relative isolate flex h-[24rem] w-full max-w-xl items-center justify-center">
    <form class="flex w-full max-w-md flex-col gap-2 @md:flex-row @md:items-center" @submit="onSubmit">
      <div class="relative min-w-0 @md:flex-1">
        <div aria-hidden class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
          <span v-for="i in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade((i - 1) % COLS, Math.floor((i - 1) / COLS)) }">
            <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
            <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
          </span>
        </div>
        <Field name="email" class="relative">
          <FieldLabel class="absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white">Email</FieldLabel>
          <GlassInput
            size="lg"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            :clearable="false"
            :start="mail"
            :on-value-change="onValueChange"
            class="w-full"
          />
          <div class="absolute inset-x-0 top-full mt-2">
            <GlassInputError match="valueMissing" :on-shown-change="(shown) => { missing = shown }">
              Enter your email address.
            </GlassInputError>
            <GlassInputError match="typeMismatch" :on-shown-change="(shown) => { mismatch = shown }">
              Enter a valid email address.
            </GlassInputError>
          </div>
        </Field>
      </div>
      <div
        ref="slot"
        :class="`@max-md:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${room ? '@max-md:translate-y-11' : ''}`"
      >
        <GlassButton type="submit" size="lg" material="tinted" class="bg-[#007AFF] text-white dark:bg-[#0A84FF]">
          {{ subscribed ? 'Subscribed' : 'Subscribe' }}
        </GlassButton>
      </div>
    </form>
  </div>
</template>
