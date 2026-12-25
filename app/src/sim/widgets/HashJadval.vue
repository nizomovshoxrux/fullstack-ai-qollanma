<script setup>
// Hash jadval: kalit → xesh → katak; to‘qnashuv, kattalashish, yomon xesh
import { ref, computed, nextTick } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const NAMES = ['Ali', 'Malika', 'Bekzod', 'Nodira', 'Jasur', 'Zarina', 'Otabek', 'Sevara', 'Aziz', 'Lola', 'Umid', 'Kamola', 'Rustam', 'Dilnoza', 'Sardor', 'Gulnora']
const size = ref(8), items = ref([]), bad = ref(false), inp = ref(''), say = ref('Kalit qo‘shing. Xesh funksiyasi uni songa, qoldiq esa katak raqamiga aylantiradi: `katak = xesh % ' + 8 + '`.')
const hl = ref(null), calc = ref(null), step = ref(-1)
const h = k => (bad.value ? k.length : [...k].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7))
const slot = k => h(k) % size.value
const buckets = computed(() => { const b = Array.from({ length: size.value }, () => []); items.value.forEach(k => b[slot(k)].push(k)); return b })
const load = computed(() => items.value.length / size.value), longest = computed(() => Math.max(0, ...buckets.value.map(b => b.length)))
function explain(k) { calc.value = { k, h: h(k), s: slot(k) } }
async function add(k) {
  k = (k || '').trim().slice(0, 12); if (!k) return; emit('finish'); step.value = -1
  if (items.value.includes(k)) { explain(k); hl.value = k; say.value = `\`${k}\` allaqachon bor: bir xil kalit doim **bir xil katakka** tushadi, shuning uchun takror darhol bilinadi.`; return }
  explain(k); const was = buckets.value[slot(k)].length; items.value = [...items.value, k]; hl.value = k; inp.value = ''
  if (load.value > .75 && size.value < 64 && !bad.value) { await nextTick(); setTimeout(() => { if (load.value <= .75) return; size.value *= 2; explain(k); say.value = `To‘lish darajasi 0,75 dan oshdi — jadval **${size.value} katakka** kengaydi va hamma kalit qayta joylashdi. Bu qimmat (O(n)), lekin kamdan-kam: o‘rtacha qo‘shish baribir O(1).` }, 700) }
  say.value = was ? `**To‘qnashuv**: ${slot(k)}-katakda ${was} ta kalit bor edi. Yangisi zanjirga ulanadi; qidirishda ular birma-bir solishtiriladi.` : `Bo‘sh katak. Keyin \`get('${k}')\` ham aynan shu hisobni qiladi va **to‘g‘ridan-to‘g‘ri** shu katakka boradi — qolganlarini ko‘rmaydi.`
}
const next = () => add(NAMES.find(x => !items.value.includes(x)) || 'Mehmon' + items.value.length)
let tm = 0
function find(k) { clearInterval(tm); explain(k); hl.value = k; const b = buckets.value[slot(k)], i = b.indexOf(k); step.value = 0; emit('finish'); tm = setInterval(() => { if (step.value >= i) clearInterval(tm); else step.value++ }, 900); say.value = `\`get('${k}')\`: xesh → ${slot(k)}-katak → **${i + 1} ta** solishtirish. Massivda qidirsak, ${items.value.indexOf(k) + 1} ta bo‘lardi.` }
function toggle() { bad.value = !bad.value; hl.value = null; calc.value = null; step.value = -1; emit('finish'); say.value = bad.value ? 'Xesh endi faqat **harflar soni**. “Ali” ham, “Aziz” ham qayoqqa tushishini ko‘ring: kataklar notekis to‘ladi, zanjirlar uzayadi va O(1) → **O(n)**.' : 'Yaxshi xesh qaytdi: kalitlar kataklarga bir tekis tarqaladi.' }
function reset() { items.value = []; size.value = 8; hl.value = null; calc.value = null; step.value = -1; say.value = 'Bo‘sh jadval, 8 katak.' }
;['Ali', 'Malika', 'Bekzod'].forEach(k => items.value.push(k))
const blocks = computed(() => { const n = size.value, cols = n <= 8 ? 8 : n <= 16 ? 8 : 16, sx = n <= 16 ? 1.45 : .78, sz = n <= 16 ? 2.3 : 1.5, rows = Math.ceil(n / cols), o = []
  buckets.value.forEach((b, i) => { const x = (i % cols - (cols - 1) / 2) * sx, z = (Math.floor(i / cols) - (rows - 1) / 2) * sz, on = calc.value && calc.value.s === i; o.push({ id: 'b' + i, p: [x, 0, z], z: [sx * .88, .14, sx * .88], c: on ? 'blue' : 'body2', g: on ? .25 : 0, l: n <= 32 ? i : null, lc: 'bare sm', la: 0 })
    b.forEach((k, j) => { const H = hl.value === k && (step.value < 0 || step.value >= j), see = on && step.value >= j && k !== hl.value; o.push({ id: 'k' + k, p: [x, .16 + j * (sx * .56), z], z: [sx * .74, sx * .5, sx * .74], c: H ? 'amber' : see ? 'violet' : bad.value ? 'coral' : 'teal', g: H ? .35 : 0, from: 3.2, k: 4.2, pick: true, l: n <= 16 || H ? k : null, lc: H ? 'on sm' : 'sm', la: .5 }) }) })
  return o })
</script>
<template>
  <WidgetFrame title="Hash jadval: Map, Set va obyekt ichida nima bor" intro="Million kalit orasidan bittasini **qidirmasdan** topish mumkin: manzilni kalitning o‘zidan hisoblaymiz." note="JavaScript `Map`, Python `dict`, Redis, PostgreSQL hash join — hammasi shu g‘oya. Xavfsizlikda ham muhim: hujumchi ataylab bitta katakka tushadigan kalitlar yuborishi mumkin, shuning uchun til xeshga tasodifiy son qo‘shadi.">
    <form class="cd-p" @submit.prevent="add(inp)"><input v-model="inp" class="by-in hj-in" type="text" maxlength="12" placeholder="kalit" aria-label="Yangi kalit" /><button class="btn btn-soft btn-sm">Qo‘shish</button><button type="button" class="btn btn-sm" @click="next">Tasodifiy ism</button><button type="button" class="btn btn-sm" :class="{ 'btn-soft': bad }" :aria-pressed="bad" @click="toggle">Yomon xesh</button><button type="button" class="btn btn-sm" @click="reset">Tozalash</button></form>
    <div v-if="calc" class="hj-c"><code>'{{ calc.k }}'</code> → <span>{{ bad ? 'uzunligi' : 'xesh' }}</span> <b>{{ calc.h }}</b> → <span>% {{ size }}</span> → <b class="s">{{ calc.s }}-katak</b></div>
    <Blocks3D :items="blocks" :h="340" :az="-.3" :el=".66" :floor=".6" :pad="{ x: 8, t: 14, b: 16 }" label="Hash jadval kataklari, 3D" @pick="id => find(id.slice(1))"><template #flat><div class="hj" :class="{ many: size > 16 }"><div v-for="(b, i) in buckets" :key="i" class="hj-b" :class="{ on: calc && calc.s === i }"><small>{{ i }}</small><TransitionGroup name="kx"><button v-for="(k, j) in b" :key="k" type="button" :class="{ hl: hl === k && (step < 0 || step >= j), see: calc && calc.s === i && step >= j && k !== hl }" @click="find(k)">{{ k }}</button></TransitionGroup></div></div></template></Blocks3D>
    <dl class="cd-f"><div><dt>Kalitlar / kataklar</dt><dd>{{ items.length }} / {{ size }}</dd></div><div><dt>To‘lish darajasi</dt><dd>{{ load.toFixed(2).replace('.', ',') }}</dd></div><div><dt>Eng uzun zanjir</dt><dd :style="{ color: longest > 3 ? 'var(--coral)' : '' }">{{ longest }}</dd></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
    <p class="wd-hint">Kubni bossangiz — o‘sha kalitni qidirish ko‘rsatiladi.</p>
  </WidgetFrame>
</template>
