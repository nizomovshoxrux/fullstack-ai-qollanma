// API kontrakti: bitta sxemadan hamma narsa
const nodes = {
  z: { label: 'Zod sxema', sub: 'CreateTaskSchema', icon: 'braces', x: 8, y: 50, mx: 50, my: 8, c: 'blue' },
  v: { label: 'Validatsiya', sub: '400 / 422', icon: 'shield', x: 42, y: 10, mx: 20, my: 30, c: 'green' },
  t: { label: 'TS tiplari', sub: 'z.infer', icon: 'type', x: 44, y: 50, mx: 78, my: 30, c: 'violet' },
  o: { label: 'OpenAPI', sub: 'hujjat', icon: 'book', x: 42, y: 90, mx: 50, my: 54, c: 'amber' },
  f: { label: 'Frontend', sub: 'mijoz tiplari', icon: 'browser', x: 90, y: 30, mx: 22, my: 82, c: 'cyan' },
  c: { label: 'CI', sub: 'oasdiff', icon: 'scales', x: 90, y: 86, mx: 78, my: 82, c: 'coral' },
}
const kinds = { g: ['Hosil bo‘ladi', 'blue'], ok: ['Mos', 'green'], no: ['Ajralib ketdi', 'coral'], h: ['Qo‘lda', 'gray'] }
export default {
  title: 'Bitta qoida yozing, qolgani o‘zi yasalsin', nodes, kinds, intro: '“Sarlavha — 200 belgigacha matn” degan qoida to‘rt joyda kerak: serverdagi tekshiruvda, TypeScript tiplarida, API hujjatida va saytda. Savol: uni to‘rt marta yozasizmi yoki **bir marta** yozib, qolganini undan yasaysizmi?', watch: ['Yangi maydon qo‘shilsa, nechta faylni o‘zgartirish kerak?', 'Saytni buzadigan o‘zgarishni kim ushlaydi?'],
  variants: [
    { id: 'one', label: 'Bitta manba', steps: [
      { t: 'Sxemadan tekshiruv va tip', d: 'Qoida bitta Zod sxemasida yozilgan. Dastur ishlayotganda u kelgan ma’lumotni tekshiradi, kod yozayotganda undan TypeScript tipi olinadi.', m: [{ f: 'z', t: 'v', k: 'g', l: 'parse()' }, { f: 'z', t: 't', k: 'g', l: 'z.infer' }] },
      { t: 'Sxemadan hujjat', d: 'API hujjati (OpenAPI) ham shu sxemadan yasaladi. U eskirib qolmaydi, chunki kodning o‘zidan chiqadi.', m: [{ f: 'z', t: 'o', k: 'g', l: 'toJSONSchema' }] },
      { t: 'Hujjatdan mijoz', d: 'Hujjatdan sayt uchun tiplar yasaladi. Server maydon nomini o‘zgartirsa, sayt kodi **yig‘ilmaydi** va xato darhol bilinadi.', m: [{ f: 'o', t: 'f', k: 'g', l: 'paths, schemas' }] },
      { t: 'CI solishtiradi', d: 'Kod yuborilganda server eski va yangi hujjatni solishtiradi: “`dueDate` o‘chirildi, bu saytni buzadi”. O‘zgarish qabul qilinmaydi.', mark: { c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'ok', l: 'oasdiff' }] },
    ], end: { t: 'Bir joyda o‘zgaradi', d: 'Yangi maydon — bitta qator. Qolgan to‘rttasi o‘zi yangilanadi.' } },
    { id: 'four', label: 'To‘rt joyda', bad: true, steps: [
      { t: 'Hammasi qo‘lda yozilgan', d: 'Boshqa jamoa hammasini qo‘lda yozgan: tekshiruv, tip, hujjat, sayt. Birinchi kun hammasi bir xil.', m: [{ f: 'z', t: 't', k: 'h', l: 'nusxa' }, { f: 'z', t: 'o', k: 'h', l: 'nusxa' }, { f: 'z', t: 'f', via: ['t'], k: 'h', l: 'nusxa' }] },
      { t: 'Uch oydan keyin', d: 'Uch oydan keyin server 1–5 ni qabul qiladi, hujjatda 1–3 deb yozilgan, sayt esa `"high"` yuboradi. Birinchi so‘rovgacha hech kim xatoni sezmaydi.', mark: { o: 'bad', f: 'bad' }, m: [{ f: 'f', t: 'v', k: 'no', l: 'priority: "high"' }, { f: 'v', t: 'f', k: 'no', l: '400' }], ask: { q: 'Bu muammoni kod review ushlaydimi?', o: ['Ha, doim', 'Kamdan-kam: o‘zgargan faylda boshqa uchtasi ko‘rinmaydi', 'Testlar yetarli'], a: 1, w: 'Kodni ko‘rayotgan odam faqat o‘zgargan faylni ko‘radi, qolgan uchtasi esiga kelmaydi. Buni asbob eslab tursin.' } },
    ], end: { t: 'Eng xavflisi — eski hujjat', d: 'Hujjat yo‘q bo‘lsa, odamlar so‘raydi. Noto‘g‘ri bo‘lsa, unga ishonib xato qiladi.' } },
  ],
}
