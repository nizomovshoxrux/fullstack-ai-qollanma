<script setup>
// Simulyatsiya kartochkasi: rasmida kabel jonlanadi, kartochka sichqonchaga qarab engashadi
import { ref } from 'vue'
import Icon from './Icon.vue'
import Poster from './Poster.vue'
import { KINDS, seen } from '../sim/registry.js'
import { THUMB } from '../sim/thumbs.js'
import { fmt, reduced } from '../sim/player.js'
const props = defineProps({ s: Object, where: String })
const el = ref(null)
function out() { el.value.style.setProperty('--rx', '0deg'); el.value.style.setProperty('--ry', '0deg') }
function move(e) { if (e.pointerType !== 'mouse' || reduced()) return; const r = el.value.getBoundingClientRect(); el.value.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg'); el.value.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 5 + 'deg') }
</script>
<template>
  <a ref="el" class="lab-card" :href="'#lab-' + s.id" @pointerleave="out" @pointermove="move">
    <span class="lab-th"><Poster :spec="THUMB[s.id] || [KINDS[s.kind][1]]" :kind="s.kind" /><span v-if="seen[s.id]" class="lab-ok"><Icon name="check" :size="13" :stroke="3" /> Ko‘rilgan</span></span>
    <span class="lab-tx"><span class="lab-k">{{ KINDS[s.kind][0] }}</span><b>{{ s.t }}</b><span class="lab-d" v-html="fmt(s.d)"></span><span class="lab-m">{{ where }} <Icon name="arrowR" :size="13" /></span></span>
  </a>
</template>
