<script setup>
// HTTP/1.1, HTTP/2, HTTP/3: bir xil sahifa, bir xil tarmoq. Paketlar darajasidagi soddalashtirilgan model
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const rtt = ref(80), loss = ref(2), files = ref(24)
const PK = 14, RATE = 1.4 // fayl — 14 paket (~20 KB), kanal — 1.4 paket/ms (~16 Mbit/s)
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 } }
// conns: bir vaqtdagi oqimlar (null — cheksiz), setup: RTT soni, scope: yo‘qotish kimni to‘xtatadi
function sim({ conns, setup, scope }, R, L, N) {
  const rnd = rng(7 + N), done = [], F = Array.from({ length: N }, (_, i) => ({ i, left: PK, first: null, end: 0, stall: [] }))
  const slots = conns || N, act = [], wait = F.slice(); let t = setup * R, stallAll = 0, stalled = 0
  const open = (slot, at) => { const f = wait.shift(); if (!f) return; f.slot = slot; f.req = at; f.ready = at + R; f.until = 0; act.push(f) }
  for (let s = 0; s < Math.min(slots, N); s++) open(s, t)
  const slotStall = {}; let k = 0, guard = 0
  while (done.length < N && guard++ < 60000) {
    const can = act.filter(f => f.left > 0 && f.ready <= t)
    if (!can.length) { t = Math.min(...act.filter(f => f.left > 0).map(f => f.ready)); if (!isFinite(t)) break; continue }
    const f = can[k++ % can.length]; t += 1 / RATE; let at = t
    const g = scope === 'all' ? stallAll : scope === 'slot' ? slotStall[f.slot] || 0 : f.until
    if (rnd() < L / 100) { at = t + R; const u = Math.max(g, at); if (scope === 'all') { stallAll = u; stalled += R } else if (scope === 'slot') { slotStall[f.slot] = u; stalled += R } else { f.until = u; stalled += R } f.lost = true }
    at = Math.max(at, g); if (at > t + 1) f.stall.push([t, at])
    if (f.first === null) f.first = Math.min(at, t); f.end = Math.max(f.end, at); f.left--
    if (!f.left) { done.push(f); act.splice(act.indexOf(f), 1); if (conns) open(f.slot, f.end) }
  }
  const total = Math.max(...F.map(f => f.end))
  for (const f of F) { const s = f.stall.sort((a, b) => a[0] - b[0]), m = []; for (const x of s) { const l = m[m.length - 1]; if (l && x[0] <= l[1] + 1) l[1] = Math.max(l[1], x[1]); else m.push(x.slice()) } f.stall = m }
  return { F, total, half: F.map(f => f.end).sort((a, b) => a - b)[Math.floor(N / 2)], setup: setup * R, stalled, hit: F.filter(f => f.stall.length).length }
}
const V = [
  { id: 'h1', t: 'HTTP/1.1', d: '6 ta ulanish ochadi, har birida bir vaqtda bitta fayl', o: { conns: 6, setup: 2, scope: 'slot' } },
  { id: 'h2', t: 'HTTP/2', d: 'Bitta ulanish, hamma fayl birga keladi', o: { conns: null, setup: 2, scope: 'all' } },
  { id: 'h3', t: 'HTTP/3', d: 'Bitta QUIC ulanish (UDP ustida), fayllar bir-birini kutmaydi', o: { conns: null, setup: 1, scope: 'stream' } },
]
const res = computed(() => V.map(v => ({ ...v, r: sim(v.o, rtt.value, loss.value, files.value) })))
const max = computed(() => Math.max(...res.value.map(x => x.r.total)) * 1.02)
const best = computed(() => Math.min(...res.value.map(x => x.r.total)))
const now = ref(0); let raf = 0, t0 = 0
function play() { cancelAnimationFrame(raf); if (reduced()) { now.value = max.value; return } now.value = 0; t0 = 0; const f = t => { if (!t0) t0 = t; now.value = Math.min(max.value, (t - t0) / 2600 * max.value); if (now.value < max.value) raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
watch([rtt, loss, files], () => { emit('finish'); play() })
onMounted(play); onBeforeUnmount(() => cancelAnimationFrame(raf))
// 3D yo‘laklar: har protokoldan ko‘pi bilan 12 ta fayl ko‘rsatiladi (hisob esa hammasi bo‘yicha)
const W = 9.8, X = t => Math.min(t, now.value) / max.value * W - W / 2, ROW = .2
const items = computed(() => { const o = []; let z = -3.6
  res.value.forEach((v, q) => { const F = v.r.F, n = Math.min(12, F.length), L = Array.from({ length: n }, (_, k) => F[Math.floor((k + .5) * F.length / n)]), D = n * ROW, end = now.value >= v.r.total, set = X(v.r.setup)
    o.push({ id: v.id, p: [0, 0, z + D / 2], z: [W + .2, .06, D + .18], c: 'body', l: v.t, ls: end ? Math.round(v.r.total) + ' ms' : null, lc: end && v.r.total === best.value ? 'ok' : 'on', la: 1, lx: -W / 2 + .75, lz: -D / 2, ly: .28 }, { id: v.id + 's', p: [(set - W / 2) / 2, .06, z + D / 2], z: [Math.max(.02, set + W / 2), .34, D], c: 'violet', k: 12 })
    L.forEach((f, k) => { const zz = z + (k + .5) * ROW, put = (id, a, b, h, c, y = .06) => { const x0 = X(a), x1 = X(b); if (x1 - x0 > .015) o.push({ id: `${v.id}${id}${k}`, p: [(x0 + x1) / 2, y, zz], z: [x1 - x0, h, ROW * .78], c, k: 14, snap: true }) }; put('w', f.req, f.first, .05, 'gray'); put('d', f.first, f.end, .2, 'blue'); f.stall.slice(0, 3).forEach((s, j) => put('x' + j, s[0], s[1], .36, 'coral', .07)) })
    z += D + (q < 2 ? .75 : 0) })
  return o.map(i => ({ ...i, p: [i.p[0], i.p[1], i.p[2] - (z - 3.6) / 2] })) })
const say = computed(() => {
  const [a, b, c] = res.value.map(x => x.r), d = (x, y) => Math.round((x - y) / x * 100)
  if (loss.value === 0) return b.total < a.total * .97 ? `Paket yo‘qolmadi. HTTP/2 hamma faylni birdan so‘raydi, HTTP/1.1 esa oltitadan — shuning uchun HTTP/2 **${d(a.total, b.total)} % tez** tugadi. HTTP/3 ulanishni bitta borib-kelishga (${rtt.value} ms) tezroq ochadi.` : 'Paket yo‘qolmadi va fayllar kam, shuning uchun uchalasi deyarli teng. HTTP/3 faqat ulanishni ochishda bitta borib-kelish vaqtini tejaydi.'
  if (!b.hit && !c.hit) return 'Bu safar birorta ham paket yo‘qolmadi. Fayllar sonini yoki yo‘qotish foizini oshirib ko‘ring.'
  return `HTTP/2 da bitta paket yo‘qolib, **${b.hit} ta faylni** birdan to‘xtatib qo‘ydi: ular bitta TCP ulanishida ketyapti, TCP esa ma’lumotni faqat tartib bilan beradi. HTTP/3 da faqat **${c.hit} ta** fayl kutdi, qolganlari kelaverdi. Fayllarning yarmi HTTP/3 da **${Math.round(c.half)} ms**, HTTP/2 da **${Math.round(b.half)} ms** da tayyor bo‘ldi.` + (b.half > a.half ? ' Bu holatda HTTP/1.1 ham HTTP/2 dan oldinda: uning 6 ta alohida ulanishi bor, bittasi to‘xtasa, qolganlari ishlayveradi.' : '')
})
</script>
<template>
  <WidgetFrame title="HTTP/1.1, HTTP/2 va HTTP/3: qaysi biri tezroq" intro="Bitta sahifani uch xil HTTP versiyasida yuklaymiz. Internet bir xil, faqat fayllarni uzatish usuli boshqa.
**Rasmni o‘qish:** har yo‘lak — bitta fayl. Past kulrang — navbat kutyapti, ko‘k — yuklanyapti, **baland qizil** — yo‘lda yo‘qolgan paketni kutib to‘xtab turibdi.
**Nima qilasiz:** masofa, paket yo‘qolishi va fayllar sonini o‘zgartirib, qaysi versiya oldin tugashini ko‘ring." note="Bu — soddalashtirilgan model: haqiqiy tarmoqda tezlikni sozlash va siqish ham ta’sir qiladi. Versiyalar orasidagi farq haqiqatga yaqin, millisekundlar esa taxminiy.">
    <template #actions><button type="button" class="btn btn-soft btn-sm" @click="play"><Icon name="reset" :size="14" /> Qayta</button></template>
    <div class="wd-c">
      <label>Masofa (RTT): <b>{{ rtt }} ms</b><input v-model.number="rtt" type="range" min="10" max="250" step="10" /></label>
      <label>Yo‘qolgan paketlar: <b>{{ loss }} %</b><input v-model.number="loss" type="range" min="0" max="6" step="0.5" /></label>
      <label>Fayllar soni: <b>{{ files }}</b><input v-model.number="files" type="range" min="4" max="48" step="4" /></label>
    </div>
    <Blocks3D :items="items" :h="430" :az="-.26" :el=".6" :floor=".45" :pad="{ x: 14, t: 26, b: 22 }" label="Uch protokol: fayllar vaqt o‘qida" />
    <div class="wd-st"><div v-for="v in res" :key="v.id" :class="{ ok: v.r.total === best }"><b>{{ now >= v.r.total ? Math.round(v.r.total) : Math.round(now) }} ms</b><small><strong>{{ v.t }}</strong> · {{ v.d }}</small></div></div>
    <div class="cd-lg"><span><i class="hv-k1"></i>ulanish (TCP, TLS)</span><span><i class="hv-k2"></i>kutish</span><span><i class="net"></i>kelyapti</span><span><i class="hv-k3"></i>to‘xtab qoldi</span></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
