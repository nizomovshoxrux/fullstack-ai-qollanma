<script setup>
// Laboratoriya xaritasi: butun tizim bitta jonli sxemada. Panelni bosish — shu mavzudagi simulyatsiyalar.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Kino from '../sim/kino/Kino.vue'
import { TOPICS, ROADS, inTopic } from '../sim/topics.js'
import { SIMS } from '../sim/registry.js'
import { TINT } from '../sim/kino/world.js'
const props = defineProps({ topic: String })
const emit = defineEmits(['pick'])
const kn = ref(null), focus = computed(() => (props.topic ? new Set([props.topic]) : null))
const nodes = TOPICS.map(t => ({ ...t, sub: SIMS.filter(s => inTopic(t, s)).length + ' ta simulyatsiya' }))
const TRIPS = [['browser', 'net', 'api', 'cache'], ['browser', 'net', 'sec', 'api', 'db'], ['term', 'api', 'db'], ['api', 'queue', 'ai', 'db'], ['net', 'api', 'queue', 'ai']], COL = ['blue', 'coral', 'green', 'violet', 'amber', 'teal']
let timer = 0, i = 0
function trip() { const w = kn.value && kn.value.world(); if (w && w.on && !document.hidden) { const t = TRIPS[i % TRIPS.length], c = TINT[COL[i % COL.length]]; i++; t.slice(1).forEach((b, k) => setTimeout(() => w.comet(t[k], b, c), k * 1150)) } timer = setTimeout(trip, 2600) }
onMounted(() => { timer = setTimeout(trip, 900) }); onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <Kino ref="kn" class="lab-3d" :nodes="nodes" :links="ROADS" :focus="focus" :idle="!topic" :picked="topic || ''" @pick="id => emit('pick', id)" />
</template>
