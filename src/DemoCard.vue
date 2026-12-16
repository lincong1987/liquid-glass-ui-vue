<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, type Component } from 'vue'
import { choose, tr } from './i18n'
import { localizeElement } from './demoI18n'

const props = defineProps<{ demo: { id: string; label: { zh: string; en: string } } }>()

const loaders = import.meta.glob<{ default: Component }>('./demos/*.vue')
const sources = import.meta.glob<string>('./demos/*.vue', { query: '?raw', import: 'default' })
const loader = loaders[`./demos/${props.demo.id}.vue`]
const Demo = loader ? defineAsyncComponent(loader) : null

const stageEl = ref<HTMLElement | null>(null)
const localize = localizeElement(stageEl)
onMounted(() => {
  if (stageEl.value) localize.start(stageEl.value)
})
onBeforeUnmount(localize.stop)

const showCode = ref(false)
const code = shallowRef<string | null>(null)
const loadCode = async () => {
  showCode.value = !showCode.value
  if (code.value === null) {
    const src = sources[`./demos/${props.demo.id}.vue`]
    if (src) code.value = (await src()).trimEnd()
  }
}
</script>

<template>
  <section class="demo-card overflow-hidden rounded-2xl border border-border bg-surface" :data-demo="demo.id">
    <header class="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
      <div class="flex min-w-0 items-baseline gap-2.5">
        <h3 class="truncate text-sm font-medium text-foreground">{{ tr(demo.label) }}</h3>
        <code class="truncate font-mono text-[11px] text-faint">{{ demo.id }}.vue</code>
      </div>
      <button
        type="button"
        class="shrink-0 rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
        @click="loadCode"
      >
        {{ showCode ? choose('收起源码', 'Hide source') : choose('查看源码', 'View source') }}
      </button>
    </header>
    <div ref="stageEl" class="demo-stage relative flex min-h-[220px] items-center justify-center overflow-hidden bg-stage p-6">
      <Suspense v-if="Demo">
        <component :is="Demo" />
        <template #fallback><span class="text-xs text-faint">{{ choose('加载中…', 'Loading…') }}</span></template>
      </Suspense>
      <span v-else class="text-xs text-faint">{{ choose('缺少示例', 'Missing demo') }} {{ demo.id }}</span>
    </div>
    <pre v-if="showCode && code !== null" class="max-h-[420px] overflow-auto border-t border-border bg-code p-4 text-[11px] leading-relaxed text-muted-foreground"><code>{{ code }}</code></pre>
  </section>
</template>
