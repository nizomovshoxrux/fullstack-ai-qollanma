<script setup>
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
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
const nx = (c, cnt) => 110 + (c - (cnt - 1) / 2) * (200 / 9)
const ny = l => 4 + l * (76 / Math.max(1, height.value - 1))
const onPath = (l, c) => c === Math.floor(levels.value[l] / 2)
const seqFill = computed(() => Math.min(100, pages.value / 1e4 * 100))
watch([nExp, selExp], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Indeks: B-daraxt va to‘liq skan" intro="Jadval hajmini va nechta qator mos kelishini o‘zgartiring. PostgreSQL har safar **arzonroq** yo‘lni tanlaydi — indeks bor bo‘lsa ham, ba’zan uni ishlatmaydi." note="Taxminiy model: 8 KB sahifa, ~100 qator/sahifa, xotiradagi sahifa 6 mks, tasodifiy sahifa 12 mks. O‘rtacha tanlovda PostgreSQL **Bitmap Heap Scan** ni ham tanlaydi. Haqiqiy raqamlar uchun — `EXPLAIN (ANALYZE, BUFFERS)`.">
    <div class="wd-c">
      <label>Jadvaldagi qatorlar <b>{{ fmtN(N) }}</b><input v-model.number="nExp" type="range" min="3" max="8" step=".25" /></label>
      <label>Mos keladi <b>{{ fmtN(M) }} qator · {{ pct }}</b><input v-model.number="selExp" type="range" min="-7" max="0" step=".1" /></label>
    </div>
    <div class="ix-p"><button v-for="p in PRESET" :key="p[0]" type="button" @click="selExp = p[2] === -99 ? -nExp : p[2]"><code>{{ p[0] }}</code><span>{{ p[1] }}</span></button></div>
    <div class="ix">
      <section class="ix-m" :class="{ win: !useIdx }">
        <h5>Seq Scan <em v-if="!useIdx">✓ tanlandi</em></h5>
        <div class="ix-grid" aria-hidden="true"><i v-for="k in 60" :key="k" :class="{ on: k <= Math.ceil(seqFill * .6) }" :style="{ transitionDelay: k * 8 + 'ms' }"></i></div>
        <p>Hamma <b>{{ fmtN(pages) }}</b> sahifa o‘qiladi — nechta qator mos kelishidan qat’i nazar.</p>
        <div class="ix-bar"><i :style="{ width: scale(seqMs) + '%' }"></i><b>{{ ms(seqMs) }}</b></div>
      </section>
      <section class="ix-m ix-i" :class="{ win: useIdx }">
        <h5>Index Scan <em v-if="useIdx">✓ tanlandi</em></h5>
        <svg viewBox="0 0 220 96" class="ix-tree" aria-hidden="true">
          <template v-for="(cnt, l) in levels" :key="l">
            <template v-for="c in cnt" :key="c">
              <line v-if="l" :x1="nx(Math.floor((c - 1) * levels[l - 1] / cnt), levels[l - 1])" :y1="ny(l - 1) + 12" :x2="nx(c - 1, cnt)" :y2="ny(l)" class="ix-e" :class="{ on: onPath(l, c - 1) }" />
              <rect :x="nx(c - 1, cnt) - 9" :y="ny(l)" width="18" height="12" rx="3" :class="{ on: onPath(l, c - 1) }" />
            </template>
          </template>
        </svg>
        <p>Daraxt: <b>{{ height }} qavat</b> → {{ fmtN(Math.ceil(M / 350)) }} barg + <b>{{ fmtN(heap) }}</b> jadval sahifasi (tasodifiy).</p>
        <div class="ix-bar"><i :style="{ width: scale(idxMs) + '%' }"></i><b>{{ ms(idxMs) }}</b></div>
      </section>
    </div>
    <p class="wd-say">
      <template v-if="useIdx && M < 50">Bitta qator uchun {{ fmtN(N) }} o‘rniga <b>{{ height + 2 }} ta sahifa</b> o‘qildi. Jadval 100 baravar o‘ssa, daraxtga yana bitta qavat qo‘shiladi, xolos.</template>
      <template v-else-if="useIdx">Indeks hali foydali, lekin natija ko‘paygani sari har qator uchun jadvalga alohida “sakrash” kerak bo‘ladi.</template>
      <template v-else>Jadvalning katta qismi mos keladi — indeks orqali tasodifiy sakrashlardan ko‘ra hammasini ketma-ket o‘qish arzonroq. PostgreSQL to‘g‘ri tanladi, indeks “ishlamayapti” deb o‘ylamang.</template>
    </p>
  </WidgetFrame>
</template>
