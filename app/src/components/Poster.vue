<script setup>
// Kartochka rasmi: simulyatsiyada ishtirok etadigan qurilmalar va ular orasidagi kabel. 3D’siz — tayyor rasmlar va SVG.
import { computed } from 'vue'
import { surat, turi } from '../sim/dunyo/turlar.js'
const props = defineProps({ spec: Array, kind: String })
// [markaz x %, past chekka y %, eni %]
const POS = { 1: [[50, 92, 52]], 2: [[27, 82, 39], [74, 92, 39]], 3: [[19, 76, 31], [51, 95, 32], [82, 74, 31]] }
/* har bir rasm: kattaligi, bo‘yi/eni, sim kiradigan joylari — chapda va o‘ngda (rasm ichidagi ulush, qurilma devoridan sal ichkarida) */
const K = {
  telefon: [.58, 1.537, .23, .80, .80, .82], odam: [.66, .809, .34, .79, .66, .80], qulf: [.62, 1.302, .20, .78, .80, .74], javon: [.62, 1.526, .28, .85, .77, .85], globus: [.74, 1.208, .30, .86, .64, .86], protsessor: [.80, .968, .19, .75, .81, .72], laptop: [.98, .974, .18, .75, .81, .61], darvoza: [.94, .848, .12, .72, .87, .70],
  hujjat: [.78, 1.083, .31, .85, .87, .78], router: [1.02, .826, .24, .75, .88, .68], konveyer: [1.12, .522, .15, .60, .85, .52], konteyner: [1.06, .772, .17, .78, .82, .60], ai: [1.08, .524, .18, .62, .81, .56], hdd: [1, .672, .37, .70, .86, .62], server: [1.06, .713, .26, .63, .88, .52], xotira: [1, .657, .14, .67, .89, .61], quti: [.7, .984, .2, .75, .85, .7],
}
const items = computed(() => { const l = (props.spec && props.spec.length ? props.spec : ['box']).slice(0, 3); return l.map((x, i) => { const [n, c] = x.split(':'), [cx, by, w0] = POS[l.length][i], [k, r, lx, ly, rx, ry] = K[turi(n).k] || K.quti, w = w0 * k, at = (u, v) => [(cx + (u - .5) * w) * 4.6, by * 2.36 - (1 - v) * w * 4.6 * r]; return { src: surat(n, c), x: cx, y: by, w, l: at(lx, ly), r: at(rx, ry) } }) })
/* sim chap qurilmaning o‘ng devoridan o‘ng qurilmaning chap devoriga boradi */
const wires = computed(() => items.value.slice(1).map((b, i) => { const a = items.value[i], [x1, y1] = a.r, [x2, y2] = b.l, m = Math.max(30, Math.abs(x2 - x1) * .5), P = [x1, y1, x1 + m, y1 + 12, x2 - m, y2 + 15, x2, y2]; return `M${P.slice(0, 2).map(v => v.toFixed(1))}C${[2, 4, 6].map(q => P[q].toFixed(1) + ' ' + P[q + 1].toFixed(1)).join(' ')}` }))
</script>
<template>
  <span class="po" aria-hidden="true">
    <svg viewBox="0 0 460 236" fill="none" preserveAspectRatio="none"><g v-for="(d, i) in wires" :key="i"><path :d="d" class="po-s" /><path :d="d" class="po-w" /><path :d="d" class="po-h" /><path :d="d" class="po-p" pathLength="100" :style="{ '--i': i }" /></g></svg>
    <img v-for="(t, i) in items" :key="i" :src="t.src" alt="" loading="lazy" decoding="async" :style="{ left: t.x + '%', bottom: 100 - t.y + '%', width: t.w + '%', '--i': i }" />
  </span>
</template>
