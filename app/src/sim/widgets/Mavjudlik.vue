<script setup>
// Mavjudlik: ketma-ket qismlar ko‘paytiriladi, parallel nusxalar qutqaradi; xato budjeti
import { ref, reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const L = reactive([
  { n: 'Load balancer', i: 'router', a: 99.99, x: 1, on: true, soft: false, fix: true },
  { n: 'API', i: 'server', a: 99.5, x: 1, on: true, soft: false },
  { n: 'PostgreSQL', i: 'database', a: 99.9, x: 1, on: true, soft: false },
  { n: 'Redis', i: 'zap', a: 99.9, x: 1, on: true, soft: false },
  { n: 'Email xizmati', i: 'mail', a: 99.0, x: 1, on: true, soft: false },
  { n: 'AI provayder', i: 'bot', a: 99.5, x: 1, on: true, soft: false },
])
const slo = ref(99.9), min = ref(0)
watch([L, slo, min], () => emit('finish'), { deep: true })
const eff = c => 1 - Math.pow(1 - c.a / 100, c.x)
const tot = computed(() => L.reduce((p, c) => (c.on && !c.soft ? p * eff(c) : p), 1))
const MON = 30 * 24 * 60
const dur = m => (m < 1 ? Math.round(m * 60) + ' soniya' : m < 90 ? (m < 10 ? m.toFixed(1).replace('.', ',') : Math.round(m)) + ' daqiqa' : m < 2880 ? (m / 60).toFixed(1).replace('.', ',') + ' soat' : (m / 1440).toFixed(1).replace('.', ',') + ' kun')
const pc = (v, d) => { const s = v * 100; return (d !== undefined ? s.toFixed(d) : s >= 99.99 ? s.toFixed(4) : s >= 99.9 ? s.toFixed(3) : s.toFixed(2)).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',') + ' %' }
const down = computed(() => (1 - tot.value) * MON), bud = computed(() => (1 - slo.value / 100) * MON), left = computed(() => bud.value - min.value)
const worst = computed(() => L.filter(c => c.on && !c.soft).map(c => ({ c, d: (1 - eff(c)) * MON })).sort((a, b) => b.d - a.d)[0])
const say = computed(() => {
  const n = L.filter(c => c.on && !c.soft).length, w = worst.value
  if (!n) return 'Hamma qism “shart emas” — bunday tizim bo‘lmaydi.'
  if (tot.value * 100 >= slo.value) return `Tizim vaqtning **${pc(tot.value)}** ida ishlaydi, maqsad (${String(slo.value).replace('.', ',')} %) bajarildi. Lekin hisob nusxalar alohida-alohida o‘chadi deb oladi. Xato kod chiqarilsa, hamma nusxa **birdan** ishdan chiqadi.`
  return `Har qism alohida yomon emas, lekin ${n} tasi ketma-ket bo‘lgani uchun birgalikda **${pc(tot.value)}**. Eng ko‘p to‘xtatayotgani — **${w.c.n}**: oyiga ${dur(w.d)}. Uni ikkita qiling yoki, yaxshirog‘i, **u bo‘lmasa ham ishlaydigan** qiling.`
})
const SL = [99, 99.5, 99.9, 99.95, 99.99]
// 3D zanjir: majburiy qismlar bitta yo‘lda, “shart emas”lari chetga chiqadi. Telefonda zanjir tepadan pastga tushadi, nomlari o‘ngda
const slim = isNarrow(), at = (a, y, b) => (slim ? [b, y, a * .95] : [a, y, b])
const items = computed(() => { const o = [], hard = L.map((c, i) => ({ c, i })).filter(q => !q.c.soft), X = i => (i - 2.5) * 1.95
  L.forEach((c, i) => { const e = eff(c), z0 = c.soft ? (slim ? -1.9 : 2.2) : 0, tag = { l: c.n, ls: c.soft ? 'shart emas' : dur((1 - e) * MON), lc: c.soft ? 'sm' : e >= .999 ? 'ok' : e >= .995 ? '' : 'bad' }, col = c.soft ? 'gray' : e >= .999 ? 'green' : e >= .995 ? 'amber' : 'coral'
    for (let k = 0; k < c.x; k++) o.push({ id: `m${i}-${k}`, s: 'model', m: c.i, p: at(X(i), .1, z0 + (k - (c.x - 1) / 2) * 1.12), z: .7, c: col, ...(!slim && k === c.x - 1 ? { ...tag, la: 0 } : {}) })
    if (slim) o.push({ id: 't' + i, s: 'ball', p: at(X(i), .1, 3.1), z: .01, c: 'gray', o: .001, sh: false, ...tag, la: .5 })
    o.push({ id: 'p' + i, p: at(X(i), 0, z0), z: slim ? [.5 + c.x * 1.12, .08, 1.45] : [1.5, .08, .5 + c.x * 1.12], c: col, o: .4 }) })
  hard.slice(1).forEach((q, k) => { const a = hard[k].i, b = q.i; o.push({ id: 'l' + b, s: 'link', p: at(X(a) + .76, .18, 0), b: at(X(b) - .76, .18, 0), z: .05, c: 'blue', g: .4, sh: false, fl: { n: 2, s: .5, c: 'cyan' } }) }); return o })
</script>
<template>
  <WidgetFrame title="Tizim yiliga necha soat ishlamay qoladi?" intro="**Mavjudlik** — tizim vaqtning necha foizida ishlab turishi. So‘rov bir nechta qismdan ketma-ket o‘tadi, bittasi o‘chsa, hammasi to‘xtaydi. Ikki yechim: qismni ikkita qilish yoki u bo‘lmasa ham ishlaydigan qilish (“shart emas”). Ikkalasini sinab ko‘ring." note="**SLO** — jamoaning o‘z maqsadi, **SLA** — mijozga va’da qilingani (shartnomada). Maqsad: 99,9 % bo‘lsa, oyiga 43 daqiqa to‘xtashga ruxsat bor — bu **xato budjeti**. U tugasa, yangi imkoniyat qo‘shish to‘xtatilib, ishonchlilik ustida ishlanadi.">
    <ul class="mv"><li v-for="c in L" :key="c.n" :class="{ off: !c.on, soft: c.soft }">
      <span class="mv-n"><Icon :name="c.i" :size="16" /><b>{{ c.n }}</b><em>{{ pc(eff(c)) }}</em></span>
      <input v-model.number="c.a" type="range" min="98" max="99.99" step="0.01" :aria-label="c.n + ' mavjudligi'" :disabled="!c.on" />
      <span class="mv-b"><span class="ar-sg"><button v-for="k in [1, 2, 3]" :key="k" type="button" :class="{ on: c.x === k }" :disabled="!c.on" :aria-label="c.n + ': ' + k + ' nusxa'" @click="c.x = k">×{{ k }}</button></span><label v-if="!c.fix" class="wd-ch"><input v-model="c.soft" type="checkbox" /> shart emas</label></span>
    </li></ul>
    <Blocks3D :items="items" :h="slim ? 440 : 340" :az="slim ? -.08 : -.24" :el="slim ? .92 : .56" :tor="false" :floor=".7" :pad="slim ? { x: 12, t: 14, b: 12 } : { x: 16, t: 14, b: 34 }" label="So‘rov o‘tadigan qismlar zanjiri" />
    <dl class="cd-f"><div><dt>Vaqtning necha foizida ishlaydi</dt><dd>{{ pc(tot) }}</dd></div><div><dt>Oyiga ishlamaydi</dt><dd class="t">{{ dur(down) }}</dd></div><div><dt>Yiliga</dt><dd class="t">{{ dur(down * 12.17) }}</dd></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
    <div class="mv-e"><div class="nv-s"><span>Maqsad, % (SLO)</span><span class="ar-sg"><button v-for="s in SL" :key="s" type="button" :class="{ on: slo === s }" @click="slo = s">{{ String(s).replace('.', ',') }}</button></span></div>
      <div class="wd-c"><label><span>Shu oyda to‘xtab turdi: <b>{{ min }} daqiqa</b></span><input v-model.number="min" type="range" min="0" max="120" /></label></div>
      <div class="mv-bar" :class="{ bad: left < 0 }"><i :style="{ width: Math.min(100, min / bud * 100) + '%' }"></i></div>
      <p class="wd-hint" v-html="fmt(left >= 0 ? `Oyiga **${dur(bud)}** to‘xtashga ruxsat bor, ${Math.round(min / bud * 100)} % ishlatildi. Qolgan ${dur(left)} — yangi narsalarni xavfsiz sinash uchun zaxira.` : `Ruxsat etilgandan **${dur(-left)}** ko‘p to‘xtadi: yangi imkoniyatlar kutib turadi, avval ishonchlilik.`)"></p></div>
  </WidgetFrame>
</template>
