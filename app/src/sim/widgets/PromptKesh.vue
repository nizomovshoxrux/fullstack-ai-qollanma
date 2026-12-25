<script setup>
// Prompt kesh: prefiks qayergacha bir xil bo‘lsa, shu yergacha arzon
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const B = [['tools', 'Asboblar', 3000], ['system', 'System prompt', 2000], ['docs', 'Hujjatlar', 20000], ['hist', 'Suhbat tarixi', 6000], ['msg', 'Yangi savol', 200]]
// k — birinchi o‘zgargan blok (undan keyingisi ham o‘qilmaydi)
const CH = {
  none: ['Faqat yangi savol', 4, 'Prefiks bayt-baytigacha bir xil. 31 ming tokenning hammasi keshdan — **20 baravar** arzon va birinchi token ham tezroq keladi.'],
  time: ['System’da soat', 1, '`Bugun: 2026-12-24T09:41:07` — har so‘rovda boshqa. Undan **keyingi hamma narsa** ham o‘qilmaydi: kesh prefiks bo‘yicha ishlaydi. Xato chiqmaydi, faqat hisob kattalashadi.'],
  move: ['Soat — oxirgi xabarda', 4, 'O‘sha ma’lumot, boshqa joyda. O‘zgaruvchan narsa eng oxirida — prefiks butun qoldi.'],
  tools: ['Yangi asbob qo‘shildi', 0, 'Asboblar eng boshida turadi. Bitta ta’rif o‘zgarsa — **hammasi** qaytadan yoziladi. Asboblarni foydalanuvchiga qarab almashtirmang.'],
  docs: ['Hujjat yangilandi', 2, 'Hujjatgacha bo‘lgan qism keshdan, qolgani qayta yozildi. Tez-tez o‘zgaradigan narsani pastroqqa qo‘ying.'],
  effort: ['effort o‘zgardi', 3, 'Fikrlash sozlamasi almashsa, xabarlar qismi keshdan chiqadi. Suhbat davomida sozlamalarni barqaror saqlang.'],
  pause: ['10 daqiqa tanaffus', 0, ''],
}
const cur = ref('none'), hour = ref(false)
const P = { in: 4, read: .2, w5: 5, w1: 8 } // Opus 5.6, $/1M
const k = computed(() => (cur.value === 'pause' && hour.value ? 4 : CH[cur.value][1]))
const row = (hit, first) => B.map((b, i) => { const st = i === 4 ? 'new' : i < hit && !first ? 'hit' : 'write'; return { id: b[0], t: b[1], n: b[2], st, cost: b[2] * (st === 'hit' ? P.read : st === 'new' ? P.in : hour.value ? P.w1 : P.w5) / 1e6 } })
const r1 = computed(() => row(0, true)), r2 = computed(() => row(k.value, false)), sum = r => r.reduce((a, x) => a + x.cost, 0), plain = B.reduce((a, b) => a + b[2], 0) * P.in / 1e6
const rate = computed(() => r2.value.filter(x => x.st === 'hit').reduce((a, x) => a + x.n, 0) / B.reduce((a, b) => a + b[2], 0))
const $ = x => '$' + x.toFixed(x < .01 ? 4 : 3).replace('.', ','), T = n => (n >= 1000 ? n / 1000 + 'k' : n)
const say = computed(() => (cur.value === 'pause' ? (hour.value ? '1 soatlik kesh hali tirik. Yozish qimmatroq (2×), lekin foydalanuvchi o‘ylab yozadigan chatlarda o‘zini oqlaydi.' : 'Standart kesh 5 daqiqa ishlatilmasa o‘chadi — hammasi qaytadan yozildi. Tanaffus ko‘p bo‘lsa, 1 soatlik keshni yoqing.') : CH[cur.value][2]))
// 3D: pastdan yuqoriga — prefiks tartibi. Yashil — keshdan, qizil — qaytadan yozildi
const HH = [.72, .62, 1.35, .9, .34], CL = { hit: 'green', write: 'coral', new: 'blue' }, NM = { hit: 'keshdan', write: 'yozildi', new: 'yangi' }
const items = computed(() => { const o = [];[r1.value, r2.value].forEach((r, q) => { let y = 0; const x = q ? 2.1 : -2.1; r.forEach((b, i) => { o.push({ id: q + b.id, p: [x, y, 0], z: [2.5, HH[i], 1.9], c: CL[b.st], o: q || b.st === 'new' ? 1 : .8, l: b.t, ls: `${T(b.n)} · ${NM[b.st]}`, lc: q ? 'row' : 'row nx', la: .5, lz: 1 }); y += HH[i] + .1 }); o.push({ id: 'n' + q, p: [x, y, 0], z: .01, o: 0, sh: false, l: `${q + 1}-so‘rov`, ls: $(sum(r)), lc: q ? 'on' : '', la: 1 }) })
  if (k.value < 4) { let y = 0; for (let i = 0; i < k.value; i++) y += HH[i] + .1; o.push({ id: 'cut', p: [2.1, Math.max(0, y - .07), 0], z: [3.1, .04, 2.5], c: 'amber', g: .6, sh: false, l: 'shu yerdan buzildi', lc: 'bad', la: .5, lx: 2.35 }) } return o })
watch([cur, hour], () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Prompt kesh: nima uni jimgina buzadi" intro="Ikki so‘rov ketma-ket yuborildi. Ikkinchisida nima o‘zgarganini tanlang: qaysi bloklar keshdan o‘qiladi?" note="Opus 5.6 narxi: kirish $4, keshdan o‘qish $0,20, yozish $5 (5 daqiqa) yoki $8 (1 soat) — 1M tokenga. Har blokdan keyin kesh nuqtasi qo‘yilgan deb olingan.">
    <div class="cd-p"><button v-for="(c, i) in CH" :key="i" type="button" class="btn btn-sm" :class="{ 'btn-soft': cur === i }" @click="cur = i">{{ c[0] }}</button></div>
    <label class="wd-ch"><input v-model="hour" type="checkbox" /> 1 soatlik kesh (<code>ttl: '1h'</code>)</label>
    <Blocks3D :items="items" :h="430" :az="-.36" :el=".3" :floor=".6" :pad="{ x: 20, t: 40, b: 14 }" label="Ikki so‘rov: qaysi bloklar keshdan o‘qildi" />
    <div class="wn1-k"><div :class="{ bad: rate < .5 }"><b>{{ Math.round(rate * 100) }} %</b><span>kesh samaradorligi</span></div><div><b>{{ $(sum(r2)) }}</b><span>shu so‘rov narxi</span></div><div><b>{{ $(plain) }}</b><span>keshsiz bo‘lganda</span></div></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
    <p v-if="sum(r2) > plain" class="wd-hint">E’tibor bering: kesh ishlamasa, u keshsiz so‘rovdan ham <b>qimmat</b> — yozish uchun ustama to‘lanadi.</p>
  </WidgetFrame>
</template>
