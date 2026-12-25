// Node.js ichki tuzilishi: ish qaysi qavatda bajariladi
const layers = [
  { id: 'j', l: 'Sizning kodingiz', s: 'bitta oqim', c: 'blue', m: 'braces', d: '' },
  { id: 'c', l: 'Core modullar', s: 'node:fs, node:http, node:crypto', c: 'violet', m: 'box', d: '' },
  { id: 'e', l: 'libuv · event loop', s: 'timers → poll → check', c: 'green', m: 'loop', d: '' },
  { id: 't', l: 'libuv · thread pool', s: '4 ta oqim', c: 'amber', m: 'cog', d: '' },
  { id: 'o', l: 'Operatsion tizim', s: 'epoll, kqueue, IOCP', c: 'teal', m: 'cpu', d: '' },
]
export default {
  kind: 'stack', title: 'Node.js ichida ishni kim bajaradi', layers, intro: '“Node.js bitta oqimli” deyishadi. Bu faqat **sizning kodingizga** tegishli: u bittadan bajariladi. Kutish va ayrim og‘ir ishlarni esa pastdagi qavatlar bajaradi.\n**Oqim** (thread) — dastur ichida mustaqil ishlaydigan bitta ishchi.',
  watch: ['Javob kutilayotganda kodingiz bajariladigan oqim nima qiladi?', 'Qaysi ishlar orqa fondagi ishchilarga beriladi?'],
  variants: [
    { id: 'net', label: 'Tarmoq so‘rovi', steps: [
      { t: 'fetch() yoki baza so‘rovi', on: 'j', d: 'Kodingiz bazaga so‘rov yubordi. Chaqiruv darhol qaytdi (Promise berdi), asosiy oqim keyingi foydalanuvchiga xizmat qilaveradi.', go: [['top', 'j', 'blue', 'await db.query()'], ['j', 'c', 'violet', 'node:net']] },
      { t: 'Kutishni OT bajaradi', on: 'o', d: 'Javobni kutishni operatsion tizim o‘z zimmasiga oldi. Bitta ham oqim band emas, shuning uchun **o‘n minglab** ulanish shunday kutib turishi mumkin.', go: [['c', 'e', 'green', 'ro‘yxatga'], ['e', 'o', 'teal', 'epoll']] },
      { t: 'Javob keldi → callback', on: ['e', 'j'], d: 'Javob keldi. Event loop buni bildi va kodingizning davomini ishga tushirdi.', go: [['o', 'e', 'green', 'tayyor'], ['e', 'j', 'blue', 'natija']] },
    ], end: { t: 'Tarmoq — deyarli bepul', d: 'API serverining ishi asosan kutish: baza, boshqa xizmatlar. Node.js aynan shunga juda mos.' } },
    { id: 'fs', label: 'Fayl va crypto', steps: [
      { t: 'fs.readFile, scrypt', on: 'c', d: 'Fayl o‘qish va parol xeshlashni (`scrypt`) operatsion tizim “kutib turib” bajara olmaydi, ularga haqiqiy ishchi kerak.', go: [['top', 'j', 'blue', 'scrypt(parol)'], ['j', 'c', 'violet', 'node:crypto']] },
      { t: 'Thread pool: to‘rtta ishchi', on: 't', d: '**libuv** — Node.js ichidagi kutubxona — bu ishni orqa fondagi oqimga berdi. Asosiy oqim bo‘sh. Lekin bunday ishchilar atigi **to‘rtta**, ularni birga **thread pool** deyiladi.', go: [['c', 't', 'amber', '1/4 band']], s2: { t: '4/4 band' } },
      { t: 'Beshinchi so‘rov kutadi', on: 't', d: 'Bir vaqtda 5 kishi kirmoqchi: har parolni tekshirish 100 ms. Beshinchisi bo‘sh ishchini kutib, 200 ms da javob oldi. Domen nomini aniqlash (`dns.lookup`) ham **shu navbatda** turadi.', x: { t: 'bad' }, ask: { q: 'Kirish sekin, CPU esa 40 % band. Birinchi nima tekshiriladi?', o: ['Serverni kattalashtirish', '`UV_THREADPOOL_SIZE` va pool’ga tushadigan ishlar', 'Bazani almashtirish'], a: 1, w: 'Odatda 4 ta. Protsessor yadrolari soniga yaqin qo‘ying, 64 qilishdan foyda yo‘q: xeshlash baribir protsessor ishi.' } },
    ], end: { t: 'To‘rt mijoz: fs, crypto, zlib, dns.lookup', d: 'To‘rt xil ish shu ishchilarni bo‘lishadi: fayl, crypto, zip va DNS. Bittasi sekinlashsa, qolgani ham kutadi. Shuning uchun sekin DNS saytga kirishni ham sekinlashtirishi mumkin.' } },
    { id: 'cpu', label: 'Og‘ir hisob', bad: true, steps: [
      { t: 'Oddiy tsikl', on: 'j', d: '50 MB JSON’ni o‘qish yoki million qatorni saralash. Bu oddiy JavaScript kodi, uni hech kimga berib bo‘lmaydi — **asosiy oqimning o‘zi** bajaradi.', go: [['top', 'j', 'coral', 'JSON.parse(50 MB)']], x: { j: 'bad' } },
      { t: 'Hamma mijoz kutdi', on: ['j', 'e'], d: '600 ms davomida server boshqa hech narsa qilmadi. 200 ta so‘rov, jumladan “tirikmisan?” tekshiruvi ham navbatda qoldi.', x: { e: 'off' } },
    ], end: { t: 'Yo‘li uchta', d: 'Uch yechim: ishni bo‘laklash, `worker_threads` bilan alohida oqimga berish yoki navbat orqali boshqa dasturga topshirish. Funksiyaga `async` yozib qo‘yish yordam **bermaydi**: hisob baribir shu oqimda.' } },
  ],
}
