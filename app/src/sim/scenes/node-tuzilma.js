// Node.js ichki tuzilishi: ish qaysi qavatda bajariladi
const layers = [
  { id: 'j', l: 'Sizning kodingiz', s: 'bitta oqim', c: 'blue', m: 'braces', d: '' },
  { id: 'c', l: 'Core modullar', s: 'node:fs, node:http, node:crypto', c: 'violet', m: 'box', d: '' },
  { id: 'e', l: 'libuv · event loop', s: 'timers → poll → check', c: 'green', m: 'loop', d: '' },
  { id: 't', l: 'libuv · thread pool', s: '4 ta oqim', c: 'amber', m: 'cog', d: '' },
  { id: 'o', l: 'Operatsion tizim', s: 'epoll, kqueue, IOCP', c: 'teal', m: 'cpu', d: '' },
]
export default {
  kind: 'stack', title: 'Node.js ichida ish kimga tushadi', layers, intro: '“Node bitta oqimli” — yarim haqiqat. **Sizning kodingiz** bitta oqimda, kutish esa pastki qavatlarda bo‘ladi.',
  watch: ['Kutish paytida asosiy oqim nima qilyapti?', 'Qaysi ish thread pool’ga tushadi, qaysisi yo‘q?'],
  variants: [
    { id: 'net', label: 'Tarmoq so‘rovi', steps: [
      { t: 'fetch() yoki baza so‘rovi', on: 'j', d: 'Chaqiruv darhol qaytadi (Promise). Asosiy oqim keyingi so‘rovni qabul qilaveradi.', go: [['top', 'j', 'blue', 'await db.query()'], ['j', 'c', 'violet', 'node:net']] },
      { t: 'Kutishni OT bajaradi', on: 'o', d: 'Soket operatsion tizimga topshirildi. Birorta ham oqim band emas — **o‘n minglab** ulanish shunday kutadi.', go: [['c', 'e', 'green', 'ro‘yxatga'], ['e', 'o', 'teal', 'epoll']] },
      { t: 'Javob keldi → callback', on: ['e', 'j'], d: 'Event loop “tayyor” xabarini oldi va davomini asosiy oqimga berdi.', go: [['o', 'e', 'green', 'tayyor'], ['e', 'j', 'blue', 'natija']] },
    ], end: { t: 'Tarmoq — deyarli bepul', d: 'Shuning uchun Node API va proxy uchun juda yaxshi: ishining 95 foizi — kutish.' } },
    { id: 'fs', label: 'Fayl va crypto', steps: [
      { t: 'fs.readFile, scrypt', on: 'c', d: 'Bularni OT asinxron bera olmaydi — bloklovchi chaqiruv.', go: [['top', 'j', 'blue', 'scrypt(parol)'], ['j', 'c', 'violet', 'node:crypto']] },
      { t: 'Thread pool: to‘rtta ishchi', on: 't', d: 'libuv uni alohida oqimga beradi. Asosiy oqim bo‘sh. Lekin ishchilar atigi **to‘rtta**.', go: [['c', 't', 'amber', '1/4 band']], s2: { t: '4/4 band' } },
      { t: 'Beshinchi so‘rov kutadi', on: 't', d: 'Bir vaqtda 5 kishi login qildi: `scrypt` 100 ms, beshinchisi 200 ms kutdi. Hatto `dns.lookup` ham **shu navbatda** turadi.', x: { t: 'bad' }, ask: { q: 'Kirish sekin, CPU esa 40 % band. Birinchi nima tekshiriladi?', o: ['Serverni kattalashtirish', '`UV_THREADPOOL_SIZE` va pool’ga tushadigan ishlar', 'Bazani almashtirish'], a: 1, w: 'Standart 4. CPU yadrolari soniga yaqin qo‘ying — `scrypt` baribir CPU ishi, 64 qilishdan foyda yo‘q.' } },
    ], end: { t: 'To‘rt mijoz: fs, crypto, zlib, dns.lookup', d: 'Bittasi pool’ni band qilsa, qolgan uchtasi ham sekinlashadi. Sekin DNS nega login’ni to‘xtatishi mumkinligi — shundan.' } },
    { id: 'cpu', label: 'Og‘ir hisob', bad: true, steps: [
      { t: 'Oddiy tsikl', on: 'j', d: '50 MB JSON’ni `JSON.parse` qilish yoki million qatorni saralash. Bu **JavaScript**: pastga tushmaydi.', go: [['top', 'j', 'coral', 'JSON.parse(50 MB)']], x: { j: 'bad' } },
      { t: 'Hamma mijoz kutdi', on: ['j', 'e'], d: '600 ms davomida event loop yurmadi. 200 ta so‘rov, health check ham — hammasi navbatda.', x: { e: 'off' } },
    ], end: { t: 'Yo‘li uchta', d: 'Bo‘laklash (stream), `worker_threads`, yoki alohida jarayonga navbat orqali berish. `async` yozib qo‘yish yordam **bermaydi**.' } },
  ],
}
