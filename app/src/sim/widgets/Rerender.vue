<script setup>
// Bitta o‘zgarishdan keyin qaysi komponentlar qayta chiziladi: React (oddiy yoki Compiler bilan) va Vue yonma-yon
import { ref, reactive, computed, h, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const KIDS = { App: ['Header', 'Board'], Header: ['Bell'], Board: ['Todo', 'Done'], Todo: ['A1', 'A2', 'A3'], Done: ['B1', 'B2', 'B3'] }
const LB = { App: 'App', Header: 'Header', Bell: 'Bell', Board: 'Board', Todo: 'Todo', Done: 'Done', A1: 'Card 1', A2: 'Card 2', A3: 'Card 3', B1: 'Card 4', B2: 'Card 5', B3: 'Card 6' }
const under = n => [n, ...(KIDS[n] || []).flatMap(under)], cards = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3']
const E = [
  { id: 'title', t: 'Card 2 sarlavhasi o‘zgardi', own: 'Board', plain: under('Board'), comp: ['Board', 'Todo', 'Done', 'A2'], vue: ['A2'], d: 'Vazifalar massivi `Board` da turadi. **React**: holat egasi va uning butun shoxi qayta ishlaydi. **Vue**: `task.title` ni faqat `Card 2` o‘qiydi — faqat u uyg‘onadi. Compiler bilan ham `filter()` yangi massiv qaytargani uchun ikkala ustun ishlaydi.' },
  { id: 'move', t: 'Card 1 “done” ga o‘tdi', own: 'Board', plain: under('Board'), comp: ['Board', 'Todo', 'Done', 'A1'], vue: ['Board', 'Todo', 'Done', 'A1'], d: 'Bu yerda farq yo‘q: ustunlarning tarkibi haqiqatan o‘zgardi, ikkalasi ham qayta chizilishi **kerak**. Karta esa bir ustundan yo‘qolib, ikkinchisida paydo bo‘ladi.' },
  { id: 'search', t: 'Qidiruvga harf yozildi', own: 'Board', plain: under('Board'), comp: ['Board', 'Todo', 'Done'], vue: ['Board', 'Todo', 'Done'], d: 'Har harfda ro‘yxat qayta filtrlanadi. Compiler’siz React’da oltita karta ham behuda ishlaydi — 6 ta bo‘lsa sezilmaydi, 600 ta bo‘lsa yozish “qotadi”.' },
  { id: 'bell', t: 'Yangi bildirishnoma', own: 'Bell', plain: ['Bell'], comp: ['Bell'], vue: ['Bell'], d: 'Holat eng pastda, o‘zi kerak bo‘lgan joyda turibdi. Shuning uchun **hech qanday sozlashsiz** ikkalasida ham bitta komponent ishladi. Eng arzon optimallashtirish — holatni pastga tushirish.' },
  { id: 'lang', t: 'Til almashdi (umumiy holat)', own: 'App', plain: under('App'), comp: ['App', 'Header', ...cards], vue: ['Header', ...cards], d: 'Til `App` dan `Context` / `provide` orqali tarqaladi va uni `Header` bilan kartalar o‘qiydi. O‘qimaydigan `Board` va ustunlarni React Compiler va Vue tegmay o‘tadi.' },
]
const comp = ref(false), cur = ref(null), hot = reactive({ r: [], v: [] }), cnt = reactive({ r: {}, v: {} })
let timers = []
const depth = n => (n === 'App' ? 0 : ['Header', 'Board'].includes(n) ? 1 : ['Bell', 'Todo', 'Done'].includes(n) ? 2 : 3)
function fire(e) {
  timers.forEach(clearTimeout); timers = []; cur.value = e; hot.r = []; hot.v = []
  for (const [k, l] of [['r', comp.value ? e.comp : e.plain], ['v', e.vue]]) {
    l.forEach(n => { cnt[k][n] = (cnt[k][n] || 0) + 1 })
    if (reduced()) hot[k] = l; else l.forEach(n => timers.push(setTimeout(() => { hot[k] = [...hot[k], n] }, 120 + depth(n) * 620)))
  }
  emit('finish')
}
onBeforeUnmount(() => timers.forEach(clearTimeout))
const AT = { App: [0, 0], Header: [-2.5, 1], Board: [1, 1], Bell: [-2.5, 2], Todo: [-.55, 2], Done: [2.55, 2], A1: [-1.65, 3], A2: [-.55, 3], A3: [.55, 3], B1: [1.65, 3], B2: [2.75, 3], B3: [3.85, 3] }
const items = computed(() => ['r', 'v'].flatMap((k, s) => { const ox = s ? 4.55 : -5.1, c = s ? 'green' : 'cyan', Y = d => (3 - d) * .62, Z = d => -2.7 + d * 1.75, o = [{ id: k + 't', s: 'ball', z: .01, p: [ox + .5, Y(0) + 1.35, Z(0)], sh: false, l: s ? 'Vue' : comp.value ? 'React + Compiler' : 'React', ls: now.value ? `${now.value[k]} ta ishladi` : `jami ${sum(k)}`, lc: 'on' }]
  for (const [n, [x, d]] of Object.entries(AT)) { const hot3 = hot[k].includes(n), own = cur.value && cur.value.own === n; o.push({ id: k + n, p: [ox + x, Y(d) + (hot3 ? .42 : 0), Z(d)], z: [n === 'Board' || n === 'App' ? 1.7 : d === 3 ? .92 : 1.35, .42, .95], c: hot3 ? 'amber' : c, g: hot3 ? .45 : 0, l: LB[n], ls: cnt[k][n] ? cnt[k][n] + '×' : own ? 'holat' : null, lc: hot3 ? 'on sm' : 'sm', la: .5, k: 4 }); for (const q of KIDS[n] || []) { const [x2, d2] = AT[q]; o.push({ id: k + n + q, s: 'link', p: [ox + x, Y(d) + .1, Z(d) + .4], b: [ox + x2, Y(d2) + .3, Z(d2) - .4], z: .035, c: hot[k].includes(q) ? 'amber' : 'gray', g: hot[k].includes(q) ? .4 : 0, sh: false }) } }
  return o }))
const clear = () => { cnt.r = {}; cnt.v = {}; hot.r = []; hot.v = []; cur.value = null }
const sum = k => Object.values(cnt[k]).reduce((a, b) => a + b, 0)
const now = computed(() => (cur.value ? { r: (comp.value ? cur.value.comp : cur.value.plain).length, v: cur.value.vue.length } : null))
const Tree = p => h('div', { class: ['wrr-n', { on: p.hot.includes(p.n), own: p.own === p.n, leaf: !KIDS[p.n] }] }, [h('span', [LB[p.n], p.cnt[p.n] ? h('em', p.cnt[p.n]) : null]), KIDS[p.n] ? h('div', { class: 'wrr-k' }, KIDS[p.n].map(c => h(Tree, { ...p, n: c, key: c }))) : null])
Tree.props = ['n', 'hot', 'cnt', 'own']
</script>
<template>
  <WidgetFrame title="Bitta o‘zgarish — nechta komponent ishlaydi?" intro="Hodisani tanlang. Yongan quti — shu komponentning funksiyasi qaytadan chaqirildi. Nuqtali hoshiya — holat shu komponentda saqlanadi." note="Qayta chaqirilish DOM ham o‘zgardi degani emas: React ham, Vue ham faqat farqni yozadi. Lekin har chaqiruv — protsessor vaqti.">
    <template #actions><button type="button" class="btn btn-sm" @click="clear">Tozalash</button></template>
    <div class="cd-p"><button v-for="e in E" :key="e.id" type="button" class="btn btn-sm" :class="{ 'btn-soft': cur === e }" @click="fire(e)">{{ e.t }}</button></div>
    <label class="wd-ch"><input v-model="comp" type="checkbox" @change="cur && fire(cur)" /> React Compiler yoqilgan</label>
    <Blocks3D :items="items" :h="430" :az="-.16" :el=".58" :floor=".7" :pad="{ x: 6, t: 26, b: 14 }" label="React va Vue komponent daraxtlari, 3D"><template #flat><div class="wrr">
      <section><h5>React{{ comp ? ' + Compiler' : '' }} <b v-if="now">{{ now.r }} ta</b><small>jami {{ sum('r') }}</small></h5><Tree n="App" :hot="hot.r" :cnt="cnt.r" :own="cur ? cur.own : ''" /></section>
      <section><h5>Vue <b v-if="now">{{ now.v }} ta</b><small>jami {{ sum('v') }}</small></h5><Tree n="App" :hot="hot.v" :cnt="cnt.v" :own="cur ? cur.own : ''" /></section>
    </div></template></Blocks3D>
    <p v-if="cur" class="wd-say" v-html="fmt(cur.d)"></p>
  </WidgetFrame>
</template>
