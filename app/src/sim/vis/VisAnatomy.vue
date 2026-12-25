<script setup>
// Kod yoki matnning anatomiyasi: qismlar qalin 3D tugmalardek, tanlangani ko‘tariladi
import { computed } from 'vue'
import { COLORS } from '../player.js'
const props = defineProps({ scene: Object, v: Object, idx: Number, done: Boolean }), emit = defineEmits(['go']), S = props.scene
const on = computed(() => (props.idx >= 0 && !props.done ? [].concat(props.v.steps[props.idx].on || []) : [])), P = S.parts, rows = computed(() => props.v.rows || S.rows)
const go = id => { const i = props.v.steps.findIndex(s => [].concat(s.on || []).includes(id)); if (i >= 0) emit('go', i) }
</script>
<template>
  <div class="va" :class="{ any: on.length, st: idx < 0 }"><div class="va-p">
    <div v-for="(r, i) in rows" :key="i" class="va-r"><template v-for="(x, j) in r" :key="j"><span v-if="typeof x === 'string'" class="va-x">{{ x }}</span><button v-else type="button" class="va-b" :class="{ on: on.includes(x[1]) }" :style="{ '--c': COLORS[P[x[1]].c || 'blue'] }" @click="go(x[1])"><span>{{ x[0] }}</span><small v-if="x[2] !== 0 && (S.names !== false)">{{ x[2] || P[x[1]].t }}</small></button></template></div>
  </div></div>
</template>
