<script setup>
// Kvorum: N nusxa, W ta tasdiq, R ta o‘qish — eskirgan javob qachon chiqadi va tarmoq uzilsa nima bo‘ladi
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const PRE = [['Kuchli', 2, 2, 'W + R > N'], ['Tez yozish', 1, 1, 'kutmaydi'], ['Tez o‘qish', 3, 1, 'hammasiga yozadi']]
const N = ref(3), W = ref(2), R = ref(2), v = ref(1), nodes = ref([]), act = ref(null), log = ref([]), stat = ref({ ok: 0, old: 0, no: 0 })
const init = () => { nodes.value = Array.from({ length: N.value }, (_, i) => ({ i, v: 1, up: true })); v.value = 1; act.value = null; log.value = []; stat.value = { ok: 0, old: 0, no: 0 } }
init()
let tm = []
const later = (f, ms) => tm.push(setTimeout(f, ms))
watch(N, () => { W.value = Math.min(W.value, N.value); R.value = Math.min(R.value, N.value); init() }); watch([W, R], () => { stat.value = { ok: 0, old: 0, no: 0 }; emit('finish') })
const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const live = computed(() => nodes.value.filter(n => n.up))
const say = (t, c = '') => { log.value = [{ t, c, k: Date.now() + Math.random() }, ...log.value].slice(0, 4) }
function write() {
  emit('finish'); act.value = null
  if (live.value.length < W.value) { act.value = { k: 'w', to: live.value.map(n => n.i), bad: true }; say(`Yozish **rad etildi**: ${W.value} ta tasdiq kerak, tirik nusxa — ${live.value.length} ta.`, 'no'); return }
  const nv = ++v.value, to = mix(live.value).slice(0, W.value); to.forEach(n => { n.v = nv }); act.value = { k: 'w', to: to.map(n => n.i) }
  const rest = nodes.value.filter(n => n.v < nv && n.up).length
  say(`**v${nv}** ${W.value} ta nusxaga yozildi — mijozga “tayyor” dedik.${rest ? ` Qolgan ${rest} tasiga fonda yetib boradi.` : ''}`, 'ok')
}
function sync() { emit('finish'); act.value = null; const m = Math.max(...live.value.map(n => n.v), 1); let k = 0; live.value.forEach(n => { if (n.v < m) { n.v = m; k++ } }); say(k ? `Fon nusxalash: ${k} ta nusxa v${m} ga yetib oldi.` : 'Hamma tirik nusxa allaqachon bir xil.') }
function read(quiet) {
  emit('finish')
  if (live.value.length < R.value) { if (!quiet) { act.value = { k: 'r', to: live.value.map(n => n.i), bad: true }; say(`O‘qish **rad etildi**: ${R.value} ta javob kerak, tirik — ${live.value.length} ta.`, 'no') } return 'no' }
  const from = mix(live.value).slice(0, R.value), g = Math.max(...from.map(n => n.v)), old = g < v.value
  if (!quiet) { act.value = { k: 'r', to: from.map(n => n.i), bad: old }; say(old ? `O‘qildi: **v${g} — eskirgan!** Oxirgi yozuv v${v.value} edi, lekin so‘ralgan nusxalar uni hali ko‘rmagan.` : `O‘qildi: **v${g}** — eng yangisi.`, old ? 'old' : 'ok') }
  return old ? 'old' : 'ok'
}
function many() { const s = { ok: 0, old: 0, no: 0 }; for (let i = 0; i < 200; i++) { nodes.value.forEach(n => { if (n.up) n.v = v.value }); if (live.value.length >= W.value) { v.value++; mix(live.value).slice(0, W.value).forEach(n => { n.v = v.value }) } s[read(true)]++ } stat.value = s; act.value = null; say(`200 marta “yozdim → darhol o‘qidim”: eskirgan javob — **${s.old} ta**${s.no ? `, rad etilgan — ${s.no} ta` : ''}.`, s.old ? 'old' : s.no ? 'no' : 'ok') }
function flip(n) { n.up = !n.up; act.value = null; emit('finish'); say(n.up ? `${n.i + 1}-nusxa qaytdi. Eski versiyada (v${n.v}) — quvib yetishi kerak.` : `${n.i + 1}-nusxa tarmoqdan uzildi.`) }
const P = i => { const a = (i / N.value * 360 - 90) * Math.PI / 180; return [210 + 118 * Math.cos(a) * 1.25, 122 + 88 * Math.sin(a)] }
const items = computed(() => { const n = N.value, R3 = 3.5, o = [{ id: 'c', s: 'model', m: 'user', p: [0, 0, 0], z: 1.05, c: 'blue', l: 'Mijoz · v' + v.value, la: 0, lc: 'on' }]
  nodes.value.forEach(q => { const a = q.i / n * Math.PI * 2, p = [Math.sin(a) * R3 * 1.25, 0, -Math.cos(a) * R3], hit = act.value && act.value.to.includes(q.i), old = q.up && q.v < v.value; o.push({ id: 'n' + q.i, s: 'model', m: 'database', p, z: hit ? 1.12 : 1, c: !q.up ? 'gray' : old ? 'amber' : 'teal', o: q.up ? 1 : .3, g: hit ? .25 : 0, l: q.up ? 'v' + q.v : 'uzilgan', ls: `${q.i + 1}-nusxa`, lc: !q.up ? 'bad' : old ? '' : 'ok', la: 1.08, pick: true })
    o.push({ id: 'l' + q.i, s: 'link', p: [p[0] * .24, .35, p[2] * .24], b: [p[0] * .74, .35, p[2] * .74], z: hit ? .075 : .03, c: !q.up ? 'gray' : hit ? (act.value.bad ? 'coral' : act.value.k === 'r' ? 'blue' : 'green') : 'gray', g: hit ? .5 : 0, o: q.up ? .9 : .25, fade: true, sh: false })
    if (hit) o.push({ id: 'p' + q.i + '-' + log.value.length + '-' + (log.value[0] ? log.value[0].k : 0), s: 'ball', p: act.value.k === 'r' ? [p[0] * .3, .75, p[2] * .3] : [p[0] * .72, .75, p[2] * .72], z: .2, c: act.value.bad ? 'coral' : 'amber', g: .4, out: true }) }); return o })
const strong = computed(() => W.value + R.value > N.value)
const rule = computed(() => (strong.value ? `**W + R = ${W.value + R.value} > N = ${N.value}.** Yozilgan va o‘qilgan nusxalar to‘plami kamida bitta nusxada kesishadi — demak eng yangi versiya har doim ko‘rinadi. Narxi: ${W.value === N.value ? 'bitta nusxa yiqilsa ham yozib bo‘lmaydi' : `${Math.min(N.value - W.value, N.value - R.value)} tadan ko‘p nusxa yo‘qolsa, tizim rad etadi`}.` : `**W + R = ${W.value + R.value} ≤ N = ${N.value}.** O‘qilgan nusxalar yozilganlariga umuman tegmasligi mumkin — eskirgan javob chiqadi. Evaziga: tez va ${Math.min(N.value - W.value, N.value - R.value)} ta nusxa yo‘qolsa ham ishlaydi.`))
onBeforeUnmount(() => tm.forEach(clearTimeout)); void later
</script>
<template>
  <WidgetFrame title="Kvorum: nechta nusxa “ha” desa yetadi?" intro="Ma’lumot N ta nusxada. Yozish **W** ta tasdiqni kutadi, o‘qish **R** ta nusxadan so‘raydi. Nusxani bosib, tarmoqdan uzing." note="Cassandra va DynamoDB’da buni har so‘rovda tanlaysiz (`QUORUM`, `ONE`). PostgreSQL’ning sinxron replikasi — W = 2 ning bir turi. etcd va Raft’da W va R har doim ko‘pchilik.">
    <div class="jn-tabs"><button v-for="p in PRE" :key="p[0]" type="button" :class="{ on: N === 3 && W === p[1] && R === p[2] }" @click="N = 3; W = p[1]; R = p[2]">{{ p[0] }}<small>W={{ p[1] }}, R={{ p[2] }} · {{ p[3] }}</small></button></div>
    <div class="wd-c"><div class="nv-s"><span>Nusxalar (N)</span><span class="ar-sg"><button v-for="n in [3, 5]" :key="n" type="button" :class="{ on: N === n }" @click="N = n">{{ n }}</button></span></div><label><span>Yozish tasdig‘i: <b>W = {{ W }}</b></span><input v-model.number="W" type="range" min="1" :max="N" /></label><label><span>O‘qish: <b>R = {{ R }}</b></span><input v-model.number="R" type="range" min="1" :max="N" /></label></div>
    <div class="kv">
      <Blocks3D :items="items" :h="350" :az="-.3" :el=".72" :floor=".8" :pad="{ x: 10, t: 26, b: 14 }" label="Mijoz va nusxalar, 3D" @pick="id => flip(nodes[+id.slice(1)])"><template #flat><svg viewBox="0 0 420 250" role="group" aria-label="Nusxalar">
        <line v-for="n in nodes" :key="'l' + n.i" x1="210" y1="122" :x2="P(n.i)[0]" :y2="P(n.i)[1]" class="kv-l" :class="{ off: !n.up, on: act && act.to.includes(n.i), rd: act && act.k === 'r', bad: act && act.bad && act.to.includes(n.i) }" />
        <circle cx="210" cy="122" r="30" class="kv-c" /><text x="210" y="119" text-anchor="middle" class="kv-t">Mijoz</text><text x="210" y="135" text-anchor="middle" class="kv-s">v{{ v }}</text>
        <g v-for="n in nodes" :key="n.i" class="kv-n" :class="{ off: !n.up, old: n.up && n.v < v, on: act && act.to.includes(n.i) }" role="button" tabindex="0" :aria-label="`${n.i + 1}-nusxa, versiya ${n.v}, ${n.up ? 'ishlayapti' : 'uzilgan'}`" @click="flip(n)" @keydown.enter="flip(n)" @keydown.space.prevent="flip(n)"><rect :x="P(n.i)[0] - 42" :y="P(n.i)[1] - 25" width="84" height="50" rx="12" /><text :x="P(n.i)[0]" :y="P(n.i)[1] - 3" text-anchor="middle" class="kv-t">{{ n.up ? 'v' + n.v : 'uzilgan' }}</text><text :x="P(n.i)[0]" :y="P(n.i)[1] + 14" text-anchor="middle" class="kv-s">{{ n.i + 1 }}-nusxa</text></g>
      </svg></template></Blocks3D>
      <div class="kv-r">
        <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" @click="write"><Icon name="pencil" :size="14" /> Yozish</button><button type="button" class="btn btn-sm" @click="read()"><Icon name="eye" :size="14" /> O‘qish</button><button type="button" class="btn btn-sm" @click="sync"><Icon name="reset" :size="14" /> Fon nusxalash</button><button type="button" class="btn btn-sm btn-soft" @click="many">200 marta sinash</button></div>
        <ul class="kv-g" aria-live="polite"><li v-for="l in log" :key="l.k" :class="l.c" v-html="fmt(l.t)"></li><li v-if="!log.length" class="wd-hint">“Yozish”ni bosing, so‘ng darhol “O‘qish”ni.</li></ul>
      </div>
    </div>
    <p class="wd-say" v-html="fmt(rule)"></p>
  </WidgetFrame>
</template>
