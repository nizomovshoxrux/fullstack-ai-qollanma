<script setup>
// 3D buyumlar: sarlavhada ko‘rinib turganda sekin aylanadi, kartochkada (`still`) — faqat sichqoncha ustida
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { canGL } from '../sim/three/gl.js'
import { reduced } from '../sim/player.js'
const props = defineProps({ spec: Array, still: Boolean })
const cv = ref(null), on = ref(false), gl = canGL(); let io, mo, stop = null, mod, vis = false, key = '', card = null
const paint = () => { key = mod.themeKey(); mod.still(cv.value, props.spec) }
async function show(hover) { mod = mod || await import('../sim/three/thumbs.js'); if (!cv.value || !vis || stop) return; on.value = true; if (reduced() || (props.still && hover !== true)) return paint(); stop = mod.live(cv.value, props.spec, props.still ? 1 : 2) }
const hide = () => { if (stop) { stop(); stop = null } }, over = () => show(true)
const theme = () => requestAnimationFrame(() => { if (mod && on.value && !stop && key !== mod.themeKey()) paint() })
onMounted(() => {
  if (!gl) return; io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis ? show() : hide() }); io.observe(cv.value)
  mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
  if (props.still && (card = cv.value.closest('a'))) { card.addEventListener('pointerenter', over); card.addEventListener('pointerleave', hide) }
})
watch(() => props.spec, () => { hide(); vis && setTimeout(show, 60) })
onBeforeUnmount(() => { io && io.disconnect(); mo && mo.disconnect(); hide(); if (card) { card.removeEventListener('pointerenter', over); card.removeEventListener('pointerleave', hide) } })
</script>
<template><canvas v-if="gl" ref="cv" class="m3d" :class="{ on }" width="460" height="260" aria-hidden="true"></canvas></template>
