<div align="center">

# Liquid Glass UI · Vue 3

**面向 Vue 3 的液态玻璃组件库 —— 22 个组件、56 个交互示例，由 WebGL2 实时渲染。**

[![npm](https://img.shields.io/npm/v/@cleverlin/liquidglass-ui-vue.svg)](https://www.npmjs.com/package/@cleverlin/liquidglass-ui-vue)
[![在线体验](https://img.shields.io/badge/demo-lincong1987.github.io%2Fliquid--glass--ui--vue-blue)](https://lincong1987.github.io/liquid-glass-ui-vue/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[English](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/README.md) · [简体中文](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/README.zh-CN.md) · [组件一览](#-组件一览)

![Liquid Glass UI Vue 中英文画廊 —— GlassButton 组件](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-button-zh.png)

</div>

## ✨ 简介

一个面向 **Vue 3** 的液态玻璃组件库，包含 **22 个组件** 与 **56 个可交互示例**。每块玻璃都由同一个 WebGL2 引擎实时绘制 —— 真实的折射、边缘镜像、磨砂模糊、gooey 液滴、拉伸颈部弹层与整页波浪转场，而不是叠几层 CSS `backdrop-filter`。

- **所有玻璃共用一个引擎**：`engine.ts`、`dom-snapshot.ts`、`glass-sweep.ts`、波浪模型与控制件渲染器均为零图形依赖的纯 TypeScript。
- **源码归你掌控**：组件外壳使用 Vue 3 TSX（`defineComponent` + `setup` + render 函数）；发布包同时提供编译后的 ESM 与原始源码。
- **官方 Vue 行为层**：键盘、焦点、表单与 ARIA 行为来自 `@ui-sdk/vue`（`0.1.0-beta.25`）。
- **DOM 归你掌控**：玻璃是垫在真实元素下方的 canvas，不改变你的路由、样式体系与无障碍树。
- **静止零开销**：渲染循环只在弹簧运动时启动，页面上没有东西在动时完全停止。
- **优雅降级**：没有 WebGL2（或首帧尚未渲染）时组件保持纯 CSS 外观，永远不会是空白盒子；支持 `prefers-reduced-motion`。
- **暗色模式自动跟随**：玻璃颜色从周围 CSS 读取，任何主题切换方案都适用。
- **中英文双语画廊**：顶部可切换 中文 / EN，界面文案与示例内容同步切换。

## 📦 安装

```bash
npm install @cleverlin/liquidglass-ui-vue
```

```ts
import { createApp } from 'vue'
import { GlassButton, GlassTabs } from '@cleverlin/liquidglass-ui-vue'
import '@cleverlin/liquidglass-ui-vue/style.css'
```

需要 **Vue 3.5+**。包内自带编译好的 CSS，不要求项目安装 Tailwind。

### 使用自己的 Tailwind CSS v4

如果项目已在用 Tailwind CSS v4，希望组件跟随你的主题 token，可以不引入 `style.css`，改为让 Tailwind 扫描包内源码：

```css
/* app.css */
@import 'tailwindcss';
@source '../node_modules/@cleverlin/liquidglass-ui-vue/src/components/liquid-glass';
```

两种样式方式二选一，不要同时引入。

### 暗色模式

编译后的 CSS 通过 `dark:` 变体同时支持 `.dark`、`data-theme="dark"`，并跟随 `prefers-color-scheme`。玻璃引擎还会从周围 CSS 实时读取颜色，任何主题切换方案都能工作。

## 🧊 组件一览

| 分类 | 组件 | 示例数 |
| --- | --- | ---: |
| 基础 | `GlassButton`（按压）· `GlassActionButton`（融合）· `GlassTabs`（游走）· `GlassBadge`（流动）· `GlassSlideToConfirm`（拖动）· `GlassCard`（承载）· `GlassButtonGroup`（共享） | 26 |
| 控件 | `RangeSlider`（滑动）· `Switch`（翻面）· `Checkbox`（勾选）· `GlassSelect`（拉伸）· `GlassInput`（输入）· `GlassSearch`（查找）· `GlassDateReel`（滚动） | 10 |
| 覆盖层 | `GlassDialog`（升起）· `GlassAccordion`（展开）· `GlassToaster`（到达） | 9 |
| 导航与转场 | `GlassDropdownMenu`（展开）· `GlassPopover`（翻出）· `GlassMenu`（生长）· `GlassCarousel`（滑动）· `sweepPage`（翻页） | 11 |

每个组件只对应一个动词，彼此不重叠。属性、状态与行为说明见[组件源码](https://github.com/lincong1987/liquid-glass-ui-vue/tree/main/src/components/liquid-glass)。

### 画廊预览

| GlassSelect | 暗色 GlassCard |
| --- | --- |
| ![GlassSelect 从按钮中拉伸出的列表](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-select-zh.png) | ![暗色模式下的 GlassCard 与弯曲背景](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-dark-card-zh.png) |

| GlassTabs | GlassMenu |
| --- | --- |
| ![带游走透镜的 GlassTabs](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-tabs-zh.png) | ![展开为一整块玻璃的 GlassMenu](https://raw.githubusercontent.com/lincong1987/liquid-glass-ui-vue/main/.github/assets/gallery-menu-zh.png) |

## 🚀 快速开始

```bash
npm install
npm run dev       # 画廊 http://127.0.0.1:9863
```

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动画廊，默认 `http://127.0.0.1:9863` |
| `npm run build` | 构建 npm 包到 `dist/` |
| `npm run build:site` | 类型检查并构建画廊到 `dist-site/` |
| `npm run build:lib` | 构建库 bundle、类型声明与 `style.css` |
| `npm run build:css` | 只重新生成 `dist/style.css` |
| `npm run preview` | 预览构建后的画廊 |

### 使用示例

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

请保持引擎文件原样：视觉效果活在着色器常量与弹簧参数里。定制请通过 props、`class` 与 CSS 变量（`--glass-tint` 等），不要修改 `engine.ts`。

## 🧱 技术栈

- **Vue 3.5** + TypeScript 5.9，**Vite 8** 构建
- **Tailwind CSS v4** 用于编译发布包内的 `style.css`
- **@ui-sdk/vue** / **@ui-sdk/core** `0.1.0-beta.25`：无头行为原语
- **WebGL2** 玻璃引擎：零图形依赖，纯 TypeScript

## 📁 目录结构

```
src/
  components/liquid-glass/   # 22 个 Vue 3 组件 + 引擎（随 npm 包发布）
    controls/                # RangeSlider、Switch、Checkbox + 小型 WebGL2 渲染器
    engine.ts                # 共用 WebGL2 透镜引擎
    glass-layer.tsx          # GlassLayer / GlassSwap / GlassReveal / GlassStyles
    glass-popup.tsx          # 液态弹层控制器（stretch / morph / grow）
    glass-*.tsx              # 各组件外壳
  demos/                     # 56 个可交互示例（Vue SFC）
  library.css                # npm 包样式源码
  i18n.ts                    # 画廊语言状态（中文 / EN）
  demoI18n.ts                # 示例内容的中英文词条
  App.vue                    # 画廊壳：分组导航、懒加载示例、查看源码、亮暗主题
  styles.css                 # 画廊主题与布局 token
```

## 🌗 浏览器支持

玻璃效果需要 WebGL2（当前主流桌面与移动浏览器均支持）。没有 WebGL2 或首帧尚未绘制时，组件保持纯 CSS 外观且功能不受影响。开启 `prefers-reduced-motion: reduce` 时弹簧静止、徽章文字停止流动。

## 🙏 致谢与许可

- **Liquid Glass UI**：原始设计、着色器引擎与 React 组件由 [Bilal Abdullah Gürşen](https://github.com/bilalgursen/liquid-glass) 创作，MIT。
- **UI SDK**：Vercel Labs（`@ui-sdk/vue`）提供无头行为原语。
- **Vue 3 组件与画廊**：[lincong1987](https://github.com/lincong1987)。

基于 [MIT License](https://github.com/lincong1987/liquid-glass-ui-vue/blob/main/LICENSE) 发布，保留原始版权声明。
