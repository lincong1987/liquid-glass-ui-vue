<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassButton } from '@/components/liquid-glass'
import DemoCard from './DemoCard.vue'
import { GROUPS } from './groups'
import { choose, lang, setLang, tr } from './i18n'

const active = ref(location.hash.slice(1) || GROUPS[0].slug)
const dark = ref(document.documentElement.dataset.theme === 'dark')
const group = computed(() => GROUPS.find((g) => g.slug === active.value) ?? GROUPS[0])
const totalDemos = GROUPS.reduce((n, g) => n + g.demos.length, 0)
const totalComponents = GROUPS.length

const select = (slug: string) => {
  active.value = slug
  history.replaceState(null, '', `#${slug}`)
  window.scrollTo({ top: 0 })
}
const toggleDark = () => {
  dark.value = !dark.value
  if (dark.value) document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
  try { localStorage.setItem('lg-theme', dark.value ? 'dark' : 'light') } catch {}
}
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <header class="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <div class="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5">
        <div class="min-w-0">
          <h1 class="text-[15px] font-semibold tracking-tight">
            Liquid Glass UI <span class="font-normal text-muted-foreground">· {{ choose('Vue 3 组件库', 'Vue 3 component library') }}</span>
          </h1>
          <p class="mt-0.5 text-[11px] text-faint">
            {{ choose(
              `${totalComponents} 个液态玻璃组件 · ${totalDemos} 个交互示例 · WebGL2 实时渲染`,
              `${totalComponents} liquid glass components · ${totalDemos} interactive examples · rendered in WebGL2`,
            ) }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <a
            href="https://github.com/lincong1987/liquid-glass-ui-vue"
            target="_blank"
            rel="noreferrer"
            class="hidden rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline"
          >
            GitHub
          </a>
          <div
            role="group"
            :aria-label="choose('切换语言', 'Switch language')"
            class="inline-flex items-center rounded-full border border-border bg-muted p-0.5 text-[11px]"
          >
            <button
              type="button"
              class="cursor-pointer rounded-full px-2 py-0.5 transition-colors"
              :class="lang === 'zh' ? 'bg-surface font-medium text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
              :aria-pressed="lang === 'zh'"
              @click="setLang('zh')"
            >
              中文
            </button>
            <button
              type="button"
              class="cursor-pointer rounded-full px-2 py-0.5 transition-colors"
              :class="lang === 'en' ? 'bg-surface font-medium text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
              :aria-pressed="lang === 'en'"
              @click="setLang('en')"
            >
              EN
            </button>
          </div>
          <GlassButton size="sm" @click="toggleDark">{{ dark ? choose('浅色', 'Light') : choose('深色', 'Dark') }}</GlassButton>
        </div>
      </div>
    </header>

    <div class="mx-auto flex max-w-[1400px] gap-6 px-5 py-6">
      <nav class="hidden w-[210px] shrink-0 md:block">
        <div class="sticky top-[76px] max-h-[calc(100vh-96px)] overflow-y-auto pr-2">
          <p class="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-faint">{{ choose('组件', 'Components') }}</p>
          <ul class="space-y-0.5">
            <li v-for="g in GROUPS" :key="g.slug">
              <a
                :href="`#${g.slug}`"
                class="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] transition-colors"
                :class="active === g.slug ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'"
                @click.prevent="select(g.slug)"
              >
                <span class="truncate">{{ tr(g.name) }}</span>
                <span class="ml-2 shrink-0 text-[10px] tabular-nums text-faint">{{ g.demos.length }}</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <main class="min-w-0 flex-1">
        <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div class="flex items-center gap-2.5">
              <h2 class="text-[22px] font-semibold tracking-tight">{{ tr(group.name) }}</h2>
              <span class="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{{ tr(group.verb) }}</span>
            </div>
            <p class="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{{ tr(group.desc) }}</p>
          </div>
          <div class="flex flex-wrap gap-1.5 md:hidden">
            <button
              v-for="g in GROUPS"
              :key="g.slug"
              type="button"
              class="rounded-md border px-2 py-1 text-[11px]"
              :class="active === g.slug ? 'border-foreground/30 bg-muted text-foreground' : 'border-border text-muted-foreground'"
              @click="select(g.slug)"
            >
              {{ tr(g.name) }}
            </button>
          </div>
        </div>

        <div class="grid gap-4">
          <DemoCard v-for="d in group.demos" :key="`${group.slug}-${d.id}`" :demo="d" />
        </div>
      </main>
    </div>

    <footer class="border-t border-border py-6 text-center text-[11px] text-faint">
      Liquid Glass UI · {{ choose('MIT 许可', 'MIT License') }}
    </footer>
  </div>
</template>
