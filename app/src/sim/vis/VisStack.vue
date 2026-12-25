<script setup>
// Qatlamlar 3D’da: tanlangani oldinga chiqadi, so‘rov (shar) qatlamlar orasidan o‘tadi. Qatlamni bosish — o‘sha qadam.
import { ref, computed, watch } from 'vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, reduced, isNarrow } from '../player.js'
const props = defineProps({ scene: Object, v: Object, idx: Number, done: Boolean }), emit = defineEmits(['go']), S = props.scene, tor = isNarrow() // tor ekranda izoh faqat tanlangan qatlamda va nomi bilan bir qatorda
const L = computed(() => props.v.layers || S.layers), n = computed(() => L.value.length), pk = ref(null), st = computed(() => (props.idx >= 0 && !props.done ? props.v.steps[props.idx] : null)), gap = computed(() => (n.value > 6 && !tor ? .92 : 1.12))
const Y = id => { const i = L.value.findIndex(l => l.id === id); return i < 0 ? (id === 'top' ? n.value * gap.value - .15 : -.55) : (n.value - 1 - i) * gap.value }
const marks = computed(() => { const m = {}; for (let i = 0; i <= Math.min(props.idx, props.v.steps.length - 1); i++) Object.assign(m, props.v.steps[i].x || {}); return m })
const chips = computed(() => { const m = {}; for (let i = 0; i <= Math.min(props.idx, props.v.steps.length - 1); i++) Object.assign(m, props.v.steps[i].s2 || {}); return m })
const items = computed(() => { const o = [], on = st.value ? [].concat(st.value.on || []) : []
  L.value.forEach((l, i) => { const y = Y(l.id), a = on.includes(l.id), mk = marks.value[l.id], ch = chips.value[l.id], ls = ch || l.s, sig = !tor || ((a || ch) && (l.l + ls).length < 38), c = mk === 'bad' ? 'coral' : mk === 'ok' ? 'green' : mk === 'off' ? 'gray' : l.c || 'blue', dim = on.length && !a, dx = a ? -.55 : 0, dz = a ? .75 : 0
    o.push({ id: l.id, p: [dx, y, dz], z: [6.4, .36, 3.1], c: dim && !mk ? 'body2' : c, g: a ? .16 : 0, o: mk === 'off' ? .4 : 1, pick: true, k: 2.6, fade: true, l: l.l, ls: sig ? ls : null, stay: true, la: .5, lx: -.4, lz: 1.65, lc: (mk === 'bad' ? 'bad' : mk === 'ok' ? 'ok' : a ? 'on' : '') + (tor || n.value > 6 ? ' row' : '') })
    if (l.m) o.push({ id: l.id + '-m', s: 'model', m: l.m, p: [2.45 + dx, y + .36, dz + .95], z: .56, c, o: dim ? .55 : 1, k: 2.6 }); void i })
  // tepadan kirib-chiqadigan so‘rov yorlig‘i ham kadrga sig‘sin
  if (props.v.steps.some(q => (q.go || []).some(g => g[0] === 'top' || g[1] === 'top'))) o.push({ id: 'cap', s: 'ball', p: [-3.75, n.value * gap.value + .25, .4], z: .01, c: 'gray', o: .001, sh: false })
  if (pk.value) o.push({ id: 'pk', s: 'ball', p: [-3.75, pk.value.y, .4], z: .27, c: pk.value.c || 'amber', g: .5, k: 2.6, l: pk.value.l, lc: pk.value.c === 'coral' ? 'bad' : 'on', la: .5, lx: -.3, out: true })
  return o })
const last = i => { let p = null; for (let k = 0; k <= i; k++) for (const g of props.v.steps[k].go || []) p = g; return p ? { y: Y(p[1]) + .36, c: p[2], l: p[3] } : null }
function jump(i) { pk.value = i < 0 ? null : last(i) }
async function enter(i, ctx) { const s = props.v.steps[i]; if (!(await ctx.sleep(reduced() ? 40 : 700))) return; for (const g of s.go || []) { if (!pk.value) { pk.value = { y: Y(g[0]) + .36, c: g[2], l: g[3] }; if (!(await ctx.sleep(500))) return } pk.value = { y: Y(g[1]) + .36, c: g[2], l: g[3] }; if (!(await ctx.sleep(1500))) return } if (!(s.go || []).length) await ctx.sleep(500) }
watch(() => props.v, () => { pk.value = null })
defineExpose({ enter, jump })
const pick = id => { const i = props.v.steps.findIndex(s => [].concat(s.on || []).includes(String(id).replace(/-m$/, ''))); if (i >= 0) emit('go', i) }
const H = computed(() => Math.min(560, 190 + n.value * 56))
</script>
<template>
  <Blocks3D :items="items" :h="H" :az="-.5" :el=".36" :floor="false" :tor="false" :pad="{ x: 30, t: 22, b: idx < 0 ? 66 : 18 }" :label="S.title" @pick="pick"><template #flat><ol class="stp-f"><li v-for="l in L" :key="l.id" :class="{ on: st && [].concat(st.on || []).includes(l.id) }"><b>{{ l.l }}</b> <small>{{ l.s }}</small><span v-if="l.d" v-html="fmt(l.d)"></span></li></ol></template></Blocks3D>
</template>
