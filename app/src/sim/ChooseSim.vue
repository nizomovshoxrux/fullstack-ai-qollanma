<script setup>
import Txt from './Txt.vue'
// Qaror daraxti: savollarga javob berasiz, yo‘l 3D daraxtda yonadi, oxirida tavsiya va sababi
import { ref, computed, inject } from 'vue'
import Icon from '../components/Icon.vue'
import Mini from './three/Mini.vue'
import Blocks3D from './three/Blocks3D.vue'
import { fmt } from './player.js'
const props = defineProps({ scene: Object }), emit = defineEmits(['finish']), S = props.scene, sid = inject('simId', () => ''), path = ref([S.root]), T = S.tree
const cur = computed(() => T[path.value[path.value.length - 1]]), id = computed(() => path.value[path.value.length - 1])
// joylashuv: barglar teng oraliqda, ota — bolalari o‘rtasida
const AT = (() => { const at = {}; let leaf = 0, deep = 0; const go = (k, d) => { deep = Math.max(deep, d); const n = T[k]; if (!n.o) { at[k] = [leaf++, d]; return } n.o.forEach(o => go(o[1], d + 1)); const xs = n.o.map(o => at[o[1]][0]); at[k] = [(Math.min(...xs) + Math.max(...xs)) / 2, d] }; go(S.root, 0); return { at, w: leaf, deep } })()
const X = k => (AT.at[k][0] - (AT.w - 1) / 2) * 2.05, Z = k => (AT.at[k][1] - AT.deep / 2) * 2.5, Y = k => (AT.deep - AT.at[k][1]) * .5
const items = computed(() => { const o = []; for (const [k, n] of Object.entries(T)) { const on = path.value.includes(k), here = id.value === k, c = n.c || 'blue'; o.push(n.o ? { id: k, s: 'ball', p: [X(k), Y(k), Z(k)], z: here ? .46 : .34, c: on ? 'blue' : 'body2', g: here ? .35 : 0, pick: true, l: on ? n.s || null : null, lc: here ? 'on' : 'sm' } : { id: k, p: [X(k), Y(k), Z(k)], z: here ? [1.75, .8, 1.3] : [1.5, .4, 1.0], c: here ? c : on ? c : path.value.length > 1 && !on ? 'body2' : c, g: here ? .3 : 0, pick: true, l: n.r, lc: here ? 'ok' : 'sm', la: here ? 1 : .5, k: 2.8 }); for (const [, q] of n.o || []) { const a = path.value.includes(k) && path.value.includes(q); o.push({ id: k + '>' + q, s: 'link', p: [X(k), Y(k) + .3, Z(k)], b: [X(q), Y(q) + .24, Z(q)], z: a ? .07 : .03, c: a ? 'amber' : 'gray', g: a ? .5 : 0, sh: false }) } }
  const h = id.value; o.push({ id: 'me', s: 'ball', p: [X(h), Y(h) + (cur.value.o ? .95 : 1.05), Z(h)], z: .17, c: 'amber', g: .5, k: 2.1, out: true }); return o })
function choose(k) { path.value = [...path.value, k]; if (!T[k].o) emit('finish') }
function pick(k) { if (!T[k]) return; const i = path.value.indexOf(k); if (i >= 0) { path.value = path.value.slice(0, i + 1); return } const up = {}; for (const [a, n] of Object.entries(T)) for (const [, q] of n.o || []) up[q] = a; const p = [k]; while (up[p[0]]) p.unshift(up[p[0]]); path.value = p; if (!T[k].o) emit('finish') }
</script>
<template>
  <div class="sim chs">
    <header class="sim-h"><Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon name="branch" :size="13" /> Tanlov daraxti</span><b>{{ S.title }}</b></div><div class="wd-act"><button type="button" class="btn btn-sm" :disabled="path.length < 2" @click="path = [S.root]"><Icon name="reset" :size="14" /> Boshidan</button></div></header>
    <p class="wd-intro" v-html="fmt(S.intro)"></p>
    <div class="wd-b">
      <Blocks3D :items="items" :h="AT.w > 6 ? 400 : 360" :az="-.2" :el=".68" :floor=".8" :pad="{ x: 26, t: 26, b: 22 }" :label="S.title" @pick="pick" />
      <div class="chs-q" :key="id"><template v-if="cur.o"><p class="sim-k">{{ path.length }}-savol</p><h4 v-html="fmt(cur.q)"></h4><Txt v-if="cur.d" :s="cur.d" /><div class="chs-o"><button v-for="o in cur.o" :key="o[1]" type="button" class="btn" @click="choose(o[1])"><span v-html="fmt(o[0])"></span></button></div></template>
        <template v-else><p class="sim-k ok"><Icon name="check" :size="13" :stroke="3" /> Tavsiya</p><h4 v-html="fmt(cur.t || cur.r)"></h4><Txt :s="cur.d" /><table v-if="cur.kv" class="sim-kv"><tr v-for="f in cur.kv" :key="f[0]"><th>{{ f[0] }}</th><td v-html="fmt(f[1])"></td></tr></table></template>
        <button v-if="path.length > 1" type="button" class="chs-b" @click="path = path.slice(0, -1)"><Icon name="chevL" :size="14" /> Bir qadam orqaga</button></div>
      <p v-if="S.note" class="wd-hint" v-html="fmt(S.note)"></p>
    </div>
  </div>
</template>
