// Offset va cursor: orada yangi yozuv qo‘shilsa
const COL = { a: 'teal', b: 'violet' }
export default {
  kind: 'blocks', start: 2, title: 'Offset va cursor: ikkinchi sahifa', cam: { h: 430, az: -.34, el: .66, floor: .7, pad: { x: 30, t: 26, b: 12 } },
  intro: 'Ro‘yxat eng yangisidan boshlanadi, sahifada **4 tadan**. Birinchi sahifani o‘qib bo‘lguningizcha kimdir yangi vazifa qo‘shadi.',
  watch: ['Ikkinchi sahifada takror bormi?', 'Baza nechta qatorni o‘qidi?'],
  variants: [
    { id: 'off', label: 'OFFSET', bad: true, steps: [
      { t: 'Birinchi sahifa', d: '`LIMIT 4 OFFSET 0` — T12, T11, T10, T9.' },
      { t: 'Yangi vazifa qo‘shildi', d: 'T13 tepaga tushdi va **hamma qator bir joyga surildi**.' },
      { t: 'Ikkinchi sahifa: takror', d: '`LIMIT 4 OFFSET 4`: baza boshidan 4 tasini **sanab o‘tkazib yuboradi**. Endi 5-o‘rinda yana T9 turibdi — foydalanuvchi uni ikki marta ko‘rdi.', ask: { q: 'Yozuv qo‘shilish o‘rniga **o‘chirilsa**-chi?', o: ['Hech narsa', 'Bitta qator umuman ko‘rinmay qoladi', 'Xato chiqadi'], a: 1, w: 'Qatorlar tepaga suriladi va chegaradagi bittasi ikki sahifa orasidan “tushib ketadi”.' } },
      { t: '10 000-sahifa', d: '`OFFSET 40000`: baza 40 000 qatorni o‘qib, **tashlab yuboradi**, keyin 4 tasini beradi. Sahifa chuqurlashgani sari sekinlashadi.' },
    ], end: { t: 'Qachon baribir yaxshi', d: 'Admin jadval, kichik ro‘yxat, “5-sahifaga o‘t” kerak bo‘lganda. Bir necha ming qatorgacha farqi sezilmaydi.' } },
    { id: 'cur', label: 'Cursor', steps: [
      { t: 'Birinchi sahifa va xatcho‘p', d: 'O‘sha to‘rttasi. Javobda `nextCursor` ham bor: “oxirgisi **T9** edi” — sanasi va ID’si.' },
      { t: 'Yangi vazifa qo‘shildi', d: 'T13 tepada. Xatcho‘p esa T9 da turibdi: u **o‘ringa** emas, **qatorga** bog‘langan.' },
      { t: 'Ikkinchi sahifa: aniq davomi', d: '`WHERE (created_at, id) < (…, T9)` — T8, T7, T6, T5. Takror ham, tushib qolgani ham yo‘q.' },
      { t: 'Istalgan chuqurlikda tez', d: 'Indeks bo‘yicha to‘g‘ri T9 ga boradi va 4 tasini o‘qiydi. Millioninchi qatorda ham **o‘sha tezlik**.' },
    ], end: { t: 'Lenta va API uchun — cursor', d: 'Kamchiligi: sahifa raqami yo‘q. Saralash kaliti **takrorlanmas** bo‘lsin: `created_at` yolg‘iz yetmaydi, `id` ni ham qo‘shing.' } },
  ],
  draw(i, v) {
    i = Math.max(0, i); const o = [], neu = i >= 1, X = n => -5.6 + n * 1.12, rows = [...(neu ? [13] : []), 12, 11, 10, 9, 8, 7, 6, 5, 4], cur = v === 'cur'
    rows.forEach((n, k) => { const p1 = [12, 11, 10, 9].includes(n), p2 = cur ? [8, 7, 6, 5].includes(n) : k >= 4 && k < 8, on2 = i === 2 && p2, skip = i === 2 && !cur && k < 4, dup = on2 && p1; o.push({ id: 'T' + n, p: [X(k), 0, on2 ? 1.5 : 0], z: [.94, on2 || (i < 2 && p1) ? 1.0 : .5, 1.3], c: n === 13 ? 'amber' : dup ? 'coral' : on2 ? COL.b : p1 && i < 2 ? COL.a : skip ? 'gray' : 'body2', g: dup || (n === 13 && i === 1) ? .35 : 0, o: skip ? .5 : 1, l: 'T' + n, lc: dup ? 'bad' : on2 || (p1 && i < 2) ? 'inv' : 'sm', la: 1, from: n === 13 ? 2 : 0, k: 2.4 }) })
    if (cur) { const k = rows.indexOf(9); o.push({ id: 'cur', s: 'model', m: 'flag', p: [X(k) + .56, 0, -1.35], z: .75, c: 'green', l: 'nextCursor = T9', lc: 'ok', la: 1.1, k: 2.4 }) }
    else o.push({ id: 'cur', s: 'model', m: 'flag', p: [X(4) - .56, 0, -1.35], z: .75, c: 'coral', l: i < 2 ? 'OFFSET 4' : 'OFFSET 4: 5-o‘rin', lc: 'bad', la: 1.1, k: 2.4 })
    if (i === 3) { const n = cur ? 4 : 14; for (let q = 0; q < n; q++) o.push({ id: 'r' + q, s: 'ball', p: [cur ? -1.2 + q * .8 : -5.6 + q * .78, 0, 2.6], z: .26, c: cur ? 'green' : q < 12 ? 'coral' : 'green', g: .2, from: 1, l: q === (cur ? 1 : 5) ? (cur ? '4 qator o‘qildi' : '40 000 qator o‘qilib, tashlandi') : null, lc: cur ? 'ok' : 'bad', la: 1 }) }
    return o
  },
}
