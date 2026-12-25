<script setup>
// CIDR: manzil ikki qismga bo‘linadi — tarmoq va host. Ikkinchi manzil shu tarmoqdami?
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const ip = ref('192.168.1.23')
const p = ref(24)
const other = ref('192.168.1.200')
const PRE = [['192.168.1.23', 24, '192.168.1.200', 'Uy Wi-Fi'], ['10.20.5.7', 16, '10.21.5.7', 'Bulutdagi VPC'], ['172.17.0.2', 16, '172.17.4.9', 'Docker'], ['203.0.113.10', 29, '203.0.113.16', 'Provayder bergan blok']]
const parse = s => { const m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(s); if (!m) return null; const a = m.slice(1).map(Number); return a.every(x => x < 256) ? a.reduce((n, x) => n * 256 + x, 0) : null }
const show = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.')
const A = computed(() => parse(ip.value)), B = computed(() => parse(other.value))
const size = computed(() => 2 ** (32 - p.value))
const net = computed(() => A.value === null ? null : Math.floor(A.value / size.value) * size.value)
const bits = n => n.toString(2).padStart(32, '0').split('')
const same = computed(() => A.value !== null && B.value !== null && Math.floor(B.value / size.value) * size.value === net.value)
const firstDiff = computed(() => { if (A.value === null || B.value === null) return -1; const a = bits(A.value), b = bits(B.value); return a.findIndex((x, i) => i < p.value && x !== b[i]) })
const RG = [[parse('10.0.0.0'), 8, 'ichki (private)'], [parse('172.16.0.0'), 12, 'ichki (private)'], [parse('192.168.0.0'), 16, 'ichki (private)'], [parse('127.0.0.0'), 8, 'o‘zingiz (loopback)'], [parse('169.254.0.0'), 16, 'link-local / bulut metadata'], [parse('100.64.0.0'), 10, 'provayder NAT’i (CGNAT)'], [parse('0.0.0.0'), 8, 'maxsus: “hamma interfeys”']]
const kind = computed(() => { if (A.value === null) return ''; const r = RG.find(([n, q]) => Math.floor(A.value / 2 ** (32 - q)) === Math.floor(n / 2 ** (32 - q))); return r ? r[2] : 'ochiq (internetda ko‘rinadi)' })
const hosts = computed(() => p.value >= 31 ? size.value : size.value - 2)
const num = n => n.toString().replace(/\B(?=(\d{3})+$)/g, ' ')
const say = computed(() => {
  if (A.value === null) return 'Manzilni to‘rtta son bilan yozing, har biri 0–255: masalan `10.0.0.5`.'
  if (B.value === null) return 'Ikkinchi manzilni ham kiriting — bir tarmoqdami, tekshiramiz.'
  return same.value
    ? `Ikkala manzilning birinchi **${p.value} biti** bir xil, demak ular bitta tarmoqda. Bunday kompyuterlar bir-biriga to‘g‘ridan-to‘g‘ri yuboradi, router kerak emas.`
    : `Ikki manzil **${firstDiff.value + 1}-bitda** farq qiladi va bu bit tarmoq qismida. Demak, ular har xil tarmoqda: paket avval **routerga** boradi, u esa kerakli tarmoqqa uzatadi.`
})
// 3D: orqa qator — birinchi manzil, oldingi — ikkinchisi; devor — prefiks chegarasi
const XB = i => (i - 15.5) * .3 + (Math.floor(i / 8) - 1.5) * .26
const items = computed(() => { const o = []; if (A.value === null) return o; const a = bits(A.value), b = B.value === null ? null : bits(B.value)
  a.forEach((v, i) => { const net = i < p.value; o.push({ id: 'a' + i, p: [XB(i), 0, -.7], z: [.25, net ? (v === '1' ? .95 : .6) : v === '1' ? .3 : .14, .55], c: net ? 'blue' : 'gray', k: 5 }) })
  b && b.forEach((v, i) => { const net = i < p.value, d = net && v !== a[i]; o.push({ id: 'b' + i, p: [XB(i), 0, .8], z: [.25, d ? 1.35 : net ? (v === '1' ? .95 : .6) : v === '1' ? .3 : .14, .55], c: d ? 'coral' : net ? 'teal' : 'gray', g: d ? .35 : 0, k: 5 }) })
  o.push({ id: 'wall', p: [(XB(p.value - 1) + XB(Math.min(31, p.value))) / 2, 0, .05], z: [.05, 1.5, 2.6], c: 'amber', o: .45, sh: false, l: '/' + p.value, lc: 'on', la: 1, k: 5 }, { id: 'na', p: [XB(0), 0, -.7], z: .01, o: 0, sh: false, l: ip.value.trim(), lc: 'sm mono', la: 1, ly: 1.15, lx: .7 }); if (b) o.push({ id: 'nb', p: [XB(0), 0, 1.25], z: .01, o: 0, sh: false, l: other.value.trim(), lc: 'sm mono', la: 0, lx: .7 }); return o })
watch([p, ip, other], () => emit('finish'))
const set = x => { ip.value = x[0]; p.value = x[1]; other.value = x[2] }
</script>
<template>
  <WidgetFrame title="CIDR: tarmoq chegarasi qayerda" intro="IP manzil kompyuter uchun 32 ta 0 va 1 (**bit**) dan iborat. CIDR shu qatorni ikkiga bo‘ladi: boshi — tarmoq, oxiri — shu tarmoqdagi qurilma. `/24` — “birinchi 24 bit tarmoqniki”.
**Nima qilasiz:** sonni suring va sariq devor (chegara) qanday siljishini, ikkinchi manzil shu tarmoqda qolishi yoki chiqib ketishini kuzating." note="**Nega qurilmalar soni 2 ta kam:** guruhdagi birinchi manzil tarmoqning o‘zini, oxirgisi “hammaga yubor” (broadcast) degan xabarni bildiradi. AWS bulutida har tarmoqdan 5 ta manzil band qilinadi.">
    <div class="cd-p"><button v-for="x in PRE" :key="x[3]" type="button" class="btn btn-soft btn-sm" @click="set(x)">{{ x[3] }}</button></div>
    <div class="cd-in">
      <label>Manzil <input v-model="ip" type="text" inputmode="decimal" spellcheck="false" :class="{ bad: A === null }" aria-label="IP manzil" /></label>
      <label class="cd-r">Prefiks <b>/{{ p }}</b><input v-model.number="p" type="range" min="8" max="30" aria-label="Prefiks uzunligi" /></label>
    </div>
    <Blocks3D v-if="A !== null" :items="items" :h="280" :az="-.16" :el=".46" :floor=".45" :pad="{ x: 14, t: 24, b: 24 }" label="Ikki manzil bitlari va prefiks chegarasi" />
    <div v-if="A !== null" class="cd-b" role="img" :aria-label="`${p} bit tarmoq, ${32 - p} bit host`">
      <div v-for="o in 4" :key="o" class="cd-o"><span class="cd-d">{{ ip.trim().split('.')[o - 1] }}</span><span class="cd-bits"><i v-for="k in 8" :key="k" :class="{ net: (o - 1) * 8 + k <= p, edge: (o - 1) * 8 + k === p }">{{ bits(A)[(o - 1) * 8 + k - 1] }}</i></span></div>
    </div>
    <div class="cd-lg"><span><i class="net"></i>tarmoq — {{ p }} bit</span><span><i></i>qurilma — {{ 32 - p }} bit</span></div>
    <dl v-if="A !== null" class="cd-f">
      <div><dt>Tarmoq</dt><dd>{{ show(net) }}/{{ p }}</dd></div>
      <div><dt>Qurilmalar</dt><dd>{{ show(net + 1) }} – {{ show(net + size - 2) }}</dd></div>
      <div><dt>Soni</dt><dd>{{ num(hosts) }}</dd></div>
      <div><dt>Maska</dt><dd>{{ show(2 ** 32 - size) }}</dd></div>
      <div><dt>Turi</dt><dd class="t">{{ kind }}</dd></div>
    </dl>
    <div class="cd-in cd-2">
      <label>Bu ham shu tarmoqdami? <input v-model="other" type="text" inputmode="decimal" spellcheck="false" :class="{ bad: B === null }" aria-label="Ikkinchi manzil" /></label>
      <span v-if="A !== null && B !== null" class="cd-v" :class="same ? 'ok' : 'no'">{{ same ? 'Ha, bitta tarmoq' : 'Yo‘q, router orqali' }}</span>
    </div>
    <div v-if="A !== null && B !== null" class="cd-b cd-b2">
      <div v-for="o in 4" :key="o" class="cd-o"><span class="cd-d">{{ other.trim().split('.')[o - 1] }}</span><span class="cd-bits"><i v-for="k in 8" :key="k" :class="{ net: (o - 1) * 8 + k <= p, edge: (o - 1) * 8 + k === p, diff: (o - 1) * 8 + k <= p && bits(A)[(o - 1) * 8 + k - 1] !== bits(B)[(o - 1) * 8 + k - 1] }">{{ bits(B)[(o - 1) * 8 + k - 1] }}</i></span></div>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
