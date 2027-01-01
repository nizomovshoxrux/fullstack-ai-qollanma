<script setup>
// Ag‘dariladigan kartochkalar: oldida belgi va savol, orqasida javob
import { ref, reactive, computed, inject } from 'vue'
import Icon from '../components/Icon.vue'
import Mini from './Mini.vue'
import { tint } from './tint.js'
import { TINT } from './kino/world.js'
import { fmt } from './player.js'
const props = defineProps({ scene: Object }), emit = defineEmits(['finish']), S = props.scene, sid = inject('simId', () => ''), open = reactive({}), root = ref(null), n = computed(() => Object.values(open).filter(Boolean).length)
const flip = i => { open[i] = !open[i]; if (n.value === S.cards.length) emit('finish') }, all = () => { const v = n.value < S.cards.length; S.cards.forEach((_, i) => setTimeout(() => { open[i] = v }, i * 110)); if (v) emit('finish') }
const ic = m => { const [k, c] = String(m).split(':'); return { k, c: TINT[c || tint(k)] } }
</script>
<template>
  <div ref="root" class="sim crd">
    <header class="sim-h"><Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag"><Icon name="layers" :size="13" /> Kartochkalar</span><b>{{ S.title }}</b></div><div class="wd-act"><button type="button" class="btn btn-sm" @click="all">{{ n < S.cards.length ? 'Hammasini ochish' : 'Yopish' }}</button></div></header>
    <p class="wd-intro" v-html="fmt(S.intro)"></p>
    <div class="crd-g" :style="{ '--n': S.cols || 3 }"><button v-for="(c, i) in S.cards" :key="i" type="button" class="crd-c" :class="{ on: open[i] }" :aria-expanded="!!open[i]" @click="flip(i)">
      <span class="crd-in"><span class="crd-f"><i class="crd-i" :style="{ '--c': ic(c.m).c }" aria-hidden="true"><Icon :name="ic(c.m).k" :size="30" :stroke="1.7" /></i><b v-html="fmt(c.t)"></b><small v-if="c.s" v-html="fmt(c.s)"></small></span><span class="crd-k" :aria-hidden="!open[i]"><b v-html="fmt(c.a || c.t)"></b><span v-html="fmt(c.d)"></span></span></span></button></div>
    <p v-if="S.note" class="wd-note" v-html="fmt(S.note)"></p>
  </div>
</template>
