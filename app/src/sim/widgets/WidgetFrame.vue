<script setup>
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
import { inject, ref, onMounted, onUpdated } from 'vue'
import Mini from '../three/Mini.vue'
const sid = inject('simId', () => ''), root = ref(null)
// surgich yo‘lakchasining to‘lgan qismi: CSS uchun foiz
const fill = () => root.value && root.value.querySelectorAll('input[type=range]').forEach(e => e.style.setProperty('--p', ((e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0)) * 100).toFixed(1) + '%'))
onMounted(fill); onUpdated(fill)
defineProps({ title: String, intro: String, note: String })
</script>
<template>
  <div ref="root" class="sim wd" @input="fill">
    <header class="sim-h">
      <Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag wd-tag"><Icon name="sliders" :size="13" /> Sozlanadigan</span><b>{{ title }}</b></div>
      <div class="wd-act"><slot name="actions" /></div>
    </header>
    <p v-if="intro" class="wd-intro" v-html="fmt(intro)"></p>
    <div class="wd-b"><slot /></div>
    <p v-if="note" class="wd-note" v-html="fmt(note)"></p>
  </div>
</template>
