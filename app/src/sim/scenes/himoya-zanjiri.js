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
  kind: 'stack', title: 'Bitta tashqi chaqiruv, besh himoya', layers, intro: 'Saytingiz valyuta kursini boshqa kompaniyadan oladi. Bir kuni u sekinlashadi yoki o‘chadi. Siz ham o‘chib qolmaslik uchun besh himoya bor. Har biri bitta savolga javob beradi. **Pastdan yuqoriga** qarab qo‘shing.',
  watch: ['Foydalanuvchi eng ko‘pi bilan qancha kutadi?', 'Qaysi himoya boshqa sahifalarni saqlab qoladi?'],
  variants: [
    { id: 'blip', label: 'Bir lahzalik xato', steps: [
      { t: 'Javob kelmadi', on: 't', d: '**Timeout** — kutish chegarasi: 0,8 soniyada javob kelmasa, kutish to‘xtaydi. Busiz so‘rov bir daqiqa osilib turardi.', go: [['top', 'b', 'blue', 'kurs?'], ['b', 'c', 'blue', 'kurs?'], ['c', 'r', 'blue', 'kurs?'], ['r', 'x', 'blue', '1-urinish'], ['x', 't', 'coral', 'jim']], x: { t: 'ok' } },
      { t: 'Qayta urinish yetdi', on: 'r', d: '**Retry** — qayta urinish. Biroz kutib, yana so‘raldi va javob keldi. Foydalanuvchi xatoni **ko‘rmadi**. Kutish vaqti har safar biroz boshqacha bo‘ladi, aks holda hamma bir paytda qayta urinadi.', go: [['t', 'r', 'amber', 'kutish'], ['r', 'x', 'blue', '2-urinish'], ['x', 'b', 'green', '12 640']], x: { r: 'ok' } },
    ], end: { t: 'Tasodifiy xato uchun', d: 'Faqat takrorlansa zarari yo‘q ishlarni qayta urining. Va faqat **bitta** joyda: uch qavatda uch martadan qilinsa, 27 ta so‘rov ketadi.' } },
    { id: 'down', label: 'Xizmat yiqildi', steps: [
      { t: 'Breaker ochildi', on: 'c', d: '**Circuit breaker** — elektr saqlagichi kabi: ketma-ket besh xatodan keyin so‘rovlar umuman **yuborilmaydi**. Foydalanuvchi bekorga kutmaydi, hamkorga ham yuk tushmaydi.', go: [['top', 'b', 'blue', 'kurs?'], ['b', 'c', 'blue', 'kurs?']], x: { c: 'bad', r: 'off', t: 'off', x: 'bad' } },
      { t: 'Zaxira javob', on: 'f', d: '**Fallback** — zaxira javob: kechagi kurs va yonida “18:00 holatiga” degan yozuv. Bo‘sh joy yoki xatodan yaxshi.', go: [['c', 'f', 'green', 'oxirgi ma’lum kurs'], ['f', 'top', 'green', '12 610 (kecha)']], x: { f: 'ok' }, ask: { q: 'To‘lovda ham “kechagi javob”ni ko‘rsatsa bo‘ladimi?', o: ['Ha, foydalanuvchi kutmasin', 'Yo‘q: bu yerda halol “hozir ishlamayapti, navbatga qo‘ydik” kerak', 'Ha, keyin tuzatamiz'], a: 1, w: 'Zaxira javob yolg‘on bo‘lmasin. Pul va ruxsatda — rostini aytish yoki navbatga qo‘yish.' } },
    ], end: { t: 'Yiqilgan hamkor — sizning uzilishingiz emas', d: 'Hamkor o‘chgan, lekin sizning sahifangiz ochildi, faqat bitta raqam biroz eski.' } },
    { id: 'slow', label: 'Sekinlashdi', bad: true, steps: [
      { t: 'Yiqilganidan yomoni — sekini', on: 'x', d: 'Eng yomoni — o‘chgani emas, **sekinlashgani**: 0,75 soniyada javob beryapti. Rasman xato yo‘q, shuning uchun oldingi himoyalar ishga tushmaydi.', go: [['top', 'x', 'amber', 'kurs?']], x: { x: 'bad' } },
      { t: 'Bulkhead chegaraladi', on: 'b', d: '**Bulkhead** — cheklash: bu hamkorga bir vaqtda ko‘pi bilan 20 ta so‘rov. 21-chisi darhol zaxira javob oladi. Qolgan sahifalar uchun joy saqlanib qoladi.', go: [['x', 'b', 'amber', '20 / 20 band'], ['b', 'f', 'green', '21-chi']], x: { b: 'ok', f: 'ok' } },
    ], end: { t: 'Kema bo‘limlari', d: 'Kema bo‘limlaridek: bittasiga suv kirsa, kema cho‘kmaydi. Busiz bitta sekin hamkor butun saytni to‘xtatadi.' } },
  ],
}
