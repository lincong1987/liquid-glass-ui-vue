import { watch, type Ref } from 'vue'
import { lang, type Lang } from './i18n'

/**
 * Chinese labels for the demo content. Keys are the English sample strings rendered by
 * the examples; English mode shows the originals unchanged.
 */
const ZH: Record<string, string> = {
  // Shared actions & labels
  'Add': '添加',
  'Add label': '添加标签',
  'Add to cart': '加入购物车',
  'Adding': '添加中',
  'Added': '已添加',
  'Actions': '操作',
  'Archive': '归档',
  'Back': '返回',
  'Back to the order': '返回订单',
  'Blue': '蓝色',
  'Brightness': '亮度',
  'Cancel': '取消',
  'Clear': '清除',
  'Close': '关闭',
  'Close Draft': '关闭草稿',
  'Continue': '继续',
  'Copy': '复制',
  'Copy Link': '复制链接',
  'Crop': '裁剪',
  'Cut': '剪切',
  'Delete': '删除',
  'Deploy to production': '部署到生产环境',
  'Deploying': '部署中',
  'Deployed': '已部署',
  'Empty Trash': '清空废纸篓',
  'Error': '错误',
  'Extra large': '超大',
  'Follow': '关注',
  'Follow options': '关注选项',
  'Green': '绿色',
  'Grid': '网格',
  'Hold and drag': '按住拖动',
  'Home': '首页',
  'In an hour': '1 小时后',
  'Info': '信息',
  'Large': '大',
  'Layers': '图层',
  'Layout': '布局',
  'Library': '资料库',
  'List': '列表',
  'Live': '直播',
  'Medium': '中',
  'Message': '消息',
  'Messages': '消息',
  'More': '更多',
  'Move to': '移动到',
  'Mute thread': '静音会话',
  'My location': '我的位置',
  'Name': '名称',
  'New': '新',
  'New folder…': '新建文件夹…',
  'New message': '新消息',
  'New note': '新笔记',
  'New project': '新建项目',
  'Next': '下一步',
  'Next pillar': '下一项',
  'Night mode': '夜间模式',
  'Not Now': '暂不',
  'Not sent, retry': '未发送，重试',
  'Notifications': '通知',
  'Notify': '通知我',
  'Now playing': '正在播放',
  'Open': '打开',
  'Options': '选项',
  'Orange': '橙色',
  'Paste': '粘贴',
  'Pay now': '立即支付',
  'Paying': '支付中',
  'Paid': '已支付',
  'Phone': '手机',
  'Pink': '粉色',
  'Plan the trip': '规划行程',
  'Play': '播放',
  'Play it back': '再播一次',
  'Popular': '热门',
  'Preview': '预览',
  'Previous pillar': '上一项',
  'Promise': '异步',
  'Pro': '专业版',
  'Publish': '发布',
  'Put them back': '放回去',
  'Radio': '单选',
  'Read the docs': '阅读文档',
  'Record': '录音',
  'Refresh': '刷新',
  'Remind me': '提醒我',
  'Rename': '重命名',
  'Rename Board': '重命名画板',
  'Report': '举报',
  'Reply': '回复',
  'Retry': '重试',
  'Rows': '行',
  'Sale': '促销',
  'Save': '保存',
  'Save to library': '保存到资料库',
  'Search': '搜索',
  'Select': '选择',
  'Send': '发送',
  'Send (fails)': '发送（失败）',
  'Sending': '发送中',
  'Sent': '已发送',
  'Share': '分享',
  'Share album': '分享相册',
  'Share This Album': '分享这个相册',
  'Show': '显示',
  'Sidebar': '侧边栏',
  'Size': '大小',
  'Slide to stop': '滑动停止',
  'Sliders, switches and checkboxes, now in liquid glass.': '滑块、开关和复选框，如今有了液态玻璃质感。',
  'Small': '小',
  'Snooze': '稍后提醒',
  'Sold out': '已售罄',
  'Soon': '即将上线',
  'Sort by': '排序方式',
  'Standard': '标准',
  'Start building': '开始构建',
  'Start over': '重新开始',
  'Starter': '入门版',
  'Stays put': '保持原位',
  'Stopped': '已停止',
  'Success': '成功',
  'Team': '团队',
  'Team standup': '团队晨会',
  'Time to': '该',
  'Today': '今天',
  'Tomorrow morning': '明天早上',
  'Tomorrow, 9:00': '明天 09:00',
  'Tonight at 8': '今晚 8 点',
  'Tonight, 21:00 · Hall B': '今晚 21:00 · B 厅',
  'Top': '顶部',
  'Type': '文字',
  'Undo': '撤销',
  'View': '查看',
  'Warning': '警告',
  'Watch': '手表',
  'Watch the film': '观看影片',
  'Watermelon': '西瓜',
  'Week': '周',
  'Day': '日',
  'Month': '月',
  'Year': '年',
  'wake up': '起床了',
  'Zoom': '缩放',
  'Zoom in': '放大',
  'Zoom out': '缩小',
  'Dock': '程序坞',
  'Store': '商店',
  'Search…': '搜索…',
  'Bottom': '底部',
  'Left': '左侧',
  'Right': '右侧',
  'Button': '按钮',
  'Colours': '颜色',
  'Where the wave comes from': '波浪起始方向',
  'Kit': '默认',
  'Ocean': '海洋',
  'Sunset': '日落',
  'Candy': '糖果',
  'Mono': '单色',
  'Page one': '第一页',
  'Page two': '第二页',
  'Deploying…': '部署中…',

  // Menus & groups
  'Open above': '向上展开',
  'Open below': '向下展开',
  'Open to the left': '向左展开',
  'Open to the right': '向右展开',
  'Favourites': '收藏',
  'Duplicate': '创建副本',
  'Download': '下载',
  'Mark as read': '标为已读',
  'Date modified': '修改日期',

  // Badges & product cards
  'Beta': '测试版',
  'One project, community support': '单项目，社区支持',
  'Unlimited projects, shared library': '无限项目，共享资料库',
  'Audit log, SSO and priority support': '审计日志、SSO 与优先支持',
  'Colour Fields': '色彩原野',
  'Night Drive LP': '夜驰黑胶',
  'Studio': '工作室',
  'Notes': '备忘录',
  'Calendar': '日历',
  'Maps': '地图',
  'Files': '文件',
  'People': '联系人',
  'Apps': '应用',
  'Documents': '文档',
  'TROMSØ · WINTER SEASON': '特罗姆瑟 · 冬季',
  'Chase the northern lights': '追逐北极光',

  // Dialogs
  'Everyone on the team will see the new name.': '团队所有成员都会看到新名称。',
  'Board name': '画板名称',
  'Spring launch': '春季发布',
  'Empty the trash?': '清空废纸篓？',
  'Three boards will be deleted for good. You can’t undo this.': '三个画板将被永久删除，且无法撤销。',
  'Don’t ask again': '不再询问',
  'Save the changes to “Spring launch”?': '保存对“春季发布”的修改？',
  'If you don’t, they will be lost.': '如果不保存，修改将会丢失。',
  'Don’t Save': '不保存',
  'Saved and closed': '已保存并关闭',
  'Closed without saving': '未保存关闭',
  'Anyone with the link can see all 8 photos. You can turn it off at any time.': '拥有链接的人都能查看全部 8 张照片，你可以随时关闭分享。',
  'Link copied': '链接已复制',
  'Lisbon, May': '里斯本，五月',
  '8 photos': '8 张照片',

  // Toasts
  'Event created': '事件已创建',
  'Friday, June 12 at 10:00': '6 月 12 日 周五 10:00',
  'Message sent': '消息已发送',
  'To the whole design team': '发送给整个设计团队',
  'Hollis joined the board': 'Hollis 加入了画板',
  'They can edit the launch plan': '他们可以编辑发布计划',
  'Invoice sent': '发票已发送',
  'Inès Moreau · $240.00': 'Inès Moreau · 240.00 美元',
  'Can you review the draft before noon?': '中午前能帮我看下草稿吗？',
  'The invoice went out this morning.': '发票今早已发出。',
  'Lunch at one? The usual place.': '一点吃午饭？老地方。',
  'Network error': '网络错误',
  'Uploading photos…': '正在上传照片…',
  'Photos uploaded': '照片已上传',
  '12 photos added to Summer trip': '已向「夏日旅行」添加 12 张照片',
  'Upload failed': '上传失败',
  'Check your connection and try again.': '请检查网络连接后重试。',
  'Hollis Grant': 'Hollis Grant',
  'Inès Moreau': 'Inès Moreau',
  'Tomás Rey': 'Tomás Rey',

  // Input & search
  'Email': '邮箱',
  'Enter your email address.': '请输入邮箱地址。',
  'Enter a valid email address.': '请输入有效的邮箱地址。',
  'Subscribe': '订阅',
  'Prayer times': '礼拜时间',
  'Qibla': '朝向',
  'Quran': '古兰经',
  'Give sadaqah': '施舍',
  'Mute for prayer': '礼拜时静音',
  'Bilal ibn Rabah': '比拉勒·伊本·拉巴哈',
  'The first muezzin': '第一位宣礼员',
  'Muadh ibn Jabal': '穆阿兹·伊本·贾巴尔',
  'Teacher of Yemen': '也门的教师',
  'Musab ibn Umayr': '穆萨卜·伊本·乌迈尔',
  'Envoy to Medina': '派往麦地那的使者',
  'Umar ibn al-Khattab': '欧麦尔·伊本·哈塔卜',
  'Al-Faruq': '阿尔·法鲁克',

  // Select
  'Delivery': '配送方式',
  'Choose a speed': '选择配送速度',
  'Express': '加急',
  'Same day': '当日达',
  'Pickup (closed today)': '自提（今日暂停）',

  // Tabs
  'Range': '范围',
  'Tools': '工具',
  'Move, align and resize layers': '移动、对齐并调整图层大小',
  'Trim frame to 16:9 or 4:5': '将画框裁为 16:9 或 4:5',
  'Add heading or caption text': '添加标题或说明文字',
  'Group, mask and reorder': '编组、添加蒙版并调整顺序',

  // Cards
  'Istanbul': '伊斯坦布尔',
  'Cloudy': '多云',
  'Design review': '设计评审',
  '10:00 · Studio': '10:00 · 工作室',
  '14:30 · Room 4': '14:30 · 4 号会议室',
  'Move · kcal': '运动 · 千卡',
  'Earbuds': '耳机',
  'Slow Liquid': '慢速液体',
  'Glasswork': '玻璃工坊',
  'Monday': '周一',
  'Tuesday': '周二',
  'Wednesday': '周三',
  'Thursday': '周四',
  'Friday': '周五',
  'Saturday': '周六',
  'Sunday': '周日',

  // Carousel
  'Not just a fruit': '不只是一颗水果',

  // Accordion
  'Shahada': '证词',
  'Salah': '礼拜',
  'Zakat': '天课',
  'Sawm': '斋戒',
  'Hajj': '朝觐',
  'The five pillars of Islam': '伊斯兰教的五功',
  'The testimony that there is no god but Allah, and that Muhammad is His messenger.': '作证万物非主，唯有真主；穆罕默德是真主的使者。',
  'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.': '每日五次礼拜，分别在晨、晌、晡、昏、宵，面向克尔白。',
  'One fortieth of the savings held for a year, given to those in need.': '将持有满一年的积蓄拿出四十分之一，施予有需要的人。',
  'The fast of Ramadan: no food or drink from dawn until sunset, for a month.': '斋月斋戒：从黎明到日落不吃不喝，持续一个月。',
  'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.': '有能力者一生一次前往麦加朝觐。',
  'When does the fast begin and end?': '斋戒何时开始、何时结束？',
  'It begins at dawn, with the call to the fajr prayer, and ends at sunset, with the call to maghrib.': '从晨礼宣礼的黎明开始，到昏礼宣礼的日落结束。',
  'Who may leave the fast?': '哪些人可以暂缓斋戒？',
  'The sick and the traveller may leave it and make up the days later. Those who cannot fast at all feed a person in need for each day.': '病人和旅行者可以暂缓，之后再补斋；完全无法斋戒的人，每天可为一位有需要的人提供食物。',
  'What is zakat al-fitr?': '什么是开斋捐？',
  'A small charity given for every member of the household before the Eid prayer, so that no one goes without on the day of Eid.': '在开斋节礼拜前为每位家庭成员施予的小额施舍，让开斋节当天没有人挨饿。',
  'How is zakat worked out?': '天课如何计算？',
  'One fortieth of the savings above the nisab that have been held for a lunar year.': '持有满一个农历年的积蓄中超过起征点的四十分之一。',

  // Date reel & sweep & misc
  'Send at': '发送时间',
  'Send at?': '发送时间',
  'In an hour later': '1 小时后',
  'Monday, 9:00': '周一 09:00',
  'Monday, 9:00 ': '周一 09:00',
  'Two tickets, Friday at 20:00': '两张票，周五 20:00',

  // Size labels kept in English as API values
  'material': 'material',
  'tint': 'tint',
  'size': 'size',
  'icon': 'icon',
  'pull': 'pull',
  'Everything you need is in the docs.': '文档里应有尽有。',
  'Banners and sounds': '横幅与声音',
  'Remember this device': '记住此设备',
  'Circle': '圆形',
  'Map': '地图',
  'Scale': '规模版',
  'km': '公里',
  'main': '主分支',
  'Start slide rotation': '开始轮播',
  'Pause slide rotation': '暂停轮播',
  'Previous slide': '上一张',
  'Next slide': '下一张',
  'Previous': '上一张',
}

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Colour (\d+)$/, (m) => `颜色 ${m[1]}`],
  [/^Slide (\d+)$/, (m) => `幻灯片 ${m[1]}`],
  [/^(\d+) of (\d+)$/, (m) => `第 ${m[1]} 张，共 ${m[2]} 张`],
  [/^Zoom (\d+)$/, (m) => `缩放 ${m[1]}`],
  [/^Distance this (day|week|month|year)$/, (m) => ({ day: '今日', week: '本周', month: '本月', year: '今年' }[m[1] as 'day' | 'week' | 'month' | 'year']) + '距离'],
  [/^Opened (.+)\. Search again$/, (m) => `已打开「${translateString(m[1], 'zh')}」，再次搜索`],
]

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function translateString(raw: string, locale: Lang): string {
  if (locale === 'en' || !raw) return raw
  const leading = raw.match(/^\s*/)?.[0] ?? ''
  const trailing = raw.match(/\s*$/)?.[0] ?? ''
  const core = normalize(raw)
  if (!core) return raw
  let translated = ZH[core]
  if (translated === undefined) {
    for (const [pattern, build] of PATTERNS) {
      const m = core.match(pattern)
      if (m) {
        translated = build(m)
        break
      }
    }
  }
  if (translated === undefined || translated === core) return raw
  return `${leading}${translated}${trailing}`
}

const SKIP_TAGS = new Set(['STYLE', 'SCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT'])
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'] as const

type TextRecord = { orig: string; applied: string }
type AttrRecord = { orig: string; applied: string }

const textRecords = new WeakMap<Text, TextRecord>()
const attrRecords = new WeakMap<Element, Record<string, AttrRecord>>()

function isSkipped(el: Element): boolean {
  return SKIP_TAGS.has(el.tagName) || el.closest('[data-no-i18n]') !== null
}

function applyTextNode(node: Text, locale: Lang) {
  const parent = node.parentElement
  if (parent && isSkipped(parent)) return
  const current = node.nodeValue ?? ''
  if (!current) return
  const rec = textRecords.get(node)
  if (!rec || current !== rec.applied) {
    const orig = current
    const target = translateString(orig, locale)
    const next: TextRecord = { orig, applied: target }
    textRecords.set(node, next)
    if (target !== current) node.nodeValue = target
    return
  }
  if (locale === 'en') {
    if (current !== rec.orig) {
      node.nodeValue = rec.orig
      rec.applied = rec.orig
    }
    return
  }
  const target = translateString(rec.orig, locale)
  rec.applied = target
  if (target !== current) node.nodeValue = target
}

function applyAttributes(el: Element, locale: Lang) {
  if (isSkipped(el)) return
  let recs = attrRecords.get(el)
  for (const name of ATTRS) {
    const current = el.getAttribute(name)
    if (current === null) continue
    if (!recs) {
      recs = {}
      attrRecords.set(el, recs)
    }
    const rec = recs[name]
    if (!rec || current !== rec.applied) {
      const orig = current
      const target = translateString(orig, locale)
      recs[name] = { orig, applied: target }
      if (target !== current) el.setAttribute(name, target)
      continue
    }
    if (locale === 'en') {
      if (current !== rec.orig) {
        el.setAttribute(name, rec.orig)
        rec.applied = rec.orig
      }
      continue
    }
    const target = translateString(rec.orig, locale)
    rec.applied = target
    if (target !== current) el.setAttribute(name, target)
  }
}

function applyTree(root: Element, locale: Lang) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let node: Node | null = walker.nextNode()
  while (node) {
    applyTextNode(node as Text, locale)
    node = walker.nextNode()
  }
  applyAttributes(root, locale)
  for (const el of Array.from(root.querySelectorAll('*'))) applyAttributes(el, locale)
}

/**
 * Keeps the rendered demo text/attributes in sync with the active language, including
 * content inserted later by menus, dialogs and toasts.
 */
export function localizeElement(root: Ref<HTMLElement | null>) {
  let observer: MutationObserver | null = null
  let applying = false

  const translate = () => {
    const el = root.value
    if (!el) return
    applying = true
    observer?.disconnect()
    applyTree(el, lang.value)
    observer?.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    })
    applying = false
  }

  const start = (el: HTMLElement | null) => {
    observer?.disconnect()
    observer = null
    if (!el) return
    translate()
    observer = new MutationObserver(() => {
      if (applying) return
      const target = root.value
      if (!target) return
      applying = true
      observer?.disconnect()
      applyTree(target, lang.value)
      observer?.observe(target, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [...ATTRS],
      })
      applying = false
    })
    observer.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    })
  }

  watch(root, (el) => {
    start(el)
    if (el) translate()
  }, { flush: 'post' })
  watch(lang, translate, { flush: 'post' })

  const stop = () => observer?.disconnect()
  return { start, stop, translate }
}
