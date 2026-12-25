<script setup>
// Big-O: n o‘sganda ish qancha ko‘payadi + brauzerning o‘zida haqiqiy o‘lchov
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const p = ref(3) // n = 10^p
const n = computed(() => Math.round(10 ** p.value))
const L = [
  ['O(1)', 'hash jadvaldan olish', () => 1, 'var(--teal)'],
  ['O(log n)', 'ikkilik qidiruv, B-daraxt', x => Math.log2(x), 'var(--teal)'],
  ['O(n)', 'ro‘yxatni bir marta aylanish', x => x, 'var(--blue)'],
  ['O(n log n)', 'saralash', x => x * Math.log2(x), 'var(--blue)'],
  ['O(n²)', 'sikl ichida sikl', x => x * x, 'var(--amber)'],
  ['O(2ⁿ)', 'hamma kombinatsiyani sinash', x => (x > 1000 ? Infinity : 2 ** x), 'var(--coral)'],
]
const OPS = 1e8 // sekundiga sodda amal
const num = x => (x === Infinity || x > 1e30 ? '∞' : x < 1000 ? String(Math.round(x * 10) / 10).replace('.', ',') : x < 1e15 ? Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ' ') : x.toExponential(0).replace('e+', '·10^'))
const time = x => { const s = x / OPS; if (s === Infinity || s > 3e17) return 'koinot umridan uzun'; const U = [[31557600 * 1000, 'ming yil'], [31557600, 'yil'], [86400, 'kun'], [3600, 'soat'], [60, 'daqiqa'], [1, 's']]; for (const [k, u] of U) if (s >= k) return `${num(s / k)} ${u}`; return s >= 1e-3 ? `${num(s * 1e3)} ms` : s >= 1e-6 ? `${num(s * 1e6)} µs` : 'bir zumda' }
const rows = computed(() => L.map(([o, d, f, c]) => { const v = f(n.value); return { o, d, c, v, w: Math.max(1.5, Math.min(100, (Math.log10(Math.max(v, 1)) + .25) / 13 * 100)), t: time(v), bad: v / OPS > 1 } }))
const BC = ['teal', 'teal', 'blue', 'blue', 'amber', 'coral'], items = computed(() => rows.value.map((r, i) => ({ id: r.o, p: [(i - 2.5) * 1.75, 0, 0], z: [1.15, .1 + r.w / 100 * 4.4, 1.15], c: r.bad ? 'coral' : BC[i], g: r.bad ? .2 : 0, l: r.o, ls: r.t, lc: r.bad ? 'bad mono' : 'mono', k: 2.4 })))
const say = computed(() => (n.value <= 100 ? 'Ma’lumot kam bo‘lsa, hamma usul tez ishlaydi. Shuning uchun kompyuteringizda 50 ta sinov yozuvi bilan farqni sezmaysiz, serverda esa muammo chiqadi.' : n.value < 1e5 ? `${num(n.value)} ta element — oddiy jadval hajmi. \`O(n²)\` usulida bu allaqachon **${num(n.value ** 2)}** ta amal: ${time(n.value ** 2)}.` : `Shu hajmda \`O(n²)\` ${time(n.value ** 2)} vaqt oladi, \`O(n log n)\` esa ${time(n.value * Math.log2(n.value))}. Kuchliroq server sotib olish yordam bermaydi: 10 baravar tez protsessor 10 yillik ishni 1 yilga tushiradi, xolos. Usulni almashtirish kerak.`))
// haqiqiy o‘lchov: bir xil vazifa, ikki usul
const res = ref([]), busy = ref(false)
async function bench() {
  busy.value = true; res.value = []; emit('finish')
  for (const N of [1000, 4000, 16000]) {
    await new Promise(r => setTimeout(r, 40))
    const a = Array.from({ length: N }, (_, i) => 'user-' + ((i * 7919) % 1000003)), b = a.map((x, i) => (i % 2 ? x : x + 'x'))
    let c1 = 0, c2 = 0, t = performance.now(); for (const x of b) if (a.includes(x)) c1++
    const t1 = performance.now() - t; await new Promise(r => setTimeout(r, 20))
    t = performance.now(); const s = new Set(a); for (const x of b) if (s.has(x)) c2++
    const t2 = performance.now() - t; res.value = [...res.value, { N, t1, t2, ok: c1 === c2 }]
  }
  busy.value = false
}
const maxT = computed(() => Math.max(1, ...res.value.map(r => r.t1)))
const ms = x => (x < 10 ? x.toFixed(1).replace('.', ',') : Math.round(x)) + ' ms'
watch(p, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Big-O: ma’lumot ko‘paysa, ish qancha ko‘payadi" intro="**Big-O** kod qanchalik tez ekanini emas, ma’lumot ko‘payganda u **qancha sekinlashishini** aytadi. `n` — elementlar soni. `O(n)` — ma’lumot 10 baravar ko‘paysa, ish ham 10 baravar; `O(n²)` — 100 baravar.
**Nima qilasiz:** surgichni suring va ustunlarni solishtiring. Har bir qavat — 10 baravar ko‘p ish." note="Vaqtlar taxminiy: kompyuter soniyasiga 100 million oddiy amal bajaradi deb olingan. Muhimi aniq vaqt emas, **qaysi ustun qanday o‘sishi**.">
    <div class="wd-c"><label>Elementlar soni: <b>n = {{ num(n) }}</b><input v-model.number="p" type="range" min="1" max="7" step="0.5" /></label></div>
    <Blocks3D :items="items" :h="380" :az="-.3" :el=".38" :floor=".9" :pad="{ x: 20, t: 50, b: 8 }" label="O‘sish sur’ati ustunlari, 3D" />
    <ul class="bo"><li v-for="r in rows" :key="r.o" :class="{ bad: r.bad }"><code>{{ r.o }}</code><span class="bo-b"><i :style="{ width: r.w + '%', background: r.c }"></i></span><b>{{ r.t }}</b><small>{{ r.d }}</small></li></ul>
    <p class="wd-say" v-html="fmt(say)"></p>
    <div class="bo-t"><div><b>Haqiqiy o‘lchov — shu qurilmada</b><p v-html="fmt('Vazifa: ikkinchi ro‘yxatdagi har nom birinchisida bormi? Birinchi usul `array.includes` ro‘yxatni har safar boshidan ko‘rib chiqadi, ikkinchisi `Set.has` esa joyini darhol hisoblab topadi.')"></p></div><button type="button" class="btn btn-pri btn-sm" :disabled="busy" @click="bench"><Icon name="play" :size="14" /> {{ busy ? 'O‘lchanyapti…' : 'O‘lchash' }}</button></div>
    <table v-if="res.length" class="bo-r"><thead><tr><th>n</th><th>includes — O(n²)</th><th>Set — O(n)</th></tr></thead><tbody><tr v-for="r in res" :key="r.N"><td>{{ num(r.N) }}</td><td><i :style="{ width: r.t1 / maxT * 70 + '%' }" class="bad"></i>{{ ms(r.t1) }}</td><td><i :style="{ width: r.t2 / maxT * 70 + '%' }"></i>{{ ms(r.t2) }}</td></tr></tbody></table>
    <p v-if="res.length === 3" class="wd-hint" v-html="fmt(`Ma’lumot **4 baravar** ko‘payganda \`includes\` vaqti ~${Math.max(2, Math.round(res[2].t1 / Math.max(.1, res[1].t1)))} baravar, \`Set\` vaqti ~${Math.max(1, Math.round(res[2].t2 / Math.max(.1, res[1].t2)))} baravar oshdi. Javob bir xil, farq faqat usulda.`)"></p>
  </WidgetFrame>
</template>
