<script setup>
// Kartochka rasmi: 1–3 ta shisha plastina va ular orasidagi jonli kabel (CSS + SVG, WebGL’siz)
import { computed } from 'vue'
import Icon from './Icon.vue'
import { tint } from '../sim/tint.js'
import { TINT } from '../sim/kino/world.js'
const props = defineProps({ spec: Array, kind: String, bare: Boolean })
const POS = { 1: [[50, 47, 27]], 2: [[27, 50, 22], [73, 50, 22]], 3: [[18, 56, 18.5], [50, 42, 20.5], [82, 56, 18.5]] }
const items = computed(() => { const l = (props.spec && props.spec.length ? props.spec : ['box']).slice(0, 3); return l.map((x, i) => { const [n, c] = x.split(':'), [l0, t, w] = POS[l.length][i]; return { n, c: TINT[c || tint(n)] || TINT.blue, l: l0, t, w } }) })
const wires = computed(() => items.value.slice(1).map((b, i) => { const a = items.value[i], x1 = (a.l + a.w / 2) * 4.6, x2 = (b.l - b.w / 2) * 4.6, y1 = a.t * 2.36, y2 = b.t * 2.36, m = (x2 - x1) * .5; return { d: `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`, c: a.c } }))
</script>
<template>
  <span class="po" :class="['po-' + (kind || 'flow'), { bare }]" aria-hidden="true">
    <svg viewBox="0 0 460 236" fill="none">
      <g v-if="!bare" class="po-bg">
        <template v-if="kind === 'term' || kind === 'trace'"><rect v-for="i in 7" :key="i" :x="28 + (i % 3) * 16" :y="22 + i * 26" :width="90 + ((i * 97) % 210)" height="7" rx="3.5" /></template>
        <template v-else-if="kind === 'widget' || kind === 'design'"><path d="M60 208h340" /><circle :cx="230" cy="208" r="8" class="k" /><path v-for="i in 9" :key="i" :d="`M${60 + i * 34} 196v5`" /></template>
        <template v-else-if="kind === 'blocks' || kind === 'stack'"><path v-for="i in 4" :key="i" :d="`M230 ${92 + i * 30}l150 -42 -150 -42 -150 42z`" /></template>
        <template v-else-if="kind === 'time'"><path d="M30 200h400" /><path v-for="i in 12" :key="i" :d="`M${30 + i * 32} ${i % 3 ? 194 : 186}v${i % 3 ? 12 : 28}`" /></template>
        <template v-else-if="kind === 'choose'"><path d="M230 12v34M230 46C230 90 90 80 90 128M230 46C230 90 370 80 370 128M230 46v160" /></template>
        <template v-else><ellipse cx="230" cy="122" rx="196" ry="74" /><ellipse cx="230" cy="122" rx="150" ry="52" /></template>
      </g>
      <g v-for="(w, i) in wires" :key="i"><path :d="w.d" class="po-w" /><path :d="w.d" class="po-p" pathLength="100" :style="{ stroke: w.c, '--i': i }" /></g>
      <ellipse v-if="items.length === 1" cx="230" cy="112" rx="124" ry="60" class="po-p o" pathLength="100" :style="{ stroke: items[0].c }" />
    </svg>
    <i v-for="(t, i) in items" :key="i" class="po-t" :style="{ left: t.l + '%', top: t.t + '%', width: t.w + '%', '--c': t.c, '--i': i }"><Icon :name="t.n" size="52%" :stroke="1.6" /></i>
  </span>
</template>
