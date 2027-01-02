<script setup>
// Navbat nazariyasi: bandlik oshsa, kutish nega birdan portlaydi
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const rho = ref(70), c = ref(2), vary = ref(true), run = ref(false), root = ref(null), tick = ref(0)
const S = 1.5 // o‘rtacha xizmat vaqti (ekrandagi soniya)
const W = (r, n) => (r >= 1 ? Infinity : Math.pow(r, Math.sqrt(2 * (n + 1)) - 1) / (n * (1 - r))) // Sakasegava: kutish / xizmat vaqti
const x0 = 44, y0 = 168, wx = 356, hy = 150, MX = 12
const px = r => x0 + r * wx, py = w => y0 - Math.min(MX, w) / MX * hy
const curve = n => { let d = '', on = false; for (let r = 0; r <= .995; r += .005) { const w = W(r, n); if (w > MX) { d += `L${px(r).toFixed(1)} ${py(MX).toFixed(1)}`; break } d += `${on ? 'L' : 'M'}${px(r).toFixed(1)} ${py(w).toFixed(1)}`; on = true } return d }
const curves = [1, 2, 4, 8].map(n => [n, curve(n)])
const th = computed(() => (vary.value ? W(rho.value / 100, c.value) : 0))
const say = computed(() => { const w = th.value, r = rho.value; const a = `So‘rovni bajarishga 10 ms ketsa, navbatda yana **~${w < .05 ? 0 : w < 10 ? (w * 10).toFixed(w < 1 ? 1 : 0).replace('.', ',') : Math.round(w * 10)} ms** kutadi.`; return !vary.value ? 'So‘rovlar bir tekis kelsa va hammasi bir xil vaqt olsa, navbat umuman bo‘lmaydi. Navbatni **notekislik** yaratadi: odamlar bir vaqtda bosadi, bitta so‘rov 5 ms, boshqasi 200 ms oladi.' : r < 60 ? a + ' Bo‘sh joy bor: odam birdan ko‘paysa ham ulguradi.' : r < 80 ? a + ' Ko‘p tizimlar shu oraliqda, 60–75 % da ushlanadi.' : r < 92 ? a + ' Bandlik ozgina oshdi, kutish esa bir necha barobar.' : a + ' Bu yerda ozgina ko‘p so‘rov kelsa ham, navbat daqiqalab to‘lib qoladi.' })
// 250 000 so‘rovlik tez simulyatsiya (urug‘li tasodif — natija har safar bir xil)
const meas = computed(() => {
  let a = 42; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const ex = () => (vary.value ? -Math.log(1 - rnd()) : 1), n = c.value, gap = 1 / (n * rho.value / 100), free = new Array(n).fill(0), H = new Uint32Array(1200); let now = 0, sum = 0, cnt = 0
  for (let i = 0; i < 250000; i++) { now += ex() * gap; let k = 0; for (let j = 1; j < n; j++) if (free[j] < free[k]) k = j; const s = Math.max(now, free[k]); if (i > 9000) { const w = s - now; sum += w; cnt++; H[Math.min(1199, Math.floor(w * 5))]++ } free[k] = s + ex() }
  let q = 0, i = 0; while (i < 1199 && (q += H[i]) < cnt * .95) i++; return { m: sum / cnt, p95: i / 5 }
})
// jonli navbat
const Q = reactive({ q: [], s: [] })
let raf = 0, last = 0, next = 0, ids = 0, io
const exp = m => -Math.log(1 - Math.random()) * m
function loop(ts) {
  if (!run.value) return
  const dt = Math.min(.05, (ts - last) / 1000); last = ts
  next -= dt
  while (next <= 0) { const g = S / (c.value * rho.value / 100); next += vary.value ? exp(g) : g; if (Q.q.length < 60) Q.q.push({ id: ++ids, w: 0, s: vary.value ? Math.max(.08, exp(S)) : S }) }
  for (const r of Q.q) r.w += dt
  for (let i = 0; i < c.value; i++) { let r = Q.s[i]; if (r) { r.left -= dt; if (r.left <= 0) Q.s[i] = r = null } if (!r && Q.q.length) { const n = Q.q.shift(); Q.s[i] = { id: n.id, left: n.s, tot: n.s } } }
  tick.value++
  raf = requestAnimationFrame(loop)
}
const start = () => { if (run.value) return; run.value = true; last = performance.now(); raf = requestAnimationFrame(loop) }
const stop = () => { run.value = false; cancelAnimationFrame(raf) }
const clear = () => { const L = Math.min(24, Math.round(c.value * rho.value / 100 * Math.min(12, th.value))); Q.q = Array.from({ length: L }, () => ({ id: ++ids, w: 0, s: vary.value ? Math.max(.08, exp(S)) : S })); Q.s = Array(c.value).fill(null); next = 0; tick.value++ }
watch([c, vary, rho], () => { clear(); emit('finish') })
onMounted(() => { clear(); if (reduced()) return; io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())); io.observe(root.value) })
onBeforeUnmount(() => { stop(); io && io.disconnect() })
const items = computed(() => { tick.value; const n = c.value, o = [], X = i => 3.2 + Math.floor(i / 4) * 2.3, Z = i => ((i % 4) - (Math.min(n, 4) - 1) / 2) * 2.1
  for (let i = 0; i < n; i++) { const r = Q.s[i]; o.push({ id: 's' + i, s: 'model', m: 'server', p: [X(i), 0, Z(i)], z: .9, c: r ? 'teal' : 'gray', o: r ? 1 : .7 }); if (r) { const k = Math.max(.25, Math.min(1, r.left / r.tot)); o.push({ id: 'r' + r.id, s: 'ball', p: [X(i), 1.42, Z(i)], z: .1 + .2 * k, c: 'green', g: .45, k: 5 }) } }
  Q.q.slice(0, 40).forEach((r, i) => { const row = Math.floor(i / 12), q = i % 12, x = row % 2 ? 1.4 - (11 - q) * .62 : 1.4 - q * .62; o.push({ id: 'r' + r.id, s: 'ball', p: [x, .07, row * .72 - .7], z: .24, c: i > 11 ? 'coral' : 'amber', k: 4.4, from: 1.6 }) })
  for (let r = 0; r < 4; r++) o.push({ id: 'yo' + r, p: [-2, 0, r * .72 - .7], z: [7.7, .07, .58], c: Q.q.length > r * 12 ? '#3d4651' : '#262c33', k: 5, ...(r === 3 ? { l: `navbat: ${Q.q.length} ta`, la: 0, lc: Q.q.length > 12 ? 'bad' : '' } : {}) }); return o })
const dots = computed(() => { tick.value; return Q.q.slice(0, 24).map((r, i) => ({ id: r.id, x: 262 - (i % 12) * 20, y: i < 12 ? 40 : 62 })) })
</script>
<template>
  <div ref="root">
    <WidgetFrame title="Server 90 % band bo‘lsa, nega hamma narsa sekinlashadi?" intro="Kassani o‘ylang: kassir vaqtining 90 foizida band bo‘lsa, navbat deyarli doim bor. Serverda ham shunday. **Bandlik** — server vaqtining necha foizida ish bilan band. Uni suring va navbat uzunligiga qarang: 70 dan 90 ga o‘tganda kutish bir necha barobar oshadi." note="Hisob navbatlar nazariyasidan olingan (M/M/c). Foydali qoida — Little qonuni: **ichkaridagi so‘rovlar soni = soniyasiga keladigani × har biri turadigan vaqt**.">
      <template #actions><button type="button" class="btn btn-sm" @click="run ? stop() : start()"><Icon :name="run ? 'pause' : 'play'" :size="14" /> {{ run ? 'To‘xtatish' : 'Davom etish' }}</button></template>
      <div class="wd-c"><label><span>Bandlik: <b>{{ rho }} %</b></span><input v-model.number="rho" type="range" min="10" max="98" /></label>
        <div class="nv-s"><span>Serverlar</span><span class="ar-sg"><button v-for="n in [1, 2, 4, 8]" :key="n" type="button" :class="{ on: c === n }" @click="c = n">{{ n }}</button></span></div>
        <label class="wd-ch"><input v-model="vary" type="checkbox" /> So‘rovlar notekis keladi (haqiqiy hayotdagidek)</label></div>
      <div class="nvq">
        <svg viewBox="0 0 420 206" role="img" aria-label="Bandlik oshganda kutish vaqti egri chizig‘i">
          <line v-for="g in [0, 4, 8, 12]" :key="g" :x1="x0" :x2="x0 + wx" :y1="py(g)" :y2="py(g)" class="nv-g" /><text v-for="g in [0, 4, 8, 12]" :key="'t' + g" :x="x0 - 7" :y="py(g) + 4" text-anchor="end" class="nv-t">{{ g }}×</text>
          <text v-for="g in [0, 25, 50, 75, 100]" :key="'x' + g" :x="px(g / 100)" y="186" text-anchor="middle" class="nv-t">{{ g }} %</text><text :x="x0 + wx / 2" y="202" text-anchor="middle" class="nv-t">bandlik</text>
          <text :x="x0" y="11" class="nv-t">kutish bajarishdan necha barobar uzun</text>
          <path v-for="k in curves" :key="k[0]" :d="k[1]" class="nv-c" :class="{ on: k[0] === c, off: !vary }" />
          <line :x1="px(rho / 100)" :x2="px(rho / 100)" :y1="py(MX)" :y2="y0" class="nv-l" /><circle :cx="px(rho / 100)" :cy="py(th)" r="6.5" class="nv-p" :class="{ bad: th > 3 }" />
        </svg>
        <div class="nv-q">
          <Blocks3D :items="items" :h="270" :az="-.3" :el=".66" :floor=".6" :pad="{ x: 6, t: 8, b: 14 }" label="Jonli navbat, 3D"><template #flat><svg viewBox="0 0 420 100" role="img" aria-label="Jonli navbat">
            <text x="10" y="14" class="nv-t">navbat: {{ Q.q.length }} ta</text>
            <circle v-for="d in dots" :key="d.id" :cx="d.x" :cy="d.y" r="7" class="nv-d" />
            <g v-for="i in c" :key="i"><rect :x="292 + ((i - 1) % 4) * 31" :y="c > 4 ? 26 + Math.floor((i - 1) / 4) * 32 : 38" width="26" height="26" rx="7" class="nv-r" :class="{ on: Q.s[i - 1] }" /><rect v-if="Q.s[i - 1]" :x="292 + ((i - 1) % 4) * 31" :y="(c > 4 ? 26 + Math.floor((i - 1) / 4) * 32 : 38) + 26 * Math.min(1, Q.s[i - 1].left / Q.s[i - 1].tot)" width="26" :height="26 * (1 - Math.min(1, Q.s[i - 1].left / Q.s[i - 1].tot))" rx="6" class="nv-f" /></g>
          </svg></template></Blocks3D>
          <dl class="cd-f"><div><dt>Kutish, hisob bo‘yicha</dt><dd>{{ th === Infinity ? '∞' : th.toFixed(1).replace('.', ',') }}×</dd></div><div><dt>250 000 so‘rovda sinaldi</dt><dd>{{ meas.m.toFixed(1).replace('.', ',') }}×</dd></div><div><dt>Eng ko‘p kutgan 5 %</dt><dd>{{ meas.p95.toFixed(1).replace('.', ',') }}×</dd></div></dl>
        </div>
      </div>
      <p class="wd-say" v-html="fmt(say)"></p>
    </WidgetFrame>
  </div>
</template>
