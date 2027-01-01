<script setup>
// C4 model: xarita kabi yaqinlashtirish — Context → Container → Component → Code (TaskFlow misolida)
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
const emit = defineEmits(['finish'])
// quti: [id, nom, texnologiya/tur, izoh, x, y, w, tur, ichkariga]
const LV = {
  context: {
    t: '1 · Context: butun tizim', who: 'Hammaga tushunarli: mijozga, rahbarga, yangi dasturchiga', q: 'Tizimdan kim foydalanadi va u qaysi boshqa tizimlarga bog‘liq?',
    b: [['user', 'Jamoa a’zosi', 'odam', 'Vazifa yaratadi, holatini kuzatadi, AI’dan xulosa so‘raydi.', 40, 20, 150, 'p'], ['admin', 'Tashkilot egasi', 'odam', 'A’zolar va to‘lovni boshqaradi.', 250, 20, 150, 'p'], ['tf', 'TaskFlow', 'bizning tizim', 'Bizning tizim: loyiha va vazifalar shu yerda. Ichini ko‘rish uchun bosing.', 130, 130, 180, 's', 'container'], ['mail', 'Email xizmati', 'tashqi', 'Xabar xatlarini yuboradi. O‘chsa, xat kechikadi, tizim esa ishlayveradi.', 20, 250, 125, 'e'], ['ai', 'Claude API', 'tashqi', 'Xulosa yozadi va savolga javob beradi. O‘chsa, faqat AI tugmasi ishlamaydi.', 158, 250, 125, 'e'], ['pay', 'To‘lov tizimi', 'tashqi', 'Obuna to‘lovini oladi. To‘lov o‘tganini o‘zi xabar qiladi (webhook).', 296, 250, 125, 'e']],
    e: [['user', 'tf', 'ishlatadi'], ['admin', 'tf', 'boshqaradi'], ['tf', 'mail', 'SMTP/API'], ['tf', 'ai', 'HTTPS'], ['tf', 'pay', 'HTTPS']],
  },
  container: {
    t: '2 · Container: katta qismlar', who: 'Dasturchilar uchun', q: 'Alohida ishga tushadigan qismlar qaysilar va ular qanday gaplashadi?',
    b: [['web', 'Web ilova', 'Nuxt 4, SSR', 'Foydalanuvchi ko‘radigan sahifalar.', 20, 26, 125, 'c'], ['api', 'API', 'NestJS', 'So‘rovlarni qabul qiladi, qoida va ruxsatlarni tekshiradi. Ichini ko‘rish uchun bosing.', 160, 26, 125, 'c', 'component'], ['wk', 'Worker', 'Node.js, BullMQ', 'Sekin ishlarni fonda bajaradi: email, hisobot, AI uchun tayyorgarlik.', 300, 26, 125, 'c'], ['db', 'Baza', 'PostgreSQL', 'Asosiy ma’lumot shu yerda. Har tashkilot faqat o‘zinikini ko‘rishini ham baza nazorat qiladi (RLS).', 8, 170, 100, 'd'], ['s3', 'Fayllar', 'S3 API', 'Yuklangan fayllar. Brauzer vaqtinchalik ruxsatli havola bilan to‘g‘ridan-to‘g‘ri shu yerga yuklaydi.', 118, 170, 100, 'd'], ['rd', 'Redis', 'kesh, navbat', 'Tayyor javoblar va vazifalar navbati. O‘chsa, tizim sekinlashadi, asosiy ma’lumot yo‘qolmaydi.', 228, 170, 100, 'd'], ['ai', 'Claude API', 'tashqi', 'Tashqi AI xizmati. Kaliti faqat serverda turadi, brauzer uni ko‘rmaydi.', 338, 170, 100, 'e']], h: 250,
    e: [['web', 'api', 'JSON/HTTPS'], ['api', 'wk', 'navbat orqali'], ['api', 'db', 'SQL'], ['api', 's3', ''], ['api', 'rd', ''], ['wk', 'rd', ''], ['wk', 'ai', '']],
  },
  component: {
    t: '3 · Component: qismning ichi', who: 'Shu qismni yozadiganlar uchun', q: 'API ichida qanday bo‘limlar bor va qaysi biri qaysisini chaqiradi?',
    b: [['auth', 'Auth', 'modul', 'Tizimga kirish va kim kirganini tekshirish.', 20, 26, 125, 'c'], ['tasks', 'Tasks', 'modul', 'Vazifa qoidalari: kim yopa oladi, qaysi holatdan qaysisiga o‘tadi. Ichini ko‘rish uchun bosing.', 160, 26, 125, 'c', 'code'], ['ai', 'AI', 'modul', 'Hujjatlardan qidirish, xulosa yozish, xarajat hisobi. AI kompaniyasini almashtirish oson bo‘lsin deb alohida qilingan.', 300, 26, 125, 'c'], ['ev', 'Events', 'outbox', '“Vazifa yaratildi” kabi xabarlar shu yerdan tarqaladi.', 160, 146, 125, 'c'], ['notif', 'Notifications', 'modul', 'Xabarni eshitadi va foydalanuvchiga yuboradi: saytda yoki emailda.', 20, 256, 125, 'c'], ['idx', 'Search index', 'modul', 'Xabarni eshitadi va qidiruv ma’lumotini yangilaydi.', 300, 256, 125, 'c']],
    e: [['tasks', 'auth', 'kim so‘rayapti?'], ['tasks', 'ev', 'hodisa'], ['ev', 'notif', ''], ['ev', 'idx', ''], ['ai', 'idx', 'qidiradi']],
  },
  code: { t: '4 · Code: kod', who: 'Bu daraja chizilmaydi', q: 'Kodning o‘zi eng aniq tasvir, rasm tez eskiradi.', code: `class Task {
  private constructor(readonly id: string, private status: Status) {}

  complete(by: Member) {
    if (!by.can('task:complete', this)) throw new Forbidden()
    if (this.status === 'done') return []          // idempotent
    this.status = 'done'
    return [new TaskCompleted(this.id, by.id)]     // outbox’ga
  }
}` },
}
const ORD = ['context', 'container', 'component', 'code'], lv = ref('context'), sel = ref(null)
const L = computed(() => LV[lv.value])
function to(k) { lv.value = k; sel.value = null; emit('finish') }
const box = id => L.value.b.find(b => b[0] === id)
// 3D xarita: har quti — supacha va ustidagi buyum; ko‘k qutining ichiga kiriladi
const M = { user: 'user', admin: 'user', tf: 'box', mail: 'mail', ai: 'bot', pay: 'key', web: 'browser', api: 'server', wk: 'cog', db: 'database', s3: 'bucket', rd: 'zap', auth: 'lock', tasks: 'list', ev: 'queue', notif: 'chat', idx: 'search' }, KC = { p: 'teal', s: 'blue', e: 'gray', c: 'violet', d: 'amber' }
const P3 = b => [(b[4] + b[6] / 2 - 222) / 36, 0, (b[5] - 140) / 43]
const items = computed(() => { if (lv.value === 'code') return []; const o = [], k = lv.value
  L.value.b.forEach(b => { const [x, , z] = P3(b), on = sel.value === b[0], c = b[8] ? 'blue' : KC[b[7]], w = Math.max(1.5, b[6] / 58); o.push({ id: `${k}-${b[0]}`, p: [x, 0, z], z: [w, .16, 1.35], c, o: b[7] === 'e' ? .5 : 1, g: on || b[8] ? .22 : 0, pick: true, fade: true }, { id: `${k}m${b[0]}`, s: 'model', m: M[b[0]] || 'box', p: [x, .16 + (b[8] ? .06 : 0), z], z: b[8] ? .72 : .56, c, pick: true, l: b[1], ls: b[2], lc: b[8] || on ? 'on' : '', la: b[8] ? 1 : 0, lz: b[8] ? 0 : 1.35 }) })
  L.value.e.forEach((e, i) => { const a = P3(box(e[0])), b = P3(box(e[1])), d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = [(b[0] - a[0]) / d, (b[2] - a[2]) / d], off = Math.min(.95, d * .3); o.push({ id: `${k}l${i}`, s: 'link', p: [a[0] + u[0] * off, .1, a[2] + u[1] * off], b: [b[0] - u[0] * off, .1, b[2] - u[1] * off], z: .03, c: 'blue', g: .4, sh: false, fl: { n: 2, s: .32, c: 'cyan' }, ...(e[2] ? { l: e[2], lc: 'sm nh', la: 1 } : {}) }) }); return o })
const pick = id => { const b = L.value.b.find(q => id === `${lv.value}-${q[0]}` || id === `${lv.value}m${q[0]}`); if (b) hit(b) }
const cur = computed(() => (sel.value ? box(sel.value) : null))
const hit = b => { if (b[8]) to(b[8]); else { sel.value = b[0]; emit('finish') } }
</script>
<template>
  <WidgetFrame title="Tizim xaritasi: uzoqdan yaqinga (C4)" intro="Tizimni bitta rasmga sig‘dirib bo‘lmaydi. **C4** usulida to‘rt xil yaqinlikda chiziladi: butun tizim, uning katta qismlari, bitta qismning ichi va kod. Shahar xaritasi, ko‘cha xaritasi, uy rejasidek. Ko‘k qutini bosib, ichiga kiring." note="Ko‘p loyihaga birinchi ikkitasi yetadi: **Context** (butun tizim) va **Container** (katta qismlar). Uchinchisi faqat murakkab qism uchun, to‘rtinchisi umuman chizilmaydi.">
    <div class="jn-tabs"><button v-for="k in ORD" :key="k" type="button" :class="{ on: lv === k }" @click="to(k)">{{ LV[k].t }}</button></div>
    <p class="wd-say"><b>{{ L.q }}</b> {{ L.who }}.</p>
    <pre v-if="lv === 'code'" class="c4-code"><code>{{ L.code }}</code></pre>
    <template v-else>
      <Blocks3D :items="items" :h="480" :az="-.2" :el=".74" :floor=".8" :pad="{ x: 24, t: 16, b: 40 }" :label="L.t" @pick="pick" />
      <div class="cd-p"><button v-for="b in L.b" :key="b[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': sel === b[0] || b[8] }" @click="hit(b)">{{ b[1] }}<Icon v-if="b[8]" name="expand" :size="12" /></button></div>
    </template>
    <p class="wd-hint" aria-live="polite"><template v-if="cur"><b>{{ cur[1] }}.</b> {{ cur[3] }}</template><template v-else-if="lv !== 'code'"><Icon name="target" :size="13" /> Qutini bosing: ko‘k qutining ichiga kirasiz, qolganlari o‘z vazifasini aytadi.</template><template v-else>Bu — 3-darajadagi “Tasks” qutisining ichidagi kod.</template></p>
  </WidgetFrame>
</template>
