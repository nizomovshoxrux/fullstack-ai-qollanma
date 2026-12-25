import { push, pop, move, set, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Vue reaktivligi: o‘zgarish qanday ekranga yetadi', file: 'reaktiv.js',
  intro: '**Reaktivlik** — ma’lumot o‘zgarsa, ekran o‘zi yangilanishi. Buning uchun qiymat `ref()` ichiga solinadi: Vue uni kim **o‘qiganini** eslab qoladi va o‘zgarganda faqat o‘shalarni qayta ishga tushiradi.\n**Savol:** `count.value++` ikki marta yozilsa, ekran necha marta yangilanadi?',
  watch: ['`computed` qachon hisoblanadi — yaratilgandami yoki o‘qilgandami?', 'Ikki marta o‘zgartirilsa, ekran necha marta chiziladi?', '`nextTick` nima uchun kerak?'],
  code: `import { ref, computed, watchEffect } from 'vue'

const count = ref(1)
const double = computed(() => count.value * 2)

watchEffect(() => {
  console.log('render:', double.value)
})

count.value++
count.value++
console.log('sinxron tugadi')`,
  panels: [
    { id: 'val', label: 'Qiymatlar', c: 'blue' },
    { id: 'dep', label: 'Kim kimni kuzatadi', hint: 'dep → effekt', c: 'violet' },
    { id: 'run', label: 'Hozir bajarilmoqda', type: 'stack', c: 'teal' },
    { id: 'q', label: 'Yangilash navbati', hint: 'microtask', c: 'amber' },
  ],
  steps: [
    { line: 3, t: 'ref yaratildi', d: '`ref(1)` — ichida qiymat va “kim o‘qigan” degan ro‘yxat bor obyekt. Hozircha ro‘yxat bo‘sh.', ops: [push('val', 'c', 'count = 1')] },
    { line: 4, t: 'computed — dangasa', d: '`computed` — boshqa qiymatdan hisoblanadigan qiymat. Uning funksiyasi **hali bajarilmadi**: kimdir `double.value` ni o‘qigandagina hisoblanadi.', ops: [push('val', 'd', 'double = ? (hisoblanmagan)', 'gray')] },
    { line: [6, 8], t: 'watchEffect birinchi marta', d: '`watchEffect` ichidagi funksiya darhol bir marta ishlaydi. Shu paytda Vue uni kuzatib turadi va u nimalarni o‘qiganini yozib oladi.', ops: [push('run', 'eff', 'effekt: render')] },
    { line: 7, t: 'O‘qish = obuna', d: 'Funksiya `double.value` ni o‘qidi. `double` hisoblandi va u `count.value` ni o‘qidi. Ikkala bog‘liqlik yozib olindi. Shablonda ham xuddi shunday: nimani yozsangiz, o‘shanga “obuna” bo‘ladi.', ops: [push('run', 'cd', 'computed: double'), push('dep', 'd1', 'count → double'), set('d', 'double = 2', 'blue'), pop('run'), push('dep', 'd2', 'double → render'), log('render: 2'), pop('run')] },
    { line: 10, t: 'Birinchi o‘zgarish', d: '`count` 2 bo‘ldi. Vue `double` ni **eskirgan** deb belgiladi, ekranni yangilashni esa darhol emas, navbatga qo‘ydi.', ops: [set('c', 'count = 2'), set('d', 'double = eskirgan ✱', 'amber'), push('q', 'eff', 'render')] },
    { line: 11, t: 'Ikkinchi o‘zgarish', d: '`count` 3 bo‘ldi. Yangilash navbatda **allaqachon bor**, ikkinchi marta qo‘shilmaydi. Ming marta o‘zgartirsangiz ham bitta yangilash bo‘ladi.', ops: [set('c', 'count = 3')], ask: { q: 'Hozir ekranda qaysi son yozilgan: 2, 4 yoki 6?', o: ['2', '4', '6'], a: 0, w: 'Yangilash hali bajarilgani yo‘q, shuning uchun ekranda eski qiymat — 2. Yangisini kutish uchun `await nextTick()` yoziladi.' } },
    { line: 12, t: 'Sinxron kod tugadi', d: 'Yozilgan kod tugadi. Endi navbatdagi ishlar bajariladi.', ops: [log('sinxron tugadi')] },
    { line: [6, 8], t: 'Navbat bo‘shatildi', d: 'Navbat ishladi: `double` eskirgani uchun **qayta hisoblandi**: 3 × 2 = 6. Sahifada faqat shu son almashtirildi.', ops: [move('eff', 'run'), set('d', 'double = 6', 'blue'), log('render: 6'), pop('run')] },
  ],
  end: { t: 'Ikki marta o‘zgardi, bir marta chizildi', d: 'Vue o‘qishni kuzatadi, o‘zgarganini belgilaydi, ishlarni navbatga yig‘adi va faqat keraklisini qayta hisoblaydi. `computed` natijasini saqlab turgani uchun oddiy funksiyadan tejamli.' },
}
