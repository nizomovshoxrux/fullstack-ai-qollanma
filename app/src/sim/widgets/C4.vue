<script setup>
// C4 model: xarita kabi yaqinlashtirish — Context → Container → Component → Code (TaskFlow misolida)
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Blocks3D from '../three/Blocks3D.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
// quti: [id, nom, texnologiya/tur, izoh, x, y, w, tur, ichkariga]
const LV = {
  context: {
    t: '1 · Context', who: 'Hamma uchun: mijoz, rahbar, yangi dasturchi', q: 'Tizim kimga xizmat qiladi va nimalarga bog‘liq?',
    b: [['user', 'Jamoa a’zosi', 'odam', 'Vazifalarni yaratadi, holatini kuzatadi, AI’dan xulosa so‘raydi.', 40, 20, 150, 'p'], ['admin', 'Tashkilot egasi', 'odam', 'A’zolar va to‘lovni boshqaradi.', 250, 20, 150, 'p'], ['tf', 'TaskFlow', 'bizning tizim', 'Loyiha va vazifalarni boshqarish. Ichini ko‘rish uchun bosing.', 130, 130, 180, 's', 'container'], ['mail', 'Email xizmati', 'tashqi', 'Bildirishnoma xatlari. Ishlamasa — xat kechikadi, tizim ishlaydi.', 20, 250, 125, 'e'], ['ai', 'Claude API', 'tashqi', 'Xulosa va savol-javob. Ishlamasa — tugma o‘chadi.', 158, 250, 125, 'e'], ['pay', 'To‘lov tizimi', 'tashqi', 'Obuna to‘lovi. Natija webhook orqali keladi.', 296, 250, 125, 'e']],
    e: [['user', 'tf', 'ishlatadi'], ['admin', 'tf', 'boshqaradi'], ['tf', 'mail', 'SMTP/API'], ['tf', 'ai', 'HTTPS'], ['tf', 'pay', 'HTTPS']],
  },
  container: {
    t: '2 · Container', who: 'Dasturchilar va DevOps uchun', q: 'Alohida ishga tushadigan qismlar qaysilar va ular qanday gaplashadi?',
    b: [['web', 'Web ilova', 'Nuxt 4, SSR', 'Sahifalarni chizadi. Brauzer va Node’da ishlaydi.', 20, 26, 125, 'c'], ['api', 'API', 'NestJS', 'Biznes qoidalar, ruxsatlar. Ichini ko‘rish uchun bosing.', 160, 26, 125, 'c', 'component'], ['wk', 'Worker', 'Node.js, BullMQ', 'Email, embedding, hisobot: sekin ishlar fonda.', 300, 26, 125, 'c'], ['db', 'Baza', 'PostgreSQL', 'Yagona haqiqat manbai: jadvallar, pgvector, outbox. Tenant ajratish — RLS.', 8, 170, 100, 'd'], ['s3', 'Fayllar', 'S3 API', 'Biriktirilgan fayllar. Brauzer presigned URL bilan to‘g‘ridan-to‘g‘ri yuklaydi.', 118, 170, 100, 'd'], ['rd', 'Redis', 'kesh, navbat', 'Yo‘qolsa — sekinlashadi, ma’lumot yo‘qolmaydi.', 228, 170, 100, 'd'], ['ai', 'Claude API', 'tashqi', 'Faqat worker va API orqali, kalit serverda.', 338, 170, 100, 'e']], h: 250,
    e: [['web', 'api', 'JSON/HTTPS'], ['api', 'wk', 'navbat orqali'], ['api', 'db', 'SQL'], ['api', 's3', ''], ['api', 'rd', ''], ['wk', 'rd', ''], ['wk', 'ai', '']],
  },
  component: {
    t: '3 · Component', who: 'Shu servis ustida ishlaydiganlar uchun', q: 'Bitta container ichida qanday modullar bor va kim kimga murojaat qila oladi?',
    b: [['auth', 'Auth', 'modul', 'Kirish, sessiya, refresh token.', 20, 26, 125, 'c'], ['tasks', 'Tasks', 'modul', 'Vazifa qoidalari: holat o‘tishlari, ruxsat. Ichini ko‘rish uchun bosing.', 160, 26, 125, 'c', 'code'], ['ai', 'AI', 'modul', 'RAG, xulosa, token hisobi. Provayder — port ortida.', 300, 26, 125, 'c'], ['ev', 'Events', 'outbox', '“Vazifa yaratildi” hodisasi shu yerdan chiqadi.', 160, 146, 125, 'c'], ['notif', 'Notifications', 'modul', 'Hodisani tinglaydi, kanal tanlaydi.', 20, 256, 125, 'c'], ['idx', 'Search index', 'modul', 'Hodisani tinglaydi, embeddingni yangilaydi.', 300, 256, 125, 'c']],
    e: [['tasks', 'auth', 'kim so‘rayapti?'], ['tasks', 'ev', 'hodisa'], ['ev', 'notif', ''], ['ev', 'idx', ''], ['ai', 'idx', 'qidiradi']],
  },
  code: { t: '4 · Code', who: 'Hech kim uchun chizilmaydi', q: 'Kodning o‘zi — eng aniq diagramma. Kerak bo‘lsa, IDE chizib beradi.', code: `class Task {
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
const P3 = b => [(b[4] + b[6] / 2 - 222) / 52, 0, (b[5] - 140) / 46]
const items = computed(() => { if (lv.value === 'code') return []; const o = [], k = lv.value
  L.value.b.forEach(b => { const [x, , z] = P3(b), on = sel.value === b[0], c = b[8] ? 'blue' : KC[b[7]], w = Math.max(1.5, b[6] / 58); o.push({ id: `${k}-${b[0]}`, p: [x, 0, z], z: [w, .16, 1.35], c, o: b[7] === 'e' ? .5 : 1, g: on || b[8] ? .22 : 0, pick: true, fade: true }, { id: `${k}m${b[0]}`, s: 'model', m: M[b[0]] || 'box', p: [x, .16 + (b[8] ? .06 : 0), z], z: b[8] ? .72 : .56, c, pick: true, l: b[1], ls: b[2], lc: b[8] || on ? 'on' : '', la: 0, lz: 1.35 }) })
  L.value.e.forEach((e, i) => { const a = P3(box(e[0])), b = P3(box(e[1])), d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = [(b[0] - a[0]) / d, (b[2] - a[2]) / d], off = Math.min(.95, d * .3); o.push({ id: `${k}l${i}`, s: 'link', p: [a[0] + u[0] * off, .1, a[2] + u[1] * off], b: [b[0] - u[0] * off, .1, b[2] - u[1] * off], z: .03, c: 'blue', g: .4, sh: false, fl: { n: 2, s: .32, c: 'cyan' }, ...(e[2] ? { l: e[2], lc: 'sm nh', la: 1 } : {}) }) }); return o })
const pick = id => { const b = L.value.b.find(q => id === `${lv.value}-${q[0]}` || id === `${lv.value}m${q[0]}`); if (b) hit(b) }
const cur = computed(() => (sel.value ? box(sel.value) : null))
const hit = b => { if (b[8]) to(b[8]); else { sel.value = b[0]; emit('finish') } }
</script>
<template>
  <WidgetFrame title="C4: arxitekturani xaritadek yaqinlashtirish" intro="Shahar xaritasi, mahalla xaritasi, bino rejasi — bitta joy, uch xil savol. Ko‘k qutini bosib, ichiga kiring." note="Amalda **Context** va **Container** yetadi. Component — faqat murakkab servis uchun, Code — chizilmaydi.">
    <div class="jn-tabs"><button v-for="k in ORD" :key="k" type="button" :class="{ on: lv === k }" @click="to(k)">{{ LV[k].t }}</button></div>
    <p class="wd-say"><b>{{ L.q }}</b> {{ L.who }}.</p>
    <pre v-if="lv === 'code'" class="c4-code"><code>{{ L.code }}</code></pre>
    <template v-else>
      <Blocks3D :items="items" :h="430" :az="-.3" :el=".66" :floor=".8" :pad="{ x: 20, t: 18, b: 44 }" :label="L.t" @pick="pick" />
      <div class="cd-p"><button v-for="b in L.b" :key="b[0]" type="button" class="btn btn-sm" :class="{ 'btn-soft': sel === b[0] || b[8] }" @click="hit(b)">{{ b[1] }}<Icon v-if="b[8]" name="expand" :size="12" /></button></div>
    </template>
    <p class="wd-hint" aria-live="polite"><template v-if="cur"><b>{{ cur[1] }}.</b> {{ cur[3] }}</template><template v-else-if="lv !== 'code'"><Icon name="target" :size="13" /> Qutini bosing: ko‘k — ichkariga kiradi, qolgani — izoh beradi.</template><template v-else>Bu daraja — 3-darajadagi “Tasks” qutisining ichi.</template></p>
  </WidgetFrame>
</template>
