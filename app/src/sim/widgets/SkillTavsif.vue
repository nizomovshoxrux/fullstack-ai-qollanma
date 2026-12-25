<script setup>
// Skill tavsifi: qaysi so‘rovlarda ishga tushadi, qaysilarida o‘tib ketadi
import { ref, computed, watch } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import Blocks3D from '../three/Blocks3D.vue'
import { fmt, isNarrow } from '../player.js'
const emit = defineEmits(['finish'])
const D = [
  ['Qisqa', 'Migratsiyalar bilan yordam beradi'],
  ['Baqiriq', 'MUHIM! Har qanday kod yozishdan oldin albatta ishlat'],
  ['Ichki til', 'schema.prisma workflow helper v2'],
  ['Aniq', 'Prisma migratsiyasini yaratadi va tekshiradi: nomlash, orqaga qaytarish, katta jadvalda qulfsiz o‘zgarish. Sxema o‘zgarganda, ustun, indeks yoki cheklov qo‘shilganda ishlat.'],
]
// [so‘rov, kerakmi, tavsifda bo‘lsa ishga tushiradigan o‘zaklar]
const R = [
  ['`tasks` jadvaliga `priority` ustunini qo‘sh', 1, ['ustun', 'jadval', 'sxema']], ['email bo‘yicha qidiruv sekin, indeks kerak', 1, ['indeks']], ['User modeliga telefon qo‘shamiz', 1, ['sxema', 'model', 'ustun', 'schema']],
  ['Oxirgi migratsiyani orqaga qaytar', 1, ['migratsiya']], ['Eski qatorlarga `NOT NULL` ni xavfsiz qo‘sh', 1, ['cheklov', 'qulf', 'jadval']],
  ['Loyihani Vue 2 dan Vue 3 ga migratsiya qil', 0, ['migratsiya']], ['Tugma rangini ko‘k qil', 0, []], ['README’dagi imloni tuzat', 0, []], ['Prisma so‘rovini tezlashtir', 0, ['so‘rov', 'tezla']],
]
const text = ref(D[0][1]), norm = s => s.toLowerCase().replace(/[’'`ʻ]/g, '‘')
const rows = computed(() => { const t = norm(text.value), all = /har qanday|har doim|hamma (kod|vazifa)|albatta ishlat/.test(t), db = /prisma|baza|sxema|jadval|postgres|sql/.test(t); return R.map(r => { let hit = all || r[2].some(k => t.includes(k)); if (hit && !all && !r[1] && r[2].includes('migratsiya') && db) hit = false; return { t: r[0], need: r[1], hit } }) })
const tp = computed(() => rows.value.filter(r => r.need && r.hit).length), fp = computed(() => rows.value.filter(r => !r.need && r.hit).length), len = computed(() => text.value.length)
const say = computed(() => {
  if (tp.value === 5 && !fp.value) return `Hammasi joyida: 5 tadan 5 tasi topildi, ortiqcha chaqiruv yo‘q.${len.value > 260 ? ' Endi qisqartirib ko‘ring — ro‘yxat to‘lsa, tavsif oxiridan kesiladi.' : ''} Formulasi: **nima qiladi + qachon ishlat + foydalanuvchi aytadigan so‘zlar**.`
  if (fp.value > 1) return `Skill **har yerda** ishga tushyapti: tugma rangi uchun ham migratsiya yo‘riqnomasi yuklanadi. Baqiriq aniqlikni almashtirmaydi — faqat shovqin qo‘shadi.`
  const m = rows.value.find(r => r.need && !r.hit)
  if (fp.value) return 'Vue loyihasini “migratsiya qilish” ham shu so‘z bilan aytiladi — skill noto‘g‘ri joyda uyg‘ondi. Qaysi **soha** ekanini yozing: baza, Prisma, sxema.'
  return m ? `O‘tib ketdi: “${m.t.replace(/`/g, '')}”. Foydalanuvchi “migratsiya” demaydi — u **ustun, indeks, model** deydi. Shu so‘zlarni “qachon” qismiga qo‘shing.` : ''
})
// 3D: o‘rtada — skill, chapda — u kerak bo‘lgan so‘rovlar, o‘ngda — kerak emaslari. Ip — skill uyg‘ondi
const slim = isNarrow(), NM = ['ustun', 'indeks', 'telefon', 'qaytarish', 'NOT NULL', 'Vue 2 → 3', 'tugma rangi', 'README', 'tezlik']
const items = computed(() => { const o = [{ id: 'sk', s: 'model', m: 'puzzle', p: [0, 0, 0], z: 1.15, c: 'violet', l: 'prisma-migrate', lc: 'mono', la: 0 }], X = slim ? 2.15 : 3.6
  rows.value.forEach((r, i) => { const L = r.need, k = L ? i : i - 5, n = L ? 5 : 4, x = L ? -X : X, z = (k - (n - 1) / 2) * 1.12, good = r.hit === !!L, c = r.hit ? (L ? 'green' : 'coral') : L ? 'coral' : 'gray'
    o.push({ id: 'r' + i, p: [x, 0, z], z: [slim ? 1.15 : 1.5, r.hit ? .5 : .24, .74], c, o: r.hit || L ? 1 : .6, fade: true, k: 3, l: NM[i], lc: (good ? (r.hit ? 'ok' : '') : 'bad') + ' sm', la: 1 }); if (r.hit) o.push({ id: 'w' + i, s: 'link', p: [x + (L ? 1 : -1) * (slim ? .6 : .78), .3, z], b: [L ? -.55 : .55, .6, z * .12], z: .045, c, g: .3, sh: false, fl: { n: 2, s: .5, c } }) })
  o.push({ id: 'ha', p: [-X, 0, 3.05], z: .01, o: 0, sh: false, l: 'kerak', la: 0 }, { id: 'yo', p: [X, 0, 3.05], z: .01, o: 0, sh: false, l: 'kerak emas', la: 0 }); return o })
watch(text, () => emit('finish'))
</script>
<template>
  <WidgetFrame title="Tavsif qaysi so‘rovlarda “uyg‘onadi”?" intro="`prisma-migrate` skill’i uchun tavsif tanlang yoki o‘zingiz yozing. Chapdagi beshta so‘rovda u kerak, o‘ngdagi to‘rttasida — yo‘q." note="O‘quv modeli so‘zlarni solishtiradi. Haqiqiy agent ma’noga qaraydi, lekin xulosa bir xil: tavsifda yo‘q narsani u bilmaydi. O‘z skill’ingizni `claude -p` bilan haqiqiy so‘rovlarda sinang.">
    <div class="cd-p"><button v-for="d in D" :key="d[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': text === d[1] }" @click="text = d[1]">{{ d[0] }}</button></div>
    <label class="wsk-t"><span>description <small>{{ len }} belgi</small></span><textarea v-model="text" rows="3" spellcheck="false"></textarea></label>
    <Blocks3D :items="items" :h="slim ? 360 : 350" :az="-.2" :el=".6" :floor=".6" :pad="{ x: 28, t: 28, b: 26 }" label="Skill qaysi so‘rovlarda uyg‘onadi" />
    <div class="wtt-g"><div :class="tp === 5 ? 'fine' : 'bad'"><b>{{ tp }}/5</b><span>kerakli so‘rovda topildi</span></div><div :class="fp ? 'bad' : 'fine'"><b>{{ fp }}</b><span>keraksiz joyda uyg‘ondi</span></div></div>
    <div class="wsk"><ul v-for="n in [1, 0]" :key="n"><li v-for="r in rows.filter(x => x.need === n)" :key="r.t" :class="{ fine: r.hit === !!n, bad: r.hit !== !!n }"><Icon :name="r.hit === !!n ? 'check' : 'x'" :size="14" :stroke="3" /><span v-html="fmt(r.t)"></span><em>{{ r.hit ? 'chaqirildi' : 'jim' }}</em></li></ul></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(say)"></p>
  </WidgetFrame>
</template>
