<script setup>
import Icon from '../../components/Icon.vue'
import Txt from '../Txt.vue'
import { inject, ref, onMounted, onUpdated } from 'vue'
import Mini from '../three/Mini.vue'
import { simById } from '../registry.js'
const sid = inject('simId', () => ''), root = ref(null)
// surgich yo‘lakchasining to‘lgan qismi: CSS uchun foiz
const fill = () => root.value && root.value.querySelectorAll('input[type=range]').forEach(e => e.style.setProperty('--p', ((e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0)) * 100).toFixed(1) + '%'))
onMounted(fill); onUpdated(fill)
defineProps({ title: String, intro: String, note: String })
</script>
<template>
  <div ref="root" class="sim wd" @input="fill">
    <header class="sim-h">
      <Mini v-if="sid()" :id="sid()" /><div class="sim-ttl"><span class="sim-tag wd-tag"><Icon name="sliders" :size="13" /> Sozlanadigan</span><b>{{ simById(sid())?.t || title }}</b></div>
      <div class="wd-act"><slot name="actions" /></div>
    </header>
    <Txt v-if="intro" class="wd-intro" :s="intro" />
    <div class="wd-b"><slot /></div>
    <Txt v-if="note" class="wd-note" :s="note" />
  </div>
</template>
