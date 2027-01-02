<script setup>
// Uch algoritm bir xil trafikda: fixed window, sliding window, token bucket
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
const emit = defineEmits(['finish'])
const LIM = 10, WIN = 10          // 10 so‘rov / 10 soniya
const SPAN = 30
const now = ref(0)
const running = ref(false)
const rate = ref(0)
const events = ref([])            // { t, f, s, b }  true — o‘tdi
let tokens = LIM, lastTok = 0, acc = 0, lastReal = 0, raf = 0, queue = []
const tok = ref(LIM)
const ALG = [
  { k: 'f', t: 'Fixed window', d: 'Vaqt 10 soniyalik bo‘laklarga bo‘linadi, har bo‘lakda 10 ta so‘rovga ruxsat. Oddiy. Kamchiligi: bo‘lak oxirida 10 ta, keyingisining boshida yana 10 ta — bir soniyada **20 ta** o‘tib ketadi.' },
  { k: 's', t: 'Sliding window', d: 'Har so‘rovda “oxirgi 10 soniyada nechta bo‘ldi?” deb qaraydi. Aldab bo‘lmaydi, lekin har so‘rovning vaqtini eslab turish kerak.' },
  { k: 'b', t: 'Token bucket', d: 'Chelakda 10 ta “chipta” bor, har so‘rov bittasini oladi, soniyada bittasi qaytib qo‘shiladi. Birdan 10 ta yuborsa bo‘ladi, keyin sekinlashadi.' },
]
function hit(t) {
  const ev = events.value
  const winStart = Math.floor(t / WIN) * WIN
  const f = ev.filter(e => e.f && e.t >= winStart).length < LIM
  const s = ev.filter(e => e.s && e.t > t - WIN).length < LIM
  tokens = Math.min(LIM, tokens + (t - lastTok)); lastTok = t
  const b = tokens >= 1
  if (b) tokens--
  tok.value = tokens
  ev.push({ t, f, s, b, id: t + '-' + ev.length })
  if (ev.length > 400) ev.splice(0, 100)
}
function burst(n, at = 0) { for (let i = 0; i < n; i++) queue.push(now.value + at + i * .06); start(); emit('finish') }
function edge() { const w = Math.ceil((now.value + 1.5) / WIN) * WIN; for (let i = 0; i < 10; i++) { queue.push(w - .7 + i * .06); queue.push(w + .1 + i * .06) } start(); emit('finish') }
function loop(ts) {
  if (!running.value) return
  const dt = Math.min(.1, (ts - lastReal) / 1000) * 1.6; lastReal = ts
  now.value += dt
  acc += rate.value * dt
  while (acc >= 1) { acc--; queue.push(now.value) }
  queue.sort((a, b) => a - b)
  while (queue.length && queue[0] <= now.value) hit(queue.shift())
  tokens = Math.min(LIM, tokens + (now.value - lastTok)); lastTok = now.value; tok.value = tokens
  raf = requestAnimationFrame(loop)
}
function start() { if (running.value) return; running.value = true; lastReal = performance.now(); raf = requestAnimationFrame(loop) }
function stop() { running.value = false; cancelAnimationFrame(raf) }
function reset() { stop(); now.value = 0; events.value = []; queue = []; tokens = LIM; lastTok = 0; tok.value = LIM; acc = 0 }
const vis = computed(() => events.value.filter(e => now.value - e.t < SPAN))
const wins = computed(() => { const o = []; for (let w = Math.floor((now.value - SPAN) / WIN) * WIN; w <= now.value; w += WIN) if (w > now.value - SPAN && w > 0) o.push(w); return o })
const stat = k => { const v = vis.value; return { ok: v.filter(e => e[k]).length, no: v.filter(e => !e[k]).length } }
const max1 = k => { const v = events.value.filter(e => e[k]); let m = 0; for (let i = 0; i < v.length; i++) { let j = i; while (j < v.length && v[j].t - v[i].t < 1) j++; m = Math.max(m, j - i) } return m }
// 3D lenta: so‘rovlar chapga suriladi. O‘tgani — yo‘lakda turgan yashil kub, rad etilgani — oldinga tushib qolgan qizil
const W = 9.6, PX = t => W / 2 - (now.value - t) / SPAN * W, ZL = { f: -1.7, s: 0, b: 1.7 }
const items = computed(() => { const o = [], ev = vis.value.slice(-70)
  ALG.forEach(a => { const z = ZL[a.k]; o.push({ id: 'p' + a.k, p: [0, 0, z], z: [W + .2, .1, 1.35], c: 'body', l: a.t, lc: 'on', la: 1, lx: -W / 2 + 1, lz: -.62, ly: .1 })
    const H = {}; ev.forEach(e => { const ok = e[a.k], b = Math.floor(e.t / .5), k = (ok ? 'o' : 'x') + b, n = (H[k] = (H[k] || 0) + 1) - 1; o.push({ id: a.k + e.id, p: [PX(b * .5 + .25), .1 + Math.floor(n / 2) * .17, z + (ok ? -.34 : .3) + (n % 2) * .17], z: [.145, .155, .155], c: ok ? 'green' : 'coral', g: ok ? .1 : .3, snap: true, out: true, sh: false }) }) })
  wins.value.forEach(w => o.push({ id: 'w' + w, p: [PX(w), .1, ZL.f], z: [.05, .8, 1.3], c: 'blue', o: .45, snap: true, out: true, sh: false }))
  const L0 = Math.max(-W / 2, PX(now.value - WIN)); o.push({ id: 'sw', p: [(L0 + W / 2) / 2, .1, ZL.s], z: [W / 2 - L0, .62, 1.24], c: 'cyan', o: .2, sh: false })
  for (let k = 0; k < LIM; k++) o.push({ id: 't' + k, s: 'cyl', p: [W / 2 + .55, .02 + k * .13, ZL.b], z: [.62, .1, .62], c: 'amber', o: tok.value >= k + 1 ? 1 : .12, fade: true, k: 9, ...(k === LIM - 1 ? { l: tok.value.toFixed(0) + ' token', lc: 'sm', la: 1 } : {}) }); return o })
const root = ref(null)
let io
onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop() }); io.observe(root.value) })
onBeforeUnmount(() => { stop(); io && io.disconnect() })
</script>
<template>
  <div ref="root">
    <WidgetFrame title="So‘rovlar sonini cheklash: uch usul" :intro="`Rate limit — bir odam ma’lum vaqtda nechta so‘rov yubora olishini cheklash. Bu yerda chegara: **${WIN} soniyada ${LIM} ta**. Tugmalar bilan so‘rov yuboring va bir xil oqimda uch usul nimani o‘tkazib yuborishini solishtiring. **Oyna chegarasi** tugmasini albatta bosing.`" note="Serverlar bir nechta bo‘lsa, hisob Redis’da yuritiladi: birinchi usul — `INCR` + `EXPIRE`, ikkinchisi — sorted set, uchinchisi — Lua skript (ikki so‘rov bir vaqtda kelganda adashmasligi uchun).">
      <template #actions><button type="button" class="btn btn-sm" @click="running ? stop() : start()"><Icon :name="running ? 'pause' : 'play'" :size="14" /> {{ running ? 'To‘xtatish' : 'Vaqtni yurgizish' }}</button><button type="button" class="btn btn-sm" @click="reset"><Icon name="reset" :size="14" /></button></template>
      <div class="rl-b">
        <button type="button" class="btn btn-soft btn-sm" @click="burst(1)">1 ta so‘rov</button>
        <button type="button" class="btn btn-soft btn-sm" @click="burst(15)">Portlash: 15 ta</button>
        <button type="button" class="btn btn-soft btn-sm" @click="edge">Oyna chegarasi: 10 + 10</button>
        <label>Doimiy trafik <b>{{ rate.toFixed(1) }}/s</b><input v-model.number="rate" type="range" min="0" max="4" step=".1" @input="rate && start()" /></label>
      </div>
      <Blocks3D :items="items" :h="360" :az="-.2" :el=".66" :floor=".5" :pad="{ x: 14, t: 24, b: 16 }" label="Uch algoritm: so‘rovlar vaqt o‘qida" />
      <div class="wd-st"><div v-for="a in ALG" :key="a.k" :class="{ bad: max1(a.k) > LIM }"><b>{{ stat(a.k).ok }} <span class="rl-no">/ {{ stat(a.k).no }} rad</span></b><small><strong>{{ a.t }}.</strong> {{ a.d.replace(/\*\*/g, '') }} 1 soniyada eng ko‘pi: {{ max1(a.k) }}</small></div></div>
      <p class="wd-hint">Vaqt: {{ now.toFixed(1) }} s · Yashil — o‘tdi, qizil — <code>429 Too Many Requests</code>.</p>
    </WidgetFrame>
  </div>
</template>
