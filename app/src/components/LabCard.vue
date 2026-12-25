<script setup>
// Simulyatsiya kartochkasi: 3D rasmcha, sichqoncha ostida sekin aylanadi va kartochka engashadi
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'
import { KINDS, seen } from '../sim/registry.js'
import { THUMB } from '../sim/thumbs.js'
import { canGL } from '../sim/three/gl.js'
import { fmt, reduced } from '../sim/player.js'
const props = defineProps({ s: Object, where: String })
const el = ref(null), cv = ref(null), has = ref(false), spec = THUMB[props.s.id], gl = canGL()
let io, off = null, mod, mo, key = ''
const paint = async () => { mod = mod || await import('../sim/three/thumbs.js'); if (!cv.value) return; key = mod.themeKey(); mod.still(cv.value, spec); has.value = true }
// navbat: bir kadrda bitta rasmcha — sahifa surilishi qotib qolmasin
const q = (paint.q = window.__thq = window.__thq || [])
const run = () => { const f = q.shift(); if (f) Promise.resolve(f()).finally(() => requestAnimationFrame(run)); else window.__thr = 0 }
const ask = () => { q.push(paint); if (!window.__thr) { window.__thr = 1; requestAnimationFrame(run) } }
function over() { if (!has.value || reduced() || !mod || off) return; off = mod.live(cv.value, spec) }
function out() { if (off) { off(); off = null } el.value.style.setProperty('--rx', '0deg'); el.value.style.setProperty('--ry', '0deg') }
function move(e) { if (e.pointerType !== 'mouse' || reduced()) return; const r = el.value.getBoundingClientRect(); el.value.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 9 + 'deg'); el.value.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 7 + 'deg') }
const theme = () => requestAnimationFrame(() => { if (mod && has.value && key !== mod.themeKey()) ask() })
onMounted(() => { if (!gl) return; io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); ask() } }, { rootMargin: '300px 0px' }); io.observe(el.value); mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }) })
onBeforeUnmount(() => { io && io.disconnect(); mo && mo.disconnect(); off && off() })
</script>
<template>
  <a ref="el" class="lab-card" :href="'#lab-' + s.id" @pointerenter="over" @pointerleave="out" @pointermove="move" @focus="over" @blur="out">
    <span class="lab-th" :class="{ on: has }"><canvas v-if="gl" ref="cv" width="460" height="260" aria-hidden="true"></canvas><Icon v-if="!has" :name="KINDS[s.kind][1]" :size="30" /><span v-if="seen[s.id]" class="lab-ok"><Icon name="check" :size="13" :stroke="3" /> Ko‘rilgan</span></span>
    <span class="lab-tx"><span class="lab-k">{{ KINDS[s.kind][0] }}</span><b>{{ s.t }}</b><span class="lab-d" v-html="fmt(s.d)"></span><span class="lab-m">{{ where }} <Icon name="arrowR" :size="13" /></span></span>
  </a>
</template>
