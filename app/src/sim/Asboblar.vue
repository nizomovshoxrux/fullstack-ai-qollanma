<script setup>
// Sahna burchagidagi asboblar: aylantirish yoki surish, yaqinlik, to‘liq ekran, kamerani qaytarish.
import { onBeforeUnmount } from 'vue'
import Icon from '../components/Icon.vue'
defineProps({ tool: String, zoom: { type: Boolean, default: true }, moved: Boolean, canBig: Boolean, isBig: Boolean })
const emit = defineEmits(['tool', 'zoom', 'home', 'big'])
const T = [['turn', 'orbit', 'Aylantirish', 'Aylantirish: sahnani bosib turib buring'], ['pan', 'hand', 'Surish', 'Surish: sahnani bosib turib istalgan tomonga suring']]
/* bosib turilsa, uzluksiz yaqinlashadi */
let id = 0
const stop = () => { clearTimeout(id); cancelAnimationFrame(id); id = 0 }
const hold = k => { stop(); emit('zoom', k > 0 ? 1.3 : 1 / 1.3); const g = () => { emit('zoom', k > 0 ? 1.016 : 1 / 1.016); id = requestAnimationFrame(g) }; id = setTimeout(g, 360) }
const key = (e, k) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); emit('zoom', k > 0 ? 1.3 : 1 / 1.3) } }
onBeforeUnmount(stop)
</script>
<template>
  <div class="ab">
    <span v-if="tool" class="ab-g" role="group" aria-label="Sudraganda nima bo‘lsin"><button v-for="t in T" :key="t[0]" type="button" :aria-pressed="tool === t[0]" :aria-label="t[2]" :title="t[3]" @click="emit('tool', t[0])"><Icon :name="t[1]" :size="17" /><span class="ab-tx">{{ t[2] }}</span></button></span>
    <span v-if="zoom" class="ab-g ab-z"><button v-for="k in [-1, 1]" :key="k" type="button" :title="(k > 0 ? 'Yaqinlashtirish' : 'Uzoqlashtirish') + ' (bosib tursangiz, to‘xtovsiz)'" :aria-label="k > 0 ? 'Yaqinlashtirish' : 'Uzoqlashtirish'" @pointerdown.left="hold(k)" @pointerup="stop" @pointerleave="stop" @pointercancel="stop" @keydown="key($event, k)"><Icon :name="k > 0 ? 'plus' : 'minus'" :size="16" /></button></span>
    <span v-if="$slots.default || canBig" class="ab-g"><slot /><button v-if="canBig" type="button" :title="isBig ? 'Kichraytirish (Esc)' : 'To‘liq ekran'" :aria-label="isBig ? 'Kichraytirish' : 'To‘liq ekran'" @click="emit('big')"><Icon :name="isBig ? 'shrink' : 'expand'" :size="16" /></button></span>
    <button v-if="moved" type="button" class="ab-h" title="Kamerani joyiga qaytarish" @click="emit('home')"><Icon name="reset" :size="15" /> Joyiga</button>
  </div>
</template>
