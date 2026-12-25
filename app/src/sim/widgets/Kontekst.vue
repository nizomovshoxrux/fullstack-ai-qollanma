<script setup>
// Kontekst oynasi: nima joy egallaydi, qachon siqiladi
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const CAP = 200
const KIND = {
  sys: ['Tizim ko‘rsatmasi va asboblar', 'var(--muted)'], md: ['CLAUDE.md', 'var(--v5)'], mcp: ['MCP asboblari', 'var(--v4)'],
  chat: ['Suhbat', 'var(--blue)'], file: ['O‘qilgan fayllar', 'var(--amber)'], log: ['Buyruq natijalari', 'var(--coral)'], sum: ['Xulosa', 'var(--v2)'],
}
const START = [{ k: 'sys', n: 14, l: 'tizim' }, { k: 'md', n: 4, l: 'CLAUDE.md' }]
const items = ref([...START, { k: 'chat', n: 1, l: 'savol' }])
const say = ref('Suhbat boshlandi. Hatto birinchi so‘rovda ham tizim ko‘rsatmasi, asboblar va CLAUDE.md joy oladi.')
let id = 1
const used = computed(() => items.value.reduce((a, x) => a + x.n, 0))
const pct = computed(() => used.value / CAP * 100)
const by = computed(() => { const o = {}; for (const x of items.value) o[x.k] = (o[x.k] || 0) + x.n; return Object.entries(o).map(([k, n]) => ({ k, n, t: KIND[k][0], c: KIND[k][1] })) })
const C3 = { sys: 'gray', md: 'cyan', mcp: 'violet', chat: 'blue', file: 'amber', log: 'coral', sum: 'green' }, blocks = computed(() => { const H = 4.6, o = [{ id: 'glass', p: [0, .1, 0], z: [3.3, H + .1, 2.4], c: 'body', o: .13, sh: false, rd: .06 }, { id: 'base', p: [0, 0, 0], z: [3.8, .12, 2.9], c: 'body2' }, { id: 'lim', p: [0, .12 + H * .92, 0], z: [3.42, .035, 2.52], c: 'coral', o: .8, l: 'siqish chegarasi', lc: 'bad sm', lx: 2.7, la: .5, sh: false }]; let y = .13
  items.value.forEach((x, i) => { const h = Math.max(.05, x.n / CAP * H); o.push({ id: 'i' + (x.id || 'b' + i), p: [0, y, 0], z: [2.9, h - .02, 2.0], c: C3[x.k], from: 3.4, k: 3, rd: .04, l: h > .2 ? `${x.l} · ${x.n}k` : null, la: .5, lc: 'inv sm', lz: 1.05 }); y += h }); return o })
function add(k, n, l, msg) {
  emit('finish')
  items.value.push({ k, n, l, id: ++id })
  say.value = msg
  if (used.value > CAP * .92) compact(true)
}
function compact(auto) {
  const keep = items.value.filter(x => ['sys', 'md', 'mcp'].includes(x.k))
  const last = items.value.filter(x => !['sys', 'md', 'mcp'].includes(x.k)).slice(-1)
  items.value = [...keep, { k: 'sum', n: 6, l: 'suhbat xulosasi', id: ++id }, ...last]
  say.value = auto ? '**Avtomatik siqildi** (compaction): eski xabarlar o‘rniga model yozgan xulosa qoldi. Nozik tafsilotlar yo‘qolishi mumkin — muhim narsani CLAUDE.md yoki reja fayliga yozing.' : '**/compact** — xulosa bilan davom. Nima saqlanishini aytish mumkin: `/compact API o‘zgarishlariga e’tibor ber`.'
  emit('finish')
}
const A = [
  ['chat', 2, 'savol-javob', '+ Savol-javob', 'Oddiy savol — arzon. Lekin butun tarix **har so‘rovda qayta yuboriladi**.'],
  ['file', 12, 'tasks.service.ts + 5 fayl', '+ 6 ta fayl o‘qish', 'Fayllar kontekstda qoladi. Kerakmas fayl o‘qilsa, u oxirigacha joy egallab turadi.'],
  ['log', 24, 'test logi', '+ Test logi (24k)', 'Uzun loglar — eng katta “isrof”. Faqat xatolarni ko‘rsatadigan buyruq bering: `pnpm test --reporter=dot`.'],
  ['mcp', 15, 'yana bir MCP server', '+ MCP server', 'Har MCP server asboblarining ta’rifi **har so‘rovda** joy oladi, hatto ishlatilmasa ham.'],
]
function sub() { items.value.push({ k: 'chat', n: 1, l: 'subagent xulosasi', id: ++id }); say.value = 'Subagent 70k tokenni **o‘z kontekstida** o‘qidi, bu yerga faqat 1k lik xulosa keldi.'; emit('finish') }
function clear() { items.value = [...START, { k: 'chat', n: 1, l: 'yangi savol', id: ++id }]; say.value = '**/clear** — toza boshlash. Yangi vazifa bo‘lsa, eski suhbatni sudrab yurgandan yaxshi.'; emit('finish') }
</script>
<template>
  <WidgetFrame title="Kontekst oynasi: agent xotirasi nimaga ketadi" :intro="`Taxminiy ${CAP}k tokenlik oyna. Harakat qiling va qaysi biri ko‘p joy olishini ko‘ring. To‘lib qolsa — agent eski narsalarni unuta boshlaydi yoki siqiladi.`" note="Raqamlar tipik, modelga va loyihaga qarab farq qiladi. Claude Code’da haqiqiy taqsimotni `/context` ko‘rsatadi.">
    <Blocks3D :items="blocks" :h="380" :az="-.5" :el=".32" :floor=".9" :pad="{ x: 60, t: 14, b: 10 }" label="Kontekst oynasi: qatlamlar to‘lib boradi, 3D" />
    <div class="kx-bar" role="img" :aria-label="`${Math.round(pct)}% to‘la`"><TransitionGroup name="kx"><i v-for="(x, i) in items" :key="x.id || 'b' + i" :style="{ width: x.n / CAP * 100 + '%', background: KIND[x.k][1] }" :title="`${x.l}: ${x.n}k`"></i></TransitionGroup><b class="kx-w" :style="{ left: '92%' }"></b></div>
    <div class="kx-n"><b :class="{ bad: pct > 80 }">{{ used }}k / {{ CAP }}k</b> · {{ Math.round(pct) }}%<span v-if="pct > 60"> · sifat pasayishi mumkin</span></div>
    <div class="kx-a">
      <button v-for="a in A" :key="a[2]" type="button" class="btn btn-soft btn-sm" @click="add(a[0], a[1], a[2], a[4])">{{ a[3] }}</button>
      <button type="button" class="btn btn-sm" @click="sub">Subagentga berish</button>
      <button type="button" class="btn btn-sm" @click="compact(false)">/compact</button>
      <button type="button" class="btn btn-sm" @click="clear">/clear</button>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <ul class="kx-l"><li v-for="b in by" :key="b.k"><i :style="{ background: b.c }"></i>{{ b.t }} <b>{{ b.n }}k</b></li></ul>
  </WidgetFrame>
</template>
