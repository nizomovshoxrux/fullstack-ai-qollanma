<script setup>
// Ma’no xaritasi: yaqin ma’no — yaqin nuqta, savol nuqtasini surish, top-k va chegara
import { ref, reactive, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
const emit = defineEmits(['finish'])
// b: true — yorliq nuqta ostida (ustma-ust tushmasligi uchun)
const D = [
  { t: 'Parolni tiklash', x: 76, y: 68, c: 'blue' }, { t: 'Hisobga kira olmaslik', x: 172, y: 122, c: 'blue' }, { t: '2FA kodini yo‘qotdim', x: 84, y: 158, c: 'blue', b: true }, { t: 'Email tasdiqlash', x: 176, y: 42, c: 'blue' },
  { t: 'To‘lov o‘tmadi', x: 368, y: 62, c: 'amber' }, { t: 'Hisob-faktura olish', x: 430, y: 112, c: 'amber' }, { t: 'Tarifni o‘zgartirish', x: 336, y: 136, c: 'amber', b: true },
  { t: 'Qora mavzu', x: 244, y: 280, c: 'violet', b: true }, { t: 'Tilni o‘zgartirish', x: 176, y: 236, c: 'violet' }, { t: 'Bildirishnomalar', x: 296, y: 216, c: 'violet' },
  { t: 'Jamoaga odam qo‘shish', x: 414, y: 250, c: 'teal' }, { t: 'Loyihani arxivlash', x: 440, y: 202, c: 'teal' }, { t: 'Vazifa muddati', x: 372, y: 296, c: 'teal', b: true },
]
const Q = [['Akkauntim ochilmayapti', 120, 104], ['Pulim yechildi, tarif ulanmadi', 368, 100], ['Ekran ko‘zimni og‘rityapti', 236, 248], ['Pitsa retsepti', 256, 150]]
const q = reactive({ t: Q[0][0], x: Q[0][1], y: Q[0][2] })
const k = ref(3), thr = ref(.6)
const sim = d => Math.max(0, 1 - Math.hypot(d.x - q.x, d.y - q.y) / 260)
const ranked = computed(() => D.map(d => ({ ...d, s: sim(d) })).sort((a, b) => b.s - a.s))
const top = computed(() => ranked.value.slice(0, k.value).filter(d => d.s >= thr.value))
const isTop = d => top.value.some(x => x.t === d.t)
// 3D: ma’no guruhlari turli balandlikda; savol eng yaqin guruh balandligiga ko‘tariladi
const HI = { blue: 2.1, amber: 3.0, violet: 1.0, teal: 1.7 }, at3 = (x, y, h) => [(x - 250) / 34, h, (y - 165) / 31], hOf = (d, i) => HI[d.c] + ((i * 37) % 11 - 5) * .07
const items = computed(() => {
  const near = ranked.value[0], qh = D.reduce((s, d, i) => { const v = Math.pow(sim(d), 6) + .0001; return [s[0] + v * hOf(d, i), s[1] + v] }, [0, 0]), qp = at3(q.x, q.y, qh[0] / qh[1]), out = []
  D.forEach((d, i) => { const p = at3(d.x, d.y, hOf(d, i)), on = isTop(d); out.push({ id: d.t, s: 'ball', p, z: on ? .3 : .2, c: d.c, g: on ? .35 : 0, l: d.t, lc: on ? 'on sm' : 'sm', lo: on ? 1 : .8, pick: true }, { id: 's' + d.t, s: 'link', p: [p[0], 0, p[2]], b: [p[0], p[1] + .2, p[2]], z: .018, c: 'gray', o: .5, sh: false, fade: true }); if (on) out.push({ id: 'l' + d.t, s: 'link', p: [qp[0], qp[1] + .3, qp[2]], b: [p[0], p[1] + .3, p[2]], z: .03 + d.s * .05, c: d.c, g: .4, sh: false }) })
  out.push({ id: 'q', s: 'ball', p: qp, z: .36, c: 'coral', g: .3, l: q.t, lc: 'bad' }, { id: 'thr', s: 'ball', p: [qp[0], qp[1] + .36 - (1 - thr.value) * 7.2, qp[2]], z: (1 - thr.value) * 7.2, c: 'blue', o: .1, sh: false, out: true, fade: true }); void near
  return out
})
function pick(id) { const d = D.find(x => x.t === id); if (d) { q.t = 'Shunga o‘xshashi: ' + d.t; q.x = d.x + 9; q.y = d.y + 9; emit('finish') } }
const COL = { blue: 'var(--blue)', amber: 'var(--amber)', violet: 'var(--v4)', teal: 'var(--teal)' }
const svg = ref(null)
let drag = false
function pt(e) { const r = svg.value.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) / r.width * 500, y: (p.clientY - r.top) / r.height * 320 } }
function down(e) { drag = true; svg.value.setPointerCapture(e.pointerId); moveTo(e) }
function moveTo(e) { if (!drag) return; const p = pt(e); q.x = Math.max(8, Math.min(492, p.x)); q.y = Math.max(8, Math.min(312, p.y)); q.t = 'Sizning savolingiz'; emit('finish') }
function preset(p) { q.t = p[0]; q.x = p[1]; q.y = p[2]; emit('finish') }
function key(e) { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!d) return; e.preventDefault(); q.x = Math.max(8, Math.min(492, q.x + d[0])); q.y = Math.max(8, Math.min(312, q.y + d[1])); q.t = 'Sizning savolingiz' }
</script>
<template>
  <WidgetFrame title="Ma’no xaritasi: yaqin ma’no — yaqin nuqta" intro="Har nuqta — yordam bo‘limidagi bitta maqola. Kompyuter matnni sonlarga aylantiradi (**vektor**), shunda **ma’nosi** yaqin matnlar xaritada yonma-yon tushadi, so‘zlari boshqa bo‘lsa ham. Savolni tanlang: eng yaqin maqolalar topiladi." note="Haqiqiy embedding 1024 o‘lchamli, bu yerda u uch o‘lchamga soddalashtirilgan — koordinatalar qo‘lda qo‘yilgan. Tamoyil bir xil: `ORDER BY embedding <=> $1 LIMIT k`.">
    <div class="jn-tabs"><button v-for="p in Q" :key="p[0]" type="button" :class="{ on: q.t === p[0] }" @click="preset(p)">“{{ p[0] }}”</button></div>
    <div class="vk">
      <Blocks3D :items="items" :h="430" :az="-.5" :el=".46" :floor=".9" :pad="{ x: 30, t: 34, b: 10 }" label="Ma’no xaritasi, 3D" @pick="pick"><template #flat><svg ref="svg" viewBox="0 0 500 320" class="vk-s" role="img" aria-label="Ma’no xaritasi" @pointerdown="down" @pointermove="moveTo" @pointerup="drag = false" @pointercancel="drag = false">
        <circle :cx="q.x" :cy="q.y" :r="(1 - thr) * 260" class="vk-thr" />
        <line v-for="d in top" :key="'l' + d.t" :x1="q.x" :y1="q.y" :x2="d.x" :y2="d.y" class="vk-l" :style="{ stroke: COL[d.c], strokeWidth: 1 + d.s * 4 }" />
        <g v-for="d in D" :key="d.t" :class="{ on: isTop(d) }" class="vk-p" :style="{ '--c': COL[d.c] }">
          <circle :cx="d.x" :cy="d.y" :r="isTop(d) ? 8 : 6" /><text :x="d.x" :y="d.b ? d.y + 21 : d.y - 12" text-anchor="middle">{{ d.t }}</text>
        </g>
        <g class="vk-q" tabindex="0" role="slider" aria-label="Savol nuqtasi (strelkalar bilan suring)" aria-valuetext="savol" @keydown="key"><circle :cx="q.x" :cy="q.y" r="11" /><text :x="q.x" :y="q.y + 26" text-anchor="middle">{{ q.t }}</text></g>
      </svg></template></Blocks3D>
      <div class="vk-r">
        <label>Nechta (top-k) <b>{{ k }}</b><input v-model.number="k" type="range" min="1" max="6" /></label>
        <label>Eng kam o‘xshashlik <b>{{ thr.toFixed(2) }}</b><input v-model.number="thr" type="range" min=".3" max=".95" step=".01" /></label>
        <ol><li v-for="d in ranked.slice(0, 5)" :key="d.t" :class="{ on: isTop(d) }"><span class="vk-sc">{{ d.s.toFixed(2) }}</span>{{ d.t }}</li></ol>
        <p v-if="!top.length" class="vk-none">Yetarlicha yaqin maqola yo‘q → “Topilmadi” deb javob bering. Modelga hech narsa bermay so‘rasangiz, o‘zidan to‘qib chiqaradi.</p>
      </div>
    </div>
  </WidgetFrame>
</template>
