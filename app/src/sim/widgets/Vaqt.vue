<script setup>
// Bitta lahza — har joyda boshqa soat va hatto boshqa sana
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const Z = [['Asia/Tashkent', 'Toshkent'], ['UTC', 'UTC (baza)'], ['Europe/London', 'London'], ['America/New_York', 'Nyu-York'], ['Asia/Tokyo', 'Tokio']]
const D = [['2026-12-24', 'Oddiy kun'], ['2026-03-29', 'London soatni suradi'], ['2026-11-01', 'Nyu-York soatni suradi']]
const day = ref(D[0][0]), m = ref(21 * 60 + 30)
const at = computed(() => new Date(Date.parse(day.value + 'T00:00:00Z') + m.value * 60000))
const F = Object.fromEntries(Z.map(([z]) => [z, new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })]))
const part = (z, d) => { const p = Object.fromEntries(F[z].formatToParts(d).map(x => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, mi: +p.minute } }
const off = (z, d) => { const p = part(z, d); return Math.round((Date.parse(`${p.date}T${String(p.h).padStart(2, '0')}:${String(p.mi).padStart(2, '0')}:00Z`) - Math.floor(d / 60000) * 60000) / 60000) }
const rows = computed(() => Z.map(([z, n]) => { const p = part(z, at.value), o = off(z, at.value); return { z, n, ...p, o: (o < 0 ? '−' : '+') + String(Math.floor(Math.abs(o) / 60)).padStart(2, '0') + ':' + String(Math.abs(o) % 60).padStart(2, '0'), dst: o !== off(z, new Date('2026-01-15T12:00:00Z')) } }))
const t2 = x => String(x).padStart(2, '0')
const say = computed(() => {
  const [t, u] = rows.value
  if (day.value !== D[0][0]) return day.value === D[1][0] ? 'London 29-mart kuni soat 01:00 da soatni birdan 02:00 ga suradi. Shu kuni `01:30` degan vaqt **umuman bo‘lmaydi**. Surgichni 00:30 va 01:30 UTC orasida suring.' : 'Nyu-York 1-noyabr kuni soat 02:00 da soatni 01:00 ga qaytaradi. Shu kuni `01:30` **ikki marta** bo‘ladi. 05:30 va 06:30 UTC ni solishtiring.'
  return t.date !== u.date ? `Toshkentda allaqachon **${t.date}**, UTC’da esa hali **${u.date}**. “Bugungi buyurtmalar” hisobotini UTC bo‘yicha hisoblasangiz, tungi 5 soatdagi buyurtmalar noto‘g‘ri kunga tushadi.` : 'Beshala soat bitta lahzani ko‘rsatyapti, faqat har shahar o‘z vaqtida. Surgichni 19:00 UTC dan o‘tkazing: Toshkentda yangi kun boshlanadi.'
})
// 3D: har yo‘lak — shaharning 24 soati, balandligi — quyosh. “Hozir” tekisligi hammasini bir lahzada kesadi
const hourAt = computed(() => Z.map(([z]) => Array.from({ length: 24 }, (_, h) => part(z, new Date(Date.parse(day.value + 'T00:00:00Z') + h * 36e5)))))
const SUN = h => Math.max(0, Math.sin((h - 6) / 12 * Math.PI)), CH = h => (h < 6 || h >= 21 ? 'night' : h < 8 ? 'violet' : h < 18 ? 'amber' : 'coral')
const items = computed(() => { const o = [], X = q => (q / 24 - .5) * 10
  hourAt.value.forEach((H, i) => { const z = (i - 2) * 1.05; H.forEach((p, h) => o.push({ id: `${i}-${h}`, p: [X(h + .5), 0, z], z: [.37, .14 + SUN(p.h) * .75, .78], c: CH(p.h), k: 4 })); const cut = H.findIndex((p, h) => h && p.date !== H[h - 1].date); if (cut > 0) o.push({ id: 'd' + i, p: [X(cut), 0, z], z: [.05, 1.05, .9], c: 'cyan', g: .5, sh: false, k: 4, l: 'yangi kun', lc: 'sm nh', la: 1 })
    const q = rows.value[i]; o.push({ id: 'n' + i, p: [X(0) - .2, 0, z], z: .01, o: 0, sh: false, l: q.n, ls: `${t2(q.h)}:${t2(q.mi)}`, lc: 'row nx ' + (q.date !== rows.value[1].date ? 'bad' : i === 1 ? 'on' : ''), la: .5, lx: -.6 }) })
  o.push({ id: 'now', p: [X(m.value / 60), 0, 0], z: [.05, 1.5, 5.5], c: 'blue', o: .4, sh: false, k: 9, l: 'hozir', lc: 'on', la: 1 }); return o })
watch([m, day], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Bitta lahza, besh shahar soati" intro="**UTC** — butun dunyo uchun umumiy vaqt. Dasturlar vaqtni UTC’da saqlaydi, ekranda esa har kimga o‘z shahridagi soat ko‘rsatiladi. Toshkent UTC’dan 5 soat oldinda.
**Nima qilasiz:** vaqtni suring. Ko‘k tekislik — bitta lahza, u beshala shahar soatini birdan ko‘rsatadi." note="**Yozgi vaqt** — ba’zi mamlakatlar yozda soatni bir soat oldinga suradi. O‘zbekistonda bu yo‘q, doim +05:00. Lekin foydalanuvchi yoki server boshqa mamlakatda bo‘lishi mumkin.">
    <div class="jn-tabs"><button v-for="d in D" :key="d[0]" type="button" :class="{ on: day === d[0] }" @click="day = d[0]">{{ d[1] }}</button></div>
    <div class="fl-x"><span>Bazadagi qiymat (<code>timestamptz</code>)</span><code class="ok">{{ at.toISOString().replace('.000', '') }}</code></div>
    <div class="wd-c"><label>UTC vaqt: <b>{{ t2(Math.floor(m / 60)) }}:{{ t2(m % 60) }}</b><input v-model.number="m" type="range" min="0" max="1439" step="10" /></label></div>
    <Blocks3D :items="items" :h="390" :az="-.22" :el=".6" :floor=".45" :pad="{ x: 40, t: 26, b: 14 }" label="Beshta shaharning 24 soati, 3D" />
    <div class="wd-st"><div v-for="r in rows" :key="r.z" :class="{ bad: r.date !== rows[1].date }"><b>{{ t2(r.h) }}:{{ t2(r.mi) }}</b><small><strong>{{ r.n }}</strong><br />{{ r.date }} · {{ r.o }}{{ r.dst ? ' yozgi' : '' }}</small></div></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
