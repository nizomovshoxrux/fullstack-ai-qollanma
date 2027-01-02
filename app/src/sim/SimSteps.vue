<script setup>
// Qadamlar yo‘lagi: hozirgi qadam to‘lib boradi, istalganini bossa o‘sha qadam ko‘rsatiladi.
import { plain } from './player.js'
const props = defineProps({ P: Object, steps: Array, text: { type: Boolean, default: true }, see: { type: Function, default: () => {} } })
const { idx, done, busy, paused, wait } = props.P
const go = i => { props.P.goTo(i); props.see() }
</script>
<template>
  <ol class="sim-steps" :class="{ run: busy && !paused }" aria-label="Qadamlar"><li v-for="(s, i) in steps" :key="i" :class="{ on: i === idx, past: i < idx || done }" :style="i === idx ? { '--w': busy ? 0 : wait || 1 } : null"><button type="button" :title="`${i + 1}. ${plain(s.t)}`" :aria-current="i === idx ? 'step' : null" @click="go(i)"><span>{{ i + 1 }}</span><em v-if="text">{{ plain(s.t) }}</em></button></li></ol>
</template>
