<script setup>
// Bir xil ko‘rinish, ikki xil HTML: klaviatura, ekran o‘quvchi va daraxt nimani ko‘radi
import { ref, computed, watch, nextTick } from 'vue'
import WidgetFrame from './WidgetFrame.vue'
import Icon from '../../components/Icon.vue'
import { fmt } from '../player.js'
const emit = defineEmits(['finish'])
const P = [
  { id: 'nav', bad: '<div class="menu">', good: '<nav aria-label="Asosiy">', t: 'Menyu', w: '`<div>` — ma’nosiz quti, `<nav>` esa “bu — menyu” degani. Endi ekran o‘quvchidan foydalanadigan odam menyuga bitta tugma bilan o‘tadi yoki uni o‘tkazib yuboradi. `aria-label` — menyuning nomi, uni ekran o‘quvchi aytadi.' },
  { id: 'h', bad: '<div class="title">Savatcha</div>', good: '<h1>Savatcha</h1>', t: 'Sarlavha', w: '`<h1>` — sahifaning bosh sarlavhasi. Ekran o‘quvchi hamma sarlavhani ro‘yxat qilib beradi, odam shu ro‘yxatdan kerakli joyga o‘tadi. Harflari katta qilingan `<div>` esa oddiy matn: u ro‘yxatga kirmaydi.' },
  { id: 'img', bad: '<img src="choynak.jpg">', good: '<img src="choynak.jpg" alt="Ko‘k choynak">', t: 'Rasm', w: '`alt` — rasmning o‘rnini bosadigan matn. Uni ekran o‘quvchi o‘qiydi, rasm yuklanmasa, ekranda ham shu matn chiqadi. `alt` bo‘lmasa, o‘quvchi fayl nomini aytadi: “choynak nuqta jpg”. Rasm faqat bezak bo‘lsa, `alt=""` deb bo‘sh qoldiriladi — o‘quvchi uni o‘tkazib yuboradi.' },
  { id: 'lab', bad: '<input placeholder="Telefon">', good: '<label for="tel">Telefon</label>\n<input id="tel" type="tel" autocomplete="tel">', t: 'Maydon', w: '`<label>` — maydonning nomi: bu yerga nima yoziladi. `for="tel"` uni `id="tel"` bo‘lgan maydonga bog‘laydi, shuning uchun nomni bossangiz ham maydon ochiladi. `placeholder` esa maydon ichidagi kulrang namuna: birinchi harfni yozishingiz bilan yo‘qoladi. `type="tel"` telefonda raqamli klaviatura chiqaradi.' },
  { id: 'btn', bad: '<div class="btn" onclick="pay()">To‘lash</div>', good: '<button type="submit">To‘lash</button>', t: 'Tugma', w: '`<button>` ni brauzer tugma deb biladi: unga Tab bilan o‘tiladi, Enter yoki Space bilan bosiladi, ekran o‘quvchi “tugma” deb aytadi. `<div onclick>` faqat sichqoncha bilan ishlaydi — klaviatura uchun u oddiy matn.' },
]
const on = ref(Object.fromEntries(P.map(p => [p.id, false])))
const last = ref(null), good = computed(() => P.filter(p => on.value[p.id]).length)
const tree = computed(() => [
  on.value.nav ? ['navigation', 'Asosiy', 1] : null, ['link', 'Bosh sahifa', on.value.nav ? 2 : 1], ['link', 'Katalog', on.value.nav ? 2 : 1],
  on.value.h ? ['heading 1', 'Savatcha', 1] : ['matn', 'Savatcha', 1, 1],
  on.value.img ? ['image', 'Ko‘k choynak', 1] : ['image', 'choynak.jpg', 1, 1],
  on.value.lab ? ['textbox', 'Telefon', 1] : ['textbox', '(nomsiz)', 1, 1],
  on.value.btn ? ['button', 'To‘lash', 1] : ['matn', 'To‘lash', 1, 1],
].filter(Boolean))
const speech = computed(() => [
  on.value.nav ? 'Asosiy, navigatsiya, ro‘yxat, 2 element' : null, 'havola, Bosh sahifa', 'havola, Katalog',
  on.value.h ? 'sarlavha, 1-daraja, Savatcha' : 'Savatcha', on.value.img ? 'rasm, Ko‘k choynak' : 'rasm, choynak nuqta jpg',
  on.value.lab ? 'Telefon, tahrirlash maydoni, telefon raqami' : 'tahrirlash maydoni, bo‘sh', on.value.btn ? 'tugma, To‘lash' : 'To‘lash'].filter(Boolean))
const stops = computed(() => ['a1', 'a2', 'inp', ...(on.value.btn ? ['btn'] : [])])
const f = ref(-1), log = ref('')
function tab() { f.value = (f.value + 1) % (stops.value.length + 1); emit('finish'); log.value = f.value === stops.value.length ? (on.value.btn ? 'Hamma elementdan o‘tdik.' : '**To‘lash tugmasiga yetib bo‘lmadi.** Klaviatura foydalanuvchisi buyurtma bera olmaydi.') : '' }
function enter() { emit('finish'); const s = stops.value[f.value]; log.value = s === 'btn' ? '**To‘landi!** Enter tugmani bosdi — hech qanday qo‘shimcha kodsiz.' : s === 'inp' ? 'Formani yuborish: ' + (on.value.btn ? 'Enter `submit` tugmasini ishga tushirdi.' : 'formada tugma yo‘q, hech narsa bo‘lmadi.') : s ? 'Havola ochiladi.' : 'Avval Tab bosing.' }
const at = s => stops.value[f.value] === s
function set(id) { on.value = { ...on.value, [id]: !on.value[id] }; last.value = id; f.value = -1; log.value = ''; emit('finish') }
function all(v) { on.value = Object.fromEntries(P.map(p => [p.id, v])); last.value = null; f.value = -1; log.value = ''; emit('finish') }
const spoken = ref(-1); let tm = 0
async function speak() { clearInterval(tm); spoken.value = 0; emit('finish'); await nextTick(); tm = setInterval(() => { if (spoken.value >= speech.value.length - 1) clearInterval(tm); else spoken.value++ }, 750) }
watch(on, () => { clearInterval(tm); spoken.value = -1 })
</script>
<template>
  <WidgetFrame title="Ko‘rinishi bir xil, ishlashi har xil" intro="Quyida — oddiy savatcha sahifasi. Hozir undagi beshta element noto‘g‘ri teg bilan yozilgan. Ko‘zga hammasi joyida, lekin sichqonchasiz yoki ekranga qaramay ishlatib bo‘lmaydi.
**Nima qilasiz:** pastdagi qizil qatorlarni birma-bir bosib, to‘g‘ri tegga almashtiring. Har safar “Tab” va “Ekran o‘quvchi nima deydi” tugmalarini bosib, farqini ko‘ring.
**Ekran o‘quvchi** — sahifani ovoz chiqarib o‘qib beradigan dastur. “Ekran o‘quvchi sahifani shunday ko‘radi” ro‘yxati — brauzer unga beradigan ma’lumot." note="**O‘z saytingizda tekshirish:** sichqonchani qo‘yib, faqat Tab va Enter bilan ishlatib ko‘ring. Keyin ekran o‘quvchini yoqing: macOS’da VoiceOver (⌘F5), Windows’da bepul NVDA. Shu ro‘yxatni Chrome’da DevTools → Elements → Accessibility bo‘limida topasiz.">
    <template #actions><button type="button" class="btn btn-sm" @click="all(good < P.length)">{{ good < P.length ? 'Hammasini tuzatish' : 'Boshidan' }}</button></template>
    <div class="smw">
      <div class="sm-p" aria-hidden="true">
        <div class="sm-m"><span :class="{ foc: at('a1') }">Bosh sahifa</span><span :class="{ foc: at('a2') }">Katalog</span></div>
        <b class="sm-h">Savatcha</b>
        <div class="sm-i"><span class="sm-img"><Icon name="box" :size="26" /></span><span>Ko‘k choynak<small>180 000 so‘m</small></span></div>
        <div class="sm-f"><small v-if="on.lab">Telefon</small><span class="sm-in" :class="{ foc: at('inp') }">{{ on.lab ? '' : 'Telefon' }}</span></div>
        <span class="sm-b" :class="{ foc: at('btn') }">To‘lash</span>
      </div>
      <div class="sm-t"><h5>Ekran o‘quvchi sahifani shunday ko‘radi</h5>
        <TransitionGroup name="kx" tag="ul"><li v-for="(x, i) in tree" :key="x[1] + i" :style="{ paddingLeft: (x[2] - 1) * 18 + 'px' }" :class="{ bad: x[3] }"><code>{{ x[0] }}</code> {{ x[1] }}</li></TransitionGroup>
      </div>
    </div>
    <div class="sm-k">
      <button type="button" class="btn btn-soft btn-sm" @click="tab"><kbd>Tab</kbd> keyingisi</button>
      <button type="button" class="btn btn-soft btn-sm" @click="enter"><kbd>Enter</kbd> bosish</button>
      <button type="button" class="btn btn-soft btn-sm" @click="speak"><Icon name="play" :size="14" /> Ekran o‘quvchi nima deydi</button>
      <span class="sm-l" v-html="fmt(log)"></span>
    </div>
    <ol v-if="spoken >= 0" class="sm-s"><li v-for="(s, i) in speech.slice(0, spoken + 1)" :key="i">“{{ s }}”</li></ol>
    <div class="sm-c">
      <button v-for="p in P" :key="p.id" type="button" :class="{ ok: on[p.id] }" @click="set(p.id)"><i><Icon :name="on[p.id] ? 'check' : 'x'" :size="13" /></i><b>{{ p.t }}</b><code>{{ on[p.id] ? p.good : p.bad }}</code></button>
    </div>
    <p class="wd-say" v-html="fmt(last ? P.find(p => p.id === last).w : good === P.length ? 'Beshala element ham to‘g‘ri teg bilan yozildi. JavaScript yozilmadi: klaviatura va ekran o‘quvchini brauzerning o‘zi ta’minladi.' : 'Yuqoridagi kod qatorini bosing: qizil — noto‘g‘ri teg, yashil — to‘g‘ri teg. Shu yerda nima o‘zgargani tushuntiriladi.')"></p>
  </WidgetFrame>
</template>
