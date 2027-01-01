<script setup>
import Txt from './Txt.vue'
// Qadamli 3D ssenariylar uchun umumiy qobiq: sarlavha, variantlar, matn paneli, savol, boshqaruv.
// Ko‘rinish turi — scene.kind: stack (qatlamlar), time (vaqt yo‘li), anatomy (qismlar), blocks (istalgan 3D chizma).
import { ref, reactive, computed, watch, nextTick, inject, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import Mini from './Mini.vue'
import VisStack from './vis/VisStack.vue'
import VisTime from './vis/VisTime.vue'
import VisAnatomy from './vis/VisAnatomy.vue'
import VisBlocks from './vis/VisBlocks.vue'
import { usePlayer, fmt, reduced, plain, readMs } from './player.js'
import { pref } from './three/gl.js'
const props = defineProps({ scene: Object }), emit = defineEmits(['finish']), S = props.scene, sid = inject('simId', () => '')
const VIS = { stack: VisStack, time: VisTime, anatomy: VisAnatomy, blocks: VisBlocks }, TAG = { stack: ['layersS', 'Qatlamlar'], time: ['clock', 'Vaqt yo‘li'], anatomy: ['code', 'Anatomiya'], blocks: ['cube', '3D model'] }[S.kind]
// qadamlar yozilmagan bo‘lsa, har element — bitta qadam
const auto = () => (S.kind === 'stack' ? S.layers.map(l => ({ t: l.l, d: l.d, on: [l.id] })) : S.kind === 'time' ? S.events.map((e, i) => ({ t: e.t, s: e.w, d: e.d, i })) : S.kind === 'anatomy' ? Object.entries(S.parts).map(([id, p]) => ({ t: p.t, d: p.d, on: [id] })) : [])
const variants = (S.variants || [{ id: 'main', steps: S.steps }]).map(v => ({ ...v, steps: v.steps || auto() })), vi = ref(0), V = computed(() => variants[vi.value]), steps = computed(() => V.value.steps), vis = ref(null), root = ref(null), answers = reactive({}), key = i => vi.value + ':' + i
let gate = null
const { idx, playing, speed, done, atEnd, play, pause, next, prev, goTo, reset } = usePlayer({
  total: () => steps.value.length, jump: i => vis.value && vis.value.jump && vis.value.jump(i),
  async enter(i, ctx) { await nextTick(); if (vis.value && vis.value.enter) await vis.value.enter(i, ctx); else await ctx.sleep(reduced() ? 60 : 1100) },
  dwell: i => { const s = steps.value[i], n = (s.d || '').length; return readMs(n) },
  gate: (i, ctx) => { const s = steps.value[i]; if (!s.ask || answers[key(i)] != null) return Promise.resolve(true); return new Promise(r => { const w = setInterval(() => { if (!ctx.alive()) { clearInterval(w); gate = null; r(false) } }, 150); gate = () => { clearInterval(w); gate = null; ctx.sleep(1800).then(r) } }) },
})
watch(done, d => d && emit('finish'))
function answer(i, o) { if (answers[key(i)] == null) { answers[key(i)] = o; gate && gate() } }
function setV(i) { vi.value = i; reset(); nextTick(() => { if (!reduced()) play() }) }
const st = computed(() => (idx.value >= 0 ? steps.value[idx.value] : null)), end = computed(() => V.value.end || S.end), started = computed(() => idx.value >= 0)
function onKey(e) { if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === ' ') { e.preventDefault(); play() } else if (e.key === 'ArrowRight') { e.preventDefault(); next() } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() } else if (e.key === 'r') reset() }
let io; onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing.value) pause() }, { threshold: .05 }); io.observe(root.value) }); onBeforeUnmount(() => io && io.disconnect())
</script>
<template>
  <div ref="root" class="sim stp" tabindex="0" @keydown="onKey">
    <header class="sim-h"><Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon :name="TAG[0]" :size="13" /> {{ TAG[1] }}</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Ssenariy"><button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setV(i)">{{ v.label }}</button></div></header>
    <div class="sim-g">
      <div class="sim-main">
        <div class="stp-v"><component :is="VIS[S.kind]" ref="vis" :key="vi" :scene="S" :v="V" :idx="idx" :done="done" @go="goTo" /><button v-if="!started" class="sim-go stp-go" type="button" @click="play"><Icon name="play" :size="18" /> Boshlash</button></div>
        <div class="sim-bar">
        <SimControls :playing="playing" :done="done" :idx="idx" :at-end="atEnd" :speed="speed" @play="play" @next="next" @prev="prev" @reset="reset" @speed="v => (speed = pref.speed = v)" />
        <ol class="sim-steps" aria-label="Qadamlar"><li v-for="(s, i) in steps" :key="i" :class="{ on: i === idx, past: i < idx || done }"><button type="button" :title="`${i + 1}. ${plain(s.t)}`" @click="goTo(i)"><span>{{ i + 1 }}</span><em v-if="steps.length < 11">{{ plain(s.t) }}</em></button></li></ol>
        </div>
      </div>
      <div class="sim-dw"><aside class="sim-d" aria-live="polite">
        <template v-if="idx < 0"><div class="sim-dl"><p class="sim-k">Nimani ko‘ramiz</p><h4>{{ V.title || S.title }}</h4><Txt :s="V.intro || S.intro" /></div><div v-if="S.watch" class="sim-dr"><div class="sim-watch"><b><Icon name="eye" :size="14" /> Nimaga e’tibor bering</b><ul><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></div></div></template>
        <template v-else-if="done && end"><div class="sim-dl"><p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Xulosa</p><h4 v-html="fmt(end.t)"></h4><Txt :s="end.d" /><div v-if="variants.length > 1" class="sim-more"><span>Boshqa ssenariyni ham ko‘ring:</span><button v-for="(v, i) in variants" v-show="i !== vi" :key="v.id" type="button" class="btn btn-soft btn-sm" @click="setV(i)">{{ v.label }}</button></div></div><div v-if="end.kv" class="sim-dr"><table class="sim-kv"><tr v-for="f in end.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></div></template>
        <template v-else-if="st"><div class="sim-dl"><p class="sim-k">{{ idx + 1 }}-qadam <span>/ {{ steps.length }}</span></p><h4 v-html="fmt(st.t)"></h4><p v-if="st.s" class="sim-s">{{ st.s }}</p><Txt :s="st.d" /></div>
          <div v-if="st.ask || st.kv" class="sim-dr"><div v-if="st.ask" class="sim-ask"><b><Icon name="bulb" :size="15" /> <span v-html="fmt(st.ask.q)"></span></b><button v-for="(o, k) in st.ask.o" :key="k" type="button" :disabled="answers[key(idx)] != null" :class="answers[key(idx)] != null ? (k === st.ask.a ? 'ok' : k === answers[key(idx)] ? 'no' : '') : ''" @click="answer(idx, k)" v-html="fmt(o)"></button><p v-if="answers[key(idx)] != null" v-html="(answers[key(idx)] === st.ask.a ? '<b class=ok>To‘g‘ri.</b> ' : '<b class=no>Aslida boshqacha.</b> ') + fmt(st.ask.w)"></p></div>
          <table v-if="st.kv" class="sim-kv"><tr v-for="f in st.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></div></template>
      </aside></div>
    </div>
  </div>
</template>
