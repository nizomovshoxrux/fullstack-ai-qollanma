<script setup>
import { GRADES, plan, span } from '../lib/srs.js'
defineProps({ id: String, keys: Boolean })
defineEmits(['grade'])
</script>
<template>
  <div class="grd">
    <button v-for="x in GRADES" :key="x.g" type="button" class="grd-b" :class="'g-' + x.c" @click="$emit('grade', x.g)">
      <b>{{ x.name }}<kbd v-if="keys">{{ x.key }}</kbd></b><small>{{ span(plan(id, x.g).ms) }}dan keyin</small>
    </button>
  </div>
</template>
