<script setup>
// Bob ichidagi simulyatsiya: ekranga yaqinlashganda yuklanadi.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../components/Icon.vue'
import SimFrame from './SimFrame.vue'
import { simById, seen } from './registry.js'
import { fmt } from './player.js'
const props = defineProps({ id: String, cap: String })
const e = simById(props.id)
const el = ref(null), near = ref(false)
let io
onMounted(() => {
  io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { near.value = true; io.disconnect() } }, { rootMargin: '500px 0px' })
  io.observe(el.value)
})
onBeforeUnmount(() => io && io.disconnect())
</script>
<template>
  <figure ref="el" class="simb" :id="'sim-' + id">
    <SimFrame v-if="near" :id="id" />
    <div v-else class="sim sim-ph"><p>{{ e ? e.t : '' }}</p></div>
    <figcaption>
      <span><b>Interaktiv.</b> <span v-html="cap || (e ? fmt(e.d) : '')"></span></span>
      <a :href="'#lab-' + id" class="simb-lab"><Icon name="expand" :size="13" /> Laboratoriyada ochish<Icon v-if="seen[id]" name="check" :size="13" :stroke="3" /></a>
    </figcaption>
  </figure>
</template>
