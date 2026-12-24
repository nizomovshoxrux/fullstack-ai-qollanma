<script setup>
// Structured output ichida: grammatika har tokenda taqiqlangan variantlarni o‘chiradi
import { ref, computed, onBeforeUnmount } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt, reduced } from '../player.js'
const emit = defineEmits(['finish'])
// har qadam: nomzodlar [token, ehtimol, sxemaga mosmi], izoh
const S = [
  { c: [['{', .8, 1], ['Mana natija: {', .12, 0], ['```json {', .08, 0]], d: 'Javob JSON bo‘lishi kerak — boshlanishi faqat `{`. “Mana natija:” degan muloyim kirish so‘zi `JSON.parse` ni yiqitadi.' },
  { c: [['"category": ', .92, 1], ['"toifa": ', .08, 0]], d: 'Sxemada bitta nom bor. Tarjima qilib yuborish ham xato.' },
  { c: [['"billing"', .85, 1], ['"to‘lov"', .1, 0], ['"payment"', .05, 0]], d: 'Enum: `billing | bug | other`. Ma’nosi to‘g‘ri, lekin ro‘yxatda yo‘q so‘z — taqiqlangan.' },
  { c: [[', "priority": ', .97, 1], ['}', .03, 0]], d: '`priority` majburiy maydon: usiz obyektni yopib bo‘lmaydi.' },
  { c: [['"urgent"', .45, 0], ['"high"', .42, 1], ['"yuqori"', .13, 0]], d: 'Eng qizig‘i shu: modelga eng yoqqani — `"urgent"`, lekin u enum’da **yo‘q**. Grammatika uni o‘chiradi va navbat `"high"` ga keladi.' },
  { c: [[', "title": "', .98, 1], ['}', .02, 0]], d: 'Yana bitta majburiy maydon.' },
  { c: [['Ikki marta to‘lov', .72, 1], ['To‘lov xatosi', .24, 1], ['Ok', .04, 1]], d: 'Satr ichida **hamma narsa** mumkin. `minLength: 3` ham bu yerda ishlamaydi — “Ok” o‘tib ketadi. Shuning uchun Zod bilan tekshirish baribir kerak.' },
  { c: [['"}', .94, 1], ['", "izoh": "…"}', .06, 0]], d: '`additionalProperties: false` — ortiqcha maydon qo‘shib bo‘lmaydi.' },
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
onBeforeUnmount(() => clearInterval(timer))
</script>
<template>
  <WidgetFrame title="Sxema qanday “majburlanadi”?" intro="Model javobni bo‘lak-bo‘lak (token) yozadi va har safar ehtimollar ichidan tanlaydi. Grammatika esa sxemaga zid variantlarni **tanlashdan oldin** o‘chiradi." note="Ehtimollar ko‘rgazma uchun bo‘rttirilgan: haqiqiy model grammatikasiz ham ko‘pincha to‘g‘ri yozadi. Lekin “ko‘pincha” — kafolat emas.">
    <div class="jn-tabs"><button type="button" :class="{ on }" @click="flip(true)">Sxema bilan<small>output_config.format</small></button><button type="button" :class="{ on: !on }" @click="flip(false)">Sxemasiz<small>“JSON qaytar” deb so‘rash</small></button></div>
    <pre class="wsx-o"><span v-for="(x, i) in out" :key="i" :class="{ no: !x.ok }">{{ x.t }}</span><i v-if="!done"></i></pre>
    <div v-if="st" class="wsx"><button v-for="c in cand" :key="c.t" type="button" :class="{ cut: on && !c.ok }" :disabled="auto || (on && !c.ok)" @click="put(c)"><code>{{ c.t }}</code><span><i :style="{ width: c.q * 100 + '%' }"></i></span><em>{{ on && !c.ok ? 'taqiqlangan' : Math.round(c.q * 100) + ' %' }}</em></button></div>
    <p v-if="st" class="wd-say" v-html="fmt(st.d)"></p>
    <p v-else class="wsx-r" :class="bad < 0 ? 'fine' : 'bad'"><Icon :name="bad < 0 ? 'check' : 'x'" :size="17" :stroke="3" /><span v-html="fmt(bad < 0 ? '`JSON.parse` va sxema tekshiruvi o‘tdi.' : `Buzildi: \`${out[bad].t.trim()}\` — ${['`JSON.parse` xato berdi', 'maydon nomi boshqa', 'bunday toifa yo‘q', 'majburiy maydon yetishmaydi', 'bunday ustuvorlik yo‘q', 'majburiy maydon yetishmaydi', '', 'ortiqcha maydon'][bad]}.`)"></span></p>
    <div class="cd-p"><button type="button" class="btn btn-pri btn-sm" :disabled="auto || done" @click="next"><Icon name="stepF" :size="14" /> Keyingi token</button><button type="button" class="btn btn-sm" :disabled="auto" @click="all"><Icon name="play" :size="14" /> Oxirigacha</button><button type="button" class="btn btn-sm" @click="reset"><Icon name="reset" :size="14" /> Qaytadan</button><button type="button" class="btn btn-sm btn-soft" @click="run100">100 marta sinash</button></div>
    <p v-if="many !== null" class="wsx-m"><b>{{ many }}/100</b> javob sxemaga mos{{ on ? ' — grammatika boshqacha yozishga yo‘l qo‘ymaydi.' : '. Qolganlarida ilova xato oladi yoki yana so‘rashga majbur.' }}</p>
  </WidgetFrame>
</template>
