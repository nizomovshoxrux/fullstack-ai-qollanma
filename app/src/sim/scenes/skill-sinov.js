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
  title: 'Skill foyda beryaptimi — isbotlang', nodes, kinds, intro: 'Skill yozdingiz, “yaxshi chiqdi shekilli”. Ikki narsani tekshiring: **kerak paytda** ochilyaptimi va ochilganda natija **haqiqatan yaxshiroqmi**.', watch: ['Skill’siz natija nega kerak?', 'Qaysi muammo izohida, qaysisi matnida?'],
  variants: [
    { id: 'ok', label: 'Baholash', steps: [
      { t: 'Avval holatlar', d: 'Skill yozishdan **oldin** 3–5 ta haqiqiy vazifa tayyorlang. Yana 3 ta aloqasi yo‘q so‘rov: ularda skill ochilmasligi kerak.', m: [{ f: 'h', t: 'b', k: 'q', l: '8 ta holat' }, { f: 'h', t: 's', k: 'q', l: '8 ta holat' }] },
      { t: 'Ikkita toza sessiya', d: 'Har birini yangi suhbatda sinang, oldingisi aralashmasin. Bir marta skill bilan, bir marta usiz (`skillOverrides: "off"`).', m: [{ f: 'b', t: 'r', k: 'a', l: '3 / 5 · 40k token' }, { f: 's', t: 'r', k: 'a', l: '5 / 5 · 46k token' }] },
      { t: 'Arziydimi?', d: 'Skill bilan ikkita ko‘p to‘g‘ri natija, 15 foiz ko‘p token. Bazani o‘zgartirishdek xavfli ishda albatta arziydi.', mark: { s: 'ok' }, m: [{ f: 'r', t: 'f', k: 'ok', l: 'qoldiramiz' }] },
    ], end: { t: 'Eng ko‘p uchraydigan natija', d: 'Ko‘pincha esa shunday chiqadi: “skill’siz ham hammasi to‘g‘ri”. Unda skill kerak emas, faqat joy egallaydi.' } },
    { id: 'desc', label: 'Uyg‘onmayapti', bad: true, steps: [
      { t: 'Tavsif noaniq', d: 'Izohi: “Baza bilan yordam beradi”. Beshta vazifadan ikkitasida ochildi: agent izohga qarab hal qiladi, matnini **ko‘rmaydi**.', mark: { s: 'bad' }, m: [{ f: 'h', t: 's', k: 'q', l: '8 ta holat' }, { f: 's', t: 'r', k: 'no', l: '2 / 5 yuklandi' }] },
      { t: 'Tavsifni tuzatish', d: 'Izoh tuzatildi: “Ustun qo‘shish, nomini almashtirish yoki `migrate dev` xatosida ishlat”. Odam **aytadigan** so‘zlar bilan.', m: [{ f: 'f', t: 's', k: 'e', l: 'yangi tavsif' }, { f: 'h', t: 's', k: 'q', l: 'qayta' }, { f: 's', t: 'r', k: 'a', l: '5 / 5 yuklandi' }], ask: { q: 'Endi aloqasi yo‘q so‘rovlarda ham ochilyapti. Nima qilasiz?', o: ['Hech narsa, zarari yo‘q', 'Tavsifga qachon **kerak emasligini** ham yozish', 'Skill’ni ikkiga nusxalash'], a: 1, w: 'Keraksiz ochilish ham zarar: token ketadi va agent chalg‘iydi.' } },
    ], end: { t: 'Tavsif — skill’ning yarmi', d: 'Ochilmagan skill yo‘q bilan teng. Avval izohini, keyin matnini yaxshilang.' } },
  ],
}
