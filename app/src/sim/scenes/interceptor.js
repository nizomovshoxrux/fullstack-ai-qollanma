// Interceptor: handler atrofidagi piyoz qavatlari
const layers = [
  { id: 't', l: 'TimingInterceptor', s: 'vaqt o‘lchaydi', c: 'blue', m: 'clock', d: '' },
  { id: 'w', l: 'WrapInterceptor', s: '{ data } ga o‘raydi', c: 'violet', m: 'box', d: '' },
  { id: 'c', l: 'CacheInterceptor', s: 'GET javoblari', c: 'amber', m: 'zap', d: '' },
  { id: 'h', l: 'Handler', s: 'tasks.findAll()', c: 'teal', m: 'cog', d: '' },
]
export default {
  kind: 'stack', title: 'Interceptor: ishdan oldin va keyin ishlaydigan kod', layers, intro: '**Interceptor** kodingizni o‘rab oladi va **ikki marta** ishlaydi: so‘rov kirayotganda va javob chiqayotganda. O‘rtada `next.handle()` — sizning kodingizni ishga tushiradigan chaqiruv.\nBir nechtasi bo‘lsa, ular ustma-ust turadi, xuddi piyoz qavatlaridek.',
  watch: ['Javob qavatlardan qaysi tartibda chiqadi?', '`next.handle()` chaqirilmasa nima bo‘ladi?'],
  variants: [
    { id: 'ok', label: 'Odatdagi', steps: [
      { t: 'Ichkariga', on: ['t', 'w', 'c'], d: 'So‘rov ichkariga kirmoqda. Har qavat o‘zining “oldin” qismini bajardi: birinchisi vaqtni belgiladi, uchinchisi saqlangan javob bormi deb qaradi.', go: [['top', 't', 'blue', 'GET /tasks'], ['t', 'w', 'blue', 'GET /tasks'], ['w', 'c', 'blue', 'GET /tasks']] },
      { t: 'next.handle()', on: 'h', d: 'Endigina kodingiz ishladi va oddiy ro‘yxat qaytardi. U vaqt o‘lchanayotganini ham, javob o‘ralishini ham **bilmaydi**.', go: [['c', 'h', 'teal', 'findAll()']] },
      { t: 'Tashqariga, teskari tartibda', on: ['c', 'w', 't'], d: 'Javob qavatlardan teskari tartibda chiqdi: biri uni saqlab qo‘ydi, biri `{ data }` ichiga oldi, biri ketgan vaqtni yozdi.', go: [['h', 'c', 'green', '[ … ]'], ['c', 'w', 'green', '[ … ]'], ['w', 't', 'green', '{ data: [ … ] }'], ['t', 'top', 'green', '12 ms']] },
    ], end: { t: 'Handler toza qoldi', d: 'Bu ishlar o‘nta controller’da takrorlanmaydi: bitta klass va `@UseInterceptors` yetadi.' } },
    { id: 'hit', label: 'Keshda bor', steps: [
      { t: 'Kesh topdi', on: 'c', d: 'Bu safar saqlangan javob bor ekan. Interceptor uni qaytardi va `next.handle()` ni **chaqirmadi**.', go: [['top', 't', 'blue', 'GET /tasks'], ['t', 'c', 'blue', 'GET /tasks']], x: { c: 'ok', h: 'off' } },
      { t: 'Handler uxlab yotibdi', on: ['w', 't'], d: 'Kodingiz ishlamadi, bazaga so‘rov ketmadi. Javob 1 ms da tayyor.', go: [['c', 't', 'green', 'keshdan · 1 ms']] },
    ], end: { t: 'Ehtiyot bo‘ling', d: 'Saqlashda **kim** so‘raganini ham hisobga oling. Aks holda Alining ro‘yxati Valiga ko‘rinadi.' } },
    { id: 'err', label: 'Timeout', bad: true, steps: [
      { t: 'Handler javob bermayapti', on: 'h', d: 'Boshqa xizmat 30 soniyadan beri javob bermayapti, foydalanuvchi ham kutib o‘tiribdi.', go: [['top', 'h', 'blue', 'GET /report']], x: { h: 'bad' } },
      { t: 'timeout(5000)', on: 't', d: 'Interceptor 5 soniyadan ortiq kutmaydi va `408` qaytaradi. Osilib qolgandan ko‘ra tushunarli xato yaxshi.', go: [['h', 't', 'coral', 'TimeoutError'], ['t', 'top', 'coral', '408']], ask: { q: '408 qaytdi. Handler ichidagi so‘rov ham to‘xtadimi?', o: ['Ha, RxJS bekor qiladi', 'Yo‘q: u fonda davom etadi, `AbortSignal` bermagan bo‘lsangiz', 'Jarayon yiqiladi'], a: 1, w: 'Faqat **kutish** to‘xtadi. Ishning o‘zini to‘xtatish uchun unga “bekor qil” signalini (`AbortSignal`) uzatish kerak.' } },
    ], end: { t: 'Xato ham shu yo‘ldan chiqadi', d: 'Xato ham shu qavatlardan o‘tadi, har biri uni ko‘rishi yoki o‘zgartirishi mumkin. Oxirgi bosqich — exception filter.' } },
  ],
}
