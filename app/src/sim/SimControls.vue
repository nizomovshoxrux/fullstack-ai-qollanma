<script setup>
import Icon from '../components/Icon.vue'
defineProps({ playing: Boolean, done: Boolean, idx: Number, atEnd: Boolean, speed: Number })
defineEmits(['play', 'next', 'prev', 'reset', 'speed'])
</script>
<template>
  <div class="sim-ctl">
    <button type="button" class="ib" title="Oldingi qadam (←)" aria-label="Oldingi qadam" :disabled="idx < 0" @click="$emit('prev')"><Icon name="stepB" :size="18" /></button>
    <button type="button" class="btn btn-pri sim-play" :title="'O‘ynatish / to‘xtatish (bo‘sh joy)'" @click="$emit('play')">
      <Icon :name="playing ? 'pause' : done ? 'reset' : 'play'" :size="16" /> {{ playing ? 'To‘xtatish' : done ? 'Qayta ko‘rish' : idx < 0 ? 'O‘ynatish' : 'Davom etish' }}
    </button>
    <button type="button" class="btn sim-next" aria-label="Keyingi qadam" title="Keyingi qadam (→)" :disabled="done" @click="$emit('next')"><Icon name="stepF" :size="16" /><span>Qadam</span></button>
    <button type="button" class="ib" title="Boshidan (r)" aria-label="Boshidan boshlash" @click="$emit('reset')"><Icon name="reset" :size="17" /></button>
    <label class="sim-sp"><span class="vh">Tezlik</span>
      <select :value="speed" @change="$emit('speed', Number($event.target.value))"><option :value="0.5">0.5×</option><option :value="0.75">0.75×</option><option :value="1">1×</option><option :value="1.5">1.5×</option><option :value="2">2×</option></select>
    </label>
  </div>
</template>
