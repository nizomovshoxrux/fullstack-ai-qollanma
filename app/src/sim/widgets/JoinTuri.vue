<script setup>
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const users = [{ id: 1, n: 'Ali' }, { id: 2, n: 'Malika' }, { id: 3, n: 'Bekzod' }, { id: 4, n: 'Nodira' }]
const tasks = [{ id: 'A', t: 'Login', u: 1 }, { id: 'B', t: 'Deploy', u: 1 }, { id: 'C', t: 'Testlar', u: 2 }, { id: 'D', t: 'Egasiz vazifa', u: null }]
const J = {
  inner: ['INNER JOIN', '**INNER JOIN** — faqat jufti borlar. Vazifasi yo‘q odam ham, egasi yo‘q vazifa ham natijaga tushmaydi.'],
  left: ['LEFT JOIN', '**LEFT JOIN** — chapdagi jadvaldan hammasi. Vazifasi yo‘q odam ham chiqadi, faqat vazifa ustuni bo‘sh (`NULL`). Vazifasi yo‘qlarni topish uchun: `WHERE t.id IS NULL`.'],
  right: ['RIGHT JOIN', '**RIGHT JOIN** — o‘ngdagi jadvaldan hammasi. Kam ishlatiladi: jadvallar o‘rnini almashtirib, `LEFT` yozish tushunarliroq.'],
  full: ['FULL OUTER JOIN', '**FULL JOIN** — ikkala tomondan hammasi, jufti bo‘lmasa bo‘sh joy. Ikki ro‘yxatni solishtirishda kerak.'],
}
const type = ref('left')
const hover = ref(null)
const pairs = computed(() => tasks.filter(t => t.u != null).map(t => ({ u: t.u, t: t.id })))
const rows = computed(() => {
  const r = pairs.value.map(p => ({ u: users.find(x => x.id === p.u), t: tasks.find(x => x.id === p.t) }))
  if (type.value === 'left' || type.value === 'full') for (const u of users) if (!pairs.value.some(p => p.u === u.id)) r.push({ u, t: null })
  if (type.value === 'right' || type.value === 'full') for (const t of tasks) if (t.u == null) r.push({ u: null, t })
  return r.sort((a, b) => (a.u ? a.u.id : 99) - (b.u ? b.u.id : 99))
})
// 3D: orqada ikki jadval va mosliklar, oldinda — natija
const slim = isNarrow(), TX = slim ? 2.05 : 3.5, TW = slim ? 1.85 : 2.3, RZ = slim ? .92 : .56, RD = slim ? .74 : .46, Y = i => (3 - i) * (slim ? .62 : .52), rk = r => (r.u ? r.u.id : 'x') + (r.t ? r.t.id : 'x')
const items = computed(() => { const o = [], h = hover.value, hu = h && h.u && h.u.id, ht = h && h.t && h.t.id
  users.forEach((u, i) => { const on = inRes('u', u.id); o.push({ id: 'u' + u.id, p: [-TX, Y(i), -1.6], z: [TW, slim ? .54 : .44, .3], c: on ? 'blue' : 'gray', o: on ? 1 : .35, g: hu === u.id ? .4 : 0, pick: true, l: `${u.id} · ${u.n}`, lc: on ? 'inv' : 'bare', la: .5, lz: .2 }) })
  tasks.forEach((t, i) => { const on = inRes('t', t.id); o.push({ id: 't' + t.id, p: [TX, Y(i), -1.6], z: [TW, slim ? .54 : .44, .3], c: on ? 'teal' : 'gray', o: on ? 1 : .35, g: ht === t.id ? .4 : 0, pick: true, l: slim ? `${t.u ?? '—'} · ${t.t.split(' ')[0]}` : `${t.u ?? 'NULL'} · ${t.t}`, lc: on ? 'inv' : 'bare', la: .5, lz: .2 }) })
  o.push({ id: 'hu', p: [-TX, slim ? 2.5 : 2.12, -1.6], z: .01, o: 0, l: 'users', lc: 'mono sm', la: 1, sh: false }, { id: 'ht', p: [TX, slim ? 2.5 : 2.12, -1.6], z: .01, o: 0, l: 'tasks', lc: 'mono sm', la: 1, sh: false })
  pairs.value.forEach(p => { const on = ht === p.t; o.push({ id: 'l' + p.t, s: 'link', p: [TW / 2 - TX, Y(users.findIndex(u => u.id === p.u)) + .22, -1.6], b: [TX - TW / 2, Y(tasks.findIndex(t => t.id === p.t)) + .22, -1.6], z: on ? .06 : .03, c: 'violet', g: on ? .8 : .25, sh: false }) })
  rows.value.forEach((r, i) => { const z = -.35 + i * RZ, k = rk(r), on = h && rk(h) === k, y = on ? .16 : 0; o.push({ id: 'a' + k, p: [-1.02, y, z], z: [1.98, .2, RD], c: r.u ? 'blue' : 'coral', o: r.u ? 1 : .55, from: 1.4, pick: true, fade: true, g: on ? .3 : 0, l: r.u ? r.u.n : 'NULL', lc: 'inv', la: .5, ly: .1 }, { id: 'b' + k, p: [1.02, y, z], z: [1.98, .2, RD], c: r.t ? 'teal' : 'coral', o: r.t ? 1 : .55, from: 1.4, pick: true, fade: true, g: on ? .3 : 0, l: r.t ? r.t.t : 'NULL', lc: 'inv', la: .5, ly: .1 }) }); return o })
function pick(id) { const k = id.slice(1), f = id[0] === 'u' ? r => r.u && String(r.u.id) === k : id[0] === 't' ? r => r.t && r.t.id === k : r => rk(r) === k, r = rows.value.find(f); hover.value = r && hover.value && rk(hover.value) === rk(r) ? null : r || null }
watch(type, () => (hover.value = null))
watch(type, () => emit('finish'))
const inRes = (side, id) => rows.value.some(r => r[side] && r[side].id === id)
</script>
<template>
  <WidgetFrame title="JOIN: ikki jadvalni birlashtirish" intro="Odamlar bir jadvalda, vazifalar boshqasida. `JOIN` ularni birlashtiradi: iplar — kimning qaysi vazifasi borligi (`users.id = tasks.user_id`), oldinda — chiqqan natija. Turini almashtiring va kim ro‘yxatdan tushib qolishini ko‘ring.">
    <div class="jn-tabs"><button v-for="(v, k) in J" :key="k" type="button" :class="{ on: k === type }" @click="type = k">{{ v[0] }}</button></div>
    <Blocks3D :el2=".8" :items="items" :h="slim ? 430 : 400" :az="slim ? -.08 : -.2" :el="slim ? .64 : .44" :tor="false" :floor=".5" :pad="{ x: 18, t: 34, b: 14 }" label="Ikki jadval va JOIN natijasi" @pick="pick" />
    <p class="wd-say" v-html="fmt(J[type][1])"></p>
    <div class="jn-res">
      <h5>Natija: {{ rows.length }} qator</h5>
      <table><thead><tr><th>users.name</th><th>tasks.title</th></tr></thead>
        <TransitionGroup tag="tbody" name="sqr"><tr v-for="r in rows" :key="(r.u ? r.u.id : 'x') + (r.t ? r.t.id : 'x')" @mouseenter="hover = r" @mouseleave="hover = null"><td>{{ r.u ? r.u.n : '' }}<em v-if="!r.u">NULL</em></td><td>{{ r.t ? r.t.t : '' }}<em v-if="!r.t">NULL</em></td></tr></TransitionGroup></table>
      <p class="wd-hint" v-html="fmt('Ali ikki marta chiqdi, chunki ikkita vazifasi bor. Ya’ni `JOIN` dan keyin qatorlar **ko‘payishi** mumkin, sanashda shuni yodda tuting.')"></p>
    </div>
  </WidgetFrame>
</template>
