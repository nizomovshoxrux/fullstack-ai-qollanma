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
  title: 'Bitta sxema — to‘rt natija', nodes, kinds, intro: 'Kontrakt to‘rt joyda kerak: tekshiruv kodi, tiplar, hujjat, frontend. Savol — ular **bitta manbadan** chiqadimi yoki alohida-alohida yoziladimi.', watch: ['Maydon qo‘shilganda nechta faylga tegiladi?', 'Buzuvchi o‘zgarishni kim ushlaydi?'],
  variants: [
    { id: 'one', label: 'Bitta manba', steps: [
      { t: 'Sxemadan tekshiruv va tip', d: 'Ish vaqtida `StandardSchemaValidationPipe` tekshiradi, yozish vaqtida `z.infer` tip beradi. Qo‘lda takror yo‘q.', m: [{ f: 'z', t: 'v', k: 'g', l: 'parse()' }, { f: 'z', t: 't', k: 'g', l: 'z.infer' }] },
      { t: 'Sxemadan hujjat', d: '`@nestjs/swagger` shu sxemani OpenAPI’ga aylantiradi. Hujjat eskirishi mumkin emas — u kodning o‘zi.', m: [{ f: 'z', t: 'o', k: 'g', l: 'toJSONSchema' }] },
      { t: 'Hujjatdan mijoz', d: '`openapi-typescript` frontend uchun tiplar yaratadi. Backend maydonni o‘zgartirsa, frontend **kompilyatsiyada** yiqiladi.', m: [{ f: 'o', t: 'f', k: 'g', l: 'paths, schemas' }] },
      { t: 'CI solishtiradi', d: 'Eski va yangi OpenAPI: “`dueDate` o‘chirildi — buzuvchi o‘zgarish”. Merge to‘xtadi.', mark: { c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'ok', l: 'oasdiff' }] },
    ], end: { t: 'Bir joyda o‘zgaradi', d: 'Maydon qo‘shish — bitta qator. Qolgan to‘rttasi build bilan yangilanadi.' } },
    { id: 'four', label: 'To‘rt joyda', bad: true, steps: [
      { t: 'Hammasi qo‘lda yozilgan', d: 'DTO klassi, interfeys, Swagger izohi, frontend tipi. Birinchi kun hammasi bir xil.', m: [{ f: 'z', t: 't', k: 'h', l: 'nusxa' }, { f: 'z', t: 'o', k: 'h', l: 'nusxa' }, { f: 'z', t: 'f', via: ['t'], k: 'h', l: 'nusxa' }] },
      { t: 'Uch oydan keyin', d: 'Kod `priority: 1–5` ni qabul qiladi, hujjatda `1–3`, frontend’da esa `"high" | "low"`. Hech qayerda xato yo‘q — birinchi so‘rovgacha.', mark: { o: 'bad', f: 'bad' }, m: [{ f: 'f', t: 'v', k: 'no', l: 'priority: "high"' }, { f: 'v', t: 'f', k: 'no', l: '400' }], ask: { q: 'Bu muammoni kod review ushlaydimi?', o: ['Ha, doim', 'Kamdan-kam: o‘zgargan faylda boshqa uchtasi ko‘rinmaydi', 'Testlar yetarli'], a: 1, w: 'Odam ko‘rmagan narsani eslay olmaydi. Mashina eslasin.' } },
    ], end: { t: 'Eng xavflisi — eski hujjat', d: 'Yo‘q hujjatga ishonishmaydi, noto‘g‘risiga esa ishonishadi.' } },
  ],
}
