<script setup>
// Window funksiyalar: har qatorning “oynasi” va undan chiqadigan qiymat
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const R = [['Malika', 'frontend', 12], ['Aziz', 'frontend', 9], ['Sardor', 'frontend', 9], ['Bekzod', 'backend', 15], ['Nodira', 'backend', 11], ['Jasur', 'backend', 11], ['Olim', 'backend', 4]].map(([n, j, y]) => ({ n, j, y }))
const FN = { row_number: 'row_number()', rank: 'rank()', dense_rank: 'dense_rank()', lag: 'lag(yopilgan)', sum: 'sum(yopilgan)', share: 'yopilgan / sum(yopilgan)' }
const fn = ref('rank'), part = ref(true), ord = ref(true), rows = ref(false), sel = ref(2)
const needOrd = computed(() => ['row_number', 'rank', 'dense_rank', 'lag'].includes(fn.value))
const O = computed(() => fn.value !== 'share' && (needOrd.value || ord.value))
const list = computed(() => { const l = R.map((r, i) => ({ ...r, i })); return l.sort((a, b) => (part.value && a.j !== b.j ? (a.j < b.j ? 1 : -1) : 0) || (O.value || true ? b.y - a.y : 0) || a.i - b.i) })
// oyna: indekslar ro‘yxati va freym
const win = computed(() => list.value.map((r, k) => {
  const p = list.value.map((x, i) => i).filter(i => !part.value || list.value[i].j === r.j), at = p.indexOf(k), L = list.value
  let f = p
  if (fn.value === 'sum' && O.value) f = p.filter((i, q) => (rows.value ? q <= at : L[i].y >= r.y))
  if (fn.value === 'lag') f = at ? [p[at - 1]] : []
  if (['row_number', 'rank', 'dense_rank'].includes(fn.value)) f = p.slice(0, at + 1)
  const ys = f.map(i => L[i].y), S = ys.reduce((a, b) => a + b, 0)
  const v = { row_number: () => at + 1, rank: () => p.filter(i => L[i].y > r.y).length + 1, dense_rank: () => new Set(p.filter(i => L[i].y > r.y).map(i => L[i].y)).size + 1, lag: () => (at ? L[p[at - 1]].y : null), sum: () => S, share: () => Math.round(r.y / S * 100) + ' %' }[fn.value]()
  return { p, f, v, ys, S, at }
}))
const sql = computed(() => {
  const l = [part.value && 'PARTITION BY jamoa', O.value && 'ORDER BY yopilgan DESC', fn.value === 'sum' && O.value && rows.value && 'ROWS UNBOUNDED PRECEDING'].filter(Boolean), o = l.length ? `(\n    ${l.join('\n    ')}\n  )` : '()'
  return `SELECT ism, jamoa, yopilgan,\n  ${fn.value === 'share' ? `100.0 * yopilgan / sum(yopilgan) OVER ${o}` : `${FN[fn.value]} OVER ${o}`} AS natija\nFROM hodimlar;`
})
const say = computed(() => {
  const r = list.value[sel.value], w = win.value[sel.value], who = `**${r.n}**`, tie = list.value.filter((x, i) => w.p.includes(i) && x.y === r.y).length > 1, wh = part.value ? `\`${r.j}\` ichida` : 'hammaning orasida'
  switch (fn.value) {
    case 'row_number': return `${who} ${wh} ${w.v}-raqam.${tie ? ' Unga teng natijali odam ham bor, `row_number` esa baribir **har xil** raqam beradi. Qaysi biri oldin turishi tasodifiy, shuning uchun tartibga `id` ni ham qo‘shing.' : ''}`
    case 'rank': return `${who} ${wh} ${w.v}-o‘rin: undan ko‘p yopganlar ${w.v - 1} ta.${tie ? ' Teng natijalilar bir xil o‘rin oladi, keyin raqam **sakraydi**: 1, 2, 2, 4.' : ''}`
    case 'dense_rank': return `${who} ${wh} ${w.v}-o‘rin. \`dense_rank\` da teng natijadan keyin raqam **sakramaydi**: 1, 2, 2, 3. “Eng yaxshi uchta natija” kerak bo‘lsa, shuni oling.`
    case 'lag': return w.v === null ? `\`lag\` — oldingi qatordagi qiymat. ${who} birinchi turibdi, undan oldin hech kim yo‘q, shuning uchun natija \`NULL\`. Bo‘sh o‘rniga 0 kerak bo‘lsa: \`lag(yopilgan, 1, 0)\`.` : `\`lag\` — oldingi qatordagi qiymat. ${who} dan oldin **${w.v}** turibdi, farqi: ${r.y} − ${w.v} = ${r.y - w.v}. “O‘tgan oyga nisbatan qancha o‘zgardi” degan hisobot shunday qilinadi.`
    case 'sum': return !O.value ? `Tartib berilmagan, shuning uchun hammasi qo‘shiladi: ${w.ys.join(' + ')} = **${w.S}**. Har qatorda bir xil son.` : `${w.ys.join(' + ')} = **${w.S}**.${tie ? (rows.value ? ' `ROWS` yozilgan: aynan shu qatorgacha qo‘shiladi, teng natijalilar ham alohida.' : ' Diqqat: teng natijali qatorlar **birga** qo‘shiladi, shuning uchun ikkalasida bir xil summa chiqdi. Har qatorda alohida kerak bo‘lsa, `ROWS` ni yoqing.') : ''}`
    default: return `Ulush: ${who} yopgani jamidan qancha qismi. ${r.y} / ${w.S} = **${w.v}**. \`GROUP BY\` bilan buning uchun ikkita so‘rov kerak bo‘lardi.`
  }
})
// 3D: ustun balandligi — yopilgan vazifalar, shaffof quti — tanlangan qatorning oynasi
const items = computed(() => { const L = list.value, w = win.value[sel.value], X = i => (i - 3) * 1.4 + (part.value ? (L[i].j === L[0].j ? -.35 : .35) : 0), o = []
  L.forEach((q, i) => { const f = w.f.includes(i), p = w.p.includes(i), me = i === sel.value; o.push({ id: 'c' + q.n, p: [X(i), 0, 0], z: [1, q.y * .17, 1], c: me ? 'amber' : f ? 'blue' : p ? 'cyan' : 'gray', o: f || me ? 1 : p ? .75 : .4, fade: true, g: me ? .2 : 0, pick: true, k: 4, l: String(win.value[i].v ?? 'NULL'), lc: me ? 'on' : '', la: 1 }, { id: 'n' + q.n, p: [X(i), 0, .62], z: .01, o: 0, sh: false, k: 4, l: q.n, ls: String(q.y), lc: 'sm nx', la: 0 }) })
  if (w.f.length) { const a = Math.min(...w.f), b = Math.max(...w.f), h = Math.max(...w.f.map(i => L[i].y)) * .17 + .22; o.push({ id: 'win', p: [(X(a) + X(b)) / 2, 0, 0], z: [X(b) - X(a) + 1.24, h, 1.3], c: 'blue', o: .16, sh: false, k: 4 }) }
  if (part.value) [0, 1].forEach(q => { const I = L.map((x, i) => i).filter(i => (L[i].j === L[0].j) === !q); o.push({ id: 'pt' + q, p: [(X(I[0]) + X(I[I.length - 1])) / 2, 0, -.95], z: .01, o: 0, sh: false, l: L[I[0]].j, lc: 'mono sm', la: 1, ly: 2.6 }) }); return o })
const pick = id => { const i = list.value.findIndex(q => 'c' + q.n === id); if (i >= 0) sel.value = i }
watch([fn, part, ord, rows, sel], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Window funksiya: har qatorda guruh bo‘yicha hisob" intro="Oddiy `GROUP BY` hamma qatorni bittaga yig‘ib qo‘yadi. **Window funksiya** esa qatorlarni qoldiradi va har biriga qo‘shimcha son yozadi: o‘rni, oldingi qiymat, jami. Ustunlar — kim nechta vazifa yopgani. Bittasini bosing: ko‘k quti — shu sonni hisoblashda qaralgan qatorlar (“oyna”).">
    <div class="jn-tabs"><button v-for="(t, k) in FN" :key="k" type="button" :class="{ on: fn === k }" @click="fn = k"><code>{{ t }}</code></button></div>
    <div class="wd-c wwn-c"><label class="wd-ch"><input v-model="part" type="checkbox" /> <code>PARTITION BY jamoa</code></label><label v-if="fn === 'sum'" class="wd-ch"><input v-model="ord" type="checkbox" /> <code>ORDER BY</code></label><label v-if="fn === 'sum' && ord" class="wd-ch"><input v-model="rows" type="checkbox" /> <code>ROWS</code> freym</label></div>
    <Blocks3D :items="items" :h="340" :az="-.24" :el=".4" :floor=".5" :pad="{ x: 16, t: 30, b: 34 }" label="Qatorlar va oyna, 3D" @pick="pick" />
    <div class="wwn"><pre class="wst-c">{{ sql }}</pre>
      <table><thead><tr><th>ism</th><th>jamoa</th><th>yopilgan</th><th>natija</th></tr></thead><tbody><tr v-for="(r, i) in list" :key="r.n" :class="{ sel: i === sel, fr: win[sel].f.includes(i), pt: win[sel].p.includes(i), cut: part && i && list[i - 1].j !== r.j }" tabindex="0" @click="sel = i" @keydown.enter="sel = i"><td>{{ r.n }}</td><td>{{ r.j }}</td><td>{{ r.y }}</td><td><b>{{ win[i].v ?? 'NULL' }}</b></td></tr></tbody></table></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
