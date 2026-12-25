// Tashqi chaqiruv himoyasi: timeout → retry → breaker → fallback → bulkhead
const layers = [
  { id: 'b', l: 'Bulkhead', s: 'bitta hamkorga ko‘pi bilan 20 ta', c: 'cyan', m: 'tiles', d: '' },
  { id: 'f', l: 'Fallback', s: 'zaxira javob', c: 'green', m: 'box', d: '' },
  { id: 'c', l: 'Circuit breaker', s: 'o‘lik xizmatga bormaslik', c: 'violet', m: 'toggle', d: '' },
  { id: 'r', l: 'Retry + jitter', s: '2 marta, faqat xavfsiz amal', c: 'amber', m: 'loop', d: '' },
  { id: 't', l: 'Timeout', s: '800 ms', c: 'coral', m: 'clock', d: '' },
  { id: 'x', l: 'Tashqi xizmat', s: 'valyuta kursi API', c: 'gray', m: 'cloud', d: '' },
]
export default {
  kind: 'stack', title: 'Bitta tashqi chaqiruv, besh himoya', layers, intro: 'Hamkor xizmat bir kuni sekinlashadi — savol “qachon”. Har qavat bitta savolga javob beradi. Ularni **pastdan yuqoriga**, shu tartibda qo‘shing.',
  watch: ['Foydalanuvchi eng ko‘pi bilan qancha kutadi?', 'Qaysi qavat boshqa sahifalarni himoya qiladi?'],
  variants: [
    { id: 'blip', label: 'Bir lahzalik xato', steps: [
      { t: 'Javob kelmadi', on: 't', d: '800 ms — kutish tugadi. Timeout bo‘lmasa, so‘rov 60 soniya osilib turardi.', go: [['top', 'b', 'blue', 'kurs?'], ['b', 'c', 'blue', 'kurs?'], ['c', 'r', 'blue', 'kurs?'], ['r', 'x', 'blue', '1-urinish'], ['x', 't', 'coral', 'jim']], x: { t: 'ok' } },
      { t: 'Qayta urinish yetdi', on: 'r', d: '180 ms kutib (tasodifiy qo‘shimcha bilan) yana so‘radi — javob keldi. Foydalanuvchi bir soniyacha kutdi, xatoni **ko‘rmadi**.', go: [['t', 'r', 'amber', 'kutish'], ['r', 'x', 'blue', '2-urinish'], ['x', 'b', 'green', '12 640']], x: { r: 'ok' } },
    ], end: { t: 'Tasodifiy xato uchun', d: 'Faqat takrorlansa zararsiz amallar (o‘qish yoki idempotent yozish). Va faqat **bitta** qatlamda: uchta qatlam uch martadan = 27 ta so‘rov.' } },
    { id: 'down', label: 'Xizmat yiqildi', steps: [
      { t: 'Breaker ochildi', on: 'c', d: 'Beshinchi xatodan keyin so‘rovlar pastga umuman **bormaydi**. Kutish 0 ms.', go: [['top', 'b', 'blue', 'kurs?'], ['b', 'c', 'blue', 'kurs?']], x: { c: 'bad', r: 'off', t: 'off', x: 'bad' } },
      { t: 'Zaxira javob', on: 'f', d: 'Kechagi kurs va halol yozuv: “kurs 18:00 holatiga”. Bo‘sh joy yoki 500 xatodan ancha yaxshi.', go: [['c', 'f', 'green', 'oxirgi ma’lum kurs'], ['f', 'top', 'green', '12 610 (kecha)']], x: { f: 'ok' }, ask: { q: 'To‘lovda ham “kechagi javob”ni qaytarsa bo‘ladimi?', o: ['Ha, foydalanuvchi kutmasin', 'Yo‘q: bu yerda halol “hozir ishlamayapti, navbatga qo‘ydik” kerak', 'Ha, keyin tuzatamiz'], a: 1, w: 'Zaxira yolg‘on bo‘lmasin. Pul va ruxsatda — rad etish yoki kutish.' } },
    ], end: { t: 'Yiqilgan hamkor — sizning uzilishingiz emas', d: 'Sahifa ochildi, faqat bitta raqam biroz eski.' } },
    { id: 'slow', label: 'Sekinlashdi', bad: true, steps: [
      { t: 'Yiqilganidan yomoni — sekini', on: 'x', d: 'Javob beryapti, lekin 750 ms da. Timeout ham, breaker ham **jim**: rasman xato yo‘q.', go: [['top', 'x', 'amber', 'kurs?']], x: { x: 'bad' } },
      { t: 'Bulkhead chegaraladi', on: 'b', d: 'Bu hamkorga bir vaqtda ko‘pi bilan 20 ta chaqiruv. 21-chisi darhol zaxiraga o‘tadi. Qolgan sahifalar uchun ulanish va xotira **ajratilgan**.', go: [['x', 'b', 'amber', '20 / 20 band'], ['b', 'f', 'green', '21-chi']], x: { b: 'ok', f: 'ok' } },
    ], end: { t: 'Kema bo‘limlari', d: 'Nomi shundan: bitta bo‘limga suv kirsa, kema cho‘kmaydi. Bulkhead’siz bitta sekin hamkor butun API’ni to‘xtatadi.' } },
  ],
}
