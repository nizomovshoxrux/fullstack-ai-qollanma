<script setup>
import Txt from './Txt.vue'
// Qadamli 3D ssenariylar uchun umumiy qobiq: sarlavha, variantlar, matn paneli, savol, boshqaruv.
// Ko‘rinish turi — scene.kind: stack (qatlamlar), time (vaqt yo‘li), anatomy (qismlar), blocks (istalgan 3D chizma).
import { ref, reactive, computed, watch, nextTick, inject } from 'vue'
import Icon from '../components/Icon.vue'
import SimControls from './SimControls.vue'
import SimSteps from './SimSteps.vue'
import Savol from './Savol.vue'
import Mini from './Mini.vue'
import VisStack from './vis/VisStack.vue'
import VisTime from './vis/VisTime.vue'
import VisAnatomy from './vis/VisAnatomy.vue'
import VisBlocks from './vis/VisBlocks.vue'
import { usePlayer, useSahna, fmt, reduced } from './player.js'
const props = defineProps({ scene: Object }), emit = defineEmits(['finish']), S = props.scene, sid = inject('simId', () => '')
const VIS = { stack: VisStack, time: VisTime, anatomy: VisAnatomy, blocks: VisBlocks }, TAG = { stack: ['layersS', 'Qatlamlar'], time: ['clock', 'Vaqt yo‘li'], anatomy: ['code', 'Anatomiya'], blocks: ['cube', '3D model'] }[S.kind]
// qadamlar yozilmagan bo‘lsa, har element — bitta qadam
const auto = () => (S.kind === 'stack' ? S.layers.map(l => ({ t: l.l, d: l.d, on: [l.id] })) : S.kind === 'time' ? S.events.map((e, i) => ({ t: e.t, s: e.w, d: e.d, i })) : S.kind === 'anatomy' ? Object.entries(S.parts).map(([id, p]) => ({ t: p.t, d: p.d, on: [id] })) : [])
const variants = (S.variants || [{ id: 'main', steps: S.steps }]).map(v => ({ ...v, steps: v.steps || auto() })), vi = ref(0), V = computed(() => variants[vi.value]), steps = computed(() => V.value.steps), vis = ref(null), root = ref(null), answers = reactive({}), key = i => vi.value + ':' + i
const stage = ref(null)
const P = usePlayer({
  total: () => steps.value.length, jump: i => vis.value && vis.value.jump && vis.value.jump(i),
  async enter(i, ctx) { await nextTick(); if (vis.value && vis.value.enter) await vis.value.enter(i, ctx); else await ctx.sleep(reduced() ? 60 : 1100) },
  read: i => (steps.value[i].d || '').length, ask: i => steps.value[i].ask, answered: i => answers[key(i)] != null,
})
const { idx, done, asking, goTo, reset } = P, see = useSahna(P, stage), play = () => { P.play(); see() }
watch(done, d => d && emit('finish'))
const answer = k => { if (answers[key(idx.value)] == null) answers[key(idx.value)] = k }
function setV(i) { reset(); vi.value = i; reset(); nextTick(() => { if (!reduced()) play() }) }
const st = computed(() => (idx.value >= 0 ? steps.value[idx.value] : null)), end = computed(() => V.value.end || S.end), started = computed(() => idx.value >= 0), asked = computed(() => !!(st.value && st.value.ask && answers[key(idx.value)] != null && !asking.value))
function onKey(e) { if (e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey || (e.key === ' ' && e.target.closest('button,a,summary'))) return; if (e.key === ' ') { e.preventDefault(); play() } else if (e.key === 'ArrowRight') { e.preventDefault(); P.next() } else if (e.key === 'ArrowLeft') { e.preventDefault(); P.prev() } else if (e.key === 'r') reset() }
</script>
<template>
  <div ref="root" class="sim stp" tabindex="0" @keydown="onKey">
    <header class="sim-h"><Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon :name="TAG[0]" :size="13" /> {{ TAG[1] }}</span><b>{{ S.title }}</b></div>
      <div v-if="variants.length > 1" class="sim-vars" role="tablist" aria-label="Ssenariy"><button v-for="(v, i) in variants" :key="v.id" type="button" role="tab" :aria-selected="i === vi" :class="{ on: i === vi, bad: v.bad }" @click="setV(i)">{{ v.label }}</button></div></header>
    <div class="sim-g">
      <div class="sim-main">
        <div ref="stage" class="stp-v"><component :is="VIS[S.kind]" ref="vis" :key="vi" :scene="S" :v="V" :idx="idx" :done="done" @go="goTo" /><button v-if="!started" class="sim-go stp-go" type="button" @click="play"><Icon name="play" :size="18" /> O‘ynatish</button><Savol v-if="asking && st" :key="key(idx)" :q="st.ask" :a="answers[key(idx)]" :P="P" @answer="answer" /></div>
        <div class="sim-bar">
        <SimControls :P="P" :see="see" />
        <SimSteps :P="P" :steps="steps" :text="steps.length < 11" :see="see" />
        </div>
      </div>
      <div class="sim-dw"><aside class="sim-d" aria-live="polite">
        <template v-if="idx < 0"><div class="sim-dl"><p class="sim-k">Nimani ko‘ramiz</p><h4>{{ V.title || S.title }}</h4><Txt :s="V.intro || S.intro" /></div><div v-if="S.watch" class="sim-dr"><div class="sim-watch"><b><Icon name="eye" :size="14" /> Nimaga e’tibor bering</b><ul><li v-for="w in S.watch" :key="w" v-html="fmt(w)"></li></ul></div></div></template>
        <template v-else-if="done && end"><div class="sim-dl"><p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Xulosa</p><h4 v-html="fmt(end.t)"></h4><Txt :s="end.d" /><div v-if="variants.length > 1" class="sim-more"><span>Boshqa ssenariyni ham ko‘ring:</span><button v-for="(v, i) in variants" v-show="i !== vi" :key="v.id" type="button" class="btn btn-soft btn-sm" @click="setV(i)">{{ v.label }}</button></div></div><div v-if="end.kv" class="sim-dr"><table class="sim-kv"><tr v-for="f in end.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></div></template>
        <template v-else-if="st"><div class="sim-dl"><p class="sim-k">{{ idx + 1 }}-qadam <span>/ {{ steps.length }}</span></p><h4 v-html="fmt(st.t)"></h4><p v-if="st.s" class="sim-s">{{ st.s }}</p><Txt :s="st.d" /></div>
          <div v-if="asked || st.kv" class="sim-dr"><div v-if="asked" class="sim-ask"><b><Icon name="bulb" :size="15" /> <span v-html="fmt(st.ask.q)"></span></b><p v-html="'<b class=ok>' + fmt(st.ask.o[st.ask.a]) + '.</b> ' + fmt(st.ask.w)"></p></div>
          <table v-if="st.kv" class="sim-kv"><tr v-for="f in st.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></div></template>
      </aside></div>
    </div>
  </div>
</template>
