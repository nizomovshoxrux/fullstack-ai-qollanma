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
  title: 'Sxemadan tipli obyektgacha', nodes, kinds, intro: 'Structured output javob **shaklini** kafolatlaydi: kalitlar, turlar, enum. **Mazmunini** emas. Qaysi tekshiruv qayerda ekanini kuzating.', watch: ['`min(3)` cheklovini kim tekshiradi?', '`stop_reason` nega JSON’dan oldin?'],
  variants: [
    { id: 'ok', label: 'Tayyor obyekt', steps: [
      { t: 'SDK sxemani tayyorlaydi', d: 'API bilmaydigan cheklovlarni (`minLength`, `minimum`) olib, maydon izohiga yozib qo‘yadi. Har obyektga `additionalProperties: false`.', m: [{ f: 'z', t: 's', k: 's', l: 'TaskDraft' }, { f: 's', t: 'g', k: 's', l: 'JSON Schema', p: [['title', '`string` — kamida 3 belgi'], ['priority', '`"low" | "normal" | "high"`'], ['due', '`string | null`']] }] },
      { t: 'Grammatika', d: 'Sxema grammatikaga aylanadi (24 soat keshda). Model `"urgent"` deb **yoza olmaydi**: bu token taqiqlangan.', m: [{ f: 'g', t: 't', k: 'j', l: '{"title":"Hisobot","priority":"high"…}' }] },
      { t: 'Tekshir va aylantir', d: 'Avval `stop_reason`, keyin `JSON.parse` va Zod — olib tashlangan cheklovlar shu yerda.', mark: { p: 'ok' }, m: [{ f: 't', t: 'p', k: 'j', l: 'end_turn' }, { f: 'p', t: 'o', k: 'ok', l: 'TaskDraft' }] },
    ], end: { t: 'Regex bilan JSON qidirish tugadi', d: '“Faqat JSON qaytar, boshqa hech narsa yozma” degan iltimoslar kerak emas.' } },
    { id: 'cut', label: 'Uzilgan yoki rad', bad: true, steps: [
      { t: 'max_tokens yetmadi', d: 'JSON o‘rtasida uzildi: `{"title":"Hiso`. `JSON.parse` yiqiladi — sababini esa `stop_reason` aytadi.', mark: { t: 'bad' }, m: [{ f: 'g', t: 't', k: 'no', l: '{"title":"Hiso' }, { f: 't', t: 'p', k: 'no', l: 'max_tokens' }] },
      { t: 'Model rad etdi', d: '`stop_reason: "refusal"`: xavfsizlik matni sxemadan **ustun** turadi, JSON bo‘lmasligi mumkin.', m: [{ f: 'g', t: 't', k: 'no', l: 'refusal' }, { f: 't', t: 'p', k: 'no', l: 'refusal' }] },
    ], end: { t: 'Tartib muhim', d: 'Avval `stop_reason`. `max_tokens` bo‘lsa — oshirib qayta, `refusal` bo‘lsa — foydalanuvchiga tushunarli xabar.' } },
    { id: 'val', label: 'Shakli to‘g‘ri, o‘zi noto‘g‘ri', bad: true, steps: [
      { t: 'Sana o‘tmishda', d: '`due: "2024-01-05"`. Turi to‘g‘ri, shakli to‘g‘ri — **ma’nosi** yo‘q. Grammatika buni bilmaydi.', m: [{ f: 'g', t: 't', k: 'j', l: '"due":"2024-01-05"' }, { f: 't', t: 'p', k: 'j', l: 'end_turn' }] },
      { t: 'Bir marta qayta so‘rash', d: 'Zod’dagi `refine` ushladi. Xato matnini modelga qaytaramiz: “sana o‘tmishda bo‘lmasin”. Ko‘pincha ikkinchi urinishda tuzaladi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 'g', k: 'no', l: 'due o‘tmishda' }, { f: 'g', t: 't', k: 'j', l: '"due":"2027-01-05"' }, { f: 't', t: 'o', via: ['p'], k: 'ok', l: 'o‘tdi' }], ask: { q: 'Ikkinchi marta ham xato bo‘lsa?', o: ['Beshinchisigacha urinish', 'To‘xtash: muammo promptda yoki ma’lumotda. Odamga ko‘rsatish', 'Xatoni e’tiborsiz qoldirish'], a: 1, w: 'Tsikl muammoni tuzatmaydi, faqat pul sarflaydi. Shunday holatlarni eval to‘plamiga qo‘shing.' } },
    ], end: { t: 'Uch qatlam', d: 'Grammatika — shakl, Zod — cheklov, sizning kodingiz — ma’no (“bu loyiha bormi?”).' } },
  ],
}
