<script setup>
// Kesh hajmi va hit rate: ommaboplik (Zipf), chiqarish siyosati va bazaga tushadigan yuk
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
const N = 240, cap = ref(20), z = ref(1), pol = ref('lru'), run = ref(false), root = ref(null), tick = ref(0)
const POL = { lru: ['LRU', 'joy tugasa, eng uzoq so‘ralmagani chiqadi'], fifo: ['FIFO', 'joy tugasa, eng oldin kelgani chiqadi'], rnd: ['Tasodifiy', 'qaysi biri tushsa'] }
const size = computed(() => Math.max(1, Math.round(N * cap.value / 100)))
const cdf = computed(() => { const w = Array.from({ length: N }, (_, i) => 1 / Math.pow(i + 1, z.value)), s = w.reduce((a, b) => a + b, 0); let c = 0; return w.map(x => (c += x / s)) })
const pick = () => { const r = Math.random(), C = cdf.value; let a = 0, b = N - 1; while (a < b) { const m = (a + b) >> 1; if (C[m] < r) a = m + 1; else b = m } return a }
const ideal = computed(() => cdf.value[size.value - 1])
const curve = computed(() => cdf.value.map((v, i) => `${i ? 'L' : 'M'}${(i / (N - 1) * 200).toFixed(1)} ${(100 - v * 100).toFixed(1)}`).join(''))
let store = new Map(), res = [], raf = 0, io, last = 0, acc = 0
const st = reactive({ fl: new Array(N).fill(0), hit: null, n: 0 })
function ask(k) {
  const h = store.has(k)
  if (h) { if (pol.value === 'lru') { store.delete(k); store.set(k, 1) } } else { while (store.size >= size.value) { const ks = [...store.keys()]; store.delete(pol.value === 'rnd' ? ks[Math.floor(Math.random() * ks.length)] : ks[0]) } store.set(k, 1) }
  st.fl[k] = h ? 1 : -1; res.push(h ? 1 : 0); if (res.length > 1500) res.shift(); st.n++
}
function batch(n) { for (let i = 0; i < n; i++) ask(pick()) }
const calc = () => { st.hit = res.length > 50 ? res.reduce((a, b) => a + b, 0) / res.length : null; tick.value++ }
function loop(ts) { if (!run.value) return; const dt = Math.min(.05, (ts - last) / 1000); last = ts; for (let i = 0; i < N; i++) if (st.fl[i]) st.fl[i] = Math.abs(st.fl[i]) < .08 ? 0 : st.fl[i] * (1 - dt * 1.7); acc += dt * 70; const n = Math.floor(acc); acc -= n; batch(n); calc(); raf = requestAnimationFrame(loop) }
const start = () => { if (run.value) return; run.value = true; last = performance.now(); raf = requestAnimationFrame(loop) }
const stop = () => { run.value = false; cancelAnimationFrame(raf) }
const wipe = () => { store = new Map(); res = []; st.hit = null; tick.value++; emit('finish') }
watch([cap, z, pol], () => { while (store.size > size.value) store.delete(store.keys().next().value); res = []; emit('finish') })
onMounted(() => { if (reduced()) { batch(3000); calc(); return } io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())); io.observe(root.value) })
onBeforeUnmount(() => { stop(); io && io.disconnect() })
const slow = computed(() => Math.floor(tick.value / 4)), blocks = computed(() => { slow.value; void cap.value; return Array.from({ length: N }, (_, i) => { const f = st.fl[i], c = store.has(i); return { id: i, p: [(i % 24 - 11.5) * .5, 0, (Math.floor(i / 24) - 4.5) * .5], z: [.43, (c ? .42 : .1) + (f > 0 ? f * .5 : 0), .43], c: f > .15 ? 'green' : f < -.15 ? 'coral' : c ? 'blue' : 'body2', g: Math.min(.4, Math.abs(f) * .4), k: 7, rd: .04, sh: c } }) })
const cells = computed(() => { tick.value; return Array.from({ length: N }, (_, i) => ({ i, c: store.has(i), f: st.fl[i] })) })
const P = v => Math.round(v * 100) + ' %', RPS = 2000
const db = computed(() => (st.hit === null ? null : Math.round(RPS * (1 - st.hit))))
const lat = computed(() => (st.hit === null ? null : (1 * st.hit + 21 * (1 - st.hit)).toFixed(1).replace('.', ',')))
const say = computed(() => { const h = st.hit; if (h === null) return 'Kesh hali bo‘sh: birinchi so‘rovlarning hammasi bazaga tushadi va sekin-asta to‘ladi.'; if (z.value < .35) return `Hamma mahsulot bir xil ko‘p so‘ralyapti, shuning uchun ${cap.value} % joy so‘rovlarning faqat ${P(h)} ini yopadi. Bunday holatda keshdan foyda kam.`; return `Ma’lumotning **${cap.value} %** i keshda, lekin so‘rovlarning **${P(h)}** iga javob shu yerdan berildi. Bazaga 2 000 tadan faqat **${db.value}** tasi yetdi. ${h > .9 ? 'Hajmni yana oshirish deyarli foyda bermaydi: chiziq yotib qoldi.' : cap.value < 8 ? 'Ozgina joy qo‘shsangiz, foyda tez o‘sadi.' : ''}` })
</script>
<template>
  <div ref="root">
    <WidgetFrame title="Kesh qancha bo‘lishi kerak?" intro="**Kesh** — ko‘p so‘raladigan narsani tez xotirada tayyor ushlab turish. Do‘konda 240 ta mahsulot bor, eng ko‘p ko‘riladiganlari orqada. Ko‘tarilgan ko‘k kubik — keshda turibdi, yashil chaqnasa — javob keshdan, qizil — bazadan olindi. Hajmni suring: nega ozgina joy ko‘p so‘rovni yopadi?" note="Haqiqiy saytlarda ommaboplik farqi ko‘pincha 0,8–1,1 (Zipf qonuni). O‘zingiznikini Redis’da shunday bilasiz: `INFO stats` → `keyspace_hits / (hits + misses)`.">
      <template #actions><button type="button" class="btn btn-sm" @click="run ? stop() : start()"><Icon :name="run ? 'pause' : 'play'" :size="14" /></button><button type="button" class="btn btn-sm" @click="wipe"><Icon name="reset" :size="14" /> Tozalash</button></template>
      <div class="wd-c"><label><span>Kesh hajmi: <b>{{ cap }} %</b> ({{ size }} ta)</span><input v-model.number="cap" type="range" min="1" max="100" /></label><label><span>Ba’zilari qanchalik ko‘proq so‘raladi: <b>{{ String(z).replace('.', ',') }}</b></span><input v-model.number="z" type="range" min="0" max="1.5" step="0.1" /></label></div>
      <div class="jn-tabs"><button v-for="(v, k) in POL" :key="k" type="button" :class="{ on: pol === k }" @click="pol = k">{{ v[0] }}<small>{{ v[1] }}</small></button></div>
      <div class="kh">
        <Blocks3D :items="blocks" :h="330" :az="-.36" :el=".72" :floor=".5" :pad="{ x: 6, t: 8, b: 6 }" label="240 ta mahsulot: ko‘tarilganlari keshda, 3D"><template #flat><div class="kh-g" aria-hidden="true"><i v-for="x in cells" :key="x.i" :class="{ c: x.c }" :style="x.f ? { boxShadow: `inset 0 0 0 9px color-mix(in srgb, ${x.f > 0 ? 'var(--teal)' : 'var(--coral)'} ${Math.round(Math.abs(x.f) * 90)}%, transparent)` } : null"></i></div></template></Blocks3D>
        <div class="kh-r">
          <svg viewBox="-6 -8 214 124" role="img" aria-label="Kesh hajmi va hit rate egri chizig‘i"><rect x="0" y="0" width="200" height="100" class="kh-b" /><path :d="curve" class="kh-c" /><line :x1="cap * 2" :x2="cap * 2" y1="0" y2="100" class="nv-l" /><circle :cx="cap * 2" :cy="100 - ideal * 100" r="4" class="kh-i" /><circle v-if="st.hit !== null" :cx="cap * 2" :cy="100 - st.hit * 100" r="5" class="nv-p" /><text x="0" y="113" class="nv-t">kesh hajmi →</text><text x="200" y="113" text-anchor="end" class="nv-t">○ ideal · ● {{ POL[pol][0] }}</text></svg>
          <dl class="cd-f"><div><dt>Keshdan javob</dt><dd>{{ st.hit === null ? '…' : P(st.hit) }}</dd></div><div><dt>Bazaga tushadi</dt><dd>{{ db === null ? '…' : db + ' / 2 000' }}</dd></div><div><dt>O‘rtacha javob</dt><dd>{{ lat === null ? '…' : lat + ' ms' }}</dd></div></dl>
        </div>
      </div>
      <p class="wd-say" v-html="fmt(say)"></p>
    </WidgetFrame>
  </div>
</template>
