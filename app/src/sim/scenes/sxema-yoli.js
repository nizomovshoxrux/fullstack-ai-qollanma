// Structured output: sxemadan tipli obyektgacha
const nodes = {
  z: { label: 'Zod sxema', sub: 'sizning kodingiz', icon: 'braces', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  s: { label: 'SDK', sub: 'moslashtiradi', icon: 'cog', x: 30, y: 18, mx: 76, my: 24, c: 'teal' },
  g: { label: 'Claude', sub: 'grammatika bilan', icon: 'sparkle', x: 62, y: 18, mx: 26, my: 44, c: 'violet' },
  t: { label: 'Matn', sub: 'JSON satr', icon: 'file', x: 90, y: 50, mx: 78, my: 62, c: 'amber' },
  p: { label: 'Tekshiruv', sub: 'stop_reason + Zod', icon: 'shield', x: 54, y: 90, mx: 24, my: 80, c: 'green' },
  o: { label: 'Tipli obyekt', sub: 'parsed_output', icon: 'box', x: 14, y: 94, mx: 74, my: 94, c: 'green' },
}
const kinds = { s: ['Sxema', 'blue'], j: ['JSON', 'amber'], ok: ['Tayyor', 'green'], no: ['Yaroqsiz', 'coral'] }
export default {
  title: 'Modeldan tayyor obyekt olish yo‘li', nodes, kinds, intro: 'Kod o‘qiy olishi uchun modeldan javobni aniq **shaklda** (sxema) so‘raysiz: qaysi maydonlar bor, har biri qanday turda. API shu shaklni kafolatlaydi, lekin **ichidagi ma’no** to‘g‘riligini emas. Har tekshiruv qayerda bo‘lishini kuzating.', watch: ['“Kamida 3 belgi” shartini kim tekshiradi?', 'Nega avval `stop_reason` qaraladi, keyin JSON?'],
  variants: [
    { id: 'ok', label: 'Tayyor obyekt', steps: [
      { t: 'SDK sxemani tayyorlaydi', d: 'Siz shaklni Zod bilan yozasiz. Kutubxona uni API tushunadigan ko‘rinishga o‘giradi. API tekshira olmaydigan shartlar (“kamida 3 belgi”) maydon izohiga yozib qo‘yiladi.', m: [{ f: 'z', t: 's', k: 's', l: 'TaskDraft' }, { f: 's', t: 'g', k: 's', l: 'JSON Schema', p: [['title', '`string` — kamida 3 belgi'], ['priority', '`"low" | "normal" | "high"`'], ['due', '`string | null`']] }] },
      { t: 'Grammatika', d: 'Endi model faqat ruxsat etilgan belgilarni yoza oladi. Ro‘yxatda `"urgent"` yo‘q bo‘lsa, uni **yoza olmaydi**.', m: [{ f: 'g', t: 't', k: 'j', l: '{"title":"Hisobot","priority":"high"…}' }] },
      { t: 'Tekshir va aylantir', d: 'Kod avval javob to‘liq tugaganini (`stop_reason`), keyin JSON’ni, oxirida Zod bilan qolgan shartlarni tekshiradi.', mark: { p: 'ok' }, m: [{ f: 't', t: 'p', k: 'j', l: 'end_turn' }, { f: 'p', t: 'o', k: 'ok', l: 'TaskDraft' }] },
    ], end: { t: 'Regex bilan JSON qidirish tugadi', d: '“Faqat JSON qaytar, boshqa hech narsa yozma” deb iltimos qilish va matndan JSON qidirish endi kerak emas.' } },
    { id: 'cut', label: 'Uzilgan yoki rad', bad: true, steps: [
      { t: 'max_tokens yetmadi', d: 'Joy yetmadi, JSON yarmida uzildi: `{"title":"Hiso`. Uni o‘qib bo‘lmaydi, sababini `stop_reason` aytadi.', mark: { t: 'bad' }, m: [{ f: 'g', t: 't', k: 'no', l: '{"title":"Hiso' }, { f: 't', t: 'p', k: 'no', l: 'max_tokens' }] },
      { t: 'Model rad etdi', d: 'Model xavfsizlik sababli rad etdi (`refusal`). Bunda javob siz so‘ragan shaklda bo‘lmasligi mumkin.', m: [{ f: 'g', t: 't', k: 'no', l: 'refusal' }, { f: 't', t: 'p', k: 'no', l: 'refusal' }] },
    ], end: { t: 'Tartib muhim', d: 'Shuning uchun avval `stop_reason`. `max_tokens` bo‘lsa — chegarani oshirib qayta so‘raysiz, `refusal` bo‘lsa — odamga tushunarli xabar.' } },
    { id: 'val', label: 'Shakli to‘g‘ri, o‘zi noto‘g‘ri', bad: true, steps: [
      { t: 'Sana o‘tmishda', d: '`due: "2024-01-05"`. Bu haqiqatan sana, shakli to‘g‘ri. Lekin o‘tib ketgan — **ma’nosi** noto‘g‘ri. API buni bilmaydi.', m: [{ f: 'g', t: 't', k: 'j', l: '"due":"2024-01-05"' }, { f: 't', t: 'p', k: 'j', l: 'end_turn' }] },
      { t: 'Bir marta qayta so‘rash', d: 'Zod’dagi qo‘shimcha shart ushladi. Xatoni modelga aytamiz: “sana o‘tmishda bo‘lmasin”. Odatda ikkinchi urinishda tuzatadi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 'g', k: 'no', l: 'due o‘tmishda' }, { f: 'g', t: 't', k: 'j', l: '"due":"2027-01-05"' }, { f: 't', t: 'o', via: ['p'], k: 'ok', l: 'o‘tdi' }], ask: { q: 'Ikkinchi marta ham xato bo‘lsa?', o: ['Beshinchisigacha urinish', 'To‘xtash: muammo promptda yoki ma’lumotda. Odamga ko‘rsatish', 'Xatoni e’tiborsiz qoldirish'], a: 1, w: 'Muammo ko‘rsatmada yoki ma’lumotning o‘zida. Qayta so‘rayverish uni tuzatmaydi, faqat pul ketadi. Bunday misolni testlarga qo‘shib qo‘ying.' } },
    ], end: { t: 'Uch qatlam', d: 'Uch tekshiruv: API — shaklini, Zod — shartlarini, sizning kodingiz — ma’nosini (“bunday loyiha bormi?”).' } },
  ],
}
