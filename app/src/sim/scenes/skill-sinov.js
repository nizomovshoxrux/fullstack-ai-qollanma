// Skill’ni baholash sikli
const nodes = {
  h: { label: 'Holatlar', sub: 'kerak / kerak emas', icon: 'list', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  b: { label: 'Skill’siz', sub: 'yangi sessiya', icon: 'bot', x: 36, y: 16, mx: 24, my: 34, c: 'gray' },
  s: { label: 'Skill bilan', sub: 'yangi sessiya', icon: 'book', x: 36, y: 86, mx: 78, my: 34, c: 'violet' },
  r: { label: 'Natija', sub: 'o‘tish, token, vaqt', icon: 'scales', x: 68, y: 50, mx: 50, my: 62, c: 'teal' },
  f: { label: 'SKILL.md', sub: 'tavsif yoki matn', icon: 'pencil', x: 94, y: 50, mx: 50, my: 90, c: 'amber' },
}
const kinds = { q: ['Vazifa', 'blue'], a: ['Natija', 'teal'], ok: ['Foyda bor', 'green'], no: ['Foyda yo‘q', 'coral'], e: ['Tuzatish', 'amber'] }
export default {
  title: 'Skill foyda beryaptimi — isbotlang', nodes, kinds, intro: 'Skill yozildi, “yaxshi ko‘rinyapti”. Ikki savolga raqam bilan javob kerak: **to‘g‘ri paytda** yuklanadimi va yuklansa, natija **yaxshiroqmi**.', watch: ['Skill’siz natija nima uchun kerak?', 'Qaysi muammo tavsifda, qaysisi matnda?'],
  variants: [
    { id: 'ok', label: 'Baholash', steps: [
      { t: 'Avval holatlar', d: 'Skill yozishdan **oldin** 3–5 ta haqiqiy vazifa: “shu migratsiyani xavfsiz qil”. Va 3 ta aloqasi yo‘q so‘rov — u jim tursin.', m: [{ f: 'h', t: 'b', k: 'q', l: '8 ta holat' }, { f: 'h', t: 's', k: 'q', l: '8 ta holat' }] },
      { t: 'Ikkita toza sessiya', d: 'Har holat yangi sessiyada: oldingi suhbat aralashmasin. Skill’siz — `skillOverrides: "off"`.', m: [{ f: 'b', t: 'r', k: 'a', l: '3 / 5 · 40k token' }, { f: 's', t: 'r', k: 'a', l: '5 / 5 · 46k token' }] },
      { t: 'Arziydimi?', d: '+2 ta to‘g‘ri natija, +15 % token. Migratsiya uchun — albatta arziydi.', mark: { s: 'ok' }, m: [{ f: 'r', t: 'f', k: 'ok', l: 'qoldiramiz' }] },
    ], end: { t: 'Eng ko‘p uchraydigan natija', d: '“Skill’siz ham 5 / 5”. Unda skill kerak emas: kontekst va e’tibor bekorga ketadi.' } },
    { id: 'desc', label: 'Uyg‘onmayapti', bad: true, steps: [
      { t: 'Tavsif noaniq', d: '`description: "Baza bilan yordam beradi"`. Beshtadan ikkitasida yuklandi — agent tavsifga qarab qaror qiladi, matnni **ko‘rmaydi**.', mark: { s: 'bad' }, m: [{ f: 'h', t: 's', k: 'q', l: '8 ta holat' }, { f: 's', t: 'r', k: 'no', l: '2 / 5 yuklandi' }] },
      { t: 'Tavsifni tuzatish', d: '“Prisma migratsiyasini yaratish yoki tuzatishda ishlat: ustun qo‘shish, nomini almashtirish, `migrate dev` xatolari”. Foydalanuvchi **aytadigan** so‘zlar bilan.', m: [{ f: 'f', t: 's', k: 'e', l: 'yangi tavsif' }, { f: 'h', t: 's', k: 'q', l: 'qayta' }, { f: 's', t: 'r', k: 'a', l: '5 / 5 yuklandi' }], ask: { q: 'Endi aloqasi yo‘q so‘rovlarda ham yuklanyapti. Nima qilasiz?', o: ['Hech narsa, zarari yo‘q', 'Tavsifga qachon **kerak emasligini** ham yozish', 'Skill’ni ikkiga nusxalash'], a: 1, w: 'Ortiqcha yuklanish ham narx: token va chalg‘ituvchi ko‘rsatma.' } },
    ], end: { t: 'Tavsif — skill’ning yarmi', d: 'Yuklanmagan skill yo‘q bilan barobar. Avval tavsifni, keyin matnni sayqallang.' } },
  ],
}
