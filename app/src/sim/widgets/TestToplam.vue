<script setup>
// Test to‘plami: qaysi tur qaysi xatoni ushlaydi va CI necha daqiqa kutadi
import { reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const v = reactive({ unit: 40, int: 0, e2e: 60 })
// [xato, unit, integratsiya, e2e] — shu turdagi testlar xatoni qanchalik yaxshi ushlaydi (0…1)
const BUGS = [
  ['Chegirma noto‘g‘ri hisoblandi', 1, .4, .15, 'oddiy funksiya: yuzlab holatni bir zumda sinash mumkin'],
  ['Sana chegarasi: 31-dekabr', 1, .3, .05, 'holatlar juda ko‘p, brauzerda hammasini bosib chiqish uzoq'],
  ['Xato xabari ko‘rinmaydi', .2, 1, .4, 'komponent va soxta server javobi birga kerak'],
  ['UNIQUE cheklovi 500 qaytaradi', 0, 1, .3, 'faqat haqiqiy baza bilan sinasangiz ko‘rinadi'],
  ['Begona vazifa ochilib qoldi', .15, 1, .3, 'har rol va har manzil uchun alohida test yozish kerak'],
  ['API maydoni nomi o‘zgardi', 0, .8, .7, 'sayt va server birga sinalgandagina bilinadi'],
  ['Tugmani banner yopib qo‘ygan', 0, .05, 1, 'faqat haqiqiy brauzerda'],
  ['Kirgandan keyin sahifa ochilmayapti', 0, .2, 1, 'cookie, yo‘naltirish va server birga ishlashi kerak'],
]
const cover = b => 1 - (1 - b[1] * (1 - Math.exp(-v.unit / 45))) * (1 - b[2] * (1 - Math.exp(-v.int / 28))) * (1 - b[3] * (1 - Math.exp(-v.e2e / 9)))
const rows = computed(() => BUGS.map(b => { const c = cover(b); return { t: b[0], why: b[4], c, ok: c > .75, by: ['unit', 'integratsiya', 'e2e'][[1, 2, 3].sort((x, y) => b[y] - b[x])[0] - 1] } }))
const caught = computed(() => rows.value.filter(r => r.ok).length)
// unit 6 ms, integratsiya 180 ms, e2e 7 s; 4 ta parallel ishchi + tayyorgarlik
const time = computed(() => ({ unit: v.unit * .006 / 4 + (v.unit ? 4 : 0), int: v.int * .18 / 4 + (v.int ? 9 : 0), e2e: v.e2e * 7 / 4 + (v.e2e ? 25 : 0) }))
const total = computed(() => time.value.unit + time.value.int + time.value.e2e)
const flaky = computed(() => 1 - .994 ** v.e2e * .9998 ** v.int)
const dur = s => (s < 60 ? Math.round(s) + ' s' : `${Math.floor(s / 60)} daq ${Math.round(s % 60)} s`)
const G = computed(() => [{ t: '8 xatodan 8 tasi ushlansin', ok: caught.value === 8, v: caught.value + '/8' }, { t: 'CI 2 daqiqadan oshmasin', ok: total.value <= 120, v: dur(total.value) }, { t: 'sababsiz yiqilish 15 % dan kam', ok: flaky.value < .15, v: Math.round(flaky.value * 100) + ' %' }])
const win = computed(() => G.value.every(g => g.ok))
const PRE = [['Muzqaymoq: hammasi e2e', { unit: 10, int: 0, e2e: 90 }], ['Faqat unit', { unit: 300, int: 0, e2e: 0 }]]
const say = computed(() => {
  if (win.value) return 'Muvozanat topildi. Qoida: har xatoni uni ushlay oladigan **eng tez** test bilan tekshiring, brauzerdagi (e2e) testlarga esa faqat eng muhim yo‘llarni qoldiring.'
  if (flaky.value > .3) return `Brauzerdagi test ba’zan **sababsiz** yiqiladi: 1000 martadan ~6 marta. ${v.e2e} tasi birga ishlasa, har **${Math.max(2, Math.round(1 / flaky.value))}** ta tekshiruvdan bittasi qizil chiqadi va jamoa qizilga e’tibor bermay qo‘yadi.`
  if (total.value > 120) return `Kutish vaqtining **${Math.round(time.value.e2e / total.value * 100)} %** i — brauzerdagi testlar. ${dur(total.value)} kutgan odam boshqa ishga o‘tib ketadi.`
  const m = rows.value.find(r => !r.ok); return m ? `Bu xato hali topilmayapti: **${m.t}** — ${m.why}. Eng mos test turi: ${m.by}.` : ''
})
// 3D: chapda test qavatlari (kengligi — soni), o‘ngda sakkizta xato
const items = computed(() => { const w = n => (n ? .5 + Math.sqrt(n / 400) * 3.6 : .12), o = [], T = [['unit', 'unit', 'teal'], ['int', 'integratsiya', 'blue'], ['e2e', 'e2e', 'coral']]
  T.forEach(([k, l, c], i) => { const s = w(k === 'unit' ? v.unit : k === 'int' ? v.int * 1.6 : v.e2e * 3); o.push({ id: k, p: [-3.1, i * .86, 0], z: [s, .72, s * .62], c, k: 4, l: `${l}: ${v[k]}`, lc: 'sm', la: .5, lx: s / 2 + .25, lz: .3 }) })
  rows.value.forEach((r, i) => { const x = 1.5 + (i % 4) * 1.25, z = i < 4 ? -.75 : .85; o.push({ id: 'p' + i, p: [x, 0, z], z: [1.08, .1, 1.3], c: r.ok ? 'green' : 'coral', o: r.ok ? 1 : .55, k: 4 }, { id: 'b' + i, s: 'model', m: r.ok ? 'check' : 'bug', p: [x, .1, z], z: .5, c: r.ok ? 'green' : 'coral' }) }); return o })
watch(v, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Test to‘plamini yig‘ing" intro="Kodda sakkizta xato yashiringan. Uch xil test bor: **unit** — bitta funksiyani tekshiradi, juda tez; **integratsiya** — bir necha qismni birga; **e2e** — butun saytni haqiqiy brauzerda, sekin. Har biridan nechta yozasiz? Uchala shart ham yashil bo‘lsin." note="Vaqtlar taxminiy: unit — 6 ms, integratsiya — 180 ms, e2e — 7 s. To‘rttasi bir vaqtda ishlaydi.">
    <div class="cd-p"><button v-for="p in PRE" :key="p[0]" type="button" class="btn btn-sm" @click="Object.assign(v, p[1])">{{ p[0] }}</button></div>
    <div class="wd-c"><label><span>Unit: <b>{{ v.unit }}</b></span><input v-model.number="v.unit" type="range" min="0" max="400" step="10" /></label><label><span>Integratsiya: <b>{{ v.int }}</b></span><input v-model.number="v.int" type="range" min="0" max="200" step="5" /></label><label><span>E2E: <b>{{ v.e2e }}</b></span><input v-model.number="v.e2e" type="range" min="0" max="100" step="1" /></label></div>
    <div class="wtt-g"><div v-for="g in G" :key="g.t" :class="g.ok ? 'fine' : 'bad'"><b>{{ g.v }}</b><span>{{ g.t }}</span></div></div>
    <Blocks3D :items="items" :h="330" :az="-.3" :el=".5" :floor=".6" :pad="{ x: 16, t: 20, b: 16 }" label="Test qavatlari va xatolar" />
    <div class="wtt-b" role="img" aria-label="CI vaqti tarkibi"><i v-for="(c, k) in { unit: 'var(--teal)', int: 'var(--blue)', e2e: 'var(--coral)' }" :key="k" :style="{ width: time[k] / Math.max(total, 120) * 100 + '%', background: c }"></i><em :style="{ left: 120 / Math.max(total, 120) * 100 + '%' }"></em></div>
    <ul class="wtt"><li v-for="r in rows" :key="r.t" :class="{ fine: r.ok }"><Icon :name="r.ok ? 'check' : 'bug'" :size="15" /><span>{{ r.t }}<small>{{ r.why }}</small></span><span class="wtt-m"><i :style="{ width: r.c * 100 + '%' }"></i></span></li></ul>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
