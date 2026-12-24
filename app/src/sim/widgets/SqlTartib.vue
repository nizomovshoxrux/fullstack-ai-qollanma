<script setup>
// SQL so‘rovining mantiqiy bajarilish tartibi: qatorlar bosqichma-bosqich filtrlanadi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import SimControls from '../SimControls.vue'
import { usePlayer, fmt } from '../player.js'
import { highlight } from '../../lib/highlight.js'
const emit = defineEmits(['finish'])
const ROWS = [
  ['Sayt', 'done', 4], ['Mobil', 'todo', 6], ['Sayt', 'done', 3], ['API', 'done', 8], ['Mobil', 'done', 2], ['Sayt', 'doing', 5],
  ['API', 'done', 5], ['Dizayn', 'done', 1], ['Mobil', 'done', 7], ['Dizayn', 'done', 2], ['API', 'todo', 9], ['Sayt', 'done', 6],
].map(([p, s, h], i) => ({ id: i + 1, p, s, h }))
const COL = { Sayt: 'var(--blue)', Mobil: 'var(--v4)', API: 'var(--teal)', Dizayn: 'var(--amber)' }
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
  { id: 'from', t: 'FROM', d: 'Avval **jadval** olinadi — hamma 12 qator. SQL yozilish tartibida emas, mantiqiy tartibda bajariladi: `SELECT` birinchi yozilsa ham, deyarli oxirida ishlaydi.' },
  { id: 'where', t: 'WHERE', d: 'Har **qator** alohida tekshiriladi. Shu yerda `sum()` ishlatib bo‘lmaydi — guruhlar hali yo‘q.' },
  { id: 'group', t: 'GROUP BY', d: 'Qolgan qatorlar loyiha bo‘yicha **guruhlanadi**. Endi alohida qatorlar emas, guruhlar bilan ishlaymiz.' },
  { id: 'having', t: 'HAVING', d: '**Guruhlar** filtrlanadi: jami soati yetarli bo‘lmaganlari chiqib ketadi. `WHERE` — qatorlar, `HAVING` — guruhlar uchun.' },
  { id: 'select', t: 'SELECT', d: 'Endigina ustunlar hisoblanadi: `count(*)`, `sum(soat)`. Shuning uchun `jami` taxallusini `WHERE` da ishlatib bo‘lmaydi — u hali yo‘q edi.' },
  { id: 'order', t: 'ORDER BY', d: 'Natija saralanadi. Bu bosqichda taxallus (`jami`) allaqachon bor — ishlatish mumkin.' },
  { id: 'limit', t: 'LIMIT', d: 'Eng oxirida — faqat birinchi N qator. Shuning uchun `ORDER BY` siz `LIMIT` — tasodifiy qatorlar!' },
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
</script>
<template>
  <WidgetFrame title="SQL so‘rovi qaysi tartibda bajariladi" intro="So‘rovni o‘zgartiring va har bosqichda qatorlar bilan nima bo‘lishini ko‘ring.">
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
        <div v-if="!after('group')" class="sq-rows">
          <TransitionGroup name="sqr"><div v-for="r in ROWS" v-show="rowsShown.includes(r)" :key="r.id" class="sq-row" :style="{ '--c': COL[r.p] }"><b>{{ r.p }}</b><span>{{ r.s }}</span><i>{{ r.h }} s</i></div></TransitionGroup>
        </div>
        <div v-else class="sq-groups">
          <TransitionGroup name="sqg">
            <div v-for="g in groupsShown" :key="g.p" class="sq-g" :style="{ '--c': COL[g.p] }">
              <template v-if="after('select')"><b>{{ g.p }}</b><span>n = {{ g.n }}</span><strong>{{ g.h }} soat</strong></template>
              <template v-else><b>{{ g.p }}</b><em v-for="r in g.rows" :key="r.id">{{ r.h }}</em><span class="sq-sum">Σ {{ g.h }}</span></template>
            </div>
          </TransitionGroup>
          <p v-if="!groupsShown.length" class="sq-none">Birorta guruh qolmadi — bo‘sh natija.</p>
        </div>
        <p class="sq-cnt">{{ !after('group') ? rowsShown.length + ' qator' : groupsShown.length + (after('select') ? ' natija qatori' : ' guruh') }}</p>
      </div>
    </div>
  </WidgetFrame>
</template>
