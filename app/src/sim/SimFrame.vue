<script setup>
// Simulyatsiyani id bo‘yicha yuklaydi: ssenariy ma’lumotini va kerakli komponentni birga olib keladi.
import { shallowRef, ref, watch, provide, defineAsyncComponent, onBeforeUnmount } from 'vue'
const TermLab = defineAsyncComponent(() => import('./terminal/Lab.vue'))
import { simById, markSeen } from './registry.js'
import FlowSim from './FlowSim.vue'
import TraceSim from './TraceSim.vue'
import StepSim from './StepSim.vue'
import ChooseSim from './ChooseSim.vue'
import CardsSim from './CardsSim.vue'
import TermPop from '../components/TermPop.vue'
const BY = { trace: TraceSim, stack: StepSim, time: StepSim, anatomy: StepSim, blocks: StepSim, choose: ChooseSim, cards: CardsSim }
const props = defineProps({ id: String })
provide('simId', () => props.id)
// kattalashtirilgan ko‘rinish: o‘sha sahna butun ekranda, holati saqlanadi (Esc — qaytish)
const host = ref(null)
const big = ref(false), esc = e => { if (e.key === 'Escape') { e.stopPropagation(); big.value = false } }
watch(big, v => { document.documentElement.classList.toggle('sim-lock', v); v ? addEventListener('keydown', esc, true) : removeEventListener('keydown', esc, true) })
onBeforeUnmount(() => { big.value = false; document.documentElement.classList.remove('sim-lock'); removeEventListener('keydown', esc, true) })
provide('simBig', big)
const comp = shallowRef(null), data = shallowRef(null), err = ref('')
async function load() {
  comp.value = null; err.value = ''
  const e = simById(props.id)
  if (!e) { err.value = 'Bunday simulyatsiya topilmadi.'; return }
  try {
    const m = (await e.load()).default
    if (props.id !== e.id) return
    if (e.kind === 'widget') { comp.value = m } else { data.value = { ...m, title: e.t }; comp.value = m.kind === 'term' ? TermLab : BY[m.kind] || FlowSim }
  } catch { err.value = 'Simulyatsiyani yuklab bo‘lmadi. Sahifani yangilang.' }
}
watch(() => props.id, load, { immediate: true })
</script>
<template>
  <div ref="host" class="simf" :class="{ full: big }" :role="big ? 'dialog' : null" :aria-modal="big || null" :aria-label="big ? 'Kattalashtirilgan simulyatsiya' : null">
    <component :is="comp" v-if="comp" :key="id" :scene="data" @finish="markSeen(id)" />
    <div v-else class="sim sim-ph"><p>{{ err || 'Simulyatsiya yuklanmoqda…' }}</p></div>
    <TermPop v-if="host" :host="host" :vol="simById(id) ? simById(id).vol : 1" />
  </div>
</template>
