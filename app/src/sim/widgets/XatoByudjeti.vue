<script setup>
// SLO va xato byudjeti: hodisa 30 kunlik byudjetning qanchasini yeydi, kimni qachon uyg‘otadi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const slo = ref(99.9), base = ref(0.03), err = ref(20), dur = ref(45), DAY = 11, S = [99, 99.5, 99.9, 99.95]
const bud = computed(() => (100 - slo.value) / 100), burn = computed(() => err.value / 100 / bud.value), bg = computed(() => base.value / 100 / bud.value)
// qolgan byudjet ulushi: har kuni fon xatolari + 11-kundagi hodisa
const left = computed(() => { const o = []; let u = 0; for (let d = 1; d <= 30; d++) { u += bg.value / 30; if (d === DAY) u += burn.value * dur.value / (30 * 1440); o.push(Math.max(0, 1 - u)) } return o })
const cost = computed(() => burn.value * dur.value / (30 * 1440)), out = computed(() => left.value.findIndex(x => x <= 0) + 1)
// Google SRE: 1 soat va 5 daqiqa > 14.4 — uyg‘otish; 6 soat va 30 daqiqa > 6 — tiket
const page = computed(() => (burn.value > 14.4 && 14.4 / burn.value * 60 <= dur.value ? Math.max(5, Math.round(14.4 / burn.value * 60)) : 0)), ticket = computed(() => (burn.value > 6 && 6 / burn.value * 360 <= dur.value ? Math.max(30, Math.round(6 / burn.value * 360)) : 0))
const f = n => (n >= 100 ? Math.round(n) : n >= 10 ? n.toFixed(1) : n.toFixed(2)).toString().replace('.', ','), dt = computed(() => { const m = bud.value * 30 * 1440; return m >= 60 ? `${f(m / 60)} soat` : `${Math.round(m)} daqiqa` })
const items = computed(() => { const o = left.value.map((x, k) => ({ id: 'd' + k, p: [(k - 14.5) * .34, 0, 0], z: [.27, Math.max(.05, x * 2.6), .9], c: x <= 0 ? 'coral' : x < .25 ? 'coral' : x < .5 ? 'amber' : 'green', g: k + 1 === DAY ? .3 : 0, k: 5 }))
  o.push({ id: 'line', p: [0, 2.6, -.62], z: [10.4, .04, .05], c: 'blue', l: 'to‘liq byudjet', lc: 'sm', la: 1, lx: -4.2, sh: false }, { id: 'boom', s: 'model', m: 'bug', p: [(DAY - 15.5) * .34, 0, 1.35], z: .62, c: 'coral', l: `nosozlik: −${f(Math.min(999, cost.value * 100))} %`, lc: 'bad', la: 0 })
  if (page.value) o.push({ id: 'pg', s: 'model', m: 'phone', p: [(DAY - 15.5) * .34 + 1.7, 0, 1.45], z: .55, c: 'cyan', l: `${page.value} daq → qo‘ng‘iroq`, lc: 'on', la: 0 }); return o })
const say = computed(() => out.value > 0 ? `Byudjet **${out.value}-kuni** tugadi. Endi oy oxirigacha yangi narsa chiqarilmaydi, faqat **ishonchlilik** ustida ishlanadi. ${slo.value >= 99.95 ? 'Balki maqsad juda qattiqdir: 99,9 dan 99,99 ga o‘tish o‘n baravar qimmat.' : ''}` : burn.value < 1.01 ? 'Sarflanish tezligi 1 dan past: shunday davom etsa, byudjet oy oxirigacha yetadi. Kechasi hech kimni uyg‘otish shart emas.' : `Sarflanish tezligi **${f(burn.value)}**: shunday davom etsa, 30 kunlik byudjet ${burn.value > 30 ? f(720 / burn.value) + ' soatda' : f(30 / burn.value) + ' kunda'} tugaydi. ${page.value ? `Bir soat ichida juda tez sarflandi — navbatchi ${page.value}-daqiqada uyg‘otiladi.` : ticket.value ? 'Kechasi uyg‘otish shart emas, ertalab ko‘rib chiqiladi.' : 'Nosozlik qisqa bo‘ldi, ogohlantirish kelmadi. Bu ataylab: bir lahzalik sakrash odamni uyg‘otmasin.'}`)
watch([slo, base, err, dur], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Xato byudjeti: qancha xatoga chidasak bo‘ladi?" intro="Sayt 100 foiz ishlay olmaydi. Maqsad (**SLO**) 99,9 foiz bo‘lsa, qolgan 0,1 foiz xatoga **ruxsat bor** — bu sizning byudjetingiz. Har ustun — bir kun, balandligi — qolgan byudjet. 11-kuni nosozlik bo‘ladi, kattaligini o‘zingiz tanlang." note="Ogohlantirish ikki vaqt oralig‘iga qaraydi: uzuni bir lahzalik sakrashga uyg‘otmaydi, qisqasi esa muammo tugagach, xabarni tez to‘xtatadi.">
    <div class="cd-p"><button v-for="x in S" :key="x" type="button" class="btn btn-sm" :class="{ 'btn-soft': slo === x }" @click="slo = x">SLO {{ String(x).replace('.', ',') }} %</button></div>
    <div class="wd-c"><label>Hodisada xato ulushi: <b>{{ err }} %</b><input v-model.number="err" type="range" min="1" max="100" /></label><label>Davomiyligi: <b>{{ dur >= 60 ? f(dur / 60) + ' soat' : dur + ' daqiqa' }}</b><input v-model.number="dur" type="range" min="1" max="480" /></label><label>Doimiy fon xatosi: <b>{{ String(base).replace('.', ',') }} %</b><input v-model.number="base" type="range" min="0" max="0.3" step="0.01" /></label></div>
    <Blocks3D :items="items" :h="340" :az="-.26" :el=".4" :floor=".6" :pad="{ x: 20, t: 26, b: 26 }" label="Qolgan xato byudjeti" />
    <div class="wd-st"><div><b>{{ dt }}</b><small>30 kunda jami shuncha vaqt ishlamasa bo‘ladi</small></div><div><b>{{ f(burn) }}×</b><small>byudjet sarflanish tezligi (burn rate)</small></div><div :class="{ bad: cost > .5 }"><b>{{ f(Math.min(999, cost * 100)) }} %</b><small>byudjetdan shu nosozlikka ketdi</small></div><div><b>{{ page ? page + ' daq' : ticket ? 'tiket' : 'jim' }}</b><small>{{ page ? 'dan keyin uyg‘otadi' : ticket ? 'ertalab ko‘riladi' : 'ogohlantirish yo‘q' }}</small></div></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
