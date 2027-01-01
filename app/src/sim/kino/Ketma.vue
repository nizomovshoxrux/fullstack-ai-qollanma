<script setup>
/* Sxema ko‘rinishi: kim kimga, qaysi tartibda yozadi. Butun suhbat boshidan ko‘rinib turadi,
   o‘ynatilganda har chiziq o‘z navbatida chiziladi. Chiziqni bossangiz — o‘sha qadamga o‘tadi yoki xabar ichi ochiladi. */
import { ref, reactive, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../../components/Icon.vue'
import { bosh, surat } from '../dunyo/turlar.js'
import { reduced } from '../ekran.js'
const props = defineProps({ lanes: Array, steps: Array, msgs: Array, idx: Number, done: Boolean, past: Number, active: Number, marks: Object, color: Function })
const emit = defineEmits(['go', 'open', 'pick'])
const box = ref(null), W = ref(640), big = inject('simBig', null), canBig = !!big, isBig = computed(() => !!(big && big.value)), toggleBig = () => (big.value = !big.value)
const RH = 46, SH = 34, LEFT = 46
const lw = computed(() => Math.max(96, (W.value - LEFT - 10) / Math.max(1, props.lanes.length))), full = computed(() => LEFT + lw.value * props.lanes.length + 10)
const lx = id => LEFT + lw.value * (props.lanes.findIndex(l => l.id === id) + .5)
/** qatorlar: har qadam sarlavhasi va uning xabarlari */
const rows = computed(() => { const R = []; let y = 10; props.steps.forEach((s, si) => { const top = y; R.push({ h: 1, si, y, t: s.t }); y += SH; for (const m of props.msgs) if (m.si === si) { R.push({ m, si, y: y + RH * .62, n: m.n }); y += RH } if (!props.msgs.some(m => m.si === si)) y += 4; R[R.findIndex(r => r.h && r.si === si)].b = y - top; y += 8 }); R.H = y + 6; return R })
const state = r => (props.idx < 0 || props.done ? 'all' : r.n === props.active ? 'now' : r.n <= props.past ? (r.si === props.idx ? 'cur' : 'past') : 'next')
const geo = m => { const a = lx(m.f), b = lx(m.t), s = b > a ? 1 : -1, e = m.x ? a + (b - a) * .62 : b - s * 5; return { a: a + s * 5, b: e, s, self: m.f === m.t } }
let ro
const measure = () => { if (box.value) W.value = box.value.clientWidth }
/** ko‘rinib tursin: hozirgi qator sahna o‘rtasida */
watch(() => [props.idx, props.active, props.past], () => nextTick(() => { const el = box.value; if (!el) return; if (props.idx < 0) return el.scrollTo({ top: 0, behavior: 'auto' }); const r = rows.value.find(q => q.n === props.active) || [...rows.value].reverse().find(q => q.n && q.n <= props.past && q.si === props.idx) || rows.value.find(q => q.h && q.si === props.idx); if (!r) return; const x = r.m ? (lx(r.m.f) + lx(r.m.t)) / 2 : 0; el.scrollTo({ top: Math.max(0, r.y - el.clientHeight * .5), left: r.m && full.value > W.value ? Math.max(0, x - W.value / 2) : undefined, behavior: reduced() ? 'auto' : 'smooth' }) }))
onMounted(() => { measure(); ro = new ResizeObserver(measure); ro.observe(box.value) }); onBeforeUnmount(() => ro.disconnect())
const tap = m => (m.p && (props.idx < 0 || m.n <= props.past || props.done) ? emit('open', m) : emit('go', m.si))
</script>

<template>
  <div class="kt-o">
    <div ref="box" class="kt" :class="{ run: idx >= 0 && !done }">
      <div class="kt-in" :style="{ width: full + 'px' }">
        <div class="kt-h"><button v-for="l in lanes" :key="l.id" type="button" :class="marks && marks[l.id] ? 'm-' + marks[l.id] : ''" :style="{ left: lx(l.id) - lw / 2 + 'px', width: lw + 'px' }" @click="emit('pick', l.id)"><img :src="surat(l.icon, l.c)" alt="" draggable="false"><span><b>{{ bosh(l.label) }}</b><small v-if="l.sub">{{ bosh(l.sub) }}</small></span></button></div>
        <div class="kt-b" :style="{ height: rows.H + 'px' }">
          <i v-for="l in lanes" :key="l.id" class="kt-ll" :style="{ left: lx(l.id) + 'px' }"></i>
          <template v-for="(r, i) in rows" :key="i">
            <button v-if="r.h" type="button" class="kt-st" :class="{ on: r.si === idx && !done, past: idx >= 0 && (r.si < idx || done) }" :style="{ top: r.y + 'px', height: r.b + 'px' }" @click="emit('go', r.si)"><span><u>{{ r.si + 1 }}</u><em v-html="String(r.t).replace(/`([^`]*)`/g, '<code>$1</code>').replace(/\*\*/g, '')"></em></span></button>
            <button v-else type="button" class="kt-r" :class="[state(r), { x: r.m.x, self: geo(r.m).self, left: geo(r.m).s < 0 }]" :style="{ top: r.y + 'px', '--c': color(r.m.k), '--a': Math.min(geo(r.m).a, geo(r.m).b) + 'px', '--w': Math.abs(geo(r.m).b - geo(r.m).a) + 'px' }" :title="r.m.l" @click="tap(r.m)">
              <span class="kt-n">{{ r.m.at || r.m.n }}</span>
              <template v-if="geo(r.m).self"><svg class="kt-lp" :style="{ left: lx(r.m.f) + 'px' }" width="34" height="26" aria-hidden="true"><path d="M1 4h16a7 7 0 0 1 7 7v1a7 7 0 0 1-7 7H8" pathLength="1" /><path class="h" d="M2 19l9-5v10z" /></svg><span class="kt-l" :style="{ left: lx(r.m.f) + 34 + 'px', maxWidth: Math.max(110, full - lx(r.m.f) - 44) + 'px' }"><b>{{ r.m.l }}</b></span></template>
              <template v-else><i class="kt-a"></i><i class="kt-d"></i><span class="kt-l c" :style="{ left: (geo(r.m).a + geo(r.m).b) / 2 + 'px', maxWidth: Math.max(128, Math.abs(geo(r.m).b - geo(r.m).a) + 20) + 'px' }"><b>{{ r.m.l }}</b></span><span v-if="r.m.x" class="kt-x" :style="{ left: geo(r.m).b + 'px' }"><Icon name="x" :size="12" :stroke="3.4" /></span></template>
            </button>
          </template>
        </div>
      </div>
    </div>
    <div v-if="canBig" class="kn-ct"><button type="button" :title="isBig ? 'Kichraytirish (Esc)' : 'To‘liq ekran'" :aria-label="isBig ? 'Kichraytirish' : 'To‘liq ekran'" @click="toggleBig"><Icon :name="isBig ? 'shrink' : 'expand'" :size="16" /></button></div>
  </div>
</template>
