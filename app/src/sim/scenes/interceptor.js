// Interceptor: handler atrofidagi piyoz qavatlari
const layers = [
  { id: 't', l: 'TimingInterceptor', s: 'vaqt o‘lchaydi', c: 'blue', m: 'clock', d: '' },
  { id: 'w', l: 'WrapInterceptor', s: '{ data } ga o‘raydi', c: 'violet', m: 'box', d: '' },
  { id: 'c', l: 'CacheInterceptor', s: 'GET javoblari', c: 'amber', m: 'zap', d: '' },
  { id: 'h', l: 'Handler', s: 'tasks.findAll()', c: 'teal', m: 'cog', d: '' },
]
export default {
  kind: 'stack', title: 'Interceptor: handler’ning atrofida', layers, intro: 'Interceptor **ikki marta** ishlaydi: so‘rov ichkariga kirayotganda va javob tashqariga chiqayotganda. Orasida — `next.handle()`.',
  watch: ['Javob qatlamlardan qaysi tartibda chiqadi?', '`next.handle()` chaqirilmasa nima bo‘ladi?'],
  variants: [
    { id: 'ok', label: 'Odatdagi', steps: [
      { t: 'Ichkariga', on: ['t', 'w', 'c'], d: 'Har biri o‘zining “oldin” qismini bajaradi: `t0 = performance.now()`, keshni qarash.', go: [['top', 't', 'blue', 'GET /tasks'], ['t', 'w', 'blue', 'GET /tasks'], ['w', 'c', 'blue', 'GET /tasks']] },
      { t: 'next.handle()', on: 'h', d: 'Endigina handler ishladi. U keshni, vaqtni, o‘rashni **bilmaydi** — oddiy massiv qaytaradi.', go: [['c', 'h', 'teal', 'findAll()']] },
      { t: 'Tashqariga, teskari tartibda', on: ['c', 'w', 't'], d: 'Kesh saqladi, `map` natijani o‘radi, `tap` esa vaqtni yozdi. RxJS operatorlari — shu yo‘ldagi bekatlar.', go: [['h', 'c', 'green', '[ … ]'], ['c', 'w', 'green', '[ … ]'], ['w', 't', 'green', '{ data: [ … ] }'], ['t', 'top', 'green', '12 ms']] },
    ], end: { t: 'Handler toza qoldi', d: 'Log, o‘rash, kesh o‘nta controller’da takrorlanmaydi — bitta klass va `@UseInterceptors`.' } },
    { id: 'hit', label: 'Keshda bor', steps: [
      { t: 'Kesh topdi', on: 'c', d: '`return of(cached)` — `next.handle()` **chaqirilmadi**.', go: [['top', 't', 'blue', 'GET /tasks'], ['t', 'c', 'blue', 'GET /tasks']], x: { c: 'ok', h: 'off' } },
      { t: 'Handler uxlab yotibdi', on: ['w', 't'], d: 'Javob shu yerdan qaytdi, baza ham bezovta bo‘lmadi. Tashqi qatlamlar farqini sezmadi.', go: [['c', 't', 'green', 'keshdan · 1 ms']] },
    ], end: { t: 'Ehtiyot bo‘ling', d: 'Kesh kaliti foydalanuvchini hisobga olsin. Aks holda Alining ro‘yxati Valiga ko‘rinadi.' } },
    { id: 'err', label: 'Timeout', bad: true, steps: [
      { t: 'Handler javob bermayapti', on: 'h', d: 'Tashqi xizmat 30 soniya jim. Foydalanuvchi ham kutib o‘tiribdi.', go: [['top', 'h', 'blue', 'GET /report']], x: { h: 'bad' } },
      { t: 'timeout(5000)', on: 't', d: '5 soniyada `TimeoutError`. `catchError` uni `408` ga aylantiradi — tushunarli xato, osilib qolish emas.', go: [['h', 't', 'coral', 'TimeoutError'], ['t', 'top', 'coral', '408']], ask: { q: '408 qaytdi. Handler ichidagi so‘rov ham to‘xtadimi?', o: ['Ha, RxJS bekor qiladi', 'Yo‘q: u fonda davom etadi, `AbortSignal` bermagan bo‘lsangiz', 'Jarayon yiqiladi'], a: 1, w: '`timeout` faqat **kutishni** to‘xtatadi. Ishning o‘zini to‘xtatish uchun signalni pastgacha uzatish kerak.' } },
    ], end: { t: 'Xato ham shu yo‘ldan chiqadi', d: 'Interceptor uni ko‘radi, o‘zgartiradi yoki o‘tkazib yuboradi. Oxirgi bekat — exception filter.' } },
  ],
}
