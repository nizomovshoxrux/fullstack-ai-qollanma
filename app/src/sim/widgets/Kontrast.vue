<script setup>
// Kontrast laboratoriyasi: palitraning har pog‘onasi tanlangan fonda qanchalik o‘qiladi (WCAG 2.2)
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
import { ramp, contrast, lum, STEPS } from '../rang.js'
const emit = defineEmits(['finish'])
const hue = ref(262), sat = ref(80), bg = ref('oq'), step = ref(500)
const BG = { oq: ['Oq', '#ffffff'], och: ['Och kulrang', '#eaebee'], qora: ['Qorong‘i', '#1d1f23'] }
const pal = computed(() => ramp(hue.value, sat.value / 400)), base = computed(() => BG[bg.value][1]), R = computed(() => Object.fromEntries(STEPS.map(s => [s, contrast(pal.value[s], base.value)])))
const cur = computed(() => R.value[step.value]), n1 = v => (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace('.', ','), H = v => Math.log(v) / Math.log(21) * 3.1 + .06
const items = computed(() => {
  const o = STEPS.map((s, i) => { const r = R.value[s], on = s === step.value; return { id: 'c' + s, p: [(i - 5) * .86, 0, on ? .35 : 0], z: [.66, H(r), .9], c: pal.value[s], g: on ? .12 : 0, pick: true, l: String(s), lc: on ? 'on' : 'sm', la: 0, k: 4 } })
  STEPS.forEach((s, i) => { const r = R.value[s], on = s === step.value; o.push({ id: 'd' + s, s: 'ball', p: [(i - 5) * .86, H(r) + .12, on ? .35 : 0], z: .13, c: r >= 4.5 ? 'green' : r >= 3 ? 'amber' : 'coral', g: .35, k: 4, ...(on ? { l: n1(r) + ' : 1', lc: r >= 4.5 ? 'ok' : r >= 3 ? 'on' : 'bad', la: 1 } : {}) }) })
  ;[[3, 'amber', '3 : 1', 'belgi, chegara, yirik matn'], [4.5, 'green', '4,5 : 1', 'oddiy matn']].forEach(([v, c, l, ls]) => o.push({ id: 'l' + v, p: [0, H(v), -.62], z: [9.9, .035, .05], c, g: .5, sh: false, l, ls, lc: 'sm nx row', la: 1, lx: bg.value === 'qora' ? 2.9 : -2.9 }))
  return o
})
const ok = computed(() => STEPS.filter(s => R.value[s] >= 4.5)), edge = computed(() => (bg.value === 'qora' ? ok.value[ok.value.length - 1] : ok.value[0]))
const say = computed(() => `${bg.value === 'qora' ? 'Qorong‘i fonda matnga **' + edge.value + '** va undan och pog‘onalar yaraydi' : 'Shu fonda matnga **' + edge.value + '** va undan to‘q pog‘onalar yaraydi'}. ${cur.value >= 4.5 ? `Tanlangan ${step.value} — ${n1(cur.value)} : 1, hamma o‘lchamdagi matn uchun yetarli.` : cur.value >= 3 ? `Tanlangan ${step.value} — ${n1(cur.value)} : 1: chegara, ikonka va yirik sarlavhaga bo‘ladi, oddiy matnga **yetmaydi**.` : `Tanlangan ${step.value} — ${n1(cur.value)} : 1: faqat bezak uchun. Matn ham, tugma chegarasi ham bunda yo‘qoladi.`}`)
const T = computed(() => [['Oddiy matn, 14 px', 4.5], ['Yirik matn, 24 px', 3], ['Ikonka va chegara', 3], ['Kuchaytirilgan (AAA)', 7]].map(([t, m]) => ({ t, m, ok: cur.value >= m })))
watch([hue, sat, bg, step], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Kontrast: matn qaysi rangda o‘qiladi" intro="**Kontrast** — matn bilan fon qanchalik farq qilishi. Oddiy matn uchun kamida 4,5 : 1 kerak, aks holda o‘qish qiyin. Bu yerda bitta rangning och turidan to‘q turigacha 11 ta ustun bor, balandligi — tanlangan fondagi kontrasti. Fonni almashtiring: o‘qiladiganlari **boshqa tomonga** o‘tadi." note="Hisobi: (och rang yorqinligi + 0,05) / (to‘q rang yorqinligi + 0,05). Rang turi emas, yorqinlik muhim: yashil fondagi qizil matn ko‘zga tashlanadi, lekin kontrasti atigi 1,2 bo‘lishi mumkin.">
    <div class="cd-p"><button v-for="(v, k) in BG" :key="k" type="button" class="btn btn-sm ds-br" :class="{ 'btn-soft': bg === k }" @click="bg = k"><i :style="{ background: v[1] }"></i>{{ v[0] }} fon</button></div>
    <div class="wd-c"><label>Tus (hue): <b>{{ hue }}°</b><input v-model.number="hue" type="range" min="0" max="359" /></label><label>To‘yinganlik: <b>{{ sat }} %</b><input v-model.number="sat" type="range" min="0" max="100" /></label></div>
    <Blocks3D :items="items" :h="350" :az="-.2" :el=".34" :floor=".5" :pad="{ x: 16, t: 30, b: 30 }" label="Palitra pog‘onalarining kontrasti" @pick="id => (step = +id.slice(1))" />
    <div class="ds-2">
      <div class="ds-ct" :style="{ background: base, color: pal[step] }"><b>Sprint rejasi</b><span>Vazifa bugun soat 18:00 da yopiladi.</span><em :style="{ borderColor: pal[step] }"><i :style="{ background: pal[step] }"></i> Belgi va chegara</em></div>
      <ul class="ds-ls"><li v-for="x in T" :key="x.t" :class="x.ok ? 'ok' : 'bad'"><span>{{ x.t }}</span><b>{{ x.ok ? '✓' : '✕' }} {{ String(x.m).replace('.', ',') }} : 1</b></li></ul>
    </div>
    <p class="wd-say" v-html="fmt(say)"></p>
    <p class="wd-hint">Yorqinlik: rang — <b>{{ lum(pal[step]).toFixed(3).replace('.', ',') }}</b>, fon — <b>{{ lum(base).toFixed(3).replace('.', ',') }}</b>. Rang: <code>{{ pal[step] }}</code></p>
  </WidgetFrame>
</template>
