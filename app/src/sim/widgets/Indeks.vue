<script setup>
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
const emit = defineEmits(['finish'])
const nExp = ref(6)      // 10^x qator
const selExp = ref(-4)   // ulush 10^x
const PRESET = [
  ["WHERE email = 'ali@…'", 'noyob', -99], ["WHERE created_at > now() - '1 day'", '0.1%', -3], ["WHERE status = 'open'", '40%', Math.log10(.4)],
]
const N = computed(() => Math.round(10 ** nExp.value))
const M = computed(() => Math.max(1, Math.round(N.value * Math.min(1, 10 ** selExp.value))))
const pages = computed(() => Math.max(1, Math.ceil(N.value / 100)))      // ~80 baytli qator, 8 KB sahifa
const height = computed(() => Math.max(1, Math.ceil(Math.log(N.value) / Math.log(350))))
const seqMs = computed(() => pages.value * .006 + N.value * .00006)
const heap = computed(() => Math.min(pages.value, pages.value * (1 - Math.exp(-M.value / pages.value))))
const idxPages = computed(() => height.value + Math.ceil(M.value / 350) + Math.ceil(heap.value))
const idxMs = computed(() => idxPages.value * .012 + M.value * .0002)
const useIdx = computed(() => idxMs.value < seqMs.value)
const fmtN = n => (n >= 1e9 ? (n / 1e9).toFixed(1) + ' mlrd' : n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + ' mln' : n >= 1e3 ? Math.round(n / 1e3) + ' ming' : String(Math.round(n)))
const ms = v => (v >= 1000 ? (v / 1000).toFixed(1) + ' s' : (v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : Math.round(v)) + ' ms')
const pct = computed(() => { const p = M.value / N.value * 100; return p < .01 ? p.toExponential(0) + '%' : p < 1 ? p.toFixed(2) + '%' : Math.round(p) + '%' })
const scale = v => Math.min(100, Math.max(2, (Math.log10(v) + 2) / 7 * 100))
// daraxt chizmasi: har qavatda ko‘pi bilan 9 tugun, o‘rtadan pastga yo‘l yoritiladi
const levels = computed(() => Array.from({ length: height.value }, (_, i) => Math.min(9, 3 ** i)))
const onPath = (l, c) => c === Math.floor(levels.value[l] / 2)
const seqFill = computed(() => Math.min(100, pages.value / 1e4 * 100))
watch([nExp, selExp], () => emit('finish'))
// chapda — daraxt, o‘ngda — jadval sahifalari; tanlangan yo‘l yoritiladi
const items = computed(() => { const o = [], L = levels.value, top = 1 + (L.length - 1) * 1.15, U3 = useIdx.value, hp = U3 ? Math.max(1, Math.min(60, Math.round(heap.value / pages.value * 60))) : 0, NX = (c, n) => -4.6 + (c - (n - 1) / 2) * (n > 5 ? .66 : 1.3)
  L.forEach((n, l) => { for (let c = 0; c < n; c++) { const on = U3 && onPath(l, c), y = top - l * 1.15; o.push({ id: `t${l}-${c}`, p: [NX(c, n), y, 0], z: [n > 5 ? .54 : .95, .42, .7], c: on ? 'green' : 'body', g: on ? .3 : 0, l: l === 0 ? 'B-daraxt' : null, lc: U3 ? 'ok' : '' }); if (l) { const q = Math.floor(c * L[l - 1] / n), hot = on && onPath(l - 1, q); o.push({ id: `e${l}-${c}`, s: 'link', p: [NX(q, L[l - 1]), y + 1.15, 0], b: [NX(c, n), y + .42, 0], z: hot ? .055 : .025, c: hot ? 'green' : 'gray', g: hot ? .4 : 0, sh: false }) } } })
  for (let k = 0; k < 60; k++) { const x = .6 + (k % 10) * .62, z = -1.55 + Math.floor(k / 10) * .62, seq = !U3 && k < Math.ceil(seqFill.value * .6), ix = U3 && (k * 23 % 60) < hp; o.push({ id: 'p' + k, p: [x, 0, z], z: [.54, ix ? .55 : seq ? .38 : .16, .54], c: ix ? 'green' : seq ? 'amber' : 'body2', g: ix || seq ? .15 : 0, k: 2.4 + (k % 10) * .35, l: k === 4 ? 'Jadval sahifalari' : null, lc: U3 ? '' : 'on' }) }
  if (U3) { const c = Math.floor(L[L.length - 1] / 2), i = [...Array(60).keys()].find(k => k * 23 % 60 === 0); o.push({ id: 'jump', s: 'link', p: [NX(c, L[L.length - 1]) + .2, top - (L.length - 1) * 1.15 + .2, 0], b: [.6 + (i % 10) * .62, .6, -1.55 + Math.floor(i / 10) * .62], z: .045, c: 'green', g: .4, sh: false }) }
  return o })
</script>
<template>
  <WidgetFrame title="Indeks: kerakli qatorni tez topish" intro="**Indeks** — kitob oxiridagi ko‘rsatkichga o‘xshaydi: so‘z qaysi betda ekanini aytadi, butun kitobni varaqlamaysiz. Jadval hajmini va nechta qator kerakligini o‘zgartiring: baza har safar **arzonroq** yo‘lni tanlaydi, ba’zan indeks bo‘lsa ham uni ishlatmaydi." note="Raqamlar taxminiy: baza ma’lumotni 8 KB lik sahifalar bilan o‘qiydi, bitta sahifada 100 ga yaqin qator bor. Haqiqiy raqamni `EXPLAIN (ANALYZE, BUFFERS)` ko‘rsatadi.">
    <div class="wd-c">
      <label>Jadvaldagi qatorlar <b>{{ fmtN(N) }}</b><input v-model.number="nExp" type="range" min="3" max="8" step=".25" /></label>
      <label>Mos keladi <b>{{ fmtN(M) }} qator · {{ pct }}</b><input v-model.number="selExp" type="range" min="-7" max="0" step=".1" /></label>
    </div>
    <div class="ix-p"><button v-for="p in PRESET" :key="p[0]" type="button" @click="selExp = p[2] === -99 ? -nExp : p[2]"><code>{{ p[0] }}</code><span>{{ p[1] }}</span></button></div>
    <Blocks3D :items="items" :h="350" :az="-.26" :el=".5" :floor=".7" :pad="{ x: 8, t: 24, b: 8 }" label="B-daraxt va jadval sahifalari, 3D" />
    <div class="ix">
      <section class="ix-m" :class="{ win: !useIdx }">
        <h5>Seq Scan <em v-if="!useIdx">✓ tanlandi</em></h5>
        <p>Hamma <b>{{ fmtN(pages) }}</b> sahifa o‘qiladi. Kerakli qator bitta bo‘lsa ham, baza hammasini ko‘rib chiqadi.</p>
        <div class="ix-bar"><i :style="{ width: scale(seqMs) + '%' }"></i><b>{{ ms(seqMs) }}</b></div>
      </section>
      <section class="ix-m ix-i" :class="{ win: useIdx }">
        <h5>Index Scan <em v-if="useIdx">✓ tanlandi</em></h5>
        <p>Daraxt: <b>{{ height }} qavat</b> → {{ fmtN(Math.ceil(M / 350)) }} barg + <b>{{ fmtN(heap) }}</b> jadval sahifasi (tasodifiy).</p>
        <div class="ix-bar"><i :style="{ width: scale(idxMs) + '%' }"></i><b>{{ ms(idxMs) }}</b></div>
      </section>
    </div>
    <p class="wd-say">
      <template v-if="useIdx && M < 50">Bitta qator uchun {{ fmtN(N) }} o‘rniga <b>{{ height + 2 }} ta sahifa</b> o‘qildi. Jadval 100 baravar kattalashsa ham, daraxtga faqat bitta qavat qo‘shiladi, ya’ni deyarli sekinlashmaydi.</template>
      <template v-else-if="useIdx">Indeks hali foydali. Lekin har topilgan qator uchun jadvalga alohida borish kerak, shuning uchun natija ko‘paygani sari foydasi kamayadi.</template>
      <template v-else>Jadvalning katta qismi kerak. Har qator uchun alohida yugurgandan ko‘ra, hammasini boshidan oxirigacha o‘qish arzonroq. Baza to‘g‘ri tanladi, indeks “ishlamayapti” degani emas.</template>
    </p>
  </WidgetFrame>
</template>
