<script setup>
// Eval natijasi: ikki prompt farqi haqiqiymi yoki tasodif?
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const v = reactive({ a: 80, b: 85, n: 40 }), res = ref(null), many = ref(null), hist = ref(false)
let s = 20261224
const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const bin = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k }
function wilson(k, n, z = 1.96) { const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, m = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d; return [c - m, c + m] }
function one() { const a = bin(v.n, v.a / 100), b = bin(v.n, v.b / 100); res.value = { a, b, n: v.n, A: wilson(a, v.n), B: wilson(b, v.n) }; hist.value = false; emit('finish') }
function lots() { const N = 400, h = Array(21).fill(0); let win = 0, tie = 0; for (let i = 0; i < N; i++) { const d = (bin(v.n, v.b / 100) - bin(v.n, v.a / 100)) / v.n * 100; h[Math.max(0, Math.min(20, Math.round(d / 2.5) + 10))]++; if (d > 0) win++; else if (d === 0) tie++ } many.value = { h, win: win / N, tie: tie / N, max: Math.max(...h) }; hist.value = true; emit('finish') }
watch(v, () => { res.value = null; many.value = null; hist.value = false })
const need = computed(() => { const p = v.a / 100, q = v.b / 100, d = Math.abs(p - q); return d < .005 ? null : Math.ceil(7.85 * (p * (1 - p) + q * (1 - q)) / d / d / 10) * 10 })
const over = computed(() => res.value && res.value.A[1] > res.value.B[0] && res.value.B[1] > res.value.A[0])
const pc = x => (x * 100).toFixed(0) + ' %', X = x => (Math.max(.4, Math.min(1, x)) - .4) / .6 * 9 - 4.5
const say = computed(() => {
  if (hist.value) { const w = many.value.win, wrong = 1 - w - many.value.tie; if (v.a === v.b) return `Aslida ikkalasi **bir xil** (${v.a} %), lekin 400 sinovning ${pc(w)} ida B “yaxshiroq” chiqdi. Bitta sinovga qarab qaror qilish — tanga tashlash bilan teng.`; const good = v.b > v.a ? w : wrong; return `Aslida ${v.b > v.a ? 'B' : 'A'} yaxshiroq. Lekin ${v.n} ta misol bilan 400 sinovdan **${pc(1 - good)}** ida buni ko‘rmadik yoki teskarisini ko‘rdik.${need.value > v.n ? ` Ishonchli xulosa uchun har variantga ~**${need.value}** ta misol kerak.` : ' Bu hajm yetarli.'}` }
  if (res.value) { const r = res.value, d = (r.b - r.a) / r.n * 100; return over.value ? `Farq ${d > 0 ? '+' : ''}${d.toFixed(0)} punkt, lekin **oraliqlar ustma-ust**: natija tasodif bo‘lishi ham mumkin. Yana bir marta bosing — raqamlar o‘zgaradi.` : `Oraliqlar ajraldi: farq (${d > 0 ? '+' : ''}${d.toFixed(0)} punkt) tasodifga o‘xshamaydi.` }
  return 'Yuqoridagi surgichlar — ikki ko‘rsatmaning **haqiqiy** sifati. Hayotda uni bilmaysiz, faqat misollarda sinab taxmin qilasiz. Bitta sinov o‘tkazib ko‘ring.'
})
// 3D: har prompt — bitta rels (40…100 %): shaffof quti — ishonch oralig‘i, shar — o‘lchangan, ustuncha — haqiqiy sifat. 400 sinov — ustunlar
const slim = isNarrow()
const items = computed(() => { const o = [], T = (id, x, l, z = 1.75) => o.push({ id: 't' + id, p: [x, 0, z], z: .01, o: 0, sh: false, ls: l, la: 0 })
  if (hist.value && many.value) { const m = many.value; m.h.forEach((x, i) => o.push({ id: 'h' + i, p: [(i - 10) * .44, 0, 0], z: [.36, .05 + x / m.max * 2.7, .9], c: i < 10 ? 'coral' : i === 10 ? 'gray' : 'green', k: 2.2, from: -.4 })); const L = (id, x, l, p, c) => o.push({ id, p: [x, 0, .55], z: .01, o: 0, sh: false, l, ls: Math.round(p * 100) + ' %', lc: c, la: 0 }); L('la', -2.7, 'A yutdi', 1 - m.win - m.tie, 'bad'); L('l0', 0, 'teng', m.tie, ''); L('lb', 2.7, 'B yutdi', m.win, 'ok'); return o }
  ;['a', 'b'].forEach((k, i) => { const z = i ? .95 : -.95, c = i ? 'teal' : 'violet', r = res.value, R = r && r[k.toUpperCase()]; o.push({ id: 'r' + k, p: [0, 0, z], z: [9.3, .1, .62], c, o: .28, fade: true }, { id: 'q' + k, s: 'cyl', p: [X(v[k] / 100), 0, z], z: [.12, 1.5, .12], c: 'amber', g: .3, l: k.toUpperCase(), ls: `haqiqiy ${v[k]} %`, lc: 'nx' })
    if (R) o.push({ id: 'i' + k, p: [(X(R[0]) + X(R[1])) / 2, .12, z], z: [Math.max(.1, X(R[1]) - X(R[0])), .34, .5], c, o: .5, fade: true, k: 2.4 }, { id: 'm' + k, s: 'ball', p: [X(r[k] / r.n), .1, z], z: .26, c, g: .25, k: 2.4, l: `${r[k]}/${r.n}`, ls: pc(r[k] / r.n), lc: 'row mono', la: 0, lz: .55 }) })
  if (over.value) { const r = res.value, a = Math.max(r.A[0], r.B[0]), b = Math.min(r.A[1], r.B[1]); o.push({ id: 'ov', p: [(X(a) + X(b)) / 2, .02, 0], z: [Math.max(.08, X(b) - X(a)), .5, 2.7], c: 'coral', o: .26, fade: true, sh: false, k: 2.4, l: 'ustma-ust', lc: 'bad', la: .5 }) }
  ;[40, 60, 80, 100].forEach(p => T(p, X(p / 100), p + ' %')); return o })
</script>
<template>
  <WidgetFrame title="B ko‘rsatma yaxshiroqmi yoki omad keldimi?" intro="Modelga beriladigan ikki ko‘rsatma (A va B) bir necha misolda sinaladi. Misollar kam bo‘lsa, yomonrog‘i ham tasodifan “yutib” chiqadi. Sinovni ko‘p marta takrorlab, shuni o‘z ko‘zingiz bilan ko‘ring." note="Ikkala ko‘rsatmani **bir xil** misollarda solishtirsangiz, kamroq misol yetadi. Oraliq — haqiqiy sifat 95 foiz ehtimol bilan qayerda ekani (Wilson formulasi).">
    <div class="wd-c"><label><span>A promptning haqiqiy sifati: <b>{{ v.a }} %</b></span><input v-model.number="v.a" type="range" min="50" max="98" /></label><label><span>B promptning haqiqiy sifati: <b>{{ v.b }} %</b></span><input v-model.number="v.b" type="range" min="50" max="98" /></label><label><span>Misollar soni: <b>{{ v.n }}</b></span><input v-model.number="v.n" type="range" min="10" max="1000" step="10" /></label></div>
    <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" @click="one"><Icon name="flask" :size="14" /> Bitta sinov</button><button type="button" class="btn btn-sm" @click="lots">400 marta takrorlash</button></div>
    <Blocks3D :items="items" :h="slim ? 300 : 350" :az="-.26" :el=".44" :floor=".6" :pad="{ x: 24, t: 40, b: 30 }" label="Ikki ko‘rsatmaning o‘lchangan sifati va ishonch oralig‘i" />
    <div v-if="!hist" class="cd-lg"><span><i class="wef-c"></i>95 % ishonch oralig‘i</span><span><i class="wef-d"></i>o‘lchangan</span><span><i class="wef-s"></i>haqiqiy sifat</span></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
