import { push, set, log } from '../trace.js'
export default {
  kind: 'trace', title: 'Havola va nusxa: nega bitta o‘zgarish ikki joyda ko‘rinadi', file: 'nusxa.js',
  intro: 'Obyekt va massivlar xotirada (**heap**) yashaydi, o‘zgaruvchida esa faqat **havola** turadi. Vue’da “massivni o‘zgartirdim, nega eski nusxam ham o‘zgardi?” degan xatoning sababi shu.',
  watch: ['`const b = a` da nechta obyekt bor?', 'Spread (`{ ...a }`) ichki massivni nusxalaydimi?', '`structuredClone` nimasi bilan farq qiladi?'],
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
    { line: 1, t: 'Obyekt yaratildi', d: 'Xotirada ikki narsa: obyekt va uning ichidagi massiv. `a` da esa faqat obyekt **manzili**.', ops: [push('h', 'o1', '#1 { name: "Ali", tags: → #2 }'), push('h', 't2', '#2 [ "vue" ]', 'teal'), push('v', 'a', 'a → #1')] },
    { line: 3, t: 'b = a', d: 'Yangi obyekt **yaratilmadi** — manzil nusxalandi. `a` va `b` bitta obyektga qaraydi.', ops: [push('v', 'b', 'b → #1')] },
    { line: 4, t: 'b.name = ...', d: '`b` orqali o‘zgartirdik, lekin o‘zgargan narsa — #1. `a` ham endi “Vali”.', ops: [set('o1', '#1 { name: "Vali", tags: → #2 }')], ask: { q: 'Hozir a.name nima?', o: ['"Ali"', '"Vali"'], a: 1, w: '`a` va `b` bitta obyekt. Funksiyaga obyekt uzatganingizda ham xuddi shu bo‘ladi.' } },
    { line: 6, t: 'Spread: yuzaki nusxa', d: '`{ ...a }` yangi obyekt yaratadi, lekin faqat **birinchi qavat**. Ichki `tags` massivi nusxalanmadi — faqat havolasi ko‘chdi.', ops: [push('h', 'o3', '#3 { name: "Vali", tags: → #2 }', 'amber'), push('v', 'c', 'c → #3', 'amber')] },
    { line: 7, t: 'c.name o‘zgardi', d: 'Bu qavat alohida — `a` ga ta’sir qilmadi.', ops: [set('o3', '#3 { name: "Gani", tags: → #2 }', 'amber')] },
    { line: 8, t: 'c.tags.push("ts")', d: '#2 massivi — umumiy! `c` ga qo‘shdik, lekin `a.tags` da ham paydo bo‘ldi. Eng ko‘p uchraydigan nusxalash xatosi.', ops: [set('t2', '#2 [ "vue", "ts" ]', 'coral')] },
    { line: 10, t: 'structuredClone: to‘liq nusxa', d: 'Hamma qavatlar nusxalanadi: yangi obyekt va yangi massiv.', ops: [push('h', 'o4', '#4 { name: "Vali", tags: → #5 }', 'green'), push('h', 't5', '#5 [ "vue", "ts" ]', 'green'), push('v', 'd', 'd → #4', 'green')] },
    { line: 11, t: 'd.tags.push("node")', d: 'Faqat #5 o‘zgardi. `a` tegilmadi.', ops: [set('t5', '#5 [ "vue", "ts", "node" ]', 'green')] },
    { line: 13, t: 'Natija', d: '`a.name` ni `b` o‘zgartirdi, `a.tags` ga `c` qo‘shdi.', ops: [log("Vali [ 'vue', 'ts' ]")] },
  ],
  end: { t: 'Uchta daraja', d: '`=` — havola nusxasi (bitta obyekt), `{...x}` / `[...x]` — yuzaki nusxa (birinchi qavat), `structuredClone` — to‘liq nusxa (funksiyalarsiz). Vue’da props’ni o‘zgartirmang: ular ota komponentdagi **o‘sha** obyekt.' },
}
