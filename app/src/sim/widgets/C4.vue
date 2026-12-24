<script setup>
// C4 model: xarita kabi yaqinlashtirish — Context → Container → Component → Code (TaskFlow misolida)
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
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
const ORD = ['context', 'container', 'component', 'code'], lv = ref('context'), sel = ref(null), dir = ref('in')
const L = computed(() => LV[lv.value])
function to(k) { dir.value = ORD.indexOf(k) > ORD.indexOf(lv.value) ? 'in' : 'out'; lv.value = k; sel.value = null; emit('finish') }
const box = id => L.value.b.find(b => b[0] === id), H = 62
function line(e) { const a = box(e[0]), b = box(e[1]), ax = a[4] + a[6] / 2, bx = b[4] + b[6] / 2; if (Math.abs(a[5] - b[5]) < 10) { const r = b[4] > a[4]; return { d: `M${r ? a[4] + a[6] : a[4]} ${a[5] + H / 2}L${r ? b[4] - 3 : b[4] + b[6] + 3} ${b[5] + H / 2}`, x: r ? (a[4] + a[6] + b[4]) / 2 : (b[4] + b[6] + a[4]) / 2, y: a[5] - 6 } } const dn = b[5] > a[5], y1 = dn ? a[5] + H : a[5], y2 = dn ? b[5] - 3 : b[5] + H + 3; return { d: `M${ax} ${y1}L${bx} ${y2}`, x: (ax + bx) / 2, y: (y1 + y2) / 2 + 4 } }
const cur = computed(() => (sel.value ? box(sel.value) : null))
const hit = b => { if (b[8]) to(b[8]); else { sel.value = b[0]; emit('finish') } }
</script>
<template>
  <WidgetFrame title="C4: arxitekturani xaritadek yaqinlashtirish" intro="Shahar xaritasi, mahalla xaritasi, bino rejasi — bitta joy, uch xil savol. Ko‘k qutini bosib, ichiga kiring." note="Amalda **Context** va **Container** yetadi. Component — faqat murakkab servis uchun, Code — chizilmaydi.">
    <div class="jn-tabs"><button v-for="k in ORD" :key="k" type="button" :class="{ on: lv === k }" @click="to(k)">{{ LV[k].t }}</button></div>
    <p class="wd-say"><b>{{ L.q }}</b> {{ L.who }}.</p>
    <Transition :name="'c4-' + dir" mode="out-in">
      <pre v-if="lv === 'code'" key="code" class="c4-code"><code>{{ L.code }}</code></pre>
      <svg v-else :key="lv" :viewBox="`0 0 445 ${L.h || 326}`" class="c4" role="group" :aria-label="L.t">
        <g v-for="(e, i) in L.e" :key="i"><path :d="line(e).d" class="c4-l" /><text v-if="e[2]" :x="line(e).x" :y="line(e).y" text-anchor="middle" class="c4-e">{{ e[2] }}</text></g>
        <g v-for="b in L.b" :key="b[0]" class="c4-b" :class="[b[7], { zin: b[8], on: sel === b[0] }]" role="button" tabindex="0" :aria-label="b[1]" @click="hit(b)" @keydown.enter="hit(b)"><rect :x="b[4]" :y="b[5]" :width="b[6]" :height="H" :rx="b[7] === 'p' ? 28 : 11" /><text :x="b[4] + b[6] / 2" :y="b[5] + 27" text-anchor="middle" class="c4-t">{{ b[1] }}</text><text :x="b[4] + b[6] / 2" :y="b[5] + 44" text-anchor="middle" class="c4-s">{{ b[2] }}</text><text v-if="b[8]" :x="b[4] + b[6] - 13" :y="b[5] + 17" text-anchor="middle" class="c4-p">+</text></g>
      </svg>
    </Transition>
    <p class="wd-hint" aria-live="polite"><template v-if="cur"><b>{{ cur[1] }}.</b> {{ cur[3] }}</template><template v-else-if="lv !== 'code'"><Icon name="target" :size="13" /> Qutini bosing: ko‘k — ichkariga kiradi, qolgani — izoh beradi.</template><template v-else>Bu daraja — 3-darajadagi “Tasks” qutisining ichi.</template></p>
  </WidgetFrame>
</template>
