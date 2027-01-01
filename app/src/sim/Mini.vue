<script setup>
// Sarlavhadagi belgi: simulyatsiya nima haqida ekanini ko‘rsatadigan bitta ikona
import { computed } from 'vue'
import Icon from '../components/Icon.vue'
import { THUMB } from './thumbs.js'
import { tint } from './tint.js'
import { TINT } from './kino/world.js'
const props = defineProps({ id: String })
const m = computed(() => { const [n, c] = ((THUMB[props.id] || [])[0] || '').split(':'); return n ? { n, c: TINT[c || tint(n)] } : null })
</script>
<template><span v-if="m" class="s3-m" :style="{ '--c': m.c }" aria-hidden="true"><Icon :name="m.n" :size="21" :stroke="1.8" /></span></template>
