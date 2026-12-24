<script setup>
// N+1: ro‘yxat uzunligi va tarmoq masofasi to‘rt usulda vaqtga qanday ta’sir qiladi
import { reactive, ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const v = reactive({ n: 50, rtt: 1, m: 'loop' })
const M = {
  loop: ['Sikl ichida so‘rov', 'const tasks = await prisma.task.findMany()\nfor (const t of tasks) {\n  t.owner = await prisma.user.findUnique({ where: { id: t.ownerId } })\n}'],
  all: ['Promise.all', 'const tasks = await prisma.task.findMany()\nawait Promise.all(tasks.map(async t => {\n  t.owner = await prisma.user.findUnique({ where: { id: t.ownerId } })\n}))'],
  inc: ['include', "const tasks = await prisma.task.findMany({\n  include: { owner: true },          // 2 ta so‘rov: tasks, users WHERE id IN (…)\n})"],
  join: ['join', "const tasks = await prisma.task.findMany({\n  relationLoadStrategy: 'join',      // 1 ta so‘rov\n  include: { owner: true },\n})"],
}
const POOL = 10, RT = [.3, 1, 5, 20], RN = { .3: 'bitta serverda', 1: 'bitta data-markazda', 5: 'qo‘shni zonada', 20: 'boshqa mamlakatda' }
function plan(m, n, rtt) { // har so‘rov: [boshlanish, davomiylik, yo‘lak]
  const one = rtt + .3, first = rtt + .4 + n * .004, q = [[0, first, 0]]
  if (m === 'loop') for (let i = 0; i < n; i++) q.push([first + i * one, one, 0])
  if (m === 'all') for (let i = 0; i < n; i++) q.push([first + Math.floor(i / POOL) * one, one, i % POOL])
  if (m === 'inc') q.push([first, rtt + .4 + n * .006, 0])
  if (m === 'join') q[0][1] = rtt + .6 + n * .012
  return { q, t: Math.max(...q.map(x => x[0] + x[1])), busy: q.reduce((a, x) => a + x[1], 0) }
}
const P = computed(() => Object.fromEntries(Object.keys(M).map(k => [k, plan(k, v.n, v.rtt)]))), p = computed(() => P.value[v.m])
const span = computed(() => Math.max(p.value.t, 4)), cur = ref(1), ms = x => (x >= 1000 ? (x / 1000).toFixed(1).replace('.', ',') + ' s' : x >= 10 ? Math.round(x) + ' ms' : x.toFixed(1).replace('.', ',') + ' ms')
const cap = m => Math.round(POOL * 1000 / P.value[m].busy)
let raf = 0
function play() { cancelAnimationFrame(raf); emit('finish'); if (reduced()) { cur.value = 1; return } const t0 = performance.now(), D = 600 + Math.min(2600, p.value.t * 5); const f = t => { cur.value = Math.min(1, Math.max(0, t - t0) / D); if (cur.value < 1) raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
watch(() => v.m, play); onBeforeUnmount(() => cancelAnimationFrame(raf))
const shown = computed(() => p.value.q.filter(x => x[0] <= cur.value * p.value.t))
const say = computed(() => ({
  loop: `**${v.n + 1} ta** so‘rov: bittasi ro‘yxat uchun, qolgani har vazifaning egasi uchun. Vaqtning deyarli hammasi baza ishiga emas, **yo‘lga** ketdi: ${v.n} × ${String(v.rtt).replace('.', ',')} ms. Mahalliy kompyuterda sezilmaydi — shuning uchun production’gacha yetib boradi.`,
  all: `Tezroq ko‘rinadi, lekin so‘rovlar soni o‘sha **${v.n + 1} ta**. Endi bitta foydalanuvchi havzadagi ${POOL} ta ulanishning hammasini band qildi — boshqalar navbatda kutadi.`,
  inc: 'Prisma id’larni yig‘ib, ikkinchi so‘rovni **bitta** `WHERE id IN (…)` bilan yubordi. Ro‘yxat 10 baravar uzaysa ham so‘rov soni 2 ta bo‘lib qoladi.',
  join: 'Bitta borib-kelish: baza hammasini o‘zi birlashtirib qaytardi. Masofa katta bo‘lganda eng foydali usul.',
}[v.m]))
</script>
<template>
  <WidgetFrame title="N+1: bitta ro‘yxat, nechta so‘rov?" intro="Vazifalar ro‘yxati va har birining egasi kerak. Ro‘yxatni uzaytiring, bazani uzoqlashtiring va usullarni solishtiring." note="Vaqtlar model bo‘yicha: bitta so‘rovning o‘zi ~0,3 ms, qolgani — tarmoq. Havza (pool) — 10 ta ulanish.">
    <div class="jn-tabs"><button v-for="(m, k) in M" :key="k" type="button" :class="{ on: v.m === k }" @click="v.m = k">{{ m[0] }}<small>{{ P[k].q.length }} so‘rov · {{ ms(P[k].t) }}</small></button></div>
    <pre class="wst-c">{{ M[v.m][1] }}</pre>
    <div class="wd-c"><label><span>Vazifalar: <b>{{ v.n }}</b></span><input v-model.number="v.n" type="range" min="5" max="300" step="5" /></label><div class="wn1-r"><span>Baza: <b>{{ RN[v.rtt] }}</b></span><span class="ar-sg"><button v-for="r in RT" :key="r" type="button" :class="{ on: v.rtt === r }" @click="v.rtt = r">{{ String(r).replace('.', ',') }} ms</button></span></div></div>
    <div class="wn1-k"><div><b>{{ shown.length }}</b><span>so‘rov ketdi</span></div><div :class="{ bad: p.t > 200 }"><b>{{ ms(p.t * cur) }}</b><span>javobgacha</span></div><div :class="{ bad: cap(v.m) < 200 }"><b>{{ cap(v.m) }}/s</b><span>shu havza ko‘taradigan yuklama</span></div></div>
    <svg class="wn1" :viewBox="`0 0 600 ${v.m === 'all' ? 92 : 40}`" preserveAspectRatio="none" role="img" aria-label="So‘rovlar vaqt o‘qida"><rect v-for="(x, i) in shown" :key="i" :x="x[0] / span * 600" :y="6 + x[2] * 8.4" :width="Math.max(.8, x[1] / span * 600 - .7)" :height="v.m === 'all' ? 7 : 28" :class="{ f: !i }" rx="1" /></svg>
    <div class="cd-p"><button type="button" class="btn btn-sm" @click="play"><Icon name="play" :size="14" /> Qayta o‘ynatish</button></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
