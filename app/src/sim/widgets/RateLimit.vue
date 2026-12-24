<script setup>
// Uch algoritm bir xil trafikda: fixed window, sliding window, token bucket
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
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
  { k: 'f', t: 'Fixed window', d: 'Har 10 soniyalik “oyna”da 10 ta. Oddiy, lekin oyna chegarasida **2 baravar** o‘tib ketadi.' },
  { k: 's', t: 'Sliding window', d: 'Oxirgi 10 soniyadagilarni sanaydi. Adolatli, lekin har so‘rov vaqtini saqlash kerak.' },
  { k: 'b', t: 'Token bucket', d: 'Chelakda 10 token, soniyada 1 ta qo‘shiladi. Qisqa portlashga ruxsat, o‘rtachani ushlaydi.' },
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
const x = t => (1 - (now.value - t) / SPAN) * 100
const vis = computed(() => events.value.filter(e => now.value - e.t < SPAN))
const wins = computed(() => { const o = []; for (let w = Math.floor((now.value - SPAN) / WIN) * WIN; w <= now.value; w += WIN) if (w > now.value - SPAN && w > 0) o.push(w); return o })
const stat = k => { const v = vis.value; return { ok: v.filter(e => e[k]).length, no: v.filter(e => !e[k]).length } }
const max1 = k => { const v = events.value.filter(e => e[k]); let m = 0; for (let i = 0; i < v.length; i++) { let j = i; while (j < v.length && v[j].t - v[i].t < 1) j++; m = Math.max(m, j - i) } return m }
const root = ref(null)
let io
onMounted(() => { io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop() }); io.observe(root.value) })
onBeforeUnmount(() => { stop(); io && io.disconnect() })
</script>
<template>
  <div ref="root">
    <WidgetFrame title="Rate limit: uch algoritm, bitta trafik" :intro="`Limit: ${LIM} so‘rov / ${WIN} soniya. Tugmalar bilan trafik yuboring va qaysi algoritm nimani o‘tkazib yuborishini solishtiring. **Oyna chegarasi** tugmasini albatta sinang.`" note="Redis’da: fixed window — `INCR` + `EXPIRE`, sliding window — sorted set, token bucket — Lua skript (o‘qish va yozish atomar bo‘lishi uchun).">
      <template #actions><button type="button" class="btn btn-sm" @click="running ? stop() : start()"><Icon :name="running ? 'pause' : 'play'" :size="14" /> {{ running ? 'Pauza' : 'Vaqtni yurgizish' }}</button><button type="button" class="btn btn-sm" @click="reset"><Icon name="reset" :size="14" /></button></template>
      <div class="rl-b">
        <button type="button" class="btn btn-soft btn-sm" @click="burst(1)">1 ta so‘rov</button>
        <button type="button" class="btn btn-soft btn-sm" @click="burst(15)">Portlash: 15 ta</button>
        <button type="button" class="btn btn-soft btn-sm" @click="edge">Oyna chegarasi: 10 + 10</button>
        <label>Doimiy trafik <b>{{ rate.toFixed(1) }}/s</b><input v-model.number="rate" type="range" min="0" max="4" step=".1" @input="rate && start()" /></label>
      </div>
      <div class="rl">
        <div v-for="a in ALG" :key="a.k" class="rl-l">
          <div class="rl-h"><b>{{ a.t }}</b><span class="ok">{{ stat(a.k).ok }} o‘tdi</span><span class="no">{{ stat(a.k).no }} rad</span><span class="rl-m" :class="{ bad: max1(a.k) > LIM }">1 soniyada eng ko‘pi: {{ max1(a.k) }}</span></div>
          <div class="rl-t">
            <template v-if="a.k === 'f'"><i v-for="w in wins" :key="w" class="rl-w" :style="{ left: x(w) + '%' }"></i></template>
            <i v-if="a.k === 's'" class="rl-sw" :style="{ left: x(now - WIN) + '%', right: 0 }"></i>
            <span v-for="e in vis" :key="e.id" class="rl-e" :class="e[a.k] ? 'ok' : 'no'" :style="{ left: x(e.t) + '%' }"></span>
            <div v-if="a.k === 'b'" class="rl-tk" :title="tok.toFixed(1) + ' token'"><i v-for="k in LIM" :key="k" :class="{ on: tok >= k }"></i></div>
          </div>
          <p>{{ a.d.replace(/\*\*/g, '') }}</p>
        </div>
      </div>
      <p class="wd-hint">Vaqt: {{ now.toFixed(1) }} s · Yashil — o‘tdi, qizil — <code>429 Too Many Requests</code>.</p>
    </WidgetFrame>
  </div>
</template>
