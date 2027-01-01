<script setup>
// Kartochka rasmi: simulyatsiyada ishtirok etadigan qurilmalar va ular orasidagi kabel. 3D’siz — tayyor rasmlar va SVG.
import { computed } from 'vue'
import { rasm, turi } from '../sim/dunyo/turlar.js'
const props = defineProps({ spec: Array, kind: String })
// [markaz x %, past chekka y %, eni %]
const POS = { 1: [[50, 92, 52]], 2: [[27, 82, 39], [74, 92, 39]], 3: [[19, 76, 31], [51, 95, 32], [82, 74, 31]] }, K = { telefon: .58, odam: .66, qulf: .62, javon: .62, globus: .74, protsessor: .80, laptop: .98, darvoza: .94, hujjat: .78, router: 1.02, konveyer: 1.12, konteyner: 1.06, ai: 1.08, hdd: 1, server: 1.06, xotira: 1 }
const items = computed(() => { const l = (props.spec && props.spec.length ? props.spec : ['box']).slice(0, 3); return l.map((x, i) => { const n = x.split(':')[0], t = turi(n), [cx, by, w] = POS[l.length][i]; return { src: rasm(n), x: cx, y: by, w: w * (K[t.k] || 1), evil: t.v === 'evil' } }) })
const wires = computed(() => items.value.slice(1).map((b, i) => { const a = items.value[i], x1 = a.x * 4.6 + a.w * 1.5, y1 = a.y * 2.36 - 34, x2 = b.x * 4.6 - b.w * 1.5, y2 = b.y * 2.36 - 34, m = Math.max(26, (x2 - x1) * .7); return `M${x1} ${y1}C${x1 + m} ${y1 + 16} ${x2 - m} ${y2 + 16} ${x2} ${y2}` }))
</script>
<template>
  <span class="po" aria-hidden="true">
    <svg viewBox="0 0 460 236" fill="none" preserveAspectRatio="none"><g v-for="(d, i) in wires" :key="i"><path :d="d" class="po-s" /><path :d="d" class="po-w" /><path :d="d" class="po-p" pathLength="100" :style="{ '--i': i }" /></g></svg>
    <img v-for="(t, i) in items" :key="i" :src="t.src" alt="" loading="lazy" decoding="async" :class="{ evil: t.evil }" :style="{ left: t.x + '%', bottom: 100 - t.y + '%', width: t.w + '%', '--i': i }" />
  </span>
</template>
