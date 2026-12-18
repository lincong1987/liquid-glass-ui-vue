<div align="center">

# Liquid Glass UI · Vue 3

**A Vue 3 component library for liquid glass interfaces — 22 components, 56 live examples, drawn in WebGL2.**

[![npm](https://img.shields.io/npm/v/@cleverlin/liquidglass-ui-vue.svg)](https://www.npmjs.com/package/@cleverlin/liquidglass-ui-vue)
[![Live Demo](https://img.shields.io/badge/demo-lincong1987.github.io%2Fliquid--glass--ui--vue-blue)](https://lincong1987.github.io/liquid-glass-ui-vue/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[English](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/README.md) · [简体中文](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/README.zh-CN.md) · [Components](#-components)

![Liquid Glass UI Vue — bilingual gallery with GlassButton components](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-button.png)

</div>

## ✨ Overview

A **Vue 3 component library** with **22 components** and **56 interactive examples**. Every glass surface is rendered by one WebGL2 engine — real refraction, rim mirroring, frosted blur, gooey droplets, stretchy popups and page-turn waves — instead of stacked CSS `backdrop-filter` tricks.

- **One engine for every surface.** `engine.ts`, `dom-snapshot.ts`, `glass-sweep.ts`, the wave model and control renderer are framework-agnostic TypeScript with zero graphics dependencies.
- **Vue 3 source you own.** Component wrappers are Vue 3 TSX (`defineComponent` + `setup` + render functions); the package ships compiled ESM plus the original source.
- **Behaviour from UI SDK for Vue.** Keyboard, focus, forms and ARIA come from `@ui-sdk/vue` (`0.1.0-beta.25`).
- **Your DOM stays in charge.** Glass is a canvas painted underneath your real elements; your markup, router and accessibility tree are untouched.
- **Free at rest.** The render loop runs only while a spring is moving and stops completely when nothing does.
- **Graceful fallback.** Without WebGL2 (or before the first frame) every component keeps its CSS look — never a blank box. `prefers-reduced-motion` is respected.
- **Dark mode follows your CSS.** Glass reads its colours from the surrounding CSS, so any theme switcher works.
- **Bilingual gallery.** Switch between 中文 and EN at the top; both the interface and example content follow the selected language.

## 📦 Install

```bash
npm install @cleverlin/liquidglass-ui-vue
```

```ts
import { createApp } from 'vue'
import { GlassButton, GlassTabs } from '@cleverlin/liquidglass-ui-vue'
import '@cleverlin/liquidglass-ui-vue/style.css'
```

Requires **Vue 3.5+**. The package ships its own compiled CSS, so Tailwind is not required.

### Using your own Tailwind CSS v4 setup

If your project already uses Tailwind CSS v4 and you want the components to follow your theme tokens, skip `style.css` and let Tailwind scan the shipped source instead:

```css
/* app.css */
@import 'tailwindcss';
@source '../node_modules/@cleverlin/liquidglass-ui-vue/src/components/liquid-glass';
```

Use one of the two style routes — do not import both.

### Dark mode

The compiled CSS supports `.dark`, `data-theme="dark"` and `prefers-color-scheme` through the `dark:` variant targeting `.dark` / `[data-theme=dark]`. The glass engine also reads live colours from the surrounding CSS, so any theme switcher works.

## 🧊 Components

| Group | Components | Examples |
| --- | --- | ---: |
| Basics | `GlassButton` (press) · `GlassActionButton` (merge) · `GlassTabs` (travel) · `GlassBadge` (flow) · `GlassSlideToConfirm` (drag) · `GlassCard` (hold) · `GlassButtonGroup` (share) | 26 |
| Controls | `RangeSlider` (slide) · `Switch` (flip) · `Checkbox` (tick) · `GlassSelect` (stretch) · `GlassInput` (type) · `GlassSearch` (find) · `GlassDateReel` (spin) | 10 |
| Overlays | `GlassDialog` (rise) · `GlassAccordion` (part) · `GlassToaster` (arrive) | 9 |
| Navigation & motion | `GlassDropdownMenu` (open) · `GlassPopover` (unfold) · `GlassMenu` (grow) · `GlassCarousel` (swipe) · `sweepPage` (turn) | 11 |

Each component is named for the one thing it does; no two overlap. Props, states and behaviour notes live alongside the [component source](https://github.com/lincong1987/liquid-glass-ui-vue/tree/main/src/components/liquid-glass).

### Gallery preview

| GlassSelect | Dark GlassCard |
| --- | --- |
| ![GlassSelect list stretched out of its button](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-select.png) | ![Dark mode GlassCard with bent backdrop](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-dark-card.png) |

| GlassTabs | GlassMenu |
| --- | --- |
| ![GlassTabs with travelling lens](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-tabs.png) | ![GlassMenu open as one body of glass](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-menu.png) |

## 🚀 Quick start

```bash
npm install
npm run dev       # gallery at http://127.0.0.1:9863
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start the gallery at `http://127.0.0.1:9863` |
| `npm run build` | Build the npm package into `dist/` |
| `npm run build:site` | Type-check and build the gallery into `dist-site/` |
| `npm run build:lib` | Build the library bundle, type declarations and `style.css` |
| `npm run build:css` | Regenerate `dist/style.css` only |
| `npm run preview` | Preview the built gallery |

### Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs } from '@cleverlin/liquidglass-ui-vue'
import '@cleverlin/liquidglass-ui-vue/style.css'

const view = ref('week')
const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <GlassButton material="tinted" class="bg-sky-500 text-white">Get started</GlassButton>
  <GlassTabs aria-label="Range" :value="view" :on-value-change="(v) => (view = v)" :options="options" />
</template>
```

Keep the engine files as they are: the look lives in the shader constants and spring values. Customise through props, `class` and CSS variables (`--glass-tint`, etc.) — not by editing `engine.ts`.

## 🧱 Tech stack

- **Vue 3.5** + TypeScript 5.9, built with **Vite 8**
- **Tailwind CSS v4** used to compile the shipped `style.css`
- **@ui-sdk/vue** / **@ui-sdk/core** `0.1.0-beta.25` — headless behaviour primitives
- **WebGL2** glass engine — zero graphics dependencies, plain TypeScript

## 📁 Project layout

```
src/
  components/liquid-glass/   # 22 Vue 3 components + engine (published package)
    controls/                # RangeSlider, Switch, Checkbox + small WebGL2 renderer
    engine.ts                # Shared WebGL2 lens engine
    glass-layer.tsx          # GlassLayer / GlassSwap / GlassReveal / GlassStyles
    glass-popup.tsx          # Gooey popup controller (stretch / morph / grow)
    glass-*.tsx              # Component wrappers
  demos/                     # 56 live examples (Vue SFC)
  library.css                # npm package stylesheet source
  i18n.ts                    # Gallery language state (中文 / EN)
  demoI18n.ts                # Chinese/English labels for the examples
  App.vue                    # Gallery shell: grouped nav, lazy demos, source viewer, theme
  styles.css                 # Gallery theme and layout tokens
```

## 🌗 Browser support

WebGL2 is required for the glass effect (current desktop and mobile browsers). Without WebGL2, or before the first frame, components keep their plain CSS appearance and remain fully usable. With `prefers-reduced-motion: reduce`, springs stand still and badge text stops.

## 🙏 Credits & license

- **Liquid Glass UI** — original design, shader engine and React components by [Bilal Abdullah Gürşen](https://github.com/bilalgursen/liquid-glass), MIT.
- **UI SDK** by Vercel Labs (`@ui-sdk/vue`) for headless behaviour primitives.
- **Vue 3 components and gallery** by [lincong1987](https://github.com/lincong1987).

Released under the [MIT License](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/LICENSE); original copyright notices are preserved.
