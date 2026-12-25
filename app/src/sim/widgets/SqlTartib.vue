<script setup>
// SQL so‘rovining mantiqiy bajarilish tartibi: qatorlar bosqichma-bosqich filtrlanadi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import SimControls from '../SimControls.vue'
import { usePlayer, fmt } from '../player.js'
import { highlight } from '../../lib/highlight.js'
const emit = defineEmits(['finish'])
const ROWS = [
  ['Sayt', 'done', 4], ['Mobil', 'todo', 6], ['Sayt', 'done', 3], ['API', 'done', 8], ['Mobil', 'done', 2], ['Sayt', 'doing', 5],
  ['API', 'done', 5], ['Dizayn', 'done', 1], ['Mobil', 'done', 7], ['Dizayn', 'done', 2], ['API', 'todo', 9], ['Sayt', 'done', 6],
].map(([p, s, h], i) => ({ id: i + 1, p, s, h }))
const COL = { Sayt: 'blue', Mobil: 'violet', API: 'teal', Dizayn: 'amber' }
const status = ref('done'), minH = ref(5), lim = ref(2)
const sql = computed(() => `SELECT loyiha, count(*) AS n, sum(soat) AS jami
FROM vazifalar
WHERE holat = '${status.value}'
GROUP BY loyiha
HAVING sum(soat) > ${minH.value}
ORDER BY jami DESC
LIMIT ${lim.value};`)
const LINE = { from: 2, where: 3, group: 4, having: 5, select: 1, order: 6, limit: 7 }
const STAGES = [
  { id: 'from', t: 'FROM', d: '**FROM** — qaysi jadvaldan. Avval hamma 12 qator olinadi. `SELECT` birinchi yozilsa ham, bajarilishda oxiriga yaqin turadi.' },
  { id: 'where', t: 'WHERE', d: '**WHERE** — qaysi qatorlar kerak. Har qator alohida tekshiriladi, mos kelmagani chiqib ketadi. Bu yerda `sum()` yozib bo‘lmaydi: hali guruhlar yo‘q.' },
  { id: 'group', t: 'GROUP BY', d: '**GROUP BY** — bir xillarini to‘plash. Qolgan qatorlar loyihasiga qarab guruhlarga yig‘ildi. Endi har guruhdan bitta qator chiqadi.' },
  { id: 'having', t: 'HAVING', d: '**HAVING** — qaysi guruhlar kerak. Jami soati kam guruhlar chiqib ketadi. Farqi: `WHERE` qatorlarni, `HAVING` guruhlarni tanlaydi.' },
  { id: 'select', t: 'SELECT', d: '**SELECT** — nimani ko‘rsatish. Endi har guruh uchun soni va yig‘indisi hisoblanadi. `jami` degan nom shu yerda paydo bo‘ladi, shuning uchun uni `WHERE` da ishlatib bo‘lmasdi.' },
  { id: 'order', t: 'ORDER BY', d: '**ORDER BY** — qaysi tartibda. Natija jami soat bo‘yicha saralandi. `jami` nomi endi bor, uni ishlatsa bo‘ladi.' },
  { id: 'limit', t: 'LIMIT', d: '**LIMIT** — nechtasi. Eng oxirida birinchi bir nechta qator qoladi. `ORDER BY` yozilmasa, qaysi qatorlar qolishi tasodifiy bo‘ladi.' },
]
const stage = ref(-1)
const { idx, playing, speed, done, atEnd, play, next, prev, goTo, reset } = usePlayer({
  total: () => STAGES.length,
  jump: i => { stage.value = i },
  async enter(i, ctx) { stage.value = i; await ctx.sleep(900) },
  dwell: i => 1500 + STAGES[i].d.length * 22,
})
watch(done, d => d && emit('finish'))
watch([status, minH, lim], () => { if (idx.value >= 0) goTo(STAGES.length - 1) })
const kept = computed(() => ROWS.filter(r => r.s === status.value))
const groups = computed(() => {
  const g = new Map()
  for (const r of kept.value) g.set(r.p, [...(g.get(r.p) || []), r])
  return [...g].map(([p, rows]) => ({ p, rows, n: rows.length, h: rows.reduce((a, r) => a + r.h, 0) }))
})
const cur = computed(() => (stage.value >= 0 ? STAGES[stage.value].id : null))
const after = id => stage.value >= STAGES.findIndex(s => s.id === id)
const rowsShown = computed(() => (after('where') ? kept.value : ROWS))
const groupsShown = computed(() => {
  let g = groups.value
  if (after('having')) g = g.filter(x => x.h > minH.value)
  if (after('order')) g = [...g].sort((a, b) => b.h - a.h)
  if (after('limit')) g = g.slice(0, lim.value)
  return g
})
const lines = computed(() => highlight(sql.value, 'sql').split('\n'))
// 3D: har kub — bitta qator (balandligi — soat). GROUP BY da kublar loyiha minorasiga uchadi
const items = computed(() => { const o = []
  if (!after('group')) { ROWS.forEach((r, k) => { const on = rowsShown.value.includes(r); o.push({ id: 'r' + r.id, p: [(k % 4 - 1.5) * 1.5, 0, (Math.floor(k / 4) - 1) * 1.4], z: on ? [1.15, .12 + r.h * .13, .85] : [1.15, .05, .85], c: on ? COL[r.p] : 'gray', o: on ? 1 : .35, fade: true, k: 4, ...(on ? { l: r.p, ls: `${r.s} · ${r.h}`, lc: 'nx', la: 1 } : {}) }) }); return o }
  const G = groupsShown.value, sel = after('select'), X = i => (i - (G.length - 1) / 2) * 1.9
  G.forEach((g, i) => { let y = 0; g.rows.forEach((r, k) => { const h = r.h * .17; o.push({ id: 'r' + r.id, p: [X(i), y, 0], z: [1.25, h - (sel ? 0 : .04), 1.25], c: COL[g.p], k: 3.4 }); y += h })
    o.push({ id: 'g' + g.p, p: [X(i), y, 0], z: .01, o: 0, sh: false, l: g.p, ls: sel ? `n = ${g.n} · jami ${g.h}` : g.rows.map(r => r.h).join(' + '), lc: cur.value === 'limit' || cur.value === 'order' ? 'on' : '', la: 1, k: 3.4 })
    if (after('order')) o.push({ id: 'o' + g.p, p: [X(i), 0, 1.05], z: .01, o: 0, sh: false, l: `${i + 1}-o‘rin`, lc: 'sm', la: 0, k: 3.4 }) })
  if (after('having') && cur.value === 'having') o.push({ id: 'cut', p: [0, minH.value * .17, 0], z: [Math.max(2, G.length) * 1.9 + .6, .02, 1.9], c: 'coral', o: .4, sh: false, l: `> ${minH.value}`, lc: 'bad', la: 1, lx: -Math.max(2, G.length) * .95 }); return o })
</script>
<template>
  <WidgetFrame title="SQL so‘rovi qaysi tartibda bajariladi" intro="Biz so‘rovni `SELECT` dan boshlab yozamiz, baza esa uni **boshqa tartibda** bajaradi. Qiymatlarni o‘zgartiring va har bosqichda qaysi qatorlar qolganini ko‘ring.">
    <div class="sq">
      <div class="sq-l">
        <div class="code tr-hl sq-code"><pre><code><span v-for="(l, i) in lines" :key="i" class="tr-l" :class="{ on: cur && LINE[cur] === i + 1 }"><span v-html="l"></span></span></code></pre></div>
        <div class="wd-c">
          <label>holat <select v-model="status"><option>done</option><option>todo</option><option>doing</option></select></label>
          <label>HAVING jami &gt; <b>{{ minH }}</b><input v-model.number="minH" type="range" min="0" max="20" /></label>
          <label>LIMIT <b>{{ lim }}</b><input v-model.number="lim" type="range" min="1" max="4" /></label>
        </div>
        <div class="sq-say" aria-live="polite">
          <p v-if="stage < 0">12 ta vazifa. Savol: <b>har loyihada qancha vaqt sarflangan</b> — faqat bajarilganlar, eng ko‘pidan.</p>
          <template v-else><h4>{{ stage + 1 }}. {{ STAGES[stage].t }}</h4><p v-html="fmt(STAGES[stage].d)"></p></template>
        </div>
        <SimControls :playing="playing" :done="done" :idx="idx" :at-end="atEnd" :speed="speed" @play="play" @next="next" @prev="prev" @reset="reset" @speed="v => (speed = v)" />
      </div>
      <div class="sq-r">
        <ol class="sq-st"><li v-for="(s, i) in STAGES" :key="s.id" :class="{ on: i === stage, past: i < stage }"><button type="button" @click="goTo(i)">{{ s.t }}</button></li></ol>
        <Blocks3D :items="items" :h="360" :az="-.34" :el=".5" :floor=".6" :pad="{ x: 16, t: 42, b: 24 }" label="Qatorlar va guruhlar, 3D" />
        <p v-if="after('group') && !groupsShown.length" class="sq-none">Birorta guruh qolmadi — bo‘sh natija.</p>
        <p class="sq-cnt">{{ !after('group') ? rowsShown.length + ' qator' : groupsShown.length + (after('select') ? ' natija qatori' : ' guruh') }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
