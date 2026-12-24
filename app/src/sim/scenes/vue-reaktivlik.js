import { push, pop, move, set, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Vue reaktivligi: o‘zgarish qanday ekranga yetadi', file: 'reaktiv.js',
  intro: 'Vue sizning kodingizni “kuzatadi”: `ref` o‘qilganda **kim o‘qiganini** eslab qoladi, o‘zgarganda esa faqat o‘shalarni qayta ishga tushiradi. Lekin darhol emas — o‘zgarishlar **navbatga** yig‘iladi. Ikki marta `count.value++` qilsak, render necha marta ishlaydi?',
  watch: ['`computed` qachon hisoblanadi — darholmi?', 'Ikki o‘zgarish → nechta render?', '`nextTick` nega kerak?'],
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
    { line: 3, t: 'ref yaratildi', d: '`ref` — ichida qiymat va “kuzatuvchilar ro‘yxati” (dep) bo‘lgan obyekt. Hozircha hech kim o‘qimagan.', ops: [push('val', 'c', 'count = 1')] },
    { line: 4, t: 'computed — dangasa', d: 'Funksiya **hali bajarilmadi**! `computed` faqat kimdir `double.value` ni o‘qiganda hisoblanadi.', ops: [push('val', 'd', 'double = ? (hisoblanmagan)', 'gray')] },
    { line: [6, 8], t: 'watchEffect birinchi marta', d: 'Effekt birinchi marta darhol ishlaydi. Ishlash paytida Vue “hozirgi effekt — shu” deb belgilab qo‘yadi, shuning uchun o‘qilgan hamma narsani bilib oladi.', ops: [push('run', 'eff', 'effekt: render')] },
    { line: 7, t: 'O‘qish = obuna', d: '`double.value` o‘qildi → `computed` hisoblandi → u `count.value` ni o‘qidi. Ikkala bog‘liqlik eslab qolindi. Vue templatelarida ham aynan shu bo‘ladi: templatega nima yozsangiz, shunga obuna bo‘ladi.', ops: [push('run', 'cd', 'computed: double'), push('dep', 'd1', 'count → double'), set('d', 'double = 2', 'blue'), pop('run'), push('dep', 'd2', 'double → render'), log('render: 2'), pop('run')] },
    { line: 10, t: 'Birinchi o‘zgarish', d: '`count` 2 bo‘ldi. Vue kuzatuvchilarga xabar beradi: `double` endi **eskirgan** (dirty) deb belgilanadi, render esa darhol emas — navbatga qo‘yiladi.', ops: [set('c', 'count = 2'), set('d', 'double = eskirgan ✱', 'amber'), push('q', 'eff', 'render')] },
    { line: 11, t: 'Ikkinchi o‘zgarish', d: '`count` 3 bo‘ldi. Render navbatda **allaqachon bor** — ikkinchi marta qo‘shilmaydi. Ming marta o‘zgartirsangiz ham bitta render.', ops: [set('c', 'count = 3')], ask: { q: 'Hozir DOM’da nima yozilgan — 2, 4 yoki 6?', o: ['2', '4', '6'], a: 0, w: 'Render hali ishlamadi! DOM’ni shu yerda o‘qisangiz eski qiymatni ko‘rasiz. Yangisini kutish uchun `await nextTick()`.' } },
    { line: 12, t: 'Sinxron kod tugadi', d: 'Endi microtask navbati ishlaydi (event loop simulyatsiyasini eslang).', ops: [log('sinxron tugadi')] },
    { line: [6, 8], t: 'Navbat bo‘shatildi', d: 'Render ishlaydi, `double` eskirgani uchun **qayta hisoblanadi**: 3 × 2 = 6. Vue faqat o‘zgargan DOM tugunini yangilaydi.', ops: [move('eff', 'run'), set('d', 'double = 6', 'blue'), log('render: 6'), pop('run')] },
  ],
  end: { t: 'Ikki o‘zgarish — bitta render', d: 'Vue: **1)** o‘qishni kuzatadi, **2)** o‘zgarishni belgilaydi, **3)** ishni navbatga yig‘adi, **4)** faqat kerakligini qayta hisoblaydi. Shuning uchun `computed` metoddan tez (kesh), `nextTick` esa yangilangan DOM’ni kutish uchun kerak.' },
}
