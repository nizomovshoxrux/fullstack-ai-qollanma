<script setup>
// Simulyatsiya matni: bir necha xatboshi, yorliqli qatorlar va notanish atamalarga bosiladigan izoh
import { computed, inject, onMounted } from 'vue'
import { rich } from './player.js'
import { simById } from './registry.js'
import { loadGlossary, markHtml } from '../lib/terms.js'
const props = defineProps({ s: String })
const sid = inject('simId', () => '')
onMounted(loadGlossary)
const html = computed(() => { const e = simById(sid()); return markHtml(rich(props.s), e ? e.vol : 1) })
</script>
<template><div v-if="s" class="stx" v-html="html"></div></template>
