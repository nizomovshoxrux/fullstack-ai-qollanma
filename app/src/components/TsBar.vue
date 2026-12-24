<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import Icon from './Icon.vue'
import { tsCheck, tsState } from '../runner/tsc.js'
import { fmt } from '../sim/player.js'

/* Muharrir ostidagi TypeScript paneli: yozish paytida xatolar, kursor turgan nomning tipi */
const props = defineProps({ code: String, at: { type: Number, default: null }, prelude: { type: String, default: '' }, soft: Boolean })
const emit = defineEmits(['marks', 'goto'])
const errors = ref([]), aliases = ref([]), info = ref(null), fail = ref(false), ran = ref(false)
let t, n = 0
async function go() {
  const my = ++n
  try {
    const r = await tsCheck({ code: props.code, at: props.at, prelude: props.prelude, aliases: props.soft })
    if (my !== n) return
    errors.value = r.errors
    info.value = r.info
    aliases.value = r.aliases || []
    ran.value = true
    fail.value = false
    emit('marks', hard.value.map(e => e.line))
  } catch { if (my === n) fail.value = true }
}
// Konsolda bob parchasi ochilishi mumkin: unda e’lon qilinmagan nomlar xato emas, eslatma
// (“…” bilan qisqartirilgan funksiya tanasi ham xato hisoblanmaydi: 2355)
const hard = computed(() => (props.soft ? errors.value.filter(e => !e.unknownName && !(e.code === 2355 && props.code.includes('/* … */'))) : errors.value))
const names = computed(() => (props.soft ? [...new Set(errors.value.filter(e => e.unknownName && e.code !== 2307).map(e => (/'([^']+)'/.exec(e.message) || [])[1]).filter(Boolean))] : []))
watch(() => [props.code, props.at], () => { clearTimeout(t); t = setTimeout(go, ran.value ? 220 : 0) }, { immediate: true })
onBeforeUnmount(() => { clearTimeout(t); n++ })
</script>

<template>
  <div class="tsb" aria-live="polite">
    <div class="tsb-h">
      <span class="tsb-k" :class="ran && (hard.length ? 'bad' : 'good')">
        <template v-if="fail"><Icon name="x" :size="13" :stroke="3" /> TypeScript yuklanmadi</template>
        <template v-else-if="!ran">TypeScript {{ tsState.state === 'loading' ? 'yuklanmoqda…' : '' }}</template>
        <template v-else-if="hard.length"><Icon name="x" :size="13" :stroke="3" /> {{ hard.length }} ta tip xatosi</template>
        <template v-else><Icon name="check" :size="13" :stroke="3" /> Tip xatosi yo‘q</template>
      </span>
      <code v-if="info" class="tsb-i" title="Kursor turgan nomning tipi">{{ info }}</code>
      <span v-else-if="ran" class="tsb-n">Kursorni istalgan nomga qo‘ying — tipi shu yerda chiqadi</span>
    </div>
    <ul v-if="hard.length" class="tsb-l">
      <li v-for="(e, i) in hard.slice(0, 6)" :key="i">
        <button type="button" @click="emit('goto', e.line, e.col)">{{ e.line }}-qator</button>
        <span><span class="tsb-m">{{ e.message }}</span><small v-if="e.hint" v-html="fmt(e.hint)"></small></span>
      </li>
    </ul>
    <ul v-if="aliases.length" class="tsb-l tsb-al" aria-label="Hisoblangan tiplar">
      <li v-for="a in aliases" :key="a.line + a.name"><button type="button" @click="emit('goto', a.line, 1)">{{ a.line }}</button><span class="tsb-m"><b>{{ a.name }}</b> → {{ a.text }}</span></li>
    </ul>
    <p v-if="names.length" class="tsb-n">Bu parchada e’lon qilinmagan nomlar: <template v-for="(x, i) in names.slice(0, 8)" :key="x">{{ i ? ', ' : '' }}<code>{{ x }}</code></template></p>
  </div>
</template>
