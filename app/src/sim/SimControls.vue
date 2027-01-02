<script setup>
// Boshqaruv: oldingi qadam, o‘ynatish / to‘xtatish, keyingi qadam, boshidan, tezlik. P — usePlayer qaytargan pleyer.
import { computed } from 'vue'
import Icon from '../components/Icon.vue'
import { pref } from './three/gl.js'
const props = defineProps({ P: Object, see: { type: Function, default: () => {} } })
const { idx, done, atEnd, state, wait, speed } = props.P
const B = { start: ['play', 'O‘ynatish'], play: ['pause', 'To‘xtatish'], pause: ['play', 'Davom etish'], next: ['play', 'Davom etish'], end: ['reset', 'Qayta ko‘rish'] }
const b = computed(() => B[state.value])
const act = k => { props.P[k](); props.see() }
const sp = e => { speed.value = pref.speed = Number(e.target.value) }
</script>
<template>
  <div class="sim-ctl">
    <button type="button" class="ib" title="Oldingi qadam (←)" aria-label="Oldingi qadam" :disabled="idx < 0" @click="act('prev')"><Icon name="stepB" :size="18" /></button>
    <button type="button" class="btn btn-pri sim-play" :class="'s-' + state" title="Bo‘sh joy tugmasi ham shu vazifani bajaradi" @click="act('play')"><Icon :key="b[0]" :name="b[0]" :size="16" /> {{ b[1] }}</button>
    <button type="button" class="btn sim-next" title="Keyingi qadam (→)" :disabled="done" :style="{ '--w': wait }" @click="act('next')"><Icon name="stepF" :size="16" /><span>{{ atEnd && idx >= 0 ? 'Xulosa' : 'Keyingi' }}</span></button>
    <button type="button" class="ib" title="Boshiga qaytish (r)" aria-label="Boshiga qaytish" :disabled="idx < 0" @click="P.reset()"><Icon name="reset" :size="17" /></button>
    <label class="sim-sp"><span class="vh">Tezlik</span>
      <select :value="speed" @change="sp"><option :value="0.5">0.5×</option><option :value="0.75">0.75×</option><option :value="1">1×</option><option :value="1.5">1.5×</option><option :value="2">2×</option></select>
    </label>
  </div>
</template>
