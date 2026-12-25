<script setup>
// Atama izohi: matndagi `.glt` so‘z ustida (yoki bosilganda) chiqadigan kichik oyna
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { GLOSSARY, refFor, refHash, whereOf, defHtml } from '../lib/terms.js'
const props = defineProps({ host: Object, vol: Number })
const cur = ref(null), pos = ref({ left: 0, top: 0 }), up = ref(false), box = ref(null)
let from = null, timer = 0
const g = computed(() => (cur.value === null ? null : GLOSSARY.value[cur.value])), r = computed(() => (g.value ? refFor(g.value, props.vol) : null))
function show(el) {
  clearTimeout(timer); if (from) from.classList.remove('on')
  from = el; el.classList.add('on'); cur.value = +el.dataset.g
  nextTick(() => {
    const a = el.getBoundingClientRect(), h = props.host.getBoundingClientRect(), W = Math.min(340, innerWidth - 24), H = box.value ? box.value.offsetHeight : 120
    up.value = a.bottom + H + 90 > innerHeight && a.top > H + 80
    pos.value = { width: W + 'px', left: Math.max(12, Math.min(innerWidth - W - 12, a.left + a.width / 2 - W / 2)) - h.left + 'px', top: (up.value ? a.top - H - 9 : a.bottom + 9) - h.top + (props.host.classList.contains('full') ? props.host.scrollTop : 0) + 'px' }
  })
}
function hide(focus) { clearTimeout(timer); if (from) { from.classList.remove('on'); if (focus === true) from.focus() } from = null; cur.value = null }
// har oyna faqat o‘z hududidagi so‘zlarga javob beradi: bob ichidagi simulyatsiyaning o‘z oynasi bor
const mine = b => b && props.host.contains(b) && (props.host.classList.contains('simf') || !b.closest('.simf'))
const later = f => { clearTimeout(timer); timer = setTimeout(f, 220) }
const click = e => { const b = e.target.closest && e.target.closest('.glt'); if (mine(b)) { e.preventDefault(); e.stopPropagation(); if (from === b && cur.value !== null && !e.pointerType) hide(); else show(b) } else if (box.value && !box.value.contains(e.target)) hide() }
const over = e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.glt'); if (mine(b)) later(() => show(b)); else if (box.value && box.value.contains(e.target)) clearTimeout(timer) }
const out = e => { if (e.pointerType !== 'mouse' || cur.value === null) { if (e.pointerType === 'mouse') clearTimeout(timer); return } const to = e.relatedTarget; if (to && ((box.value && box.value.contains(to)) || (to.closest && to.closest('.glt') === from))) return; later(hide) }
const key = e => { if (e.key === 'Escape' && cur.value !== null) hide(true) }
onMounted(() => { document.addEventListener('click', click); props.host.addEventListener('pointerover', over); props.host.addEventListener('pointerout', out); document.addEventListener('keydown', key) })
onBeforeUnmount(() => { clearTimeout(timer); document.removeEventListener('click', click); props.host.removeEventListener('pointerover', over); props.host.removeEventListener('pointerout', out); document.removeEventListener('keydown', key) })
</script>
<template>
  <div v-if="g" ref="box" class="glp" :class="{ up }" :style="pos" role="dialog" :aria-label="g.t">
    <p class="glp-t"><b>{{ g.t }}</b><i v-if="g.e">{{ g.e }}</i></p>
    <p class="glp-d" v-html="defHtml(r[2])"></p>
    <a class="glp-a" :href="refHash(r)">{{ whereOf(r) }} →</a>
  </div>
</template>
