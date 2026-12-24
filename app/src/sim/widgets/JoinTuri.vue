<script setup>
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const users = [{ id: 1, n: 'Ali' }, { id: 2, n: 'Malika' }, { id: 3, n: 'Bekzod' }, { id: 4, n: 'Nodira' }]
const tasks = [{ id: 'A', t: 'Login', u: 1 }, { id: 'B', t: 'Deploy', u: 1 }, { id: 'C', t: 'Testlar', u: 2 }, { id: 'D', t: 'Egasiz vazifa', u: null }]
const J = {
  inner: ['INNER JOIN', 'Faqat **juftligi bor** qatorlar. Vazifasi yo‘q odam ham, egasi yo‘q vazifa ham chiqmaydi.'],
  left: ['LEFT JOIN', 'Chap jadvaldan **hammasi**. Juftligi bo‘lmasa — o‘ng ustunlar `NULL`. “Vazifasi yo‘q odamlar” shu bilan topiladi: `WHERE t.id IS NULL`.'],
  right: ['RIGHT JOIN', 'O‘ng jadvaldan hammasi. Amalda kam ishlatiladi — jadvallar o‘rnini almashtirib `LEFT` yozish o‘qishga osonroq.'],
  full: ['FULL OUTER JOIN', 'Ikkala tomondan hammasi. Ikki manbani solishtirishda (masalan, migratsiya tekshiruvi) foydali.'],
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
const H = 40
const uy = id => users.findIndex(u => u.id === id) * H + 20
const ty = id => tasks.findIndex(t => t.id === id) * H + 20
watch(type, () => emit('finish'))
const inRes = (side, id) => rows.value.some(r => r[side] && r[side].id === id)
</script>
<template>
  <WidgetFrame title="JOIN: qaysi qatorlar natijaga tushadi" intro="JOIN turini tanlang. Chiziq — `users.id = tasks.user_id` mosligi. Qatorni ustiga olib boring.">
    <div class="jn-tabs"><button v-for="(v, k) in J" :key="k" type="button" :class="{ on: k === type }" @click="type = k">{{ v[0] }}</button></div>
    <div class="jn">
      <div class="jn-t"><h5>users</h5>
        <div v-for="u in users" :key="u.id" class="jn-r" :class="{ out: !inRes('u', u.id), hl: hover && hover.u && hover.u.id === u.id }"><i>{{ u.id }}</i>{{ u.n }}</div></div>
      <svg class="jn-s" :viewBox="`0 0 100 ${users.length * H}`" preserveAspectRatio="none" aria-hidden="true">
        <path v-for="p in pairs" :key="p.t" :d="`M0,${uy(p.u)} C40,${uy(p.u)} 60,${ty(p.t)} 100,${ty(p.t)}`" class="jn-l" :class="{ hl: hover && hover.t && hover.t.id === p.t }" />
      </svg>
      <div class="jn-t"><h5>tasks</h5>
        <div v-for="t in tasks" :key="t.id" class="jn-r" :class="{ out: !inRes('t', t.id), hl: hover && hover.t && hover.t.id === t.id }"><i>{{ t.u ?? 'NULL' }}</i>{{ t.t }}</div></div>
    </div>
    <p class="wd-say" v-html="fmt(J[type][1])"></p>
    <div class="jn-res">
      <h5>Natija: {{ rows.length }} qator</h5>
      <table><thead><tr><th>users.name</th><th>tasks.title</th></tr></thead>
        <TransitionGroup tag="tbody" name="sqr"><tr v-for="r in rows" :key="(r.u ? r.u.id : 'x') + (r.t ? r.t.id : 'x')" @mouseenter="hover = r" @mouseleave="hover = null"><td>{{ r.u ? r.u.n : '' }}<em v-if="!r.u">NULL</em></td><td>{{ r.t ? r.t.t : '' }}<em v-if="!r.t">NULL</em></td></tr></TransitionGroup></table>
      <p class="wd-hint" v-html="fmt('Ali ikki marta chiqadi — ikkita vazifasi bor. JOIN qatorlarni **ko‘paytirishi** mumkin: `count(*)` da buni unutmang.')"></p>
    </div>
  </WidgetFrame>
</template>
