<script setup>
// Load balancing: so‘rovlar serverlarga taqsimlanadi, navbat va kechikish jonli o‘lchanadi
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
const emit = defineEmits(['finish'])
const ALG = { rr: ['Round robin', 'navbat bilan: 1, 2, 3, 4, 1…'], lc: ['Least connections', 'kimda ish kam bo‘lsa, unga'], p2c: ['Ikkitadan yaxshisi', 'tasodifiy ikkitadan bo‘shrog‘iga'] }
const alg = ref('rr'), rps = ref(7), slow = ref(true), running = ref(false)
const CAP = 6
const S = reactive([0, 1, 2, 3].map(i => ({ i, y: 28 + i * 54, q: [], cur: null, served: 0, down: 0 })))
let fly = [], ids = 0, rr = 0, acc = 0, last = 0, raf = 0, lat = [], hist = []
const tick = ref(0)
const m = reactive({ p50: 0, p95: 0, drop: 0, n: 0 })
const speed = i => (slow.value && i === 1 ? .35 : 1)
const load = s => s.q.length + (s.cur ? 1 : 0)
function pick() {
  if (alg.value === 'rr') { rr = (rr + 1) % 4; return rr }
  if (alg.value === 'lc') { let b = 0; for (let i = 1; i < 4; i++) if (load(S[i]) < load(S[b])) b = i; return b }
  const a = Math.floor(Math.random() * 4); let b = Math.floor(Math.random() * 3); if (b >= a) b++
  return load(S[a]) <= load(S[b]) ? a : b
}
function loop(ts) {
  if (!running.value) return
  const dt = Math.min(.05, (ts - last) / 1000) * .5; last = ts // sekinlashtirilgan: 1 soniya ekranda — yarim soniya modelda
  acc += rps.value * dt
  while (acc >= 1) { acc--; const s = pick(); fly.push({ id: ++ids, s, p: 0, cost: .15 + Math.random() * .5, t: 0 }) }
  for (const r of fly) r.p += dt / .32
  for (const r of fly.filter(r => r.p >= 1)) {
    const s = S[r.s]
    if (load(s) >= CAP) { m.drop++; s.down = 1 } else s.q.push(r)
  }
  fly = fly.filter(r => r.p < 1)
  for (const s of S) {
    s.down = Math.max(0, s.down - dt * 3)
    for (const r of s.q) r.t += dt
    if (!s.cur && s.q.length) { s.cur = s.q.shift(); s.cur.left = s.cur.cost / speed(s.i) }
    if (s.cur) { s.cur.t += dt; s.cur.left -= dt; if (s.cur.left <= 0) { lat.push(s.cur.t + .32); s.served++; m.n++; s.cur = null } }
  }
  if (lat.length > 300) lat = lat.slice(-200)
  if (tick.value % 12 === 0 && lat.length > 5) { const l = [...lat].sort((a, b) => a - b); m.p50 = l[Math.floor(l.length * .5)] * 1000; m.p95 = l[Math.floor(l.length * .95)] * 1000; hist.push(m.p95); if (hist.length > 60) hist.shift() }
  tick.value++
  raf = requestAnimationFrame(loop)
}
function start() { if (running.value) { running.value = false; cancelAnimationFrame(raf); return } running.value = true; last = performance.now(); raf = requestAnimationFrame(loop); emit('finish') }
function clear() { fly = []; lat = []; hist = []; m.p50 = m.p95 = m.drop = m.n = 0; for (const s of S) { s.q = []; s.cur = null; s.served = 0 } tick.value++ }
function setAlg(k) { alg.value = k; lat = []; hist = []; m.drop = 0; m.p50 = m.p95 = 0 }
const dots = computed(() => { tick.value; return fly.map(r => ({ id: r.id, x: 70 + (270 - 70) * r.p, y: 109 + (S[r.s].y + 16 - 109) * r.p })) })
const col = s => (s.down > .3 ? 'coral' : load(s) >= CAP - 1 ? 'amber' : 'teal'), Z = i => -4.2 + i * 2.8
const items = computed(() => { tick.value; const o = [{ id: 'lb', s: 'model', m: 'router', p: [-5, 0, 0], z: 1.25, c: 'blue', l: 'Load balancer', la: 0 }]
  for (const s of S) { o.push({ id: 's' + s.i, s: 'model', m: 'server', p: [4.6, 0, Z(s.i)], z: 1, c: col(s), g: s.down * .5, l: `Server ${s.i + 1}` + (speed(s.i) < 1 ? ' · sekin' : ''), ls: `${s.served} ta`, lc: speed(s.i) < 1 ? 'bad' : '', la: .4, lx: 1.7 }, { id: 'l' + s.i, s: 'link', p: [-3.9, .06, 0], b: [3.4, .06, Z(s.i)], z: .035, c: 'gray', o: .45, sh: false }); s.q.forEach((r, k) => o.push({ id: 'r' + r.id, s: 'ball', p: [2.9 - k * .55, .06, Z(s.i)], z: .23, c: 'amber', k: 7 })); if (s.cur) o.push({ id: 'r' + s.cur.id, s: 'ball', p: [4.6, 1.5, Z(s.i)], z: .24, c: 'green', g: .5, k: 7 }) }
  for (const r of fly) { const k = r.p < .5 ? 2 * r.p * r.p : 1 - Math.pow(-2 * r.p + 2, 2) / 2, zz = Z(r.s); o.push({ id: 'r' + r.id, s: 'ball', p: [-4.4 + 7.3 * k, .3 + Math.sin(k * Math.PI) * 1.5, zz * k], z: .23, c: 'blue', g: .35, snap: true, out: true }) }
  return o })
const spark = computed(() => { tick.value; const mx = Math.max(600, ...hist); return hist.map((v, i) => `${(i / 59) * 120},${28 - (v / mx) * 26}`).join(' ') })
const root = ref(null)
let io
onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting && running.value) start() }); io.observe(root.value) })
onBeforeUnmount(() => { running.value = false; cancelAnimationFrame(raf); io && io.disconnect() })
</script>
<template>
  <div ref="root">
    <WidgetFrame title="So‘rovni qaysi serverga berish kerak?" intro="**Load balancer** — so‘rovlarni bir nechta server orasida bo‘lib beradigan dastur. Bu yerda 4 ta server bor, biri sekin. Usulni almashtiring va **p95** ga qarang: 100 ta so‘rovdan eng sekin 5 tasi qancha kutgani. O‘rtacha son yaxshi ko‘rinsa ham, shu 5 tasi qiynalayotgan bo‘lishi mumkin." note="Amalda ko‘pincha “kimda ish kam bo‘lsa” yoki “tasodifiy ikkitadan yaxshisi” usuli tanlanadi: ular sekin serverni o‘zi sezib, unga kamroq beradi. Nginx’da `least_conn;` deb yoziladi.">
      <template #actions>
        <button type="button" class="btn btn-pri btn-sm" @click="start"><Icon :name="running ? 'pause' : 'play'" :size="14" /> {{ running ? 'To‘xtatish' : 'O‘ynatish' }}</button>
        <button type="button" class="btn btn-sm" aria-label="Tozalash" @click="clear"><Icon name="reset" :size="14" /></button>
      </template>
      <div class="jn-tabs"><button v-for="(v, k) in ALG" :key="k" type="button" :class="{ on: k === alg }" @click="setAlg(k)">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
      <div class="lbs">
        <Blocks3D :items="items" :h="400" :az="-.32" :el=".72" :floor=".9" :pad="{ x: 8, t: 10, b: 14 }" :live="running" label="Load balancer va to‘rt server, 3D"><template #flat><svg viewBox="0 0 420 236" class="lbx-s" role="img" aria-label="Load balancer va to‘rt server">
          <line v-for="s in S" :key="'l' + s.i" x1="70" y1="109" x2="270" :y2="s.y + 16" class="lbx-line" />
          <rect x="12" y="86" width="58" height="46" rx="12" class="lbx-lb" /><text x="41" y="113" class="lbx-t" text-anchor="middle">LB</text>
          <circle v-for="d in dots" :key="d.id" :cx="d.x" :cy="d.y" r="5" class="lbx-d" />
          <g v-for="s in S" :key="s.i">
            <rect x="272" :y="s.y - 10" width="136" height="50" rx="11" class="lbx-srv" :class="{ hot: load(s) >= CAP - 1, drop: s.down > .3 }" />
            <text x="282" :y="s.y + 6" class="lbx-n">Server {{ s.i + 1 }}<tspan v-if="speed(s.i) < 1" class="lbx-slow"> · sekin</tspan></text>
            <text x="400" :y="s.y + 6" class="lbx-c" text-anchor="end">{{ s.served }}</text>
            <circle v-for="(r, k) in s.q" :key="r.id" :cx="300 + k * 15" :cy="s.y + 25" r="5.5" class="lbx-q" />
            <circle v-if="s.cur" cx="285" :cy="s.y + 25" r="6.5" class="lbx-run" />
          </g>
        </svg></template></Blocks3D>
        <div class="lbx-m">
          <div><span>p50</span><b>{{ m.p50 ? Math.round(m.p50) + ' ms' : '—' }}</b></div>
          <div :class="{ bad: m.p95 > 1500 }"><span>p95</span><b>{{ m.p95 ? Math.round(m.p95) + ' ms' : '—' }}</b><svg viewBox="0 0 120 30" aria-hidden="true"><polyline :points="spark" /></svg></div>
          <div :class="{ bad: m.drop }"><span>Rad etilgan</span><b>{{ m.drop }}</b></div>
          <label>So‘rovlar <b>{{ rps }}/s</b><input v-model.number="rps" type="range" min="1" max="14" /></label>
          <label class="wd-ch"><input v-model="slow" type="checkbox" /> 2-server sekin</label>
        </div>
      </div>
    </WidgetFrame>
  </div>
</template>
