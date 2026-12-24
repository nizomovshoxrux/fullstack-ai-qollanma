<script setup>
// Mavjudlik: ketma-ket qismlar ko‘paytiriladi, parallel nusxalar qutqaradi; xato budjeti
import { ref, reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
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
  if (!n) return 'Hech narsa majburiy emas — bunday tizim bo‘lmaydi.'
  if (tot.value * 100 >= slo.value) return `Hisob bo‘yicha **${pc(tot.value)}** — maqsad (${String(slo.value).replace('.', ',')} %) bajariladi. Lekin formula faqat **mustaqil** nosozliklarni ko‘radi: noto‘g‘ri deploy yoki migratsiya hamma nusxani birdan yiqitadi.`
  return `Har qism yolg‘iz o‘zi yomon emas, lekin ${n} tasi ketma-ket — **${pc(tot.value)}**. Eng ko‘p vaqtni **${w.c.n}** olyapti: oyiga ${dur(w.d)}. Uni ikkilantiring yoki — yaxshirog‘i — **majburiy bo‘lmagan** qiling.`
})
const SL = [99, 99.5, 99.9, 99.95, 99.99]
</script>
<template>
  <WidgetFrame title="Mavjudlik: “to‘qqizlar” qanday ko‘paytiriladi" intro="So‘rov hamma majburiy qismdan o‘tadi — bittasi yiqilsa, hammasi yiqiladi. Qismni ikkilantiring yoki uni “bo‘lmasa ham bo‘ladi”ga aylantiring." note="SLO — ichki maqsad, SLA — mijoz bilan shartnoma (odatda bo‘shroq). Xato budjeti tugasa, yangi funksiya emas, ishonchlilik ustida ishlanadi.">
    <ul class="mv"><li v-for="c in L" :key="c.n" :class="{ off: !c.on, soft: c.soft }">
      <span class="mv-n"><Icon :name="c.i" :size="16" /><b>{{ c.n }}</b><em>{{ pc(eff(c)) }}</em></span>
      <input v-model.number="c.a" type="range" min="98" max="99.99" step="0.01" :aria-label="c.n + ' mavjudligi'" :disabled="!c.on" />
      <span class="mv-b"><span class="ar-sg"><button v-for="k in [1, 2, 3]" :key="k" type="button" :class="{ on: c.x === k }" :disabled="!c.on" :aria-label="c.n + ': ' + k + ' nusxa'" @click="c.x = k">×{{ k }}</button></span><label v-if="!c.fix" class="wd-ch"><input v-model="c.soft" type="checkbox" /> shart emas</label></span>
    </li></ul>
    <div class="mv-c" aria-hidden="true"><template v-for="(c, i) in L" :key="c.n"><span v-if="c.on" class="mv-k" :class="{ soft: c.soft }"><i v-for="k in c.x" :key="k"></i></span><u v-if="c.on && i < L.length - 1"></u></template></div>
    <dl class="cd-f"><div><dt>Umumiy mavjudlik</dt><dd>{{ pc(tot) }}</dd></div><div><dt>Oyiga ishlamaydi</dt><dd class="t">{{ dur(down) }}</dd></div><div><dt>Yiliga</dt><dd class="t">{{ dur(down * 12.17) }}</dd></div></dl>
    <p class="wd-say" v-html="fmt(say)"></p>
    <div class="mv-e"><div class="nv-s"><span>Maqsad (SLO)</span><span class="ar-sg"><button v-for="s in SL" :key="s" type="button" :class="{ on: slo === s }" @click="slo = s">{{ String(s).replace('.', ',') }}</button></span></div>
      <div class="wd-c"><label><span>Shu oyda ishlamagan: <b>{{ min }} daqiqa</b></span><input v-model.number="min" type="range" min="0" max="120" /></label></div>
      <div class="mv-bar" :class="{ bad: left < 0 }"><i :style="{ width: Math.min(100, min / bud * 100) + '%' }"></i></div>
      <p class="wd-hint" v-html="fmt(left >= 0 ? `Xato budjeti: oyiga **${dur(bud)}**, sarflandi ${Math.round(min / bud * 100)} %. Qolgan ${dur(left)} — tajriba va deploy uchun ruxsat.` : `Budjet **${dur(-left)}** ga oshib ketdi: yangi funksiyalar to‘xtaydi, avval ishonchlilik.`)"></p></div>
  </WidgetFrame>
</template>
