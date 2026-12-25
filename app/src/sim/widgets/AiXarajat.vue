<script setup>
// AI xususiyatining oylik narxi: token nimaga ketadi va qaysi usul qancha tejaydi
import { reactive, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
// $ / 1M token: kirish, chiqish, keshdan o‘qish, keshga yozish (5 daqiqa) — 2026-dekabr
const M = { haiku: ['Haiku 5.5', .1, .5, .01, .125], sonnet: ['Sonnet 5.6', 2, 10, .1, 2.5], opus: ['Opus 5.6', 4, 20, .2, 5] }
const v = reactive({ users: 2000, q: 5, sys: 4000, rag: 6000, hist: 3000, out: 500, model: 'opus', cache: false, route: false, trim: false, sem: false })
const PRE = [['Hujjatlardan savol-javob', { users: 2000, q: 5, sys: 4000, rag: 6000, hist: 3000, out: 500 }], ['Vazifa xulosasi', { users: 5000, q: 2, sys: 1500, rag: 3000, hist: 0, out: 250 }], ['Agent (ko‘p qadam)', { users: 300, q: 4, sys: 12000, rag: 60000, hist: 40000, out: 6000 }]]
watch(v, () => emit('finish'))
function cost(o) {
  const n = o.users * o.q * 30 * (o.sem ? .8 : 1), rag = o.trim ? o.rag * .5 : o.rag, hist = o.trim ? o.hist * .5 : o.hist
  const one = k => { const p = M[k], fix = o.sys, hit = .9; return { sys: fix * (o.cache ? hit * p[3] + (1 - hit) * p[4] : p[1]) / 1e6, rag: rag * p[1] / 1e6, hist: hist * (o.cache ? .8 * p[3] + .2 * p[4] : p[1]) / 1e6, out: o.out * p[2] / 1e6 } }
  const a = one(o.model), b = o.route ? one('haiku') : null, mix = k => (b ? a[k] * .3 + b[k] * .7 : a[k]), r = { sys: mix('sys') * n, rag: mix('rag') * n, hist: mix('hist') * n, out: mix('out') * n }
  r.total = r.sys + r.rag + r.hist + r.out; r.n = n; r.one = r.total / n; return r
}
const c = computed(() => cost(v))
const OPT = [['cache', 'Prompt kesh', 'o‘zgarmas ko‘rsatma va suhbat qayta to‘liq to‘lanmaydi'], ['route', 'Marshrutlash', 'oddiy 70 % — Haiku’ga'], ['trim', 'Ixcham kontekst', '10 ta emas, 5 ta parcha beriladi; suhbat qisqartiriladi'], ['sem', 'Javob keshi', 'bir xil savolga oldingi javob beriladi (20 %)']]
const save = computed(() => OPT.map(([k]) => { const w = cost({ ...v, [k]: true }).total, wo = cost({ ...v, [k]: false }).total; return (wo - w) / wo }))
const $ = x => (x >= 100 ? '$' + Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, ' ') : x >= 1 ? '$' + x.toFixed(1).replace('.', ',') : x >= .01 ? '$' + x.toFixed(3).replace('.', ',') : '$' + x.toFixed(5).replace('.', ','))
const PARTS = [['sys', 'tizim matni va asboblar', 'var(--blue)'], ['rag', 'topilgan hujjatlar', 'var(--teal)'], ['hist', 'suhbat tarixi', 'var(--amber)'], ['out', 'javob', 'var(--coral)']]
const say = computed(() => { const big = PARTS.map(p => [p[1], c.value[p[0]] / c.value.total]).sort((a, b) => b[1] - a[1])[0], b = save.value.map((s, i) => [OPT[i][1], v[OPT[i][0]] ? -1 : s]).sort((a, x) => x[1] - a[1])[0]; return `Pulning **${Math.round(big[1] * 100)} %** i — ${big[0]}. Bitta savol — ${$(c.value.one)}, bitta foydalanuvchi oyiga — ${$(c.value.total / v.users)}. ${b[1] > .03 ? `Hozir eng katta tejash: **${b[0]}** (−${Math.round(b[1] * 100)} %).` : 'Asosiy usullar ishlatildi. Endi sifat tushib ketmaganini tekshiring (10-bob).'}` })
const S = [['users', 'Faol foydalanuvchi', 100, 20000, 100], ['q', 'Savol / kun / kishi', 1, 30, 1], ['sys', 'Ko‘rsatma va funksiyalar izohi, token', 500, 20000, 500], ['rag', 'Topilgan hujjatlar, token', 0, 80000, 500], ['hist', 'Suhbat tarixi, token', 0, 60000, 500], ['out', 'Javob, token', 50, 8000, 50]]
// 3D ustunlar: shaffof qobiq — hech narsa yoqilmagandagi narx, ichidagisi — hozirgisi
const raw = computed(() => cost({ ...v, cache: false, route: false, trim: false, sem: false }))
const items = computed(() => { const mx = Math.max(...PARTS.map(p => raw.value[p[0]])) || 1, h = x => Math.max(.04, x / mx * 3), C = ['blue', 'teal', 'amber', 'coral']
  return PARTS.flatMap((p, i) => { const x = (i - 1.5) * 2.3, a = c.value[p[0]], b = raw.value[p[0]], cut = b > 0 ? Math.round((1 - a / b) * 100) : 0; return [{ id: 'g' + i, p: [x, 0, 0], z: [1.5, h(b) + .02, 1.5], c: C[i], o: .16, sh: false, k: 4 }, { id: 'b' + i, p: [x, 0, 0], z: [1.3, h(a), 1.3], c: C[i], k: 4, l: $(a), lc: cut > 0 ? 'ok' : '', la: 1, ...(cut > 0 ? { ls: `−${cut} %` } : {}) }, { id: 'n' + i, p: [x, 0, .8], z: .01, o: 0, sh: false, l: p[1], lc: 'sm', la: 0 }] }) })
const T = x => (x >= 1000 ? (x / 1000).toFixed(x % 1000 ? 1 : 0).replace('.', ',') + ' ming' : x)
</script>
<template>
  <WidgetFrame title="AI imkoniyati oyiga qancha turadi?" intro="Model har **token** (matn bo‘lagi) uchun pul oladi: siz yuborgani ham, u yozgani ham. Surgichlarni o‘z saytingizga moslang, keyin pastdagi to‘rtta tejash usulini bittadan yoqib, hisob qanchaga tushishini ko‘ring." note="Narxlar 2026-yil dekabr holatiga ko‘ra (1 million token uchun, dollarda). Kesh 80–90 foiz holatda ishlaydi deb olingan. Qaror qilishdan oldin rasmiy narxlarni tekshiring.">
    <div class="jn-tabs"><button v-for="p in PRE" :key="p[0]" type="button" @click="Object.assign(v, p[1])">{{ p[0] }}</button></div>
    <div class="nv-s"><span>Model</span><span class="ar-sg"><button v-for="(m, k) in M" :key="k" type="button" :class="{ on: v.model === k }" @click="v.model = k">{{ m[0] }}</button></span></div>
    <div class="wd-c"><label v-for="s in S" :key="s[0]"><span>{{ s[1] }}: <b>{{ T(v[s[0]]) }}</b></span><input v-model.number="v[s[0]]" type="range" :min="s[2]" :max="s[3]" :step="s[4]" /></label></div>
    <div class="ax-t"><b>{{ $(c.total) }}</b><span>oyiga · {{ T(Math.round(c.n)) }} so‘rov</span></div>
    <Blocks3D :items="items" :h="340" :az="-.34" :el=".36" :floor=".6" :pad="{ x: 18, t: 38, b: 30 }" label="Oylik xarajat tarkibi" />
    <div class="ax-o"><label v-for="(o, i) in OPT" :key="o[0]" class="wd-ch" :class="{ on: v[o[0]] }"><input v-model="v[o[0]]" type="checkbox" /><span><b>{{ o[1] }}</b><small>{{ o[2] }}</small></span><em>−{{ Math.max(0, Math.round(save[i] * 100)) }} %</em></label></div>
    <p class="wd-say" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
