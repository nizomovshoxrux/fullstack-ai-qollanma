<script setup>
// API o‘zgardi, foydalanuvchining telefonida esa eski ilova: buziladimi?
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const OK = { title: 'Hisobot tayyorlash', due: '24-dekabr', stars: '★★', status: 'jarayonda' }
const A = { yes: 'Ishlayveradi', no: 'Buziladi', dep: 'Mijoz kodiga bog‘liq' }
const C = [
  { t: 'Javobga yangi maydon', d: [[' ', '"id": "t_1",'], [' ', '"title": "Hisobot tayyorlash",'], ['+', '"labels": ["ux"]']], a: 'yes', ui: OK, code: 'task.title', w: 'Eski ilova o‘zi bilmagan maydonga qaramaydi, u uchun hech narsa o‘zgarmadi. API’ni aynan shunday, **qo‘shib** rivojlantiring.' },
  { t: 'Maydon nomi almashdi', d: [[' ', '"title": "Hisobot tayyorlash",'], ['-', '"dueDate": "2026-12-24"'], ['+', '"due_date": "2026-12-24"']], a: 'no', ui: { ...OK, due: 'Invalid Date' }, code: 'new Date(task.dueDate)', w: 'Ilova `task.dueDate` ni qidiradi, u esa endi yo‘q: `undefined`. Yechim: bir muddat ikkala nomni **birga** qaytaring, eskisini hujjatda “eskirgan” deb belgilang, keyin olib tashlang.' },
  { t: 'Maydon turi almashdi', d: [['-', '"priority": 2'], ['+', '"priority": "high"']], a: 'no', ui: { ...OK, stars: '' }, code: '\'★\'.repeat(task.priority)', w: 'Eng yomon turi: xato **chiqmaydi**. Ilova 2 ta yulduzcha chizardi, endi son o‘rniga `"high"` keldi va yulduzchalar shunchaki yo‘qoldi. Buni hech qanday kuzatuv ko‘rmaydi.' },
  { t: 'Yangi status paydo bo‘ldi', d: [['-', '"status": "todo" | "doing" | "done"'], ['+', '"status": … | "blocked"']], a: 'dep', ui: { crash: 'COLORS[task.status] is undefined' }, code: 'COLORS[task.status].bg', w: 'Ilova bunday holatni bilmaydi va u uchun rang topolmadi — ekran oq bo‘lib qoldi. `COLORS[s] ?? COLORS.todo` deb zaxira yozilganida ishlayverardi. Yangi qiymat qo‘shishdan oldin ilovalarni tekshiring.' },
  { t: 'So‘rovda yangi majburiy maydon', d: [[' ', 'POST /api/v1/tasks'], [' ', '{ "title": string,'], ['+', '  "teamId": string }  // majburiy']], a: 'no', ui: { ...OK, toast: 'Saqlanmadi: 422 — teamId kiritilmagan' }, code: 'api.post(\'/tasks\', { title })', w: 'Eski ilova `teamId` ni yubormaydi, server esa usiz qabul qilmaydi: endi **bitta ham** vazifa yaratib bo‘lmaydi. Maydonni ixtiyoriy qiling va serverda odatiy jamoani qo‘ying.' },
  { t: 'So‘rovda ixtiyoriy maydon', d: [[' ', 'POST /api/v1/tasks'], [' ', '{ "title": string,'], ['+', '  "teamId"?: string }']], a: 'yes', ui: { ...OK, toast: 'Saqlandi' }, code: 'api.post(\'/tasks\', { title })', w: 'Yuborilmasa, server odatiy qiymatni qo‘yadi. Eski ilova ham, yangisi ham ishlaydi.' },
  { t: 'Sarlavha chegarasi qisqardi', d: [['-', 'title: z.string().max(200)'], ['+', 'title: z.string().max(100)']], a: 'no', ui: { ...OK, title: 'Dekabr oyi bo‘yicha savdo hisoboti va…', toast: 'Saqlanmadi: 422 — sarlavha uzun' }, code: 'maxlength="200"', w: 'Eski ilova 200 belgigacha yozdiradi, server esa endi 100 dan uzunini rad etadi. Chegarani **kengaytirish** xavfsiz, toraytirish — buzadi. Bazadagi eski uzun sarlavhalarni ham endi tahrirlab bo‘lmaydi.' },
  { t: 'Standart tartib o‘zgardi', d: [[' ', 'GET /api/v1/tasks'], ['-', 'ORDER BY created_at DESC'], ['+', 'ORDER BY updated_at DESC']], a: 'dep', ui: { ...OK, title: 'Eski vazifa (2024)', note: '“Eng yangi” bo‘limida' }, code: 'const newest = tasks[0]', w: 'Maydonlar o‘zgarmagani uchun tekshiruvchi asbob ham hech narsa demaydi. Lekin ilova “birinchisi — eng yangisi” deb o‘ylagan. Odamlar siz **va’da qilmagan** narsaga ham suyanib qoladi.' },
]
const cur = ref(0), ans = ref({}), c = computed(() => C[cur.value]), got = computed(() => ans.value[cur.value]), n = computed(() => Object.keys(ans.value).length), good = computed(() => C.filter((x, i) => ans.value[i] === x.a).length)
function say(k) { if (got.value) return; ans.value = { ...ans.value, [cur.value]: k }; emit('finish') }
const ui = computed(() => (got.value ? c.value.ui : OK))
</script>
<template>
  <WidgetFrame title="API o‘zgardi. Telefondagi eski ilova-chi?" intro="Mobil ilovani foydalanuvchi oylab yangilamaydi. Har o‘zgarishga qarang va ayting: ikki oy oldin o‘rnatilgan ilova ishlayveradimi?">
    <template #actions><span class="ll-pr">{{ good }}/{{ n }} to‘g‘ri</span></template>
    <div class="ll-n"><button v-for="(x, i) in C" :key="i" type="button" :class="{ on: i === cur, ok: ans[i] === x.a, miss: ans[i] && ans[i] !== x.a }" :aria-label="x.t" @click="cur = i"><Icon v-if="ans[i] && i !== cur" :name="ans[i] === x.a ? 'check' : 'x'" :size="13" /><template v-else>{{ i + 1 }}</template></button></div>
    <div class="wao">
      <div class="wao-l"><b>{{ c.t }}</b><pre><span v-for="(l, i) in c.d" :key="i" :class="{ add: l[0] === '+', del: l[0] === '-' }">{{ l[0] }} {{ l[1] }}</span></pre>
        <p class="wd-hint">Eski ilovadagi kod: <code>{{ c.code }}</code></p>
        <div class="cd-p"><button v-for="(t, k) in A" :key="k" type="button" class="btn btn-sm" :class="{ 'wao-ok': got && k === c.a, 'wao-no': got === k && k !== c.a }" :disabled="!!got" @click="say(k)">{{ t }}</button></div></div>
      <div class="wao-p" :class="{ off: !got }"><header>TaskFlow 1.4 <small>2 oy oldin</small></header>
        <div v-if="ui.crash" class="wao-x"><Icon name="bug" :size="22" /><b>Ilova to‘xtadi</b><small>{{ ui.crash }}</small></div>
        <div v-else class="wao-t"><small v-if="ui.note">{{ ui.note }}</small><b>{{ ui.title }}</b><span><em>{{ ui.status }}</em><i>{{ ui.stars || '\u00a0' }}</i></span><span :class="{ bad: ui.due === 'Invalid Date' }">Muddat: {{ ui.due }}</span></div>
        <p v-if="ui.toast" class="wao-s" :class="{ bad: /Saqlanmadi/.test(ui.toast) }">{{ ui.toast }}</p></div>
    </div>
    <p v-if="got" class="wd-say" v-html="fmt((got === c.a ? '**To‘g‘ri.** ' : '**Unchalik emas.** ') + c.w)"></p>
    <div v-if="got && cur < C.length - 1" class="cd-p"><button type="button" class="btn btn-pri btn-sm" @click="cur++">Keyingisi</button></div>
    <p v-if="n === C.length" class="wd-hint">Qoida: <b>qo‘shing, olib tashlamang; yumshating, qattiqlashtirmang</b>. Buzish shart bo‘lsa — yangi versiya va eskisiga muddat.</p>
  </WidgetFrame>
</template>
