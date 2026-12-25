<script setup>
// Bitta keng jadval va normallashgan sxema: bir xil to‘rt amal, ikki xil oqibat
import { ref, computed } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const flat = ref(true), op = ref(null)
const OPS = {
  phone: ['Malika telefonini almashtirdi', 'pencil'], del: ['3-vazifa o‘chirildi', 'x'], add: ['Yangi loyiha — hali vazifasiz', 'box'], tag: ['“ui” tegi “frontend” bo‘ldi', 'sliders'],
}
const FLAT = [{ id: 1, t: 'Login sahifasi', p: 'Sayt', o: 'Malika', tel: '90 111-11-11', l: 'ui, auth' }, { id: 2, t: 'CI sozlash', p: 'Sayt', o: 'Malika', tel: '90 111-11-11', l: 'build' }, { id: 3, t: 'Push xabarlar', p: 'Ilova', o: 'Bekzod', tel: '93 222-22-22', l: 'ui' }]
// natija: qatorlar + belgilangan kataklar { 'id.ustun': 'is-chg' | 'is-bad' }
const F = computed(() => {
  const r = FLAT.map(x => ({ ...x })), m = {}, o = op.value
  if (o === 'phone') { r[0].tel = '99 777-77-77'; m['1.tel'] = 'is-chg'; m['2.tel'] = 'is-bad' }
  if (o === 'del') r.splice(2, 1)
  if (o === 'add') { r.push({ id: null, t: null, p: 'Bot', o: 'Aziz', tel: '97 333-33-33', l: null }); m['null.id'] = m['null.t'] = m['null.l'] = 'is-bad'; m['null.p'] = 'is-chg' }
  if (o === 'tag') { r[0].l = 'frontend, auth'; r[1].l = 'bfrontendld'; r[2].l = 'frontend'; m['1.l'] = m['3.l'] = 'is-chg'; m['2.l'] = 'is-bad' }
  return { r, m }
})
const N3 = computed(() => {
  const o = op.value, m = {}, users = [[7, 'Malika', '90 111-11-11'], [8, 'Bekzod', '93 222-22-22'], [9, 'Aziz', '97 333-33-33']], projects = [[41, 'Sayt', 7], [42, 'Ilova', 8]], tasks = [[1, 'Login sahifasi', 41], [2, 'CI sozlash', 41], [3, 'Push xabarlar', 42]], labels = [[1, 'ui'], [2, 'auth'], [3, 'build']], tl = [[1, 1], [1, 2], [2, 3], [3, 1]]
  if (o === 'phone') { users[0][2] = '99 777-77-77'; m['users.7.2'] = 'is-chg' }
  if (o === 'del') { tasks.splice(2, 1); tl.splice(3, 1) }
  if (o === 'add') { projects.push([43, 'Bot', 9]); m['projects.43.0'] = m['projects.43.1'] = m['projects.43.2'] = 'is-chg' }
  if (o === 'tag') { labels[0][1] = 'frontend'; m['labels.1.1'] = 'is-chg' }
  return { m, T: [['users', ['id', 'name', 'phone'], users], ['projects', ['id', 'name', 'owner_id'], projects], ['tasks', ['id', 'title', 'project_id'], tasks], ['labels', ['id', 'name'], labels], ['task_labels', ['task_id', 'label_id'], tl]] }
})
const SAY = {
  phone: ['Dastur bitta qatorda telefonni o‘zgartirdi, ikkinchisini unutdi. Endi Malikaning **ikkita** telefoni bor va qaysi biri to‘g‘ri ekani noma’lum.', 'Telefon faqat `users` jadvalida yozilgan: **bitta** joy o‘zgardi. Vazifalar ham, loyihalar ham uni shu yerdan oladi.'],
  del: ['Vazifa o‘chirildi va u bilan birga **Ilova loyihasi hamda Bekzodning telefoni** ham yo‘qoldi: ular faqat shu qatorda yozilgan edi.', 'Faqat vazifa o‘chdi. Loyiha ham, Bekzod ham o‘z jadvalida joyida turibdi.'],
  add: ['Yangi loyihada hali vazifa yo‘q, lekin jadval har qatorda vazifa bo‘lishini kutadi. Bo‘sh joylar (`NULL`) bilan yozmoqchi bo‘ldik, baza rad etdi: `id` bo‘sh bo‘lishi mumkin emas.', '`projects` jadvaliga bitta qator qo‘shildi, tamom. Vazifa bo‘lishi shart emas.'],
  tag: ['Teglar bitta katakda vergul bilan yozilgan. `ui` ni `frontend` ga almashtirdik va `build` ham buzildi: b**ui**ld ichida ham “ui” bor. Baza uchun bu shunchaki matn, teglar ro‘yxati emas.', '`labels` jadvalida bitta nom o‘zgardi. Vazifalar tegni raqami bilan biladi, ularga tegish shart emas.'],
}
const run = k => { op.value = op.value === k ? null : k; emit('finish') }
const C = [['id', 'id'], ['t', 'vazifa'], ['p', 'loyiha'], ['o', 'egasi'], ['tel', 'egasi_tel'], ['l', 'teglar']]
</script>
<template>
  <WidgetFrame title="Bitta keng jadvalmi yoki bir nechta kichikmi?" intro="Bir xil ma’lumot ikki xil saqlangan: hammasi bitta keng jadvalda yoki har narsa o‘z jadvalida. Bitta amalni ikkalasida ham bajarib ko‘ring: nechta joy o‘zgaradi va nima buziladi?">
    <div class="jn-tabs"><button type="button" :class="{ on: flat }" @click="flat = true">Hammasi bitta jadvalda</button><button type="button" :class="{ on: !flat }" @click="flat = false">Normallashgan (3NF)</button></div>
    <div class="cd-p"><button v-for="(o, k) in OPS" :key="k" type="button" class="btn btn-sm" :class="{ 'btn-soft': op === k }" @click="run(k)"><Icon :name="o[1]" :size="14" /> {{ o[0] }}</button></div>
    <div v-if="flat" class="wnm-w"><table class="wnm"><caption>tasks_flat</caption><thead><tr><th v-for="c in C" :key="c[0]">{{ c[1] }}</th></tr></thead>
      <TransitionGroup tag="tbody" name="sqr"><tr v-for="r in F.r" :key="String(r.id)"><td v-for="c in C" :key="c[0]" :class="F.m[r.id + '.' + c[0]]">{{ r[c[0]] ?? 'NULL' }}</td></tr></TransitionGroup></table></div>
    <div v-else class="wnm-g"><table v-for="[n, cs, rs] in N3.T" :key="n" class="wnm"><caption>{{ n }}</caption><thead><tr><th v-for="c in cs" :key="c" :class="{ fk: /_id$/.test(c) }">{{ c }}</th></tr></thead>
      <TransitionGroup tag="tbody" name="sqr"><tr v-for="r in rs" :key="n === 'task_labels' ? r.join() : r[0]"><td v-for="(x, i) in r" :key="i" :class="N3.m[`${n}.${r[0]}.${i}`]">{{ x }}</td></tr></TransitionGroup></table></div>
    <p class="wd-say" aria-live="polite" v-html="fmt(op ? SAY[op][flat ? 0 : 1] : 'Yuqoridan amalni tanlang. Yashil katak — o‘zgargan joy, qizil — buzilgan joy.')"></p>
    <p class="wd-hint">Normallashtirish narxi — o‘qishda <code>JOIN</code>. Hisobot sekinlashsa, <b>ataylab</b> nusxa saqlash (denormalizatsiya) mumkin, lekin asosiy manba bitta bo‘lib qoladi.</p>
  </WidgetFrame>
</template>
