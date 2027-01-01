<script setup>
/* Qatlamlar — stoykadagi bloklar. Ishlayotgan blok javondan oldinga suriladi, xabar o‘ng tomondagi kabel bo‘ylab
   blokdan blokka yuradi. Yozuvlar oddiy HTML: har doim tiniq. Blokni bosish — o‘sha qadam. */
import { ref, computed, watch, inject, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../../components/Icon.vue'
import { COLORS, reduced } from '../player.js'
import { bosh, surat } from '../dunyo/turlar.js'
const props = defineProps({ scene: Object, v: Object, idx: Number, done: Boolean }), emit = defineEmits(['go']), S = props.scene
const host = ref(null), W = ref(700), pk = ref(null), ry = ref(0), rx = ref(0), big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value)
const L = computed(() => props.v.layers || S.layers), n = computed(() => L.value.length), nr = computed(() => W.value < 480), st = computed(() => (props.idx >= 0 && !props.done ? props.v.steps[props.idx] : null)), on = computed(() => (st.value ? [].concat(st.value.on || []) : []))
const U = computed(() => (isBig.value ? 84 : n.value > 6 ? 58 : n.value > 4 ? 66 : 76)), G = 10, TOP = 56, H = computed(() => TOP + n.value * (U.value + G) + 8 + (props.idx < 0 ? 62 : 26))
const Y = id => { const i = L.value.findIndex(l => l.id === id); return i < 0 ? (id === 'top' ? TOP - 15 : TOP + n.value * (U.value + G) + 4) : TOP + i * (U.value + G) + U.value / 2 }
const upto = k => { const m = {}; for (let i = 0; i <= Math.min(props.idx, props.v.steps.length - 1); i++) Object.assign(m, props.v.steps[i][k] || {}); return m }, marks = computed(() => upto('x')), chips = computed(() => upto('s2'))
const cls = l => [{ on: on.value.includes(l.id), dim: on.value.length && !on.value.includes(l.id), hit: pk.value && pk.value.at === l.id }, marks.value[l.id] ? 'm-' + marks.value[l.id] : '']
const last = i => { let p = null; for (let k = 0; k <= i; k++) for (const g of props.v.steps[k].go || []) p = g; return p ? { to: p[1], from: p[0], at: p[1], c: p[2], l: p[3] } : null }
function jump(i) { pk.value = i < 0 ? null : last(i) }
async function enter(i, ctx) {
  const s = props.v.steps[i]; if (!(await ctx.sleep(reduced() ? 40 : 500))) return
  for (const g of s.go || []) { if (!pk.value || pk.value.to !== g[0]) { pk.value = { to: g[0], from: g[0], at: '', c: g[2], l: g[3] }; if (!(await ctx.sleep(520))) return } pk.value = { to: g[1], from: g[0], at: '', c: g[2], l: g[3], mv: 1 }; if (!(await ctx.sleep(1150))) return; pk.value = { ...pk.value, at: g[1], mv: 0 }; if (!(await ctx.sleep(620))) return }
  if (!(s.go || []).length) await ctx.sleep(500)
}
watch(() => props.v, () => { pk.value = null }); defineExpose({ enter, jump })
const pick = id => { const i = props.v.steps.findIndex(s => [].concat(s.on || []).includes(id)); if (i >= 0) emit('go', i) }
const trail = computed(() => { const p = pk.value; if (!p) return null; const a = Y(p.from), b = Y(p.to); return { top: Math.min(a, b) + 'px', height: Math.abs(b - a) + 'px', '--c': COLORS[p.c] || COLORS.amber } })
const mv = e => { if (e.pointerType !== 'mouse' || nr.value) return; const r = host.value.getBoundingClientRect(); ry.value = ((e.clientX - r.left) / r.width - .5) * 5; rx.value = (.5 - (e.clientY - r.top) / r.height) * 3 }, lv = () => (rx.value = ry.value = 0)
let ro; onMounted(() => { const f = () => host.value && (W.value = host.value.clientWidth); f(); ro = new ResizeObserver(f); ro.observe(host.value) }); onBeforeUnmount(() => ro.disconnect())
</script>
<template>
  <div ref="host" class="jv" :class="{ nr, idle: idx < 0 }" :style="{ minHeight: H + 'px', '--u': U + 'px', '--rx': rx + 'deg', '--ry': ry + 'deg' }" @pointermove="mv" @pointerleave="lv">
    <div class="jv-r" :style="{ height: TOP + n * (U + G) + 12 + 'px' }">
      <i class="jv-s l"></i><i class="jv-s r"></i>
      <button v-for="(l, i) in L" :key="l.id" type="button" class="jv-u" :class="cls(l)" :style="{ top: TOP + i * (U + G) + 'px', '--c': COLORS[l.c] || COLORS.blue }" @click="pick(l.id)">
        <span class="jv-i"><img v-if="l.m" :src="surat(l.m, l.c)" alt="" draggable="false"><em v-else>{{ i + 1 }}</em></span>
        <span class="jv-t"><b>{{ bosh(l.l) }}</b><small v-if="chips[l.id] || l.s" :key="chips[l.id] || l.s" :class="{ ch: chips[l.id] }">{{ bosh(chips[l.id] || l.s) }}</small></span>
        <span class="jv-g" aria-hidden="true"><i></i><i></i><i></i></span><span class="jv-h" aria-hidden="true"></span>
      </button>
      <div class="jv-c" aria-hidden="true"><i v-for="l in L" :key="l.id" :style="{ top: Y(l.id) + 'px' }" :class="{ on: pk && pk.at === l.id }"></i><u v-if="trail" :style="trail" :class="{ mv: pk && pk.mv }"></u></div>
      <div v-if="pk" class="jv-p" :class="{ bad: pk.c === 'coral', mv: pk.mv }" :style="{ top: Y(pk.to) + 'px', '--c': COLORS[pk.c] || COLORS.amber }"><i></i><b v-if="pk.l">{{ pk.l }}</b></div>
    </div>
    <div v-if="canBig" class="kn-ct"><button type="button" :title="isBig ? 'Kichraytirish (Esc)' : 'To‘liq ekran'" :aria-label="isBig ? 'Kichraytirish' : 'To‘liq ekran'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="16" /></button></div>
  </div>
</template>
