<script setup>
// Aylanadigan 3D kartochkalar: oldida buyum va savol, orqasida javob
import { ref, reactive, computed, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Icon from '../components/Icon.vue'
import Mini from './three/Mini.vue'
import { canGL } from './three/gl.js'
import { fmt, reduced } from './player.js'
const props = defineProps({ scene: Object }), emit = defineEmits(['finish']), S = props.scene, sid = inject('simId', () => ''), open = reactive({}), cv = {}, gl = canGL(), root = ref(null), n = computed(() => Object.values(open).filter(Boolean).length)
let mod, io, stop = null, mo, key = ''
const flip = i => { open[i] = !open[i]; if (n.value === S.cards.length) emit('finish') }, all = () => { const v = n.value < S.cards.length; S.cards.forEach((_, i) => setTimeout(() => { open[i] = v }, i * 110)); if (v) emit('finish') }
async function paint() { mod = mod || await import('./three/thumbs.js'); key = mod.themeKey(); for (let i = 0; i < S.cards.length; i++) { if (cv[i]) mod.still(cv[i], [S.cards[i].m]); await new Promise(r => requestAnimationFrame(r)) } }
const over = i => { if (mod && cv[i] && !reduced()) { stop && stop(); stop = mod.live(cv[i], [S.cards[i].m]) } }, out = () => { stop && stop(); stop = null }
onMounted(() => { if (!gl) return; io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); nextTick(paint) } }, { rootMargin: '200px' }); io.observe(root.value); mo = new MutationObserver(() => requestAnimationFrame(() => { if (mod && key !== mod.themeKey()) paint() })); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }) })
onBeforeUnmount(() => { io && io.disconnect(); mo && mo.disconnect(); out() })
</script>
<template>
  <div ref="root" class="sim crd">
    <header class="sim-h"><Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon name="layers" :size="13" /> Kartochkalar</span><b>{{ S.title }}</b></div><div class="wd-act"><button type="button" class="btn btn-sm" @click="all">{{ n < S.cards.length ? 'Hammasini ochish' : 'Yopish' }}</button></div></header>
    <p class="wd-intro" v-html="fmt(S.intro)"></p>
    <div class="crd-g" :style="{ '--n': S.cols || 3 }"><button v-for="(c, i) in S.cards" :key="i" type="button" class="crd-c" :class="{ on: open[i] }" :aria-expanded="!!open[i]" @click="flip(i)" @pointerenter="over(i)" @pointerleave="out">
      <span class="crd-in"><span class="crd-f"><canvas v-if="gl" :ref="e => (cv[i] = e)" width="460" height="260" aria-hidden="true"></canvas><b v-html="fmt(c.t)"></b><small v-if="c.s" v-html="fmt(c.s)"></small></span><span class="crd-k" :aria-hidden="!open[i]"><b v-html="fmt(c.a || c.t)"></b><span v-html="fmt(c.d)"></span></span></span></button></div>
    <p v-if="S.note" class="wd-note" v-html="fmt(S.note)"></p>
  </div>
</template>
