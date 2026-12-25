<script setup>
// Laboratoriya xaritasi: butun tizim jonli 3D’da. Tugunni bosish — shu mavzudagi simulyatsiyalar.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Scene3D from '../sim/three/Scene3D.vue'
import { TOPICS, ROADS } from '../sim/topics.js'
const props = defineProps({ topic: String })
const emit = defineEmits(['pick', 'fail'])
const s3 = ref(null), speed = ref(1), focus = computed(() => (props.topic ? new Set([props.topic]) : null)), none = {}
let on = false, timers = []
const TRIPS = [['browser', 'net', 'api', 'cache'], ['browser', 'net', 'sec', 'api', 'db'], ['term', 'api'], ['api', 'queue', 'ai', 'db'], ['net', 'api', 'db'], ['api', 'net', 'browser']], COL = ['blue', 'coral', 'green', 'violet', 'amber', 'teal']
const ctx = { alive: () => on, speed }
async function trip(i) {
  while (on) {
    const t = TRIPS[i % TRIPS.length], c = COL[i % COL.length]
    for (let k = 0; k < t.length - 1; k++) { const st = s3.value && s3.value.stage(); if (!on) return; if (!st || !st.live || document.hidden) { await new Promise(r => timers.push(setTimeout(r, 900))); k--; continue } if ((await s3.value.fly(t[k], t[k + 1], c, ctx, { slow: 1.35 })) === false) return }
    await new Promise(r => timers.push(setTimeout(r, 700 + Math.random() * 900))); i += 2
  }
}
function ready() { if (on) return; on = true; trip(0); timers.push(setTimeout(() => trip(1), 1600)) }
onMounted(() => {}); onBeforeUnmount(() => { on = false; timers.forEach(clearTimeout) })
</script>
<template>
  <Scene3D ref="s3" class="lab-3d" :nodes="TOPICS" :links="ROADS" :chips="none" :marks="none" :focus="focus" :idle="true" clickable hint="Tugunni bosing yoki sudrab aylantiring" :opts="{ w: 17.5, d: 8.6, el: .62, max: 430 }" @ready="ready" @pick="id => emit('pick', id)" @fail="emit('fail')" />
</template>
