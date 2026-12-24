<script setup>
// Qayta urinish strategiyalari: xizmat 10 soniya yiqildi, 100 ta mijoz nima qiladi
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const ST = {
  now: ['Darhol qayta', 'har 200 ms da yana urinish'],
  fixed: ['Belgilangan 1 s', 'har soniyada bir marta'],
  exp: ['Exponential', '1, 2, 4, 8… s (≤ 30)'],
  jit: ['Exponential + jitter', 'tasodifiy: 0 … 2ⁿ s'],
}
const st = ref('now'), breaker = ref(false)
const CLIENTS = 100, CAP = 130, T = 60, DT = .1, FAIL = [10, 20]
// deterministik tasodif — variantlarni adolatli solishtirish uchun
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 } }
function simulate(st, br) {
  const rnd = rng(7), c = Array.from({ length: CLIENTS }, () => ({ next: rnd(), tries: 0, open: 0, errs: 0 }))
  const reqs = [], fails = []; let bad = 0, dem = 100, budget = CAP * .3
  for (let i = 0; i < T / DT; i++) {
    const t = i * DT; let r = 0, f = 0
    const down = t >= FAIL[0] && t < FAIL[1]
    // yiqilish lahzasida hamma ulanishlar uziladi — mijozlar bir vaqtda xato oladi
    if (Math.abs(t - FAIL[0]) < DT / 2) for (const x of c) x.next = t
    const due = c.filter(x => t >= x.next)
    dem = dem * .8 + (due.length / DT) * .2
    // ortiqcha yukda server sekinlashadi: foydali ish kamayadi (congestion collapse)
    const eff = dem <= CAP ? 1 : Math.max(.06, 1 - (dem - CAP) / (CAP * 1.6))
    budget = Math.min(CAP * .3, budget + CAP * eff * DT)
    due.forEach(x => {
      if (br && t < x.open) { x.next = x.open; return }
      r++
      const ok = !down && budget >= 1
      if (ok) budget--
      if (ok) { x.tries = 0; x.errs = 0; x.next = t + 1 } else {
        f++; bad++; x.tries++; x.errs++
        if (br && x.errs >= 3) { x.open = t + 5 + rnd() * 3; x.errs = 2 }
        const base = Math.min(30, 2 ** (x.tries - 1))
        x.next = t + (st === 'now' ? .2 : st === 'fixed' ? 1 : st === 'exp' ? base : rnd() * base)
      }
    })
    reqs.push(r / DT); fails.push(f)
  }
  let rec = null
  for (let i = FAIL[1] / DT; i < T / DT - 20 && rec == null; i++) if (fails.slice(i, i + 20).every(f => !f) && reqs.slice(i, i + 20).some(r => r)) rec = i * DT - FAIL[1]
  const sm = reqs.map((_, i) => { const a = reqs.slice(Math.max(0, i - 5), i + 1); return a.reduce((p, q) => p + q, 0) / a.length })
  return { sm, bad, rec, peak: Math.max(...sm.slice(FAIL[1] / DT)) }
}
const sim = computed(() => simulate(st.value, breaker.value))
const play = ref(0)
let raf = 0, last = 0
function run() { cancelAnimationFrame(raf); play.value = 0; last = performance.now(); const f = ts => { play.value = Math.min(T, play.value + (ts - last) / 1000 * 8); last = ts; if (play.value < T) raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f); emit('finish') }
watch([st, breaker], run)
onMounted(() => setTimeout(run, 300))
onBeforeUnmount(() => cancelAnimationFrame(raf))
const say = computed(() => breaker.value ? 'Breaker ochiq turganda so‘rovlar **umuman ketmaydi** — xizmatga nafas olish imkoni beriladi, mijoz esa darhol “keyinroq urinib ko‘ring” oladi.'
  : st.value === 'now' ? `Mijozlar serverni **“o‘ldirib” turishadi**: u tiklandi, lekin soniyada ${Math.round(sim.value.peak)} so‘rov ostida ortiqcha yuklanib, deyarli foydali ish qilolmaydi — 40 soniyada ham o‘ziga kelmadi.`
  : st.value === 'exp' ? 'Yiqilish paytida hamma ulanishlar **birga** uzildi, shuning uchun qayta urinishlar ham birga keladi — to‘lqin-to‘lqin. Yaxshi, lekin bir necha soniya yo‘qotildi.'
  : st.value === 'jit' ? 'Tasodifiy kechikish to‘lqinni **yoyib yubordi**: tiklangan zahoti hamma joyida. AWS ham, Google ham aynan shuni tavsiya qiladi.'
  : 'Hamma bir vaqtda xato oldi → hamma har soniyaning **o‘sha lahzasida** qayta uradi. Server har safar to‘lqin ostida qoladi va o‘ziga kelolmaydi.')
const Y = v => 150 - Math.min(150, (v / 520) * 150)
const pts = computed(() => sim.value.sm.slice(0, Math.floor(play.value / DT)).map((v, i) => `${(i * DT / T) * 600},${Y(v)}`).join(' '))
</script>
<template>
  <WidgetFrame title="Qayta urinish: yiqilgan serverni kim o‘ldiradi?" :intro="`${CLIENTS} ta mijoz har soniyada so‘rov yuboradi. 10-soniyada to‘lov xizmati yiqiladi, 20-soniyada tiklanadi. Strategiyani tanlang va **tiklangandan keyin** nima bo‘lishini kuzating.`" note="Qoida: faqat vaqtinchalik xatolarda (`503`, timeout, tarmoq), faqat idempotent so‘rovlarda, chegara bilan (odatda 3–5 urinish). `Retry-After` kelsa — unga bo‘ysuning.">
    <template #actions><button type="button" class="btn btn-sm" @click="run"><Icon name="reset" :size="14" /> Qayta o‘ynatish</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in ST" :key="k" type="button" :class="{ on: k === st }" @click="st = k">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
    <label class="wd-ch"><input v-model="breaker" type="checkbox" /> Circuit breaker: 3 xatodan keyin 5–8 soniya umuman yubormaslik</label>
    <svg viewBox="-34 -8 640 184" class="rt-s" role="img" :aria-label="`${ST[st][0]}: soniyada so‘rovlar`">
      <rect :x="(FAIL[0] / T) * 600" y="0" :width="((FAIL[1] - FAIL[0]) / T) * 600" height="150" class="rt-down" />
      <text :x="(FAIL[0] / T) * 600 + 6" y="14" class="rt-lt">xizmat yiqilgan</text>
      <line x1="0" x2="600" :y1="Y(CAP)" :y2="Y(CAP)" class="rt-cap" /><text x="600" :y="Y(CAP) - 5" class="rt-lt" text-anchor="end">server chidaydigan chegara: {{ CAP }}/s</text>
      <g v-for="v in [0, 200, 400]" :key="v"><line x1="0" x2="600" :y1="Y(v)" :y2="Y(v)" class="rt-g" /><text x="-6" :y="Y(v) + 4" class="rt-ax" text-anchor="end">{{ v }}</text></g>
      <g v-for="s in [0, 20, 40, 60]" :key="s"><text :x="(s / T) * 600" y="168" class="rt-ax" text-anchor="middle">{{ s }} s</text></g>
      <polyline :points="pts" class="rt-l" :class="{ hot: sim.peak > CAP }" />
    </svg>
    <div class="lbx-m rt-m">
      <div :class="{ bad: sim.peak > CAP * 1.5 }"><span>Tiklangach eng yuqori yuk</span><b>{{ Math.round(sim.peak) }}/s</b></div>
      <div :class="{ bad: sim.rec == null || sim.rec > 3 }"><span>To‘liq tiklanish</span><b>{{ sim.rec == null ? '40 s dan ko‘p' : sim.rec < .2 ? 'darhol' : sim.rec.toFixed(1) + ' s' }}</b></div>
      <div><span>Muvaffaqiyatsiz so‘rovlar</span><b>{{ sim.bad }}</b></div>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
