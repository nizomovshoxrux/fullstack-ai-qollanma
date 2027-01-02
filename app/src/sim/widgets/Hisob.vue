<script setup>
// Hajm hisobi: foydalanuvchilar sonidan serverlar, disk va trafikgacha — har qadam ochiq ko‘rinadi
import { ref, reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const PRE = [
  ['TaskFlow', '1000 tashkilot', { dau: 20000, req: 60, peak: 4, wr: 10, kb: 2, resp: 8, mon: 36 }],
  ['Yangi startap', '500 kishi', { dau: 500, req: 30, peak: 5, wr: 20, kb: 1, resp: 6, mon: 36 }],
  ['Yangiliklar sayti', 'ko‘p o‘qiladi', { dau: 300000, req: 25, peak: 8, wr: 0.2, kb: 10, resp: 60, mon: 60 }],
  ['Messenjer', 'ko‘p yoziladi', { dau: 5000000, req: 120, peak: 3, wr: 35, kb: 0.5, resp: 2, mon: 60 }],
]
const v = reactive({ ...PRE[0][2] }), on = ref(0)
const set = i => { on.value = i; Object.assign(v, PRE[i][2]) }
// logarifmik slayder
const lg = k => computed({ get: () => Math.log10(v[k]), set: x => { const r = 10 ** x, p = 10 ** Math.floor(Math.log10(r)); v[k] = Math.round(r / p * 10) / 10 * p; on.value = -1; emit('finish') } })
const dau = lg('dau'), req = lg('req'), wr = lg('wr'), kb = lg('kb'), resp = lg('resp')
watch(() => [v.peak, v.mon], () => emit('finish'))
const T = x => { const f = (a, u) => (a >= 100 ? Math.round(a) : a >= 10 ? a.toFixed(0) : a.toFixed(1).replace(/\.0$/, '')).toString().replace('.', ',') + u; return x >= 1e9 ? f(x / 1e9, ' mlrd') : x >= 1e6 ? f(x / 1e6, ' mln') : x >= 1e4 ? f(x / 1e3, ' ming') : x >= 100 ? String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ' ') : x >= 1 ? f(x, '') : x.toFixed(x >= .1 ? 1 : 2).replace('.', ',') }
const BY = b => { const U = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']; let i = 0; while (b >= 1000 && i < 5) { b /= 1000; i++ } return (b >= 100 ? Math.round(b) : b.toFixed(1).replace(/\.0$/, '')).toString().replace('.', ',') + ' ' + U[i] }
const c = computed(() => {
  const day = v.dau * v.req, avg = day / 86400, peak = avg * v.peak, w = peak * v.wr / 100, addDay = day * v.wr / 100 * v.kb * 1000, total = addDay * 30 * v.mon, net = peak * v.resp * 8000, month = day * 30 * v.resp * 1000, core = peak * 8 / 1000, api = Math.max(1, Math.ceil(core / .65)), hot = Math.min(total, addDay * 30) * .2
  return { day, avg, peak, w, addDay, total, net, month, core, api, hot }
})
const rows = computed(() => { const x = c.value; return [
  ['Kuniga nechta so‘rov', `${T(v.dau)} × ${T(v.req)}`, T(x.day)],
  ['Soniyasiga o‘rtacha', `${T(x.day)} ÷ 86 400 s`, T(x.avg) + ' so‘rov/s', `tez hisob: ÷ 100 000 ≈ ${T(x.day / 1e5)}`],
  ['Eng band paytda', `${T(x.avg)} × ${v.peak}`, T(x.peak) + ' so‘rov/s', '', 'k'],
  ['Shundan bazaga yozish', `${T(x.peak)} × ${String(v.wr).replace('.', ',')} %`, T(x.w) + ' yozuv/s', '', 'k'],
  ['Kuniga yangi ma’lumot', `${T(x.day * v.wr / 100)} × ${String(v.kb).replace('.', ',')} KB`, BY(x.addDay)],
  [`${v.mon} oyda diskda`, `${BY(x.addDay)} × 30 × ${v.mon}`, BY(x.total), `indeks va zaxira nusxalar bilan ≈ ${BY(x.total * 3)}`, 'k'],
  ['Internet tezligi (eng band payt)', `${T(x.peak)} × ${v.resp} KB × 8`, x.net >= 1e9 ? T(x.net / 1e9) + ' Gbit/s' : T(x.net / 1e6) + ' Mbit/s', `oyiga ${BY(x.month)}`],
  ['Kerakli serverlar', `${T(x.peak)} × 8 ms ÷ 65 % band`, `${T(x.api)} + 1 zaxira`, `${x.core < 10 ? x.core.toFixed(1).replace('.', ',') : T(x.core)} ta protsessor yadrosi ishlaydi`, 'k'],
] })
const verdict = computed(() => {
  const x = c.value, o = []
  o.push(x.w < 1000 && x.total < 5e11 ? ['ok', '**Baza:** bitta PostgreSQL bemalol yetadi, bir nechta serverga bo‘lish haqida o‘ylamang.'] : x.w < 8000 && x.total < 5e12 ? ['mid', `**Baza:** bitta server hali ulguradi, lekin reja tuzing: jadvalni oylarga bo‘lish, o‘qish uchun nusxa (replika), eski ma’lumotni arxivlash.`] : ['big', `**Baza:** ${x.w >= 8000 ? T(x.w) + ' yozuv/s' : BY(x.total)} — bitta serverga sig‘maydi. Ma’lumotni bir nechta serverga bo‘lish (sharding) yoki maxsus baza kerak.`])
  o.push(x.peak < 300 ? ['ok', '**Dastur serveri:** 2 ta. Yuk uchun emas, bittasi o‘chsa, ikkinchisi ishlab turishi uchun.'] : x.peak < 5000 ? ['mid', '**Dastur serveri:** bir nechta bir xil nusxa va oldida so‘rovlarni taqsimlovchi (load balancer). Server o‘zida hech narsa saqlamasin.'] : ['big', '**Dastur serveri:** soni o‘zi ko‘payib-kamayadigan bo‘lsin, turli data-markazlarda tursin, fayllar CDN’dan berilsin.'])
  o.push(v.wr > 25 ? ['mid', '**Kesh (tayyor javoblar):** foydasi kam, chunki yozish ko‘p. Yozuvlarni navbatga yig‘ib, to‘plab yozish yaxshiroq.'] : x.peak < 100 ? ['ok', '**Kesh (tayyor javoblar):** hozircha kerak emas, to‘g‘ri indeks yetadi.'] : ['mid', `**Kesh (tayyor javoblar):** so‘rovlarning ${Math.round(100 - v.wr)} % i o‘qish, demak foydasi katta. Eng ko‘p so‘raladigan qism uchun ≈ ${BY(c.value.hot)} xotira kerak.`])
  o.push(x.month > 5e13 ? ['big', `**Internet trafigi:** oyiga ${BY(x.month)}. Eng katta xarajat shu bo‘lishi mumkin, avval CDN qo‘shing.`] : ['ok', `**Internet trafigi:** oyiga ${BY(x.month)} — muammo emas.`])
  return o
})
// 3D: odamlar, API nusxalari, baza va fayllar hajmi — hammasi logarifmik
const items = computed(() => { const x = c.value, o = [], lg10 = q => Math.log10(Math.max(1, q)), nu = Math.min(24, Math.max(1, Math.round((lg10(v.dau) - 1.5) * 4.5))), na = Math.min(12, x.api + 1), hd = .35 + Math.max(0, lg10(x.total / 1e9)) * .52, mid = (i, n, k) => Math.floor(i / k) - (Math.ceil(n / k) - 1) / 2, ax = -.55 + (Math.min(3, na) - 1) * 1.05
  for (let i = 0; i < nu; i++) o.push({ id: 'u' + i, s: 'model', m: 'user', p: [-4.9 + (i % 4) * .62, 0, mid(i, nu, 4) * .62], z: .34, c: ['blue', 'cyan', 'violet'][i % 3], ...(i === 0 ? { l: T(v.dau) + ' kishi', lc: 'on', la: 1, lx: .9, ly: .35 } : {}) })
  for (let i = 0; i < na; i++) o.push({ id: 'a' + i, s: 'model', m: 'server', p: [-.55 + (i % 3) * 1.05, 0, mid(i, na, 3) * .95], z: .58, c: i === na - 1 && x.api < 12 ? 'gray' : x.api > 12 ? 'coral' : 'teal', ...(i === 0 ? { l: `API: ${T(x.api)} + 1`, lc: 'on', la: 1, lx: 1 } : {}) })
  o.push({ id: 'db', s: 'cyl', p: [4.1, 0, -.75], z: [1.7, hd, 1.7], c: x.total > 5e12 ? 'coral' : x.total > 5e11 ? 'amber' : 'green', k: 4, l: BY(x.total), ls: `${v.mon} oyda`, lc: 'on', la: 1 }, { id: 'db3', s: 'cyl', p: [4.1, 0, -.75], z: [2.15, hd * 1.18 + .1, 2.15], c: 'gray', o: .16, sh: false, k: 4 }, { id: 'ram', p: [4.1, 0, 1.35], z: [1.2, .2 + Math.max(0, lg10(x.hot / 1e8)) * .3, .7], c: 'violet', k: 4, l: 'issiq qism ' + BY(x.hot), lc: 'sm', la: 0 })
  o.push({ id: 'p1', s: 'link', fix: true, p: [-4.9 + (Math.min(4, nu) - 1) * .62 + .16, .22, 0], b: [-.85, .22, 0], z: Math.min(.3, .04 + lg10(x.peak) * .045), c: 'blue', g: .3, o: .55, fade: true, sh: false, fl: { n: 4, s: Math.min(1.2, .25 + lg10(x.peak) * .16), c: 'cyan', r: .11 }, l: T(x.peak) + '/s', lc: 'sm', la: 1, ly: .2 }, { id: 'p2', s: 'link', fix: true, p: [ax + .3, .22, 0], b: [3.5, .24, -.6], z: Math.min(.3, .03 + lg10(x.w) * .045), c: 'amber', g: .3, o: .55, fade: true, sh: false, fl: { n: 2, s: Math.min(1.2, .25 + lg10(x.w) * .16), c: 'amber', r: .1 }, l: T(x.w) + '/s', lc: 'sm nh', la: 1, ly: .2 }); return o })
const S = [['Kunlik faol foydalanuvchi (DAU)', dau, 2, 8, () => T(v.dau)], ['So‘rov / foydalanuvchi / kun', req, 0, 3, () => T(v.req)], ['Yozish ulushi', wr, -1, 1.9, () => String(v.wr).replace('.', ',') + ' %'], ['Bitta yozuv hajmi', kb, -1, 3.7, () => BY(v.kb * 1000)], ['Bitta javob hajmi', resp, -1, 3.7, () => BY(v.resp * 1000)]]
</script>
<template>
  <WidgetFrame title="Hisoblaymiz: nechta server va qancha disk kerak?" intro="Tizimni qurishdan oldin taxminiy hisob qilinadi: soniyasiga nechta so‘rov keladi, bir yilda qancha joy to‘ladi. Surgichlarni suring, hisob qadamma-qadam qayta yoziladi. Aniq son emas, **tartibi** muhim: o‘ntami, mingtami yoki yuz mingtami." note="Bu yerda bitta so‘rovga 8 millisekund protsessor ishi ketadi va server 65 % band ushlanadi deb olingan. O‘z tizimingizda bu sonni sinov bilan o‘lchang.">
    <div class="jn-tabs"><button v-for="(p, i) in PRE" :key="p[0]" type="button" :class="{ on: on === i }" @click="set(i)">{{ p[0] }}<small>{{ p[1] }}</small></button></div>
    <Blocks3D :items="items" :h="350" :az="-.26" :el=".5" :floor=".6" :pad="{ x: 16, t: 34, b: 26 }" label="Foydalanuvchilar, serverlar va baza hajmi" />
    <div class="hs">
      <div class="hs-in wd-c">
        <label v-for="s in S" :key="s[0]"><span>{{ s[0] }}: <b>{{ s[4]() }}</b></span><input v-model.number="s[1].value" type="range" :min="s[2]" :max="s[3]" step="0.05" /></label>
        <label><span>Eng band payt o‘rtachadan: <b>{{ v.peak }} barobar ko‘p</b></span><input v-model.number="v.peak" type="range" min="1" max="15" step="1" @input="on = -1" /></label>
        <label><span>Ma’lumot saqlanadi: <b>{{ v.mon }} oy</b></span><input v-model.number="v.mon" type="range" min="1" max="84" step="1" @input="on = -1" /></label>
      </div>
      <ol class="hs-r"><li v-for="r in rows" :key="r[0]" :class="r[4]"><span>{{ r[0] }}</span><code>{{ r[1] }}</code><b>{{ r[2] }}</b><small v-if="r[3]">{{ r[3] }}</small></li></ol>
    </div>
    <ul class="hs-v"><li v-for="(x, i) in verdict" :key="i" :class="x[0]" v-html="fmt(x[1])"></li></ul>
  </WidgetFrame>
</template>
