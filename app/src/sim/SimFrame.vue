<script setup>
// Simulyatsiyani id bo‘yicha yuklaydi: ssenariy ma’lumotini va kerakli komponentni birga olib keladi.
import { shallowRef, ref, watch, defineAsyncComponent } from 'vue'
const TermLab = defineAsyncComponent(() => import('./terminal/Lab.vue'))
import { simById, markSeen } from './registry.js'
import FlowSim from './FlowSim.vue'
import TraceSim from './TraceSim.vue'
const props = defineProps({ id: String })
const comp = shallowRef(null), data = shallowRef(null), err = ref('')
async function load() {
  comp.value = null; err.value = ''
  const e = simById(props.id)
  if (!e) { err.value = 'Bunday simulyatsiya topilmadi.'; return }
  try {
    const m = (await e.load()).default
    if (props.id !== e.id) return
    if (e.kind === 'widget') { comp.value = m } else { data.value = m; comp.value = m.kind === 'trace' ? TraceSim : m.kind === 'term' ? TermLab : FlowSim }
  } catch { err.value = 'Simulyatsiyani yuklab bo‘lmadi. Sahifani yangilang.' }
}
watch(() => props.id, load, { immediate: true })
</script>
<template>
  <component :is="comp" v-if="comp" :key="id" :scene="data" @finish="markSeen(id)" />
  <div v-else class="sim sim-ph"><p>{{ err || 'Simulyatsiya yuklanmoqda…' }}</p></div>
</template>
