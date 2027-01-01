<script setup>
/* Sarlavha panelidagi qurilma: har tomning o‘z buyumi bor. Sichqoncha yurganda sal siljiydi. */
import { ref, onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({ vol: { type: Number, default: 1 } })
const SRC = { 0: 'noutbuk', 1: 'noutbuk', 2: 'server', 3: 'disk', 4: 'karta', 5: 'konveyer', 6: 'javon', 7: 'qulf' }, el = ref(null)
const src = './obj/' + (SRC[props.vol] || 'server') + '.webp'
let host; const mv = e => { const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.value?.style.setProperty('--hx', (-x * 22).toFixed(1) + 'px'); el.value?.style.setProperty('--hy', (-y * 14).toFixed(1) + 'px') }
onMounted(() => { host = el.value.closest('header, section') || el.value.parentElement; host.addEventListener('pointermove', mv) })
onBeforeUnmount(() => host?.removeEventListener('pointermove', mv))
</script>
<template><div ref="el" class="hob" aria-hidden="true"><img :src="src" alt="" decoding="async"></div></template>
