<script setup>
// Sarlavhadagi kichik 3D buyum: ko‘rinib turganda sekin aylanadi
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { THUMB } from '../thumbs.js'
import { canGL } from './gl.js'
import { reduced } from '../player.js'
const props = defineProps({ id: String })
const cv = ref(null), on = ref(false), gl = canGL(); let io, stop = null, mod
onMounted(() => { if (!gl) return; io = new IntersectionObserver(async ([e]) => { if (e.isIntersecting) { mod = mod || await import('./thumbs.js'); if (!cv.value || stop) return; on.value = true; if (reduced()) return mod.still(cv.value, THUMB[props.id]); stop = mod.live(cv.value, THUMB[props.id], 2) } else if (stop) { stop(); stop = null } }); io.observe(cv.value) })
onBeforeUnmount(() => { io && io.disconnect(); stop && stop() })
</script>
<template><canvas v-if="gl && THUMB[id]" ref="cv" class="s3-m" :class="{ on }" width="460" height="260" aria-hidden="true"></canvas></template>
