<script setup>
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
defineProps({ title: String, intro: String, note: String })
</script>
<template>
  <div class="sim wd">
    <header class="sim-h">
      <div class="sim-ttl"><span class="sim-tag wd-tag"><Icon name="sliders" :size="13" /> Sozlanadigan</span><b>{{ title }}</b></div>
      <div class="wd-act"><slot name="actions" /></div>
    </header>
    <p v-if="intro" class="wd-intro" v-html="fmt(intro)"></p>
    <div class="wd-b"><slot /></div>
    <p v-if="note" class="wd-note" v-html="fmt(note)"></p>
  </div>
</template>
