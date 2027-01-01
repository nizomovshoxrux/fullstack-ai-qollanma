// O‘zbekistonda eng ko‘p uchraydigan hujum: “to‘y taklifnomasi.apk”
const nodes = {
  f: { label: 'Firibgar', sub: 'boshqa davlatda', icon: 'hood', x: 6, y: 22, mx: 24, my: 9, c: 'coral' },
  d: { label: 'Tanishingiz', sub: 'Telegrami o‘g‘irlangan', icon: 'chat', x: 34, y: 16, mx: 74, my: 26, c: 'amber' },
  t: { label: 'Telefoningiz', sub: 'Android', icon: 'phone', x: 56, y: 54, mx: 28, my: 46, c: 'blue' },
  b: { label: 'Bank', sub: 'kartangiz', icon: 'shield', x: 93, y: 26, mx: 74, my: 68, c: 'green' },
  k: { label: 'Boshqa tanishlar', sub: '312 ta kontakt', icon: 'user', x: 22, y: 92, mx: 28, my: 90, c: 'violet' },
}
const kinds = { x: ['Zararli', 'coral'], s: ['SMS va kod', 'amber'], ok: ['Himoya', 'green'], p: ['Pul', 'violet'] }
export default {
  title: '“To‘yga taklifnoma.apk”: bitta fayl qanday pul o‘g‘irlaydi', nodes, kinds,
  intro: 'O‘zbekistonda kiberjinoyatlarning **yarmiga yaqini** shunday sodir bo‘ladi: tanishingizdan “to‘yga taklifnoma”, “shu rasmdagi sizmisiz?” yoki ta’ziya xabari keladi. Ichida rasm emas, **dastur** bor. Fayl nomi `.apk` bilan tugasa, bu Android dasturi.',
  watch: ['Faylni kim yubordi: tanishingizmi yoki uning telefonimi?', 'Qaysi ruxsat so‘ralganda to‘xtash kerak edi?'],
  variants: [
    { id: 'no', label: 'O‘rnatildi', bad: true, steps: [
      { t: 'Tanishdan xabar', d: 'Xabar haqiqiy tanishingizdan keldi, lekin yozgan u emas: uning Telegram’iga firibgar kirib olgan. Ishonch shu yerdan: “O‘zimiznikilar yubordi-ku”.', m: [{ f: 'f', t: 'd', k: 'x', l: 'O‘g‘irlangan hisob' }, { f: 'd', t: 't', k: 'x', l: 'toyga_taklifnoma.apk' }] },
      { t: 'Ikki marta “Ha”', d: 'Telefon ogohlantirdi: “Noma’lum manbadan o‘rnatilsinmi?” — **Ha**. Keyin dastur so‘radi: “SMS’larni o‘qishga ruxsat bering” — **Ha**. Taklifnomaga SMS nega kerak?', mark: { t: 'bad' }, m: [{ f: 't', t: 't', k: 'x', l: 'SMS o‘qishga ruxsat' }] },
      { t: 'Karta ulandi', d: 'Kechasi firibgar kartangizni o‘z ilovasiga ulamoqchi bo‘ldi. Bank tasdiqlash kodini SMS qilib yubordi. Kodni endi **dastur o‘qiydi** va yashirib qo‘yadi: siz hech narsa ko‘rmaysiz.', m: [{ f: 'f', t: 'b', via: ['t'], k: 'x', l: 'Kartani ulash' }, { f: 'b', t: 't', k: 's', l: 'Kod: 7719' }, { f: 't', t: 'f', via: ['d'], k: 's', l: '7719' }] },
      { t: 'Pul ketdi', d: 'Pul bo‘laklab boshqa kartalarga o‘tkazildi. Ertalab balans — nol.', mark: { b: 'bad' }, m: [{ f: 'b', t: 'f', via: ['t', 'd'], k: 'p', l: '4 300 000 so‘m' }] },
      { t: 'Endi siz “tanish”siz', d: 'Dastur sizning Telegram’ingizdan 312 ta kontaktga o‘sha taklifnomani yubordi. Zanjir davom etadi.', mark: { k: 'bad' }, m: [{ f: 't', t: 'k', k: 'x', l: 'toyga_taklifnoma.apk', i: '312 marta' }] },
    ], end: { t: 'Hech narsa “buzilmadi”', d: 'Bank ham, telefon ham ishlab turibdi. Firibgarga faqat ikkita ruxsat kerak edi: **o‘rnatish** va **SMS o‘qish**. Ikkalasini ham odamning o‘zi berdi.' } },
    { id: 'ok', label: 'To‘xtatildi', steps: [
      { t: 'Fayl nomiga qarash', d: 'Rasm `.jpg`, video `.mp4`, hujjat `.pdf` bo‘ladi. `.apk` — **dastur**. Taklifnoma dastur bo‘lmaydi. `video.mp4.apk` ham dastur: oxirgi qismiga qarang.', mark: { t: 'ok' }, m: [{ f: 'd', t: 't', k: 'x', l: 'toyga_taklifnoma.apk', x: 'Bu dastur-ku' }] },
      { t: 'Tanishga qo‘ng‘iroq', d: 'Telegram’da emas, **telefon qilib** so‘rang: “Bu senmi?” Ko‘pincha u hisobi o‘g‘irlanganini shu paytda biladi.', m: [{ f: 't', t: 'd', k: 'ok', l: 'Menga sen yubordingmi?' }, { f: 'd', t: 't', k: 'ok', l: 'Yo‘q! Buzib kirishibdi' }] },
      { t: 'Oldindan qo‘yilgan to‘siqlar', d: 'Sozlamada “noma’lum manbalar” o‘chiq, **Play Protect** yoqiq. Bankda kunlik chegara bor, internet xaridlari uchun **alohida karta**: unda faqat kerakli pul turadi.', mark: { b: 'ok' }, m: [{ f: 'f', t: 'b', via: ['t'], k: 'x', l: 'Kartani ulash', x: 'Chegara: 0 so‘m' }] },
    ], end: { t: 'Uch savol', d: 'Fayl kelsa: 1) bu **dasturmi**? 2) yuborgan **o‘zimi** — qo‘ng‘iroq qildimmi? 3) so‘ragan ruxsati **vazifasiga mosmi**?' } },
    { id: 'sos', label: 'O‘rnatib qo‘ydim!', steps: [
      { t: '1. Internetni uzing', d: 'Darhol **samolyot rejimi** va Wi-Fi’ni o‘chiring. Dastur kodni uzata olmay qoladi. Telefonni o‘chirib-yoqish yetmaydi.', mark: { t: 'off' }, m: [{ f: 't', t: 'f', via: ['d'], k: 's', l: 'Kod', x: 'Aloqa yo‘q' }] },
      { t: '2. Bankka qo‘ng‘iroq', d: '**Boshqa telefondan** bankka qo‘ng‘iroq qilib, kartani bloklatasiz. Raqam — kartaning orqasida. Har daqiqa muhim.', mark: { b: 'ok' }, m: [{ f: 't', t: 'b', k: 'ok', l: 'Kartani bloklang' }] },
      { t: '3. Hisoblarni qaytaring', d: 'Boshqa qurilmadan Telegram’ga kirib, **Sozlamalar → Qurilmalar → Boshqa seanslarni yakunlash**. Keyin ikki bosqichli parol qo‘ying. Pochta va boshqa hisoblarda ham shu ishni qiling.', mark: { d: 'ok' } },
      { t: '4. Xabar bering va tozalang', d: 'Pul ketgan bo‘lsa — **102** ga ariza: qancha tez bo‘lsa, pul qaytish ehtimoli shuncha ko‘p. Kontaktlarga “o‘sha faylni ochmang” deb yozing. Telefonni muhim rasmlarni saqlab, **zavod holatiga** qaytaring.', m: [{ f: 't', t: 'k', k: 'ok', l: 'Faylni ochmang!' }] },
    ], end: { t: 'Uyalmang, tez harakat qiling', d: 'Firibgarlar aynan uyalib jim o‘tirishingizga umid qiladi. 2026-yilning to‘qqiz oyida bunday ishlar bo‘yicha 210 milliard so‘mdan ortiq pul **egalariga qaytarilgan**.' } },
  ],
}
