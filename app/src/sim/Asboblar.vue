<script setup>
// Sahna burchagidagi asboblar: aylantirish yoki surish, yaqinlik, to‘liq ekran, kamerani qaytarish.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Icon from '../components/Icon.vue'
const props = defineProps({ tool: String, zoom: { type: Boolean, default: true }, moved: Boolean, canBig: Boolean, isBig: Boolean })
const emit = defineEmits(['tool', 'zoom', 'home', 'big'])
const T = [['turn', 'orbit', 'Aylantirish', 'Aylantirish: sahnani bosib turib buring'], ['pan', 'hand', 'Surish', 'Surish: sahnani bosib turib istalgan tomonga suring']]
/* bosib turilsa, uzluksiz yaqinlashadi */
let id = 0
const stop = () => { clearTimeout(id); cancelAnimationFrame(id); id = 0 }
const hold = k => { stop(); emit('zoom', k > 0 ? 1.3 : 1 / 1.3); const g = () => { emit('zoom', k > 0 ? 1.016 : 1 / 1.016); id = requestAnimationFrame(g) }; id = setTimeout(g, 360) }
const key = (e, k) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); emit('zoom', k > 0 ? 1.3 : 1 / 1.3) } }
/* maslahat: sahnani hali bir marta ham surmagan odamga, kursor kirganda chiqadi. Bir marta sudrasa yoki yaqinlashtirsa, boshqa ko‘rinmaydi */
const el = ref(null), yor = ref(''), K = 'fq-sahna-bildi', bildi = () => { try { return localStorage.getItem(K) === '1' } catch { return false } }
const qator = computed(() => (yor.value === 't' ? [['expand', 'Ikki barmoq', 'yaqinlashadi va suriladi']]
  : !props.tool ? [['hand', 'Bosib torting', 'suriladi'], ['plus', 'Ikki marta bosing', 'o‘sha joy yaqinlashadi']]
  : [[props.tool === 'pan' ? 'hand' : 'orbit', 'Bosib torting', props.tool === 'pan' ? 'suriladi' : 'aylanadi'], [props.tool === 'pan' ? 'orbit' : 'hand', 'O‘ng tugma bilan torting', props.tool === 'pan' ? 'aylanadi' : 'suriladi'], ['plus', 'Ikki marta bosing', 'o‘sha joy yaqinlashadi']]))
let uy = null, yt = 0, n = 0
const kir = e => { if (n > 2 || yor.value || (!props.zoom && !props.tool) || (uy.matches('.kino, .tk') && !uy.matches('.idle')) || bildi()) return; n++; yor.value = e.pointerType === 'mouse' ? 'm' : 't'; clearTimeout(yt); yt = setTimeout(() => { yor.value = '' }, 9000) }
watch(() => props.moved, v => { if (v) { yor.value = ''; try { localStorage.setItem(K, '1') } catch { /* saqlab bo‘lmasa, keyingi safar yana chiqadi */ } } })
onMounted(() => { uy = el.value && el.value.parentElement; uy && uy.addEventListener('pointerenter', kir) })
onBeforeUnmount(() => { stop(); clearTimeout(yt); uy && uy.removeEventListener('pointerenter', kir) })
</script>
<template>
  <div ref="el" class="ab">
    <span v-if="tool" class="ab-g" role="group" aria-label="Sudraganda nima bo‘lsin"><button v-for="t in T" :key="t[0]" type="button" :aria-pressed="tool === t[0]" :aria-label="t[2]" :title="t[3]" @click="emit('tool', t[0])"><Icon :name="t[1]" :size="17" /><span class="ab-tx">{{ t[2] }}</span></button></span>
    <span v-if="zoom" class="ab-g ab-z"><button v-for="k in [-1, 1]" :key="k" type="button" :title="(k > 0 ? 'Yaqinlashtirish' : 'Uzoqlashtirish') + ' (bosib tursangiz, to‘xtovsiz)'" :aria-label="k > 0 ? 'Yaqinlashtirish' : 'Uzoqlashtirish'" @pointerdown.left="hold(k)" @pointerup="stop" @pointerleave="stop" @pointercancel="stop" @keydown="key($event, k)"><Icon :name="k > 0 ? 'plus' : 'minus'" :size="16" /></button></span>
    <span v-if="$slots.default || canBig" class="ab-g"><slot /><button v-if="canBig" type="button" :title="isBig ? 'Kichraytirish (Esc)' : 'To‘liq ekran'" :aria-label="isBig ? 'Kichraytirish' : 'To‘liq ekran'" @click="emit('big')"><Icon :name="isBig ? 'shrink' : 'expand'" :size="16" /></button></span>
    <button v-if="moved" type="button" class="ab-h" title="Kamerani joyiga qaytarish" @click="emit('home')"><Icon name="reset" :size="15" /> Joyiga</button>
    <p v-else-if="yor" class="ab-y" aria-hidden="true"><span v-for="q in qator" :key="q[1]"><Icon :name="q[0]" :size="14" /><span><b>{{ q[1] }}:</b> {{ q[2] }}</span></span></p>
  </div>
</template>
