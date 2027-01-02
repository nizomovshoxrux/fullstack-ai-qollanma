<script setup>
// Vaqt yo‘li: voqealar 3D yo‘l bo‘ylab turadi, kamera joriy voqea bilan birga yuradi
import { computed } from 'vue'
import Blocks3D from '../three/Blocks3D.vue'
import { isNarrow } from '../player.js'
const props = defineProps({ scene: Object, v: Object, idx: Number, done: Boolean }), emit = defineEmits(['go']), S = props.scene, E = S.events, SX = S.sx || 2.7
const cur = computed(() => (props.idx < 0 ? 0 : props.idx)), few = isNarrow() ? 2.6 : 4.4 // boshida nechta bekat ko‘rinadi
const items = computed(() => { const o = [{ id: 'road', p: [(E.length - 1) * SX / 2, 0, 0], z: [(E.length - 1) * SX + 3.4, .16, 1.5], c: 'night' }]
  E.forEach((e, i) => { const on = i === props.idx, near = props.idx < 0 ? i <= few : Math.abs(i - cur.value) <= 2, up = i % 2, x = i * SX, z = up ? -1.75 : 1.75, h = (on ? 1.7 : 1.05) + (up ? .5 : 0), c = (S.cats[e.c] || ['', 'blue'])[1]; o.push({ id: 'd' + i, p: [x, .16, 0], z: [.5, .05, .1], c: 'amber', sh: false }, { id: 'l' + i, s: 'link', p: [x, .1, z * .42], b: [x, h, z], z: .045, c: on ? c : 'gray', sh: false }, { id: 'e' + i, p: [x, h, z], z: on ? [1.7, .66, .3] : [1.15, .42, .24], c, g: on ? .3 : 0, pick: true, k: 2.8, l: near ? e.t : null, ls: near ? e.w : null, lc: on ? 'on' : 'sm nx', la: 1, lo: on ? 1 : .86 }) })
  return o })
const focus = computed(() => { const i = cur.value, all = props.idx < 0; return () => ({ x0: Math.max(-1.2, (i - (all ? .6 : 1.7)) * SX), x1: Math.min((E.length - 1) * SX + 1.2, (i + (all ? few : 1.7)) * SX), y0: 0, y1: 2.9, z0: -2, z1: 2 }) })
</script>
<template>
  <div class="vt"><div class="vt-k"><span v-for="c in S.cats" :key="c[0]"><i :class="'c-' + c[1]"></i>{{ c[0] }}</span></div>
  <Blocks3D :items="items" :h="430" :az="-.32" :el=".42" :floor="false" :tor="false" :focus="focus" :span="E.length * SX * .62" :pad="{ x: 40, t: 54, b: idx < 0 ? 62 : 16 }" :step="idx" :label="S.title" @pick="id => emit('go', +String(id).slice(1))" /></div>
</template>
