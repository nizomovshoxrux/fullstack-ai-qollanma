<script setup>
// Structured output ichida: grammatika har tokenda taqiqlangan variantlarni o‘chiradi
import { ref, computed, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, reduced, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
// har qadam: nomzodlar [token, ehtimol, sxemaga mosmi], izoh
const S = [
  { c: [['{', .8, 1], ['Mana natija: {', .12, 0], ['```json {', .08, 0]], d: 'JSON faqat `{` bilan boshlanadi. “Mana natija:” deb muloyim boshlasa, kod uni o‘qiy olmaydi.' },
  { c: [['"category": ', .92, 1], ['"toifa": ', .08, 0]], d: 'Sxemada maydon nomi bitta. Uni tarjima qilib yozsa ham kod topa olmaydi.' },
  { c: [['"billing"', .85, 1], ['"to‘lov"', .1, 0], ['"payment"', .05, 0]], d: 'Ruxsat etilganlar: `billing | bug | other`. Boshqa so‘zning ma’nosi to‘g‘ri bo‘lsa ham, ro‘yxatda yo‘q — taqiqlangan.' },
  { c: [[', "priority": ', .97, 1], ['}', .03, 0]], d: '`priority` — majburiy maydon. U yozilmaguncha obyektni tugatib bo‘lmaydi.' },
  { c: [['"urgent"', .45, 0], ['"high"', .42, 1], ['"yuqori"', .13, 0]], d: 'Eng qizig‘i shu yerda: model `"urgent"` deb yozmoqchi edi, lekin u ro‘yxatda **yo‘q**. API uni o‘chirdi, navbat `"high"` ga keldi.' },
  { c: [[', "title": "', .98, 1], ['}', .02, 0]], d: 'Yana bir majburiy maydon.' },
  { c: [['Ikki marta to‘lov', .72, 1], ['To‘lov xatosi', .24, 1], ['Ok', .04, 1]], d: 'Matn ichida **istalgan narsa** yozilishi mumkin. “Kamida 3 belgi” sharti ham bu yerda ishlamaydi, “Ok” o‘tib ketadi. Shuning uchun Zod bilan tekshirish baribir kerak.' },
  { c: [['"}', .94, 1], ['", "izoh": "…"}', .06, 0]], d: '`additionalProperties: false` — boshqa maydon qo‘sha olmaydi, faqat tugatadi.' },
]
const on = ref(true), out = ref([]), auto = ref(false), many = ref(null)
let seed = 7, timer
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
const st = computed(() => S[out.value.length]), done = computed(() => out.value.length === S.length)
const cand = computed(() => { if (!st.value) return []; const ok = st.value.c.filter(c => c[2]).reduce((a, c) => a + c[1], 0); return st.value.c.map(c => ({ t: c[0], p: c[1], ok: !!c[2], q: on.value ? (c[2] ? c[1] / ok : 0) : c[1] })) })
function draw(list) { let r = rnd(); for (const c of list) { r -= c.q; if (r <= 0 && c.q) return c } return list.filter(c => c.q).pop() }
function put(c) { if (!c.q && on.value) return; out.value = [...out.value, { t: c.t, ok: c.ok }]; if (done.value) { auto.value = false; clearInterval(timer); emit('finish') } }
const next = () => { if (!done.value) put(draw(cand.value)) }
function all() { if (done.value) reset(); if (reduced()) { while (!done.value) next(); return } auto.value = true; clearInterval(timer); timer = setInterval(next, 520) }
function reset() { clearInterval(timer); auto.value = false; out.value = [] }
function flip(v) { on.value = v; reset(); many.value = null }
const bad = computed(() => out.value.findIndex(x => !x.ok))
function run100() { let n = 0; for (let i = 0; i < 100; i++) n += S.every(s => { if (on.value) return true; let r = rnd(); for (const c of s.c) { r -= c[1]; if (r <= 0) return c[2] } return true }); many.value = n; emit('finish') }
// 3D: nomzodlar — ehtimoliga qarab o‘sadigan ustunlar, grammatika taqiqlagani polga bosib qo‘yiladi; orqada — yozilgan tokenlar zanjiri
const slim = isNarrow(), cutT = t => (t.length > (slim ? 11 : 18) ? t.slice(0, slim ? 10 : 17) + '…' : t)
const items = computed(() => { const o = [], n = S.length, W = slim ? .72 : .95
  for (let i = 0; i < n; i++) { const x = out.value[i], now = i === out.value.length; o.push({ id: 's' + i, p: [(i - (n - 1) / 2) * W, 0, -1.7], z: x ? .56 : now ? .34 : .22, c: x ? (x.ok ? 'green' : 'coral') : now ? 'cyan' : 'gray', o: x ? 1 : now ? .9 : .4, fade: true, g: now ? .4 : 0 }); if (i) o.push({ id: 'k' + i, s: 'link', p: [(i - 1 - (n - 1) / 2) * W + .26, .16, -1.7], b: [(i - (n - 1) / 2) * W - .26, .16, -1.7], z: .05, c: i <= out.value.length ? 'blue' : 'gray', o: i <= out.value.length ? 1 : .35, fade: true, sh: false }) }
  const st = cand.value.length ? [...cand.value] : []; st.forEach((c, i) => { const x = (i - (st.length - 1) / 2) * (slim ? 1.95 : 2.6), cut = on.value && !c.ok; o.push({ id: 'c' + i, p: [x, 0, .7], z: [slim ? 1.3 : 1.6, cut ? .1 : .2 + c.q * 2.3, 1.1], c: cut ? 'coral' : c.ok ? 'blue' : 'amber', o: cut ? .55 : 1, fade: true, k: 2.6, pick: !auto.value && !cut, l: cutT(c.t), ls: cut ? 'taqiqlangan' : Math.round(c.q * 100) + ' %', lc: cut ? 'bad mono' : 'mono' }); if (cut) o.push({ id: 'x' + i, p: [x, .34, .7], z: [slim ? 1.4 : 1.7, .07, 1.2], c: 'gray', o: .5, fade: true, from: 1.8, k: 4 }) })
  if (done.value) o.push({ id: 'end', s: 'model', m: bad.value < 0 ? 'check' : 'bug', p: [0, 0, .7], z: 1.1, c: bad.value < 0 ? 'green' : 'coral', l: bad.value < 0 ? 'JSON sxemaga mos' : 'JSON buzildi', lc: bad.value < 0 ? 'ok' : 'bad' })
  return o })
const pick3 = id => { if (id[0] === 'c') put(cand.value[+id.slice(1)]) }
onBeforeUnmount(() => clearInterval(timer))
</script>
<template>
  <WidgetFrame title="Sxema qanday “majburlanadi”?" intro="Model javobni bo‘lak-bo‘lak yozadi va har safar bir nechta variantdan tanlaydi (ustun balandligi — ehtimoli). Siz javob shaklini (**sxema**) bergan bo‘lsangiz, API unga to‘g‘ri kelmaydigan variantlarni **tanlashdan oldin** o‘chirib qo‘yadi." note="Ehtimollar ko‘rinishi uchun bo‘rttirilgan. Haqiqiy model sxemasiz ham ko‘pincha to‘g‘ri yozadi, lekin “ko‘pincha” degani “har doim” emas.">
    <div class="jn-tabs"><button type="button" :class="{ on }" @click="flip(true)">Sxema bilan<small>output_config.format</small></button><button type="button" :class="{ on: !on }" @click="flip(false)">Sxemasiz<small>“JSON qaytar” deb so‘rash</small></button></div>
    <pre class="wsx-o"><span v-for="(x, i) in out" :key="i" :class="{ no: !x.ok }">{{ x.t }}</span><i v-if="!done"></i></pre>
    <Blocks3D :items="items" :h="slim ? 330 : 360" :az="-.24" :el=".42" :floor=".7" :pad="{ x: 22, t: 46, b: 14 }" label="Keyingi token uchun nomzodlar va ularning ehtimoli" @pick="pick3" />
    <div v-if="st" class="wsx"><button v-for="c in cand" :key="c.t" type="button" :class="{ cut: on && !c.ok }" :disabled="auto || (on && !c.ok)" @click="put(c)"><code>{{ c.t }}</code><em>{{ on && !c.ok ? 'taqiqlangan' : Math.round(c.q * 100) + ' %' }}</em></button></div>
    <p v-if="st" class="wd-say" v-html="fmt(st.d)"></p>
    <p v-else class="wsx-r" :class="bad < 0 ? 'fine' : 'bad'"><Icon :name="bad < 0 ? 'check' : 'x'" :size="17" :stroke="3" /><span v-html="fmt(bad < 0 ? '`JSON.parse` va sxema tekshiruvi o‘tdi.' : `Buzildi: \`${out[bad].t.trim()}\` — ${['`JSON.parse` xato berdi', 'maydon nomi boshqa', 'bunday toifa yo‘q', 'majburiy maydon yetishmaydi', 'bunday ustuvorlik yo‘q', 'majburiy maydon yetishmaydi', '', 'ortiqcha maydon'][bad]}.`)"></span></p>
    <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" :disabled="auto || done" @click="next"><Icon name="stepF" :size="14" /> Keyingi token</button><button type="button" class="btn btn-sm" :disabled="auto" @click="all"><Icon name="play" :size="14" /> Oxirigacha</button><button type="button" class="btn btn-sm" @click="reset"><Icon name="reset" :size="14" /> Qaytadan</button><button type="button" class="btn btn-sm btn-soft" @click="run100">100 marta sinash</button></div>
    <p v-if="many !== null" class="wsx-m"><b>{{ many }}/100</b> javob sxemaga mos{{ on ? ' — sxema boshqacha yozishga yo‘l qo‘ymaydi.' : '. Qolganlarida dastur xato oladi yoki qaytadan so‘raydi.' }}</p>
  </WidgetFrame>
</template>
