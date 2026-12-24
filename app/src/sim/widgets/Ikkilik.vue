<script setup>
// Ikkilik qidiruv: har qadamda yarmi tashlanadi
import { ref, computed, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const A = Array.from({ length: 31 }, (_, i) => 3 + i * 3 + ((i * i) % 3))
const x = ref(A[22]), st = ref(null), log = ref([])
const run = v => { const s = []; let lo = 0, hi = A.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; s.push({ lo, hi, mid }); if (A[mid] === v) return { s, i: mid }; if (A[mid] < v) lo = mid + 1; else hi = mid - 1 } return { s, i: -1, at: lo } }
const R = computed(() => run(x.value)), k = ref(0)
const cur = computed(() => R.value.s[Math.min(k.value, R.value.s.length - 1)]), done = computed(() => k.value >= R.value.s.length - 1)
let tm = 0
const pick = v => { clearInterval(tm); x.value = v; k.value = 0; emit('finish') }
const step = () => { if (!done.value) k.value++; emit('finish') }
const play = () => { clearInterval(tm); k.value = 0; emit('finish'); tm = setInterval(() => { if (done.value) clearInterval(tm); else k.value++ }, 900) }
onBeforeUnmount(() => clearInterval(tm))
const lin = computed(() => { const i = A.findIndex(a => a >= x.value); return i < 0 ? A.length : i + 1 })
const say = computed(() => { const c = cur.value, m = A[c.mid]; return m === x.value ? `O‘rtadagi **${m}** — topildi! ${R.value.s.length} qadam. Birma-bir qarasak, ${lin.value} qadam bo‘lardi.` : m < x.value ? `O‘rtada **${m}** < ${x.value}: demak chap yarmida bo‘lishi mumkin emas. \`lo = mid + 1\`` + (done.value ? ` va oraliq bo‘shadi — bunday son **yo‘q**. U ${R.value.at}-o‘ringa qo‘yilardi.` : '') : `O‘rtada **${m}** > ${x.value}: o‘ng yarmi tashlanadi. \`hi = mid − 1\`` + (done.value ? ` va oraliq bo‘shadi — bunday son **yo‘q**. U ${R.value.at}-o‘ringa qo‘yilardi.` : '') })
void st; void log
// o‘yin: 1..1000
const g = ref(null)
const start = () => { g.value = { s: 1 + Math.floor(Math.random() * 1000), n: 0, lo: 1, hi: 1000, v: 500, msg: 'Men 1 dan 1000 gacha son o‘yladim. **10 urinishda** toping.', win: false }; emit('finish') }
const guess = () => { const o = g.value, v = +o.v; if (!v || o.win) return; const n = o.n + 1, left = o.hi - o.lo + 1; if (v === o.s) g.value = { ...o, n, win: true, msg: `Topdingiz! **${n}** urinish. ${n <= 10 ? 'Har safar yarmini tashlasangiz, 10 tadan oshmaydi: 2¹⁰ = 1024.' : 'O‘rtadan boshlab ko‘ring — 10 ta yetadi.'}` }; else { const lo = v < o.s ? Math.max(o.lo, v + 1) : o.lo, hi = v > o.s ? Math.min(o.hi, v - 1) : o.hi; g.value = { ...o, n, lo, hi, v: '', msg: `${v} — ${v < o.s ? 'kichik' : 'katta'}. Qolgan oraliq: ${lo}–${hi} (${left} tadan ${hi - lo + 1} ta qoldi).` } } }
</script>
<template>
  <WidgetFrame title="Ikkilik qidiruv: har qadamda yarmi tashlanadi" intro="Saralangan qatorda birorta sonni bosing yoki qatorda **yo‘q** sonni yozing." note="Shart bitta: ma’lumot **saralangan** bo‘lsin. Bazadagi indeks ham shu g‘oyada: milliard qatordan bittasi — 4–5 ta sahifa o‘qish.">
    <template #actions><button type="button" class="btn btn-soft btn-sm" @click="play"><Icon name="play" :size="14" /> O‘ynatish</button><button type="button" class="btn btn-sm" :disabled="done" @click="step">Qadam</button></template>
    <div class="cd-in"><label>Qidirilayotgan son<input :value="x" type="text" inputmode="numeric" maxlength="3" @change="pick(Number($event.target.value) || 0)" /></label><button type="button" class="btn btn-sm" @click="pick(A[7] + 1 === A[8] ? A[7] + 2 : A[7] + 1)">Qatorda yo‘q son</button></div>
    <div class="ik"><button v-for="(a, i) in A" :key="i" type="button" :class="{ out: i < cur.lo || i > cur.hi, mid: i === cur.mid, hit: i === cur.mid && a === x, tgt: a === x }" :aria-label="String(a)" @click="pick(a)">{{ a }}<i v-if="i === cur.lo">lo</i><i v-if="i === cur.hi" class="h">hi</i><i v-if="i === cur.mid" class="m">mid</i></button></div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <table class="bo-r ik-t"><thead><tr><th>Elementlar</th><th>Birma-bir (eng yomoni)</th><th>Ikkilik</th></tr></thead><tbody><tr><td>31</td><td>31</td><td>5</td></tr><tr><td>1 000</td><td>1 000</td><td>10</td></tr><tr><td>1 000 000</td><td>1 000 000</td><td>20</td></tr><tr><td>1 000 000 000</td><td>1 000 000 000</td><td>30</td></tr></tbody></table>
    <div class="ik-g"><button v-if="!g" type="button" class="btn btn-pri btn-sm" @click="start">O‘yin: sonni top</button>
      <template v-else><p v-html="fmt(g.msg)"></p><form v-if="!g.win" class="cd-p" @submit.prevent="guess"><input v-model="g.v" class="by-in hj-in" type="number" min="1" max="1000" aria-label="Taxmin" /><button class="btn btn-soft btn-sm">Tekshirish</button><span class="wd-hint">{{ g.n }}-urinishdan keyin</span></form><button v-else type="button" class="btn btn-sm" @click="start">Yana</button><div class="ik-r"><i :style="{ left: (g.lo - 1) / 10 + '%', width: (g.hi - g.lo + 1) / 10 + '%' }"></i></div></template></div>
  </WidgetFrame>
</template>
