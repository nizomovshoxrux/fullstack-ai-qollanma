<script setup>
// Qayta urinish strategiyalari: xizmat 10 soniya yiqildi, 100 ta mijoz nima qiladi
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const ST = {
  now: ['Darhol qayta', 'har 200 ms da yana urinish'],
  fixed: ['Har 1 soniyada', 'doim bir xil kutadi'],
  exp: ['Kutish ortib boradi', '1, 2, 4, 8… s (≤ 30)'],
  jit: ['Ortib boradi + tasodif', 'tasodifiy: 0 … 2ⁿ s'],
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
const say = computed(() => breaker.value ? 'Saqlagich uzilgan paytda so‘rovlar **umuman ketmaydi**. Xizmat o‘ziga kelishga ulguradi, mijoz esa kutib o‘tirmay, darhol “keyinroq urinib ko‘ring” javobini oladi.'
  : st.value === 'now' ? `Xizmat tiklandi, lekin mijozlar uni **qaytadan yiqityapti**: soniyada ${Math.round(sim.value.peak)} ta so‘rov keladi, u esa uddalay olmaydi. 40 soniyada ham o‘ziga kelmadi.`
  : st.value === 'exp' ? 'Kutish vaqti har safar ikki baravar uzayadi, bu yaxshi. Lekin hamma **bir vaqtda** xato olgan edi, shuning uchun qayta urinishlar ham birga keladi — to‘lqin bo‘lib.'
  : st.value === 'jit' ? 'Har mijoz **tasodifiy** vaqt kutadi, shuning uchun so‘rovlar birdan emas, tarqalib keladi. Xizmat tiklangan zahoti hammasi joyida. Eng yaxshi tanlov shu.'
  : 'Hamma bir vaqtda xato oldi va endi har soniyaning **aynan bir paytida** birga qayta uradi. Xizmat har safar shu to‘lqin ostida qoladi.')
// 3D ustunlar: har biri — bir soniya, balandligi — shu soniyadagi so‘rovlar
const BN = computed(() => Array.from({ length: T }, (_, s) => { const a = sim.value.sm.slice(s / DT, (s + 1) / DT); return a.reduce((p, q) => p + q, 0) / a.length })), HY = v => Math.max(.04, Math.min(3.4, v / 520 * 3.4)), XT = t => (t / T - .5) * 10.2
const items = computed(() => { const o = BN.value.map((v, s) => ({ id: 's' + s, p: [XT(s + .5), 0, 0], z: [.14, s < play.value ? HY(v) : .03, .9], c: s >= play.value ? 'body' : v > CAP * 1.5 ? 'coral' : v > CAP ? 'amber' : 'green', k: 7 }))
  o.push({ id: 'down', p: [XT(15), 0, 0], z: [XT(20) - XT(10), .02, 2.1], c: 'coral', o: .35, sh: false, l: 'xizmat yiqilgan', lc: 'bad', la: 0, lz: 1.1 }, { id: 'cap', p: [0, HY(CAP), 0], z: [10.4, .02, 1.3], c: 'blue', o: .28, sh: false, l: `chegara: ${CAP}/s`, lc: 'sm', la: 1, lx: 4.3 }, { id: 'srv', s: 'model', m: 'server', p: [XT(T) + .85, 0, 0], z: .8, c: play.value >= FAIL[0] && play.value < FAIL[1] ? 'coral' : sim.value.sm[Math.min(T / DT - 1, Math.floor(play.value / DT))] > CAP * 1.5 ? 'coral' : 'teal' })
  ;[20, 40].forEach(s => o.push({ id: 'x' + s, p: [XT(s), 0, .75], z: .01, o: 0, sh: false, l: s + ' s', lc: 'bare sm', la: 0 })); return o })
</script>
<template>
  <WidgetFrame title="Xato bo‘lsa, qayta urinish: qanday kutish kerak?" :intro="`So‘rov xato bersa, dastur odatda qayta urinadi. ${CLIENTS} ta mijoz soniyada bir marta so‘rov yuboradi. 10-soniyada to‘lov xizmati ishdan chiqadi, 20-soniyada tiklanadi. Qayta urinish usulini tanlang va **tiklangandan keyin** nima bo‘lishini kuzating.`" note="Qoida: faqat vaqtinchalik xatoda qayta urining (`503`, javob kelmadi), faqat takrorlansa zarari yo‘q so‘rovlarda va 3–5 martadan ko‘p emas. Server `Retry-After` yuborsa, o‘sha vaqtni kuting.">
    <template #actions><button type="button" class="btn btn-sm" @click="run"><Icon name="reset" :size="14" /> Qayta o‘ynatish</button></template>
    <div class="jn-tabs"><button v-for="(v, k) in ST" :key="k" type="button" :class="{ on: k === st }" @click="st = k">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
    <label class="wd-ch"><input v-model="breaker" type="checkbox" /> Saqlagich (circuit breaker): 3 ta xatodan keyin 5–8 soniya umuman so‘rov yubormaslik</label>
    <Blocks3D :items="items" :h="380" :az="-.3" :el=".42" :floor=".5" :pad="{ x: 18, t: 28, b: 26 }" :label="`${ST[st][0]}: soniyada so‘rovlar`" />
    <div class="lbx-m rt-m">
      <div :class="{ bad: sim.peak > CAP * 1.5 }"><span>Tiklangach soniyada eng ko‘p so‘rov</span><b>{{ Math.round(sim.peak) }}/s</b></div>
      <div :class="{ bad: sim.rec == null || sim.rec > 3 }"><span>To‘liq tiklanish</span><b>{{ sim.rec == null ? '40 s dan ko‘p' : sim.rec < .2 ? 'darhol' : sim.rec.toFixed(1) + ' s' }}</b></div>
      <div><span>Muvaffaqiyatsiz so‘rovlar</span><b>{{ sim.bad }}</b></div>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
