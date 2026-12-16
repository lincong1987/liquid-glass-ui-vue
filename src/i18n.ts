import { computed, ref } from 'vue'

export type Lang = 'zh' | 'en'

const STORAGE_KEY = 'lg-lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    // storage can be unavailable in private modes
  }
  return 'zh'
}

export const lang = ref<Lang>(initialLang())

function applyDocumentLang(value: Lang) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en'
  }
}

applyDocumentLang(lang.value)

export function setLang(value: Lang) {
  lang.value = value
  applyDocumentLang(value)
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // ignore storage errors
  }
}

export type Localized = { zh: string; en: string }

export function choose(zh: string, en: string): string {
  return lang.value === 'zh' ? zh : en
}

export function tr(value: Localized | string): string {
  if (typeof value === 'string') return value
  return lang.value === 'zh' ? value.zh : value.en
}

/** Reactive localized string for templates. */
export function useI18n() {
  const locale = computed(() => lang.value)
  return { lang, locale, setLang, choose, tr }
}
