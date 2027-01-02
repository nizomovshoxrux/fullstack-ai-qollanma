<script setup>
// Qadam savoli: sahna ustida ochiladi, javobdan keyin izohi chiqadi. Javob bermay o‘tib ketsa ham bo‘ladi.
import { ref, onMounted } from 'vue'
import Icon from '../components/Icon.vue'
import { fmt } from './player.js'
const props = defineProps({ q: Object, a: { type: Number, default: null }, P: Object })
defineEmits(['answer'])
const box = ref(null), { wait, playing, paused } = props.P
onMounted(() => { const r = box.value.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) box.value.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) })
</script>
<template>
  <div class="svl" role="dialog" aria-label="Savol"><div ref="box" class="svl-c">
    <p class="svl-k"><Icon name="bulb" :size="15" /> O‘ylab ko‘ring</p>
    <h5 v-html="fmt(q.q)"></h5>
    <div class="svl-o"><button v-for="(o, k) in q.o" :key="k" type="button" :disabled="a != null" :class="a != null ? (k === q.a ? 'ok' : k === a ? 'no' : 'x') : ''" @click="$emit('answer', k)"><i><Icon v-if="a != null && (k === q.a || k === a)" :name="k === q.a ? 'check' : 'x'" :size="13" :stroke="3.2" /></i><span v-html="fmt(o)"></span></button></div>
    <p v-if="a != null" class="svl-w"><b :class="a === q.a ? 'ok' : 'no'">{{ a === q.a ? 'To‘g‘ri.' : 'Aslida boshqacha.' }}</b> <span v-html="fmt(q.w)"></span></p>
    <button type="button" class="svl-n" :class="{ pri: a != null }" :style="{ '--w': playing && !paused ? wait : 0 }" @click="P.next()">{{ a != null ? 'Davom etish' : 'Javobsiz davom etish' }} <Icon name="chevR" :size="15" /></button>
  </div></div>
</template>
