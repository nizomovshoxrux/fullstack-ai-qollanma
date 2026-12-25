import { push, set, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Havola va nusxa: nega bitta o‘zgarish ikki joyda ko‘rinadi', file: 'nusxa.js',
  intro: 'Son va matn o‘zgaruvchining o‘zida turadi. Obyekt va massiv esa xotiraning alohida joyida turadi, o‘zgaruvchida faqat uning **manzili** (havola, inglizcha reference) bo‘ladi.\n**Shundan chiqadigan xato:** obyektni “nusxaladim” deb o‘ylaysiz, aslida ikkinchi o‘zgaruvchiga o‘sha manzilni berasiz. Birini o‘zgartirsangiz, ikkalasida ham o‘zgaradi.',
  watch: ['`const b = a` yozilganda xotirada nechta obyekt bo‘ladi?', '`{ ...a }` ichidagi massivni ham nusxalaydimi?', '`structuredClone` nimasi bilan farq qiladi?'],
  code: `const a = { name: 'Ali', tags: ['vue'] }

const b = a
b.name = 'Vali'

const c = { ...a }
c.name = 'Gani'
c.tags.push('ts')

const d = structuredClone(a)
d.tags.push('node')

console.log(a.name, a.tags)`,
  panels: [
    { id: 'v', label: 'O‘zgaruvchilar', hint: 'faqat havola', c: 'blue' },
    { id: 'h', label: 'Heap: haqiqiy obyektlar', c: 'violet' },
  ],
  steps: [
    { line: 1, t: 'Obyekt yaratildi', d: 'Xotirada ikki narsa paydo bo‘ldi: obyekt va uning ichidagi `tags` massivi. `a` o‘zgaruvchisida esa faqat obyektning **manzili** turibdi.', ops: [push('h', 'o1', '#1 { name: "Ali", tags: → #2 }'), push('h', 't2', '#2 [ "vue" ]', 'teal'), push('v', 'a', 'a → #1')] },
    { line: 3, t: 'b = a', d: '`b = a` yangi obyekt **yaratmadi**. Faqat manzil nusxalandi: `a` ham, `b` ham bitta obyektni ko‘rsatyapti.', ops: [push('v', 'b', 'b → #1')] },
    { line: 4, t: 'b.name = ...', d: '`b` orqali ismni o‘zgartirdik. Obyekt bitta bo‘lgani uchun `a.name` ham “Vali” bo‘lib qoldi.', ops: [set('o1', '#1 { name: "Vali", tags: → #2 }')], ask: { q: 'Hozir a.name nima?', o: ['"Ali"', '"Vali"'], a: 1, w: '`a` va `b` — bitta obyektning ikki nomi. Funksiyaga obyekt berganingizda ham shunday: funksiya uni o‘zgartirsa, tashqarida ham o‘zgaradi.' } },
    { line: 6, t: 'Spread: yuzaki nusxa', d: '`{ ...a }` (spread) yangi obyekt yaratadi. Lekin u faqat **birinchi qavatni** nusxalaydi: ichidagi `tags` massivining o‘zi emas, manzili ko‘chdi. Bunday nusxa **yuzaki** deyiladi.', ops: [push('h', 'o3', '#3 { name: "Vali", tags: → #2 }', 'amber'), push('v', 'c', 'c → #3', 'amber')] },
    { line: 7, t: 'c.name o‘zgardi', d: '`c.name` ni o‘zgartirdik. Bu maydon yangi obyektga tegishli, shuning uchun `a` o‘zgarmadi.', ops: [set('o3', '#3 { name: "Gani", tags: → #2 }', 'amber')] },
    { line: 8, t: 'c.tags.push("ts")', d: '`c.tags` ga element qo‘shdik — va u `a.tags` da ham paydo bo‘ldi. Sababi: massiv ikkalasida bitta. Nusxalashdagi eng ko‘p uchraydigan xato shu.', ops: [set('t2', '#2 [ "vue", "ts" ]', 'coral')] },
    { line: 10, t: 'structuredClone: to‘liq nusxa', d: '`structuredClone(a)` hamma qavatni nusxalaydi: obyekt ham, ichidagi massiv ham yangi. Bu **to‘liq** (chuqur) nusxa.', ops: [push('h', 'o4', '#4 { name: "Vali", tags: → #5 }', 'green'), push('h', 't5', '#5 [ "vue", "ts" ]', 'green'), push('v', 'd', 'd → #4', 'green')] },
    { line: 11, t: 'd.tags.push("node")', d: 'Endi `d.tags` ga qo‘shilgan element faqat `d` da ko‘rinadi, `a` ga tegmadi.', ops: [set('t5', '#5 [ "vue", "ts", "node" ]', 'green')] },
    { line: 13, t: 'Natija', d: 'Natija: `a.name` ni `b` orqali, `a.tags` ni `c` orqali o‘zgartirib qo‘ydik. Faqat `d` butunlay alohida.', ops: [log("Vali [ 'vue', 'ts' ]")] },
  ],
  end: { t: 'Uch usul, uch xil natija', d: '`=` — obyekt bitta, unga ikkinchi nom berildi. `{ ...x }` va `[...x]` — yangi obyekt, lekin ichidagilar umumiy. `structuredClone(x)` — hammasi yangi (faqat funksiyalarni nusxalay olmaydi).\n**Vue’da:** ota komponentdan kelgan `props` ni o‘zgartirmang — u otadagi **o‘sha** obyekt.' },
}
