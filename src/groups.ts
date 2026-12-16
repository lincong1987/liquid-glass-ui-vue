import type { Localized } from './i18n'

export type Demo = { id: string; label: Localized }
export type Group = { slug: string; name: Localized; verb: Localized; desc: Localized; demos: Demo[] }

export const GROUPS: Group[] = [
  {
    slug: "button",
    name: { zh: "玻璃按钮", en: "GlassButton" },
    verb: { zh: "按压", en: "Press" },
    desc: {
      zh: "透明或着色的玻璃按钮，指针靠近时微微隆起，透过玻璃弯曲背后的页面；pull 可把按钮拉向邻位并融合。",
      en: "Clear or tinted glass button that swells under the pointer and bends the page behind it; hold and drag to pull it toward a neighbour and melt the two together.",
    },
    demos: [
      { id: "glass-button-clear", label: { zh: "透明玻璃", en: "Clear glass" } },
      { id: "glass-button-tinted", label: { zh: "着色玻璃", en: "Tinted glass" } },
      { id: "glass-button-corners", label: { zh: "圆角", en: "Corners" } },
      { id: "glass-button-props", label: { zh: "属性组合", en: "Props" } },
      { id: "glass-button-pull", label: { zh: "pull 拖拽融合", en: "Pull & merge" } },
      { id: "glass-button-scrim", label: { zh: "scrim 背景", en: "Scrim backdrop" } },
      { id: "glass-button-link", label: { zh: "asChild 链接", en: "asChild link" } },
    ],
  },
  {
    slug: "action-button",
    name: { zh: "液态操作按钮", en: "GlassActionButton" },
    verb: { zh: "融合", en: "Merge" },
    desc: {
      zh: "异步操作按钮：箭头是一滴水，按下后融进按钮本体，经过 Deploying… → Deployed ✓，自动忽略重复点击。",
      en: "Async action button whose arrow is a droplet: press it and it melts into the body, then stays merged through Deploying… → Deployed ✓ while repeat clicks are ignored.",
    },
    demos: [
      { id: "glass-action-button-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-action-button-reset", label: { zh: "重置", en: "Reset" } },
    ],
  },
  {
    slug: "tabs",
    name: { zh: "玻璃标签页", en: "GlassTabs" },
    verb: { zh: "游走", en: "Travel" },
    desc: {
      zh: "分段控件，选中项是一枚会放大沿途文字的玻璃透镜；附带 GlassLens 可贴到自己的 Tabs。",
      en: "Segmented control whose selected tab is a glass lens that magnifies the labels it passes; ships GlassLens for your own Tabs.",
    },
    demos: [
      { id: "glass-tabs-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-tabs-icons", label: { zh: "图标", en: "Icons" } },
      { id: "glass-tabs-vertical", label: { zh: "纵向", en: "Vertical" } },
    ],
  },
  {
    slug: "badge",
    name: { zh: "玻璃徽章", en: "GlassBadge" },
    verb: { zh: "流动", en: "Flow" },
    desc: {
      zh: "单词徽章，文字流过玻璃时被边缘弯折。",
      en: "A one-word badge whose text bends as it flows through the glass.",
    },
    demos: [
      { id: "glass-badge-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-badge-colors", label: { zh: "配色", en: "Colors" } },
      { id: "glass-badge-tint", label: { zh: "tint", en: "Tint" } },
      { id: "glass-badge-inline", label: { zh: "行内", en: "Inline" } },
      { id: "glass-badge-palette", label: { zh: "调色板", en: "Palette" } },
      { id: "glass-badge-product", label: { zh: "产品卡", en: "Product card" } },
      { id: "glass-badge-dock", label: { zh: "Dock", en: "Dock" } },
    ],
  },
  {
    slug: "slide-to-confirm",
    name: { zh: "滑动确认", en: "GlassSlideToConfirm" },
    verb: { zh: "拖动", en: "Drag" },
    desc: {
      zh: "滑动确认轨道：把玻璃拇指拖到尽头执行一次慎重操作（Sending… → Sent ✓），提前松手弹回。",
      en: "Slide-to-confirm track: drag the glass thumb to the end to run one deliberate action (Sending… → Sent ✓); let go early and it springs back.",
    },
    demos: [
      { id: "glass-slide-to-confirm-compact", label: { zh: "紧凑", en: "Compact" } },
      { id: "glass-slide-to-confirm-mirror", label: { zh: "镜像", en: "Mirror" } },
    ],
  },
  {
    slug: "card",
    name: { zh: "玻璃卡片", en: "GlassCard" },
    verb: { zh: "承载", en: "Hold" },
    desc: {
      zh: "磨砂玻璃卡片：内容坐在上面，卡面模糊并着色背后内容，边缘把经过的色块拉向中心。",
      en: "A frosted glass card that holds your content while its rim bends the colours that pass behind it.",
    },
    demos: [
      { id: "glass-card-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-card-widgets", label: { zh: "小组件", en: "Widgets" } },
    ],
  },
  {
    slug: "slider",
    name: { zh: "玻璃滑块", en: "RangeSlider" },
    verb: { zh: "滑动", en: "Slide" },
    desc: {
      zh: "玻璃拇指滑块：静息是小胶囊，按住展开成宽透镜弯曲轨道，随拖动速度拉伸，数值滚轮翻转。",
      en: "Glass thumb slider: a small pill at rest that opens into a wide lens while held, bending the track and rolling its value on drums.",
    },
    demos: [
      { id: "range-slider", label: { zh: "亮度", en: "Brightness" } },
      { id: "range-slider-colors", label: { zh: "配色", en: "Colors" } },
    ],
  },
  {
    slug: "switch",
    name: { zh: "开关", en: "Switch" },
    verb: { zh: "翻面", en: "Flip" },
    desc: {
      zh: "开关旋钮滑过轨道时膨胀成透明玻璃，落定后恢复乳白。",
      en: "A toggle whose knob swells into clear glass as it crosses the track and settles back to frosted white.",
    },
    demos: [
      { id: "switch", label: { zh: "基础", en: "Basic" } },
      { id: "switch-colors", label: { zh: "配色", en: "Colors" } },
    ],
  },
  {
    slug: "checkbox",
    name: { zh: "复选框", en: "Checkbox" },
    verb: { zh: "勾选", en: "Tick" },
    desc: {
      zh: "透明玻璃罩下的复选框，勾号在透镜下画出，按下时玻璃鼓起。",
      en: "A checkbox under a cap of clear glass; the check draws itself beneath the lens and the glass swells when pressed.",
    },
    demos: [
      { id: "checkbox", label: { zh: "基础", en: "Basic" } },
      { id: "checkbox-colors", label: { zh: "配色", en: "Colors" } },
    ],
  },
  {
    slug: "select",
    name: { zh: "玻璃下拉选择", en: "GlassSelect" },
    verb: { zh: "拉伸", en: "Stretch" },
    desc: {
      zh: "下拉列表与按钮是一整块液体：先拉出颈部，再变细、像水滴一样断开；关闭时反向融合。",
      en: "The list and its button are one body of liquid: a neck stretches out, thins and snaps off like a droplet, then fuses back on close.",
    },
    demos: [
      { id: "glass-select-basic", label: { zh: "基础", en: "Basic" } },
    ],
  },
  {
    slug: "button-group",
    name: { zh: "玻璃按钮组", en: "GlassButtonGroup" },
    verb: { zh: "共享", en: "Share" },
    desc: {
      zh: "多个按钮共享同一块玻璃：指向任一按钮，整块玻璃一起隆起。",
      en: "Several buttons share one body of glass: point at any of them and the whole body swells together.",
    },
    demos: [
      { id: "glass-button-group-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-button-group-split", label: { zh: "分组", en: "Split" } },
      { id: "glass-button-group-vertical", label: { zh: "纵向", en: "Vertical" } },
    ],
  },
  {
    slug: "dropdown-menu",
    name: { zh: "玻璃下拉菜单", en: "GlassDropdownMenu" },
    verb: { zh: "展开", en: "Open" },
    desc: {
      zh: "操作菜单从触发按钮或整组按钮中鼓出，成为一整块玻璃。",
      en: "A menu of actions that swells out of its trigger — a button or a whole button group — as one body of glass.",
    },
    demos: [
      { id: "glass-dropdown-menu-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-dropdown-menu-group", label: { zh: "按钮组", en: "Button group" } },
      { id: "glass-dropdown-menu-stretch", label: { zh: "颈部拉伸", en: "Stretch neck" } },
    ],
  },
  {
    slug: "popover",
    name: { zh: "玻璃浮层", en: "GlassPopover" },
    verb: { zh: "翻出", en: "Unfold" },
    desc: {
      zh: "按钮松开标签，玻璃在原地生长成小面板，关闭时折叠回按钮。",
      en: "The button lets go of its label and its glass grows in place into a small panel, folding back into the button when closed.",
    },
    demos: [
      { id: "glass-popover-basic", label: { zh: "基础", en: "Basic" } },
    ],
  },
  {
    slug: "menu",
    name: { zh: "玻璃菜单", en: "GlassMenu" },
    verb: { zh: "生长", en: "Grow" },
    desc: {
      zh: "按钮的玻璃朝菜单所在方向投出、膨胀并落定；支持子菜单、复选、单选、分组与快捷键。",
      en: "The button’s glass is thrown toward the menu, swells into it and settles; supports submenus, checkboxes, radio items, groups and shortcuts.",
    },
    demos: [
      { id: "glass-menu-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-menu-options", label: { zh: "选项", en: "Options" } },
      { id: "glass-menu-sides", label: { zh: "多方向", en: "Sides" } },
    ],
  },
  {
    slug: "search",
    name: { zh: "搜索框", en: "GlassSearch" },
    verb: { zh: "查找", en: "Find" },
    desc: {
      zh: "分层搜索框：空置时各层从末端萌芽成小液滴；输入时熔回并向下扩展出结果。",
      en: "A multi-layer search field: layers bud off its end as droplets while idle, melt back when typing and expand into results below.",
    },
    demos: [
      { id: "glass-search-basic", label: { zh: "基础", en: "Basic" } },
    ],
  },
  {
    slug: "input",
    name: { zh: "输入框", en: "GlassInput" },
    verb: { zh: "输入", en: "Type" },
    desc: {
      zh: "磨砂玻璃输入框：有文字时清除按钮从末端拧出成水滴，无文字时熔回；校验失败会抖动并浮出提示。",
      en: "A frosted glass input whose clear button pinches off as a droplet when there is text and melts away when empty; invalid values shake and reveal a message.",
    },
    demos: [
      { id: "glass-input-basic", label: { zh: "基础", en: "Basic" } },
    ],
  },
  {
    slug: "dialog",
    name: { zh: "对话框", en: "GlassDialog" },
    verb: { zh: "升起", en: "Rise" },
    desc: {
      zh: "整页之上升起的玻璃面板：页面变暗等待，面板以略大于尺寸弹起再落定，保持焦点直至关闭。",
      en: "A glass pane that rises over the whole page: the page dims and waits, the pane springs slightly past its size and settles, holding focus until closed.",
    },
    demos: [
      { id: "glass-dialog-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-dialog-alert", label: { zh: "确认框", en: "Alert" } },
      { id: "glass-dialog-stack", label: { zh: "堆叠", en: "Stack" } },
      { id: "glass-dialog-inline", label: { zh: "内嵌", en: "Inline" } },
    ],
  },
  {
    slug: "accordion",
    name: { zh: "手风琴", en: "GlassAccordion" },
    verb: { zh: "分开", en: "Part" },
    desc: {
      zh: "玻璃胶囊列表：选中的胶囊扩展成卡片、其他胶囊让位；tiles 形态是一组分开的玻璃瓦片。",
      en: "A list of glass pills: the selected pill expands into a card while the others make room; the tiles variant spreads separate glass tiles.",
    },
    demos: [
      { id: "glass-accordion-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-accordion-tiles", label: { zh: "瓦片", en: "Tiles" } },
    ],
  },
  {
    slug: "toast",
    name: { zh: "通知提示", en: "GlassToaster" },
    verb: { zh: "到达", en: "Arrive" },
    desc: {
      zh: "磨砂玻璃通知：页面朝弹出点微微倾斜，通知升起、涟漪散开；可堆叠、展开列表、滑动消失。",
      en: "Frosted glass notifications: the page tilts toward the arrival point, the toast rises and a ripple spreads; supports stacking, a list view and swipe dismissal.",
    },
    demos: [
      { id: "glass-toast-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-toast-custom", label: { zh: "自定义", en: "Custom" } },
      { id: "glass-toast-types", label: { zh: "类型", en: "Types" } },
    ],
  },
  {
    slug: "date-reel",
    name: { zh: "日期滚轮", en: "GlassDateReel" },
    verb: { zh: "旋转", en: "Spin" },
    desc: {
      zh: "鼓轮式日期时间选择器：轻拨滑行落定，拖过尽头会拉伸回弹；每轮都是 UI SDK 的日期输入片段。",
      en: "Drum-style date and time picker: flick a reel to glide and land on an entry, drag past its end and it stretches and rebounds.",
    },
    demos: [
      { id: "glass-date-reel-basic", label: { zh: "基础", en: "Basic" } },
    ],
  },
  {
    slug: "carousel",
    name: { zh: "轮播", en: "GlassCarousel" },
    verb: { zh: "轮播", en: "Swipe" },
    desc: {
      zh: "玻璃控件驱动的轮播：拖动、甩动、方向键切换，播放按钮与圆点指示器都在玻璃里。",
      en: "A swipeable carousel with glass controls: drag, fling or use arrow keys; play button and dot indicators float in glass.",
    },
    demos: [
      { id: "glass-carousel-basic", label: { zh: "横向", en: "Horizontal" } },
      { id: "glass-carousel-vertical", label: { zh: "纵向", en: "Vertical" } },
    ],
  },
  {
    slug: "sweep",
    name: { zh: "页面波浪转场", en: "sweepPage" },
    verb: { zh: "转场", en: "Turn" },
    desc: {
      zh: "整页在彩色波浪后翻面：页面朝波浪去向微微倾斜，波浪弯曲并模糊经过的页面，下一屏已在背后。",
      en: "Turns the whole page behind a wave of colour: the page tilts slightly toward the destination, the wave bends and blurs what it passes, and the next screen is waiting behind.",
    },
    demos: [
      { id: "glass-sweep-basic", label: { zh: "基础", en: "Basic" } },
      { id: "glass-sweep-options", label: { zh: "选项", en: "Options" } },
    ],
  },
]
