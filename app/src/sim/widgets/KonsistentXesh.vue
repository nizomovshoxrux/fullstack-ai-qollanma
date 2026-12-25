<script setup>
// Konsistent xesh: server qo‘shilganda nechta kalit ko‘chadi — oddiy qoldiq va halqa
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const COL = ['var(--blue)', 'var(--teal)', 'var(--amber)', 'var(--coral)', 'var(--v4)', 'var(--v5)', 'var(--v6)', 'var(--v2)']
const K = 120, mode = ref('mod'), vn = ref(1), srv = ref([0, 1, 2]), moved = ref(new Set()), last = ref(null)
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return h >>> 0 }
const MAX = 2 ** 32, keys = Array.from({ length: K }, (_, i) => { const h = h32('user:' + (1000 + i * 37)); return { i, h, a: h / MAX * 360 } })
const ring = computed(() => srv.value.flatMap(s => Array.from({ length: vn.value }, (_, k) => ({ s, h: h32(`server-${s}#${k}`) }))).sort((a, b) => a.h - b.h).map(p => ({ ...p, a: p.h / MAX * 360 })))
const place = (m, S, R) => keys.map(k => (m === 'mod' ? S[k.h % S.length] : (R.find(p => p.h >= k.h) || R[0]).s))
const own = computed(() => place(mode.value, srv.value, ring.value))
const cnt = computed(() => srv.value.map(s => ({ s, n: own.value.filter(o => o === s).length })))
function change(f) { const was = own.value; f(); const now = own.value, m = new Set(keys.filter((k, i) => was[i] !== now[i]).map(k => k.i)); moved.value = m; last.value = { n: m.size, need: Math.round(K / Math.max(srv.value.length, was.length ? new Set(was).size : 1)) }; emit('finish') }
const add = () => change(() => { const id = [0, 1, 2, 3, 4, 5, 6, 7].find(x => !srv.value.includes(x)); srv.value = [...srv.value, id] })
const del = () => change(() => { srv.value = srv.value.slice(0, -1) })
watch([mode, vn], () => { moved.value = new Set(); last.value = null })
const P = (a, r) => [180 + r * Math.sin(a * Math.PI / 180), 180 - r * Math.cos(a * Math.PI / 180)]
const arcs = computed(() => { const R = ring.value; if (mode.value === 'mod' || R.length < 2) return []; return R.map((p, i) => { const q = R[(i - 1 + R.length) % R.length]; let a0 = q.a, a1 = p.a; if (a1 <= a0) a1 += 360; const [x0, y0] = P(a0, 128), [x1, y1] = P(a1, 128); return { s: p.s, d: `M${x0.toFixed(1)} ${y0.toFixed(1)}A128 128 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}` } }) })
const C3 = ['blue', 'teal', 'amber', 'coral', 'violet', 'cyan', 'gray', 'green'], items = computed(() => {
  const o = [], n = srv.value.length
  if (mode.value === 'mod') { const X = i => (i - (n - 1) / 2) * 2.25, pile = {}
    srv.value.forEach((s, i) => o.push({ id: 's' + s, s: 'model', m: 'server', p: [X(i), 0, -1.7], z: .82, c: C3[s], l: `${cnt.value[i].n} ta kalit`, la: 1.1 }, { id: 't' + s, p: [X(i), 0, .8], z: [1.9, .1, 2.0], c: 'body2' }))
    keys.forEach((k, i) => { const s = own.value[i], q = pile[s] = (pile[s] ?? -1) + 1, x = srv.value.indexOf(s); o.push({ id: 'k' + k.i, p: [X(x) - .66 + (q % 4) * .44, .12 + Math.floor(q / 16) * .4, .14 + (Math.floor(q / 4) % 4) * .44], z: .36, c: C3[s], g: moved.value.has(k.i) ? .55 : 0, k: 2.1 + (k.i % 7) * .22, rd: .06 }) }); return o }
  const R3 = 3.7, at = (a, r, y) => [Math.sin(a * Math.PI / 180) * r, y, -Math.cos(a * Math.PI / 180) * r]
  o.push({ id: 'ring', s: 'ring', p: [0, .2, 0], z: R3, w: .035, r: [Math.PI / 2, 0, 0], c: 'gray' })
  ring.value.forEach((p, i) => { const big = vn.value <= 4; o.push(big ? { id: 'n' + p.s + '-' + p.h, s: 'model', m: 'server', p: at(p.a, R3, .1), z: .52, c: C3[p.s], l: 'Server ' + (p.s + 1), lc: 'sm', la: 1.1 } : { id: 'n' + p.s + '-' + p.h, s: 'cyl', p: at(p.a, R3, .1), z: vn.value > 20 ? [.24, .3, .24] : [.42, .5, .42], c: C3[p.s] }); void i })
  keys.forEach((k, i) => { const mv = moved.value.has(k.i); o.push({ id: 'k' + k.i, s: 'ball', p: at(k.a, R3 + 1.0, mv ? .75 : .06), z: mv ? .2 : .13, c: C3[own.value[i]], g: mv ? .5 : 0, k: 2.6 }) }); return o
})
const spread = computed(() => { const n = cnt.value.map(c => c.n); return [Math.min(...n), Math.max(...n)] })
const say = computed(() => {
  if (last.value) { const p = Math.round(last.value.n / K * 100); return mode.value === 'mod' ? `**${last.value.n} ta kalit (${p} %)** boshqa serverga ko‘chishi kerak. Serverlar soni o‘zgargani uchun bo‘lishdan qolgan qoldiq ham deyarli hammasida o‘zgardi. Bu kesh bo‘lsa, birdan bo‘shab qoladi va hamma so‘rov bazaga tushadi.` : `Faqat **${last.value.n} ta kalit (${p} %)** ko‘chdi (eng kami ~${last.value.need} ta bo‘lishi mumkin). Qolganlari joyida: yangi server halqadan faqat o‘z bo‘lagini oldi.` }
  return mode.value === 'mod' ? 'Kalit songa aylantiriladi va serverlar soniga bo‘linadi, **qoldiq** — server raqami: `xesh(kalit) % N`. Oddiy va teng taqsimlaydi. Endi **server qo‘shing**.' : vn.value < 8 ? `Serverlar va kalitlar bitta halqaga joylashgan. Kalitdan soat mili bo‘yicha yursangiz, **birinchi uchragan** server uniki. Lekin hozir notekis: birida ${spread.value[0]} ta, birida ${spread.value[1]} ta. Har serverning halqadagi nuqtalarini ko‘paytiring.` : `Har server halqada **${vn.value} ta** joyda turibdi, shuning uchun yuk tekislandi: har serverda ${spread.value[0]}–${spread.value[1]} ta kalit.`
})
</script>
<template>
  <WidgetFrame title="Yangi server qo‘shilsa, ma’lumotning qanchasi ko‘chadi?" :intro="`${K} ta yozuv (kalit) bir nechta serverga bo‘lingan. Har kalit qaysi serverda turishini formula aniqlaydi. Yangi server qo‘shilsa, formula boshqa javob beradi va kalitlar ko‘chishi kerak. Ikki usulni solishtiring: qaysi birida kam ko‘chadi?`" note="Halqa usuli Cassandra, DynamoDB va CDN’larda ishlatiladi. Redis Cluster’da boshqacharoq: kalitlar 16 384 ta doimiy **bo‘lakka** (slot) tushadi, serverlar orasida shu bo‘laklar ko‘chiriladi.">
    <div class="jn-tabs"><button type="button" :class="{ on: mode === 'mod' }" @click="mode = 'mod'">Oddiy usul<small>qoldiq bo‘yicha</small></button><button type="button" :class="{ on: mode === 'ring' }" @click="mode = 'ring'">Halqa usuli<small>konsistent xesh</small></button></div>
    <div class="hq">
      <Blocks3D :items="items" :h="420" :az="-.4" :el=".78" :floor=".7" :pad="{ x: 8, t: 26, b: 8 }" label="Kalitlar va serverlar, 3D"><template #flat><svg viewBox="0 0 360 360" role="img" aria-label="Kalitlar va serverlar halqasi">
        <circle cx="180" cy="180" r="128" class="hq-o" /><path v-for="(a, i) in arcs" :key="i" :d="a.d" class="hq-a" :style="{ stroke: COL[a.s] }" />
        <template v-if="mode === 'ring'"><g v-for="p in ring" :key="p.s + '-' + p.h"><circle :cx="P(p.a, 128)[0]" :cy="P(p.a, 128)[1]" :r="vn > 8 ? 4.5 : 10" :style="{ fill: COL[p.s] }" class="hq-s" /><text v-if="vn <= 8" :x="P(p.a, 128)[0]" :y="P(p.a, 128)[1] + 4" text-anchor="middle" class="hq-t">{{ p.s + 1 }}</text></g></template>
        <circle v-for="k in keys" :key="k.i" :cx="P(k.a, mode === 'ring' ? 152 : 152)[0]" :cy="P(k.a, 152)[1]" :r="moved.has(k.i) ? 5.5 : 3.6" :style="{ fill: COL[own[k.i]] }" :class="{ mv: moved.has(k.i) }" class="hq-k" />
        <text x="180" y="172" text-anchor="middle" class="hq-b">{{ last ? Math.round(last.n / K * 100) + ' %' : srv.length + ' server' }}</text><text x="180" y="196" text-anchor="middle" class="hq-c">{{ last ? 'kalit ko‘chdi' : K + ' kalit' }}</text>
      </svg></template></Blocks3D>
      <div class="hq-r">
        <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" :disabled="srv.length >= 8" @click="add">+ Server</button><button type="button" class="btn btn-sm" :disabled="srv.length <= 2" @click="del">− Server</button></div>
        <div v-if="mode === 'ring'" class="wd-c"><label><span>Har serverning nuqtalari: <b>{{ vn }}</b></span><input v-model.number="vn" type="range" min="1" max="60" /></label></div>
        <ul class="hq-l"><li v-for="x in cnt" :key="x.s"><i :style="{ background: COL[x.s] }"></i>Server {{ x.s + 1 }}<span class="bo-b"><i :style="{ width: x.n / K * 100 * Math.min(2, srv.length / 1.6) + '%', background: COL[x.s] }"></i></span><b>{{ x.n }}</b></li></ul>
        <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
      </div>
    </div>
    <p v-if="mode === 'ring'" class="wd-hint"><Icon name="bulb" :size="14" /> Ko‘tarilgan sharchalar — boshqa serverga ko‘chgan kalitlar.</p>
  </WidgetFrame>
</template>
