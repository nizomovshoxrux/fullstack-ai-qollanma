<script setup>
// Eval natijasi: ikki prompt farqi haqiqiymi yoki tasodif?
import { reactive, ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const v = reactive({ a: 80, b: 85, n: 40 }), res = ref(null), many = ref(null)
let s = 20261224
const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const bin = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k }
function wilson(k, n, z = 1.96) { const p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, m = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d; return [c - m, c + m] }
function one() { const a = bin(v.n, v.a / 100), b = bin(v.n, v.b / 100); res.value = { a, b, n: v.n, A: wilson(a, v.n), B: wilson(b, v.n) }; emit('finish') }
function lots() { const N = 400, h = Array(21).fill(0); let win = 0, tie = 0; for (let i = 0; i < N; i++) { const d = (bin(v.n, v.b / 100) - bin(v.n, v.a / 100)) / v.n * 100; h[Math.max(0, Math.min(20, Math.round(d / 2.5) + 10))]++; if (d > 0) win++; else if (d === 0) tie++ } many.value = { h, win: win / N, tie: tie / N, max: Math.max(...h) }; emit('finish') }
watch(v, () => { res.value = null; many.value = null })
const need = computed(() => { const p = v.a / 100, q = v.b / 100, d = Math.abs(p - q); return d < .005 ? null : Math.ceil(7.85 * (p * (1 - p) + q * (1 - q)) / d / d / 10) * 10 })
const over = computed(() => res.value && res.value.A[1] > res.value.B[0] && res.value.B[1] > res.value.A[0])
const pc = x => (x * 100).toFixed(0) + ' %', X = x => Math.max(0, Math.min(100, (x - .4) / .6 * 100))
const say = computed(() => {
  if (many.value) { const w = many.value.win, wrong = 1 - w - many.value.tie; if (v.a === v.b) return `Ikki prompt **bir xil** (${v.a} %), lekin 400 sinovning ${pc(w)} ida B “yaxshiroq” chiqdi. Bitta sinovga qarab qaror qilish — tanga tashlash.`; const good = v.b > v.a ? w : wrong; return `Aslida ${v.b > v.a ? 'B' : 'A'} yaxshiroq. Lekin ${v.n} ta misol bilan 400 sinovdan **${pc(1 - good)}** ida buni ko‘rmadik yoki teskarisini ko‘rdik.${need.value > v.n ? ` Ishonchli xulosa uchun har variantga ~**${need.value}** ta misol kerak.` : ' Bu hajm yetarli.'}` }
  if (res.value) { const r = res.value, d = (r.b - r.a) / r.n * 100; return over.value ? `Farq ${d > 0 ? '+' : ''}${d.toFixed(0)} punkt, lekin **oraliqlar ustma-ust**: natija tasodif bo‘lishi ham mumkin. Yana bir marta bosing — raqamlar o‘zgaradi.` : `Oraliqlar ajraldi: farq (${d > 0 ? '+' : ''}${d.toFixed(0)} punkt) tasodifga o‘xshamaydi.` }
  return 'Slayderlar — promptlarning **haqiqiy** sifati. Hayotda uni bilmaysiz: faqat misollarda o‘lchaysiz. Bitta sinov o‘tkazing.'
})
</script>
<template>
  <WidgetFrame title="B prompt yaxshiroqmi yoki omad keldimi?" intro="Eval — kichik namunadagi o‘lchov. Misollar soni oz bo‘lsa, yomonroq prompt ham “yutib” chiqadi." note="Har misol mustaqil deb olingan; oraliq — Wilson, 95 %. Ikkala promptni **bir xil** misollarda juftlab solishtirsangiz, kamroq misol yetadi.">
    <div class="wd-c"><label><span>A promptning haqiqiy sifati: <b>{{ v.a }} %</b></span><input v-model.number="v.a" type="range" min="50" max="98" /></label><label><span>B promptning haqiqiy sifati: <b>{{ v.b }} %</b></span><input v-model.number="v.b" type="range" min="50" max="98" /></label><label><span>Misollar soni: <b>{{ v.n }}</b></span><input v-model.number="v.n" type="range" min="10" max="1000" step="10" /></label></div>
    <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" @click="one"><Icon name="flask" :size="14" /> Bitta sinov</button><button type="button" class="btn btn-sm" @click="lots">400 marta takrorlash</button></div>
    <div class="wef"><div v-for="k in ['a', 'b']" :key="k" class="wef-r"><b>{{ k.toUpperCase() }}</b><span class="wef-l"><template v-if="res"><i :style="{ left: X(res[k.toUpperCase()][0]) + '%', width: X(res[k.toUpperCase()][1]) - X(res[k.toUpperCase()][0]) + '%' }" :class="k"></i><em :style="{ left: X(res[k] / res.n) + '%' }"></em></template><s :style="{ left: X(v[k] / 100) + '%' }"></s></span><small>{{ res ? `${res[k]}/${res.n} = ${pc(res[k] / res.n)}` : '—' }}</small></div>
      <div class="wef-x"><span>40 %</span><span>60 %</span><span>80 %</span><span>100 %</span></div></div>
    <div class="cd-lg"><span><i class="wef-c"></i>95 % ishonch oralig‘i</span><span><i class="wef-d"></i>o‘lchangan</span><span><i class="wef-s"></i>haqiqiy sifat</span></div>
    <figure v-if="many" class="wef-h"><div><i v-for="(x, i) in many.h" :key="i" :class="{ neg: i < 10, zero: i === 10 }" :style="{ height: x / many.max * 100 + '%' }"></i></div><figcaption><span>A yutdi</span><span>teng</span><span>B yutdi</span></figcaption></figure>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
