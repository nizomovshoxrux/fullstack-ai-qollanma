<script setup>
// N+1: ro‘yxat uzunligi va tarmoq masofasi to‘rt usulda vaqtga qanday ta’sir qiladi
import { reactive, ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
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
// 3D: gorizontal — vaqt, chuqurlik — ulanishlar. Ko‘p so‘rov bo‘lsa, bitta kub bir nechtasini bildiradi
const W = 9.6, X = t => t / span.value * W - W / 2, per = computed(() => (v.m === 'loop' ? Math.ceil(v.n / 60) : v.m === 'all' ? Math.ceil(v.n / 100) : 1))
const items = computed(() => { const o = [], all = v.m === 'all', q = p.value.q, t = cur.value * p.value.t, k = per.value, Z = l => (all ? (l - 4.5) * .34 : 0), dp = all ? .27 : 1.1
  o.push({ id: 'lane', p: [0, 0, 0], z: [W + .4, .06, all ? 3.7 : 1.5], c: 'body' })
  const put = (id, x, n) => { const w = Math.max(.05, x[1] / span.value * W); if (x[0] <= t) o.push({ id, p: [X(x[0]) + w / 2, .06, Z(x[2])], z: [Math.max(.04, w - .035), id === 'q0' ? .75 : .42, dp], c: id === 'q0' ? 'blue' : v.m === 'inc' ? 'teal' : 'coral', from: 1.1, k: 6, ...(id === 'q0' ? { l: 'ro‘yxat', lc: 'on', la: 1 } : v.m === 'inc' ? { l: 'hamma egalar', lc: 'ok', la: 1 } : {}) }) }
  put('q0', q[0], 1); if (all) { const rows = Math.ceil((q.length - 1) / 10), rk = Math.ceil(rows / 12); for (let r = 0; r < rows; r += rk) for (let l = 0; l < 10; l++) { const a = q[1 + r * 10 + l]; if (a) put(`r${r / rk}-${l}`, [a[0], a[1] * Math.min(rk, rows - r), a[2]], rk) } } else for (let i = 1, n = 0; i < q.length; i += k, n++) { const e = q[Math.min(q.length - 1, i + k - 1)]; put('q' + (n + 1), [q[i][0], e[0] + e[1] - q[i][0], 0], k) }
  o.push({ id: 'db', s: 'model', m: 'database', p: [W / 2 + 1, 0, -.4], z: .85, c: 'amber', l: 'baza', lc: 'sm', la: 0 }, { id: 'api', s: 'model', m: 'server', p: [-W / 2 - 1, 0, -.4], z: .85, c: 'teal', l: 'API', lc: 'sm', la: 0 }, { id: 'fin', s: 'model', m: 'flag', p: [X(Math.max(t, .01)), .06, all ? 2.1 : 1.05], z: .5, c: p.value.t > 200 ? 'coral' : 'green', l: ms(t), lc: p.value.t > 200 ? 'bad' : 'ok', la: 0, snap: true }); return o })
const say = computed(() => ({
  loop: `**${v.n + 1} ta** so‘rov ketdi: bittasi ro‘yxat uchun, qolgani har vazifaning egasi uchun. Vaqtning deyarli hammasi bazaning ishiga emas, **yo‘lga** ketdi: ${v.n} × ${String(v.rtt).replace('.', ',')} ms. O‘z kompyuteringizda baza yonida, shuning uchun sezilmaydi va haqiqiy serverga chiqib ketadi.`,
  all: `Hammasini birdan yubordik, shuning uchun tezroq ko‘rinadi. Lekin so‘rovlar soni o‘sha **${v.n + 1} ta**. Bitta odam bazadagi ${POOL} ta ulanishning hammasini band qildi, boshqalar kutib qoldi.`,
  inc: 'Prisma hamma egalarning raqamini yig‘ib, ularni **bitta** so‘rovda oldi: `WHERE id IN (…)`. Ro‘yxat 10 baravar uzaysa ham, so‘rovlar 2 taligicha qoladi.',
  join: 'Bitta so‘rov: vazifa va egasini bazaning o‘zi birlashtirib qaytardi. Baza uzoqda bo‘lsa, eng foydalisi shu.',
}[v.m]))
</script>
<template>
  <WidgetFrame title="N+1: bitta ro‘yxat, nechta so‘rov?" intro="Ro‘yxatda har vazifaning yonida egasining ismi ham ko‘rinsin. Eng oson yozilgan kod buning uchun **har vazifaga alohida so‘rov** yuboradi: 1 ta ro‘yxat + N ta ega. Shuning uchun nomi N+1. Ro‘yxatni uzaytiring, bazani uzoqlashtiring va usullarni solishtiring." note="Vaqtlar taxminiy: so‘rovning o‘zi 0,3 ms, qolgani — bazagacha borib kelish. Dastur bir vaqtda 10 ta ulanish ishlatadi.">
    <div class="jn-tabs"><button v-for="(m, k) in M" :key="k" type="button" :class="{ on: v.m === k }" @click="v.m = k">{{ m[0] }}<small>{{ P[k].q.length }} so‘rov · {{ ms(P[k].t) }}</small></button></div>
    <pre class="wst-c">{{ M[v.m][1] }}</pre>
    <div class="wd-c"><label><span>Vazifalar: <b>{{ v.n }}</b></span><input v-model.number="v.n" type="range" min="5" max="300" step="5" /></label><div class="wn1-r"><span>Baza: <b>{{ RN[v.rtt] }}</b></span><span class="ar-sg"><button v-for="r in RT" :key="r" type="button" :class="{ on: v.rtt === r }" @click="v.rtt = r">{{ String(r).replace('.', ',') }} ms</button></span></div></div>
    <div class="wn1-k"><div><b>{{ shown.length }}</b><span>so‘rov ketdi</span></div><div :class="{ bad: p.t > 200 }"><b>{{ ms(p.t * cur) }}</b><span>javobgacha</span></div><div :class="{ bad: cap(v.m) < 200 }"><b>{{ cap(v.m) }}/s</b><span>soniyada shuncha odamga ulguradi</span></div></div>
    <Blocks3D :items="items" :h="300" :az="-.28" :el=".5" :floor=".5" :pad="{ x: 16, t: 28, b: 24 }" label="So‘rovlar vaqt o‘qida" />
    <div class="cd-p"><button type="button" class="btn btn-sm" @click="play"><Icon name="play" :size="14" /> Qayta o‘ynatish</button><span v-if="per > 1" class="wd-hint ds-mid">Bitta kub — {{ per }} ta so‘rov</span></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
