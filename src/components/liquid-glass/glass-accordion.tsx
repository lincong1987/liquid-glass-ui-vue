import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger, createAccordionController } from '@ui-sdk/vue/accordion'
import { computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide, ref, watch, type CSSProperties, type InjectionKey, type Ref } from 'vue'

import { getGlassEngine, type GlassTempo } from './engine'
import { GlassButton } from './glass-button'
import { GlassLayer, lightGlass, useGlassTempo, type GlassOptics } from './glass-layer'

export { createAccordionController }
export type GlassAccordionVariant = 'pills' | 'tiles'
export type GlassAccordionProps = { variant?: GlassAccordionVariant; bounce?: boolean; tempo?: GlassTempo; tint?: number; blur?: number; optics?: GlassOptics; class?: string; value?: string[]; defaultValue?: string[]; multiple?: boolean; collapsible?: boolean; disabled?: boolean; keepMounted?: boolean; hiddenUntilFound?: boolean; controller?: any; onValueChange?: (value: string[], details: any) => void; onKeyDown?: (event: KeyboardEvent) => void }
export type GlassAccordionListProps = { class?: string }
export type GlassAccordionItemProps = { class?: string; value: string; style?: CSSProperties; disabled?: boolean }
export type GlassAccordionTriggerProps = { class?: string; disabled?: boolean }
export type GlassAccordionContentProps = { class?: string }
export type GlassAccordionControlProps = { class?: string; children?: unknown; onClick?: (event: MouseEvent, details?: unknown) => void; ariaLabel?: string; [key: string]: unknown }

const MORPH = { seconds: 0.45, closeSeconds: 0.45 }
const QUICK = { seconds: 0.3, closeSeconds: 0.25 }
const GAP = 10
const CORNER = 18
const TINT = 0.6
const BLUR = 10.25
const OPTICS: GlassOptics = { bendMode: 'radial', borderColor: '#000000', borderAlpha: 0.08, borderWidth: 0.3, frostMix: 0.89, frostEdge: 1.15, saturation: 1.5, refraction: 1, bendDepth: 0.7, bendCurve: 12, dispersion: 0, magnify: 0, light: 0, cursorLight: false, shadow: 0 }
const DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 }
const SLACK = { y: 256 }
const TILES = '[data-glass-accordion-item]'
const ROOM = { x: 320, y: 256 }
const PILLS = '[data-glass-accordion-item],[data-glass-accordion-control]'
const TILE = 'px-6 rounded-none first:rounded-t-[18px] last:rounded-b-[18px] data-[open]:my-[10px] data-[open]:rounded-[18px] [[data-open]+&]:rounded-t-[18px] has-[+[data-open]]:rounded-b-[18px] [[data-closed]+&]:data-[closed]:-mt-px'
const FALLBACK = 'border border-black/8 bg-white/(--glass-accordion-tint) text-neutral-900 backdrop-blur-(--glass-accordion-blur) backdrop-saturate-150 dark:border-white/8 dark:bg-black/(--glass-accordion-tint) dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900'
const ANSWER = 'transition-[opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:blur-[2px] group-data-[starting-style]/panel:opacity-0 group-data-[starting-style]/panel:blur-[2px] motion-reduce:blur-none! motion-reduce:transition-none'
const PILL = 'group/item w-fit rounded-[28px]'
const FROST = 'bg-white/(--glass-accordion-tint) text-neutral-900 ring-1 ring-black/8 backdrop-blur-(--glass-accordion-blur) backdrop-saturate-150 dark:bg-black/(--glass-accordion-tint) dark:text-white dark:ring-white/8 data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900'
const HEADING = 'flex rounded-[inherit] group-data-[open]/item:absolute group-data-[open]/item:start-0 group-data-[open]/item:top-0'
const LABEL = 'flex h-14 w-max origin-left cursor-pointer items-center gap-3 rounded-[inherit] ps-3.5 pe-8 text-left text-base font-medium whitespace-nowrap outline-none transition-[opacity,scale,visibility] delay-[200ms,200ms,0s] duration-[300ms,300ms,0s] ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] group-data-[open]/item:invisible group-data-[open]/item:scale-90 group-data-[open]/item:opacity-0 group-data-[open]/item:delay-[0s,0s,150ms] group-data-[open]/item:duration-[150ms,150ms,0s] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:group-data-[open]/item:scale-100 rtl:origin-right'
const LABEL_QUICK = 'flex h-14 w-max origin-left cursor-pointer items-center gap-3 rounded-[inherit] ps-3.5 pe-8 text-left text-base font-medium whitespace-nowrap outline-none transition-[opacity,scale,visibility] delay-[150ms,150ms,0s] duration-[150ms,150ms,0s] ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] group-data-[open]/item:invisible group-data-[open]/item:scale-90 group-data-[open]/item:opacity-0 group-data-[open]/item:delay-[0s,0s,150ms] group-data-[open]/item:duration-[150ms,150ms,0s] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:group-data-[open]/item:scale-100 rtl:origin-right'
const CARD = 'group/panel absolute start-0 top-0 w-max max-w-[min(25rem,100cqw-5rem)] rounded-[inherit] outline-none transition-[visibility] duration-[450ms] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] data-[open]:relative data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none'
const CARD_QUICK = 'group/panel absolute start-0 top-0 w-max max-w-[min(25rem,100cqw-5rem)] rounded-[inherit] outline-none transition-[visibility] duration-[250ms] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#3291FF] data-[open]:relative data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none'
const CONTENT = 'flex flex-col gap-3 p-7 text-base text-pretty transition-[opacity,translate] delay-150 duration-[400ms] ease-out group-data-[closed]/panel:translate-y-4 group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:delay-0 group-data-[closed]/panel:duration-150 group-data-[starting-style]/panel:translate-y-4 group-data-[starting-style]/panel:opacity-0 motion-reduce:group-data-[closed]/panel:translate-y-0 motion-reduce:group-data-[starting-style]/panel:translate-y-0'
const CONTENT_QUICK = 'flex flex-col gap-3 p-7 text-base text-pretty transition-[opacity,translate] delay-100 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[closed]/panel:translate-y-4 group-data-[closed]/panel:opacity-0 group-data-[closed]/panel:delay-0 group-data-[closed]/panel:duration-[120ms] group-data-[starting-style]/panel:translate-y-4 group-data-[starting-style]/panel:opacity-0 motion-reduce:group-data-[closed]/panel:translate-y-0 motion-reduce:group-data-[starting-style]/panel:translate-y-0'
const CONTROL = 'inline-flex shrink-0 scale-90 opacity-0 transition-[opacity,scale] duration-150 ease-out data-[shown]:scale-100 data-[shown]:opacity-100 data-[shown]:duration-[250ms,150ms] motion-reduce:scale-100'
type Glass = { variant: GlassAccordionVariant; quick: boolean; tint: number; blur: number; optics: GlassOptics; look: CSSProperties; controller: any; entries: Ref<{ value: string; disabled: boolean }[]> }
type Steps = { open: boolean; next: (offset: -1 | 1) => { value: string; disabled: boolean } | undefined; step: (offset: -1 | 1) => void; close: () => void }
const GlassKey: InjectionKey<Glass> = Symbol('GlassAccordion')
const StepsKey: InjectionKey<Steps> = Symbol('GlassAccordionSteps')
const glassOf = () => inject(GlassKey, null)
const stepsOf = () => inject(StepsKey, null)
const px = (n: number) => `${n.toFixed(2)}px`
function onFrames(advance: (dt: number) => boolean) {
  let running = false, release: (() => void) | null = null, frame = 0, last = 0
  const tick = (now: number) => { const dt = Math.min(0.064, Math.max(0, (now - last) / 1000)); last = now; running = advance(dt); frame = running ? requestAnimationFrame(tick) : 0 }
  return { run() { if (running) return; running = true; const engine = getGlassEngine(); if (engine) release = engine.drive(dt => running = advance(dt)); else { last = performance.now(); frame = requestAnimationFrame(tick) } }, stop() { running = false; release?.(); release = null; cancelAnimationFrame(frame) } }
}
function follow(hosts: HTMLElement[], own: Set<HTMLElement>, placed: WeakMap<HTMLElement, string>) { for (const host of hosts) { const b = host.getBoundingClientRect(); const at = `${b.left.toFixed(2)}|${b.top.toFixed(2)}|${b.width.toFixed(2)}|${b.height.toFixed(2)}`; if (!own.has(host) && at === placed.get(host)) continue; placed.set(host, at); host.dispatchEvent(new Event('glass-measure')) } }
function bindPills(root: HTMLElement, report: (entries: { value: string; disabled: boolean }[]) => void, quick: () => boolean) {
  type Tween = { from: number; to: number; x: number; t: number; d: number }
  type Pill = { open: boolean; width: Tween; height: Tween; moving: boolean }
  const pills = new WeakMap<HTMLElement, Pill>(), placed = new WeakMap<HTMLElement, string>(), reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let reported = ''
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].filter(el => el.closest('[data-glass-accordion]') === root)
  const part = (host: HTMLElement, name: string) => host.querySelector<HTMLElement>(`:scope > [data-glass-accordion-clip] > [data-glass-accordion-${name}]`)
  const write = (host: HTMLElement, pill: Pill) => { host.style.width = pill.moving ? px(pill.width.x) : ''; host.style.height = pill.moving ? px(pill.height.x) : '' }
  const frames = onFrames(dt => { const hosts = all(PILLS), own = new Set<HTMLElement>(); let moving = false; for (const host of hosts) { const p = pills.get(host); if (!p?.moving) continue; for (const side of [p.width, p.height]) { side.t += dt; if (side.t >= side.d) side.x = side.to; else side.x = side.from + (side.to - side.from) * (1 - Math.pow(1 - side.t / side.d, 3)) } p.moving = p.width.t < p.width.d || p.height.t < p.height.d; write(host, p); own.add(host); moving ||= p.moving } follow(hosts, own, placed); return moving })
  const aim = (still: boolean) => {
    const hosts = all(TILES), entries = hosts.map(host => ({ value: host.getAttribute('data-glass-accordion-item') ?? '', disabled: host.hasAttribute('data-disabled') })).filter(x => x.value)
    const key = JSON.stringify(entries); if (key !== reported) { reported = key; report(entries) }
    let moving = false; const own = new Set<HTMLElement>()
    for (const host of hosts) {
      const open = host.hasAttribute('data-open'), pill = pills.get(host)
      if (!pill) { pills.set(host, { open, width: { from: 0, to: 0, x: 0, t: 0, d: 0 }, height: { from: 0, to: 0, x: 0, t: 0, d: 0 }, moving: false }); continue }
      if (open === pill.open) continue
      pill.open = open; if (open) lightGlass(host)
      const a = open ? part(host, 'heading') : part(host, 'panel'), b = open ? part(host, 'panel') : part(host, 'heading')
      const go = !!b && !still && !reduced.matches
      if (b && go) {
        const fromW = pill.moving ? pill.width.x : (a ?? b).offsetWidth, fromH = pill.moving ? pill.height.x : (a ?? b).offsetHeight
        const duration = (open ? (quick() ? QUICK.seconds : MORPH.seconds) : (quick() ? QUICK.closeSeconds : MORPH.closeSeconds)) * 1000
        for (const [side, from, to] of [[pill.width, fromW, b.offsetWidth], [pill.height, fromH, b.offsetHeight]] as [Tween, number, number][]) { side.from = side.x = from; side.to = to; side.t = 0; side.d = duration }
      }
      pill.moving = go; write(host, pill); own.add(host); moving ||= go
    }
    follow(all(PILLS), own, placed); if (moving) frames.run()
    const active = document.activeElement
    if (active instanceof HTMLElement && root.contains(active)) { const label = !!active.closest('[data-glass-accordion-heading]'); const opened = hosts.find(host => host.hasAttribute('data-open')); if (opened && label) part(opened, 'panel')?.focus({ preventScroll: true }) }
  }
  aim(true)
  const observer = new MutationObserver(records => { if (records.length) aim(false) })
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-open', 'data-disabled'] })
  return () => { observer.disconnect(); frames.stop() }
}
type Spring = { x: number; v: number; to: number }
type Tile = { height: Spring; settled: boolean; open: boolean; marginTop: Spring; marginBottom: Spring; top: Spring; bottom: Spring }
const spring = (x: number): Spring => ({ x, v: 0, to: x })
function step(s: Spring, stiffness: number, damping: number, dt: number) { if (s.x === s.to && s.v === 0) return false; const slices = Math.max(1, Math.ceil(dt / 0.00025)), d = dt / slices; for (let i = 0; i < slices; i++) { s.v += (-stiffness * (s.x - s.to) - damping * s.v) * d; s.x += s.v * d } if (Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.5) { s.x = s.to; s.v = 0; return false } return true }
function bindTiles(root: HTMLElement, feel: () => { k: number; c: number }) {
  const tiles = new WeakMap<HTMLElement, Tile>(), placed = new WeakMap<HTMLElement, string>(), reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hostsOf = () => [...root.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el.hasAttribute('data-glass-accordion-item'))
  const panelOf = (host: HTMLElement) => [...host.children].find(el => el instanceof HTMLElement && el.hasAttribute('data-glass-accordion-panel')) as HTMLElement | undefined
  const write = (host: HTMLElement, t: Tile) => { const st = host.style; if ([t.marginTop,t.marginBottom,t.top,t.bottom].some(s => s.x !== s.to)) { st.marginTop = px(t.marginTop.x); st.marginBottom = px(t.marginBottom.x); st.borderTopLeftRadius = st.borderTopRightRadius = px(Math.max(0,t.top.x)); st.borderBottomLeftRadius = st.borderBottomRightRadius = px(Math.max(0,t.bottom.x)) } else st.marginTop = st.marginBottom = st.borderTopLeftRadius = st.borderTopRightRadius = st.borderBottomLeftRadius = st.borderBottomRightRadius = ''; const panel = panelOf(host); if (panel) { panel.style.height = t.settled ? '' : px(Math.max(0,t.height.x)); panel.style.marginBottom = t.settled || t.height.x >= 0 ? '' : px(t.height.x) } }
  const frames = onFrames(dt => { const { k, c } = feel(), hosts = hostsOf(), own = new Set<HTMLElement>(); let moving = false; for (const host of hosts) { const t = tiles.get(host); if (!t) continue; const all = [t.height,t.marginTop,t.marginBottom,t.top,t.bottom], before = all.map(x => x.x); const height = step(t.height,k,c,dt); const edges = [t.marginTop,t.marginBottom,t.top,t.bottom].map(s => step(s,k,c,dt)).some(Boolean); const settles = !height && t.height.to > 0 && !t.settled; if (settles) t.settled = true; write(host,t); if (settles || all.some((s,i) => s.x !== before[i])) own.add(host); moving ||= height || edges } follow(hosts,own,placed); return moving })
  const aim = (still: boolean) => { const hosts = hostsOf(), open = hosts.map(h => h.hasAttribute('data-open')), own = new Set<HTMLElement>(); let moving = false; hosts.forEach((host,i) => { const isOpen = open[i], above = i > 0 && open[i-1], below = i < hosts.length-1 && open[i+1], rest = { mt: isOpen ? GAP : i===0 || above ? 0 : -1, mb: isOpen ? GAP : 0, top: isOpen || i===0 || above ? CORNER : 0, bottom: isOpen || i===hosts.length-1 || below ? CORNER : 0 }, panel = panelOf(host); let t = tiles.get(host); if (!t) { t = { height:spring(0),settled:isOpen,open:isOpen,marginTop:spring(rest.mt),marginBottom:spring(rest.mb),top:spring(rest.top),bottom:spring(rest.bottom) }; tiles.set(host,t); return } if (isOpen && !t.open && !still && !reduced.matches) lightGlass(host); t.open = isOpen; t.marginTop.to=rest.mt; t.marginBottom.to=rest.mb; t.top.to=rest.top; t.bottom.to=rest.bottom; if (isOpen) { if (!t.settled) t.height.to=(panel?.firstElementChild as HTMLElement|null)?.offsetHeight??0 } else { if (t.settled) { t.height.x=panel?.offsetHeight??0;t.height.v=0;t.settled=false } t.height.to=0 } const all=[t.height,t.marginTop,t.marginBottom,t.top,t.bottom], jump=still||reduced.matches; if (jump) { for (const s of all) { s.x=s.to;s.v=0 } if (isOpen) t.settled=true } const turned=all.some(s=>s.x!==s.to||s.v!==0); write(host,t); if (turned||jump) own.add(host); moving ||= turned }); follow(hosts,own,placed); if (moving) frames.run() }
  aim(true); const observer=new MutationObserver(records=>{ if(records.length) aim(false) }); observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-open']}); return()=>{observer.disconnect();frames.stop()}
}

export const GlassAccordion = defineComponent({
  name: 'GlassAccordion', inheritAttrs: false,
  props: { variant: { type: String as () => GlassAccordionVariant, default: 'pills' }, bounce: { type: Boolean, default: true }, tempo: { type: String as () => GlassTempo | undefined, default: undefined }, tint: { type: Number, default: TINT }, blur: { type: Number, default: BLUR }, optics: { type: Object as () => GlassOptics | undefined, default: undefined }, class: { type: String, default: '' }, value: { type: Array as () => string[] | undefined, default: undefined }, defaultValue: { type: Array as () => string[] | undefined, default: undefined }, controller: { type: Object, default: undefined }, multiple: { type: Boolean, default: false }, collapsible: { type: Boolean, default: undefined }, disabled: { type: Boolean, default: false }, keepMounted: { type: Boolean, default: false }, hiddenUntilFound: { type: Boolean, default: false }, onValueChange: { type: Function, default: undefined }, onKeyDown: { type: Function, default: undefined } },
  setup(props, { slots, attrs }) {
    const root = ref<any>(null), quick = useGlassTempo(props.tempo).value === 'quick', entries = ref<{value:string;disabled:boolean}[]>([])
    const openValues = ref<string[]>(props.value ?? props.defaultValue ?? [])
    watch(() => props.value, (next) => { if (next !== undefined) openValues.value = next ?? [] })
    const own = createAccordionController(), controller = props.controller ?? own
    const optics = computed<GlassOptics>(() => ({ ...OPTICS, ...props.optics, dark: { ...DARK, ...(props.optics?.borderColor ? { borderColor: props.optics.borderColor } : {}), ...(props.optics?.borderAlpha !== undefined ? { borderAlpha: props.optics.borderAlpha } : {}), ...props.optics?.dark } }))
    const glass: Glass = { variant: props.variant, quick, tint: props.tint, blur: props.blur, optics: optics.value, look: { '--glass-accordion-tint': `${Math.min(1,Math.max(0,props.tint))*100}%`, '--glass-accordion-blur': `${Math.max(0,props.blur)}px` } as CSSProperties, controller, entries }
    provide(GlassKey, glass)
    const current = (): string[] => { try { return (controller.getValue?.() as string[] | undefined) ?? openValues.value ?? [] } catch { return openValues.value ?? [] } }
    const next = (offset: -1|1) => { const open = current(), i=entries.value.findIndex(e=>open.includes(e.value)); if(i<0)return; let n=i+offset; while(entries.value[n]?.disabled)n+=offset; return entries.value[n] }
    const onValueChange = (value: string[], details: any) => { openValues.value = value ?? []; props.onValueChange?.(value, details) }
    provide(StepsKey, { get open(){ return (openValues.value?.length ?? 0) > 0 || current().length > 0 }, next, step: (offset) => { const target=next(offset); if(target) { if (controller.setValue) controller.setValue([target.value]); else openValues.value = [target.value] } }, close:()=>{ if (controller.closeAll) controller.closeAll(); else openValues.value = [] } })
    let cleanup: (()=>void)|undefined
    const rootEl = () => { const v: any = root.value; return v instanceof HTMLElement ? v : (v?.$el instanceof HTMLElement ? v.$el : null) }
    onMounted(()=>{ const el = rootEl(); if(el) cleanup=props.variant==='tiles'?bindTiles(el,()=>({k:300,c:props.bounce?20:35})):bindPills(el, value=>entries.value=value,()=>quick) })
    onBeforeUnmount(()=>cleanup?.())
    return () => h(Accordion as any, { ...attrs, ref:root, variant:undefined, controller, value:props.value, defaultValue:props.defaultValue, multiple:props.multiple, collapsible:props.collapsible, disabled:props.disabled, keepMounted:props.keepMounted, hiddenUntilFound:props.hiddenUntilFound, onValueChange, onKeyDown:props.onKeyDown, 'data-glass-accordion': props.variant==='pills'?'':undefined, class: `${props.variant==='tiles'?'flex w-full flex-col':'@container relative isolate w-full'} ${props.class}` }, { default: () => slots.default?.() ?? [] })
  },
})
export const GlassAccordionList = defineComponent({ name:'GlassAccordionList', inheritAttrs:false, props:{class:{type:String,default:''}}, setup(props,{slots,attrs}) { return()=>h('div',{...attrs,role:'list',class:`flex flex-col items-start gap-3 ${props.class}`},slots.default?.()) } })
export const GlassAccordionItem = defineComponent({ name:'GlassAccordionItem', inheritAttrs:false, props:{class:{type:String,default:''},value:{type:String,required:true},style:{type:null,default:undefined},disabled:{type:Boolean,default:undefined}}, setup(props,{slots,attrs}) { const glass=glassOf(); return()=> { const tile=glass?.variant==='tiles'; const base=tile?`${TILE} ${FALLBACK}`:`${PILL} ${FROST}`; const layer=h(GlassLayer,{material:'clear',tint:glass?.tint??TINT,blur:glass?.blur??BLUR,swell:false,slack:tile?SLACK:ROOM,except:tile?TILES:PILLS,optics:glass?.optics??OPTICS}); const shade=h('span',{ 'aria-hidden':true,class:'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_1px_2px_rgb(0_0_0/0.05)]',style:{zIndex:-2} }); const children=[layer,shade,...slots.default?.()??[]]; return h(AccordionItem as any,{...attrs,value:props.value,disabled:props.disabled,'data-glass-host':'','data-glass-accordion-item':props.value, class:`${base} ${props.class}`,style:[glass?.look,props.style]},tile?children:[h('div',{'data-glass-accordion-clip':'',class:'relative size-full overflow-hidden rounded-[inherit]'},children)]) } } })
export const GlassAccordionTrigger = defineComponent({ name:'GlassAccordionTrigger',inheritAttrs:false,props:{class:{type:String,default:''},disabled:{type:Boolean,default:undefined}},setup(props,{slots,attrs}) { const glass=glassOf(); return()=>glass?.variant==='tiles'?h(AccordionHeader,{class:'flex'},()=>h(AccordionTrigger,{...attrs,disabled:props.disabled,class:`group/trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-2.5 text-left text-base font-semibold outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF] data-[disabled]:cursor-not-allowed data-[disabled]:no-underline data-[disabled]:opacity-40 ${props.class}`},()=>[...slots.default?.()??[],h('svg',{ 'aria-hidden':true,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round',class:'pointer-events-none mt-1 size-4 shrink-0 opacity-60 transition-transform duration-200 group-aria-expanded/trigger:rotate-180 motion-reduce:transition-none'},[h('path',{d:'m6 9 6 6 6-6'})])])):h(AccordionHeader,{'data-glass-accordion-heading':'',class:HEADING},()=>h(AccordionTrigger,{...attrs,disabled:props.disabled,class:`${glass?.quick?LABEL_QUICK:LABEL} ${props.class}`},()=>[h('svg',{ 'aria-hidden':true,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round',class:'pointer-events-none size-7 shrink-0'},[h('circle',{cx:12,cy:12,r:10}),h('path',{d:'M8 12h8M12 8v8'})]),...slots.default?.()??[]]))} })
export const GlassAccordionContent = defineComponent({name:'GlassAccordionContent',inheritAttrs:false,props:{class:{type:String,default:''}},setup(props,{slots,attrs}){const glass=glassOf();return()=>glass?.variant==='tiles'?h(AccordionPanel,{'data-glass-accordion-panel':'',class:`group/panel overflow-hidden transition-[visibility] ${glass.quick?'duration-400':'duration-700'} data-[closed]:not-[[hidden=until-found]]:invisible motion-reduce:transition-none`,...attrs},()=>h('div',{class:`pb-2.5 text-base leading-relaxed text-current/70 ${ANSWER} ${props.class}`},slots.default?.())):h(AccordionPanel,{'data-glass-accordion-panel':'',tabIndex:-1,class:glass?.quick?CARD_QUICK:CARD,...attrs},()=>h('div',{class:`${glass?.quick?CONTENT_QUICK:CONTENT} ${props.class}`},slots.default?.()))}})
function Control(props:any, name:string, offset?:-1|1) { const steps=stepsOf(); const target=offset?steps?.next(offset):undefined; const click=(event:MouseEvent)=>{ if(name==='Close') { (event.currentTarget as HTMLElement).focus({preventScroll:true});steps?.close() } else if(offset) steps?.step(offset); props.onClick?.(event) }; const child=props.children ?? h('svg',{ 'aria-hidden':true,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2.5,strokeLinecap:'round',strokeLinejoin:'round',class:'pointer-events-none'},[h('path',{d:name==='Previous'?'m18 15-6-6-6 6':name==='Next'?'m6 9 6 6 6-6':'M18 6 6 18M6 6l12 12'})]); return h('span',{'data-shown':steps?.open?'':'',class:`${CONTROL} ${props.class??''}`},h(GlassButton,{...props,'data-glass-accordion-control':'',inert:!steps?.open,disabled:props.disabled??(offset? !target:undefined),focusableWhenDisabled:true,pull:false,'aria-label':props['aria-label']??name,onClick:click,class:'size-9! px-0! after:absolute after:-inset-1 [&_svg]:size-5!'},()=>child)) }
export const GlassAccordionPrevious=defineComponent({name:'GlassAccordionPrevious',inheritAttrs:false,setup(_,ctx){return()=>Control({...ctx.attrs,children:ctx.slots.default?.()[0]},'Previous',-1)}})
export const GlassAccordionNext=defineComponent({name:'GlassAccordionNext',inheritAttrs:false,setup(_,ctx){return()=>Control({...ctx.attrs,children:ctx.slots.default?.()[0]},'Next',1)}})
export const GlassAccordionClose=defineComponent({name:'GlassAccordionClose',inheritAttrs:false,setup(_,ctx){return()=>Control({...ctx.attrs,children:ctx.slots.default?.()[0]},'Close')}})
export default GlassAccordion
