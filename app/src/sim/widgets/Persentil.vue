<script setup>
// Persentillar: o‘rtacha nega yolg‘on gapiradi, bitta sahifada dumga tushish ehtimoli
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const slow = ref(3), tail = ref(2500), n = ref(20), N = 1000, NB = 22
// 1000 ta so‘rov: asosiy qismi 40–200 ms (lognormal), slow % i — `tail` atrofida
const rnd = s => { let t = s; return () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 } }
const data = computed(() => { const r = rnd(7), g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / .707 }, k = Math.round(N * slow.value / 100); return Array.from({ length: N }, (_, i) => (i < k ? tail.value * (.8 + r() * .4) : 82 * Math.exp(g() * .36))).sort((a, b) => a - b) })
const pct = p => data.value[Math.min(N - 1, Math.ceil(p / 100 * N) - 1)], avg = computed(() => data.value.reduce((a, b) => a + b, 0) / N), P = computed(() => ({ p50: pct(50), p95: pct(95), p99: pct(99) }))
// logarifmik o‘q: 20 ms … 6 s
const L0 = Math.log(20), L1 = Math.log(6000), bin = v => Math.max(0, Math.min(NB - 1, Math.floor((Math.log(v) - L0) / (L1 - L0) * NB))), X = v => ((Math.log(v) - L0) / (L1 - L0) - .5) * 10.4
const bins = computed(() => { const b = Array(NB).fill(0); data.value.forEach(v => b[bin(v)]++); return b }), top = computed(() => Math.max(...bins.value))
const ms = v => (v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' s' : Math.round(v) + ' ms'), one = computed(() => 1 - Math.pow(.95, n.value)), bad = computed(() => 1 - Math.pow(1 - slow.value / 100, n.value))
const items = computed(() => { const o = bins.value.map((c, i) => { const v = Math.exp(L0 + (i + .5) / NB * (L1 - L0)); return { id: 'b' + i, p: [(i + .5) / NB * 10.4 - 5.2, 0, 0], z: [.42, c ? Math.max(.07, c / top.value * 2.9) : .03, 1.1], c: v > P.value.p95 * 1.02 ? 'coral' : v > P.value.p50 ? 'amber' : 'green', k: 4 } })
  const f = (id, v, c, l, z, lc) => o.push({ id, s: 'model', m: 'flag', p: [X(v), 0, z], z: .72, c, l, lc, la: 0, k: 4 }); f('avg', avg.value, 'gray', 'o‘rtacha ' + ms(avg.value), 1.1, 'sm'); f('p50', P.value.p50, 'green', 'p50 ' + ms(P.value.p50), 2.3, 'ok'); f('p95', P.value.p95, 'amber', 'p95 ' + ms(P.value.p95), 1.7, 'on'); f('p99', P.value.p99, 'coral', 'p99 ' + ms(P.value.p99), 2.6, 'bad'); return o })
const say = computed(() => (slow.value === 0 ? 'Sekin so‘rov yo‘q: o‘rtacha va p95 bir-biriga yaqin. Bunday tizim faqat slaydlarda bo‘ladi.' : slow.value < 1 ? `Sekinlar ${slow.value} %: p95 **ham**, p99 ham ularni ko‘rmayapti. Uni faqat p99,9 yoki log ko‘rsatadi.` : slow.value < 5 ? `p95 — **${ms(P.value.p95)}**, “hammasi joyida”. p99 esa **${ms(P.value.p99)}**. Dashboard’da faqat p95 bo‘lsa, har ${Math.round(100 / slow.value)}-so‘rovdagi muammoni ko‘rmaysiz.` : `Endi p95 ham sakradi. O‘rtacha esa atigi **${ms(avg.value)}** — hech bir foydalanuvchi aslida bunday vaqtni ko‘rmagan: yo tez, yo juda sekin.`))
watch([slow, tail, n], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Persentillar: o‘rtacha nega yolg‘on gapiradi" intro="1000 ta so‘rov. Gorizontal o‘q — javob vaqti (logarifmik), balandlik — nechta so‘rov. Sekin so‘rovlar ulushini suring va **bayroqchalar** qanday ko‘chishini kuzating." note="Serverlarning p95 larini o‘rtachalab bo‘lmaydi: avval gistogrammalar qo‘shiladi, keyin persentil olinadi (Prometheus’da `histogram_quantile`).">
    <div class="wd-c"><label>Sekin so‘rovlar ulushi: <b>{{ String(slow).replace('.', ',') }} %</b><input v-model.number="slow" type="range" min="0" max="12" step="0.5" /></label><label>Sekini qancha: <b>{{ ms(tail) }}</b><input v-model.number="tail" type="range" min="400" max="5000" step="100" /></label><label>Bitta sahifadagi so‘rovlar: <b>{{ n }}</b><input v-model.number="n" type="range" min="1" max="60" /></label></div>
    <Blocks3D :items="items" :h="360" :az="-.2" :el=".46" :floor=".6" :pad="{ x: 20, t: 18, b: 30 }" label="Javob vaqtlari taqsimoti" />
    <div class="wd-st"><div><b>{{ ms(avg) }}</b><small>o‘rtacha — hech kim ko‘rmagan son</small></div><div class="ok"><b>{{ ms(P.p50) }}</b><small>p50: yarmi shundan tez</small></div><div><b>{{ ms(P.p95) }}</b><small>p95: 20 tadan bittasi sekinroq</small></div><div class="bad"><b>{{ ms(P.p99) }}</b><small>p99: 100 tadan bittasi sekinroq</small></div><div :class="{ bad: bad > .3 }"><b>{{ Math.round(bad * 100) }} %</b><small>shu sahifada kamida bitta sekin so‘rov ehtimoli</small></div></div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <p class="wd-hint">Sahifada {{ n }} ta so‘rov bo‘lsa, p95 dan sekinrog‘iga duch kelish ehtimoli: 1 − 0,95<sup>{{ n }}</sup> = <b>{{ Math.round(one * 100) }} %</b>.</p>
  </WidgetFrame>
</template>
