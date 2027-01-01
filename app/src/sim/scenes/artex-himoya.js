// Xuddi shu AI hujum: tayyor emas va tayyor kompaniyada
const nodes = {
  a: { label: 'AI agentlar', sub: 'to‘xtovsiz urinadi', icon: 'bug', x: 6, y: 50, mx: 22, my: 8, c: 'coral' },
  e: { label: 'Tashqi eshik', sub: 'panel, VPN, sayt', icon: 'shield', x: 32, y: 50, mx: 76, my: 20, c: 'green' },
  s: { label: 'Serverlar', sub: 'dastur va xizmatlar', icon: 'server', x: 58, y: 18, mx: 24, my: 42, c: 'teal' },
  k: { label: 'Kalitlar', sub: 'hisob va token’lar', icon: 'key', x: 90, y: 20, mx: 76, my: 52, c: 'amber' },
  n: { label: 'Chiqish nazorati', sub: 'tashqariga kim chiqadi', icon: 'router', x: 58, y: 88, mx: 24, my: 76, c: 'blue' },
  j: { label: 'Avto-javob', sub: 'yopadi, keyin so‘raydi', icon: 'cog', x: 92, y: 84, mx: 76, my: 88, c: 'violet' },
}
const kinds = { x: ['Hujum', 'coral'], ok: ['Himoya', 'green'], s: ['Signal', 'amber'] }
export default {
  title: 'Xuddi shu AI hujum: tayyor emas va tayyor kompaniya', nodes, kinds,
  intro: 'AI agentlar har ikki kompaniyaga bir xil buyruq bilan boradi. Birida hujum uch soatda tugaydi, ikkinchisida bir necha daqiqada to‘xtaydi. Farq — qimmat dasturda emas, **oldindan qilingan oddiy ishlarda**.',
  watch: ['Nechta qadam odamsiz bajarildi?', 'Hujumchi kirgandan keyin ham nima uni to‘xtatdi?'],
  variants: [
    { id: 'no', label: 'Tayyor emas', bad: true, steps: [
      { t: '00:00 — ochiq panel', d: 'Agentlar internetda ochiq turgan boshqaruv panelini topdi. Uning tuzatmasi **12 kun oldin** chiqqan, lekin hali qo‘yilmagan.', mark: { e: 'bad' }, set: { e: { tuzatma: '12 kun kutyapti' } }, m: [{ f: 'a', t: 'e', k: 'x', l: 'Ochiq panel bormi?' }, { f: 'e', t: 's', k: 'x', l: 'Ma’lum zaiflik orqali' }] },
      { t: '00:40 — bitta sozlama fayli', d: 'Serverdagi faylda bulut kaliti yotibdi. Kalit **muddatsiz** va hamma narsaga ruxsati bor. Mana shu hujumni katta qiladi.', mark: { s: 'bad', k: 'bad' }, m: [{ f: 's', t: 'k', k: 'x', l: 'Muddatsiz admin kalit' }] },
      { t: '01:30 — nusxa tashqariga', d: 'Server xohlagan joyga chiqa oladi. 60 GB ma’lumot notanish manzilga ketdi. Signal bor edi: 400 ta ogohlantirish ichida, ertalab o‘qiladi.', mark: { n: 'bad', j: 'off' }, m: [{ f: 's', t: 'n', k: 'x', l: '60 GB → notanish manzil' }, { f: 'n', t: 'a', via: ['s', 'e'], k: 'x', l: 'Olindi' }] },
    ], end: { t: 'Uch soatga yetmadi', d: 'FBI ma’lumotiga ko‘ra, ayrim hujumlarda to‘liq nazoratgacha uch soatdan kam vaqt ketgan. “Ertalab ko‘ramiz” endi ishlamaydi.' } },
    { id: 'ok', label: 'Tayyor', steps: [
      { t: 'Panel ko‘rinmaydi', d: 'Boshqaruv panellari internetdan olib tashlangan: faqat VPN va passkey bilan. Kritik tuzatma **24 soat ichida** qo‘yiladi. Agentlar boshqa yo‘l qidirdi.', mark: { e: 'ok' }, m: [{ f: 'a', t: 'e', k: 'x', l: 'Ochiq panel bormi?', x: 'Ko‘rinmaydi' }] },
      { t: 'Saytdagi xato topildi', d: 'Faraz qilamiz: saytning o‘zida yangi xato bor va agentlar serverga kirdi. Himoya “hech qachon kirmaydi” degan umidga qurilmagan.', m: [{ f: 'a', t: 'e', k: 'x', l: '300 ta variant' }, { f: 'e', t: 's', k: 'x', l: 'Kirdi' }] },
      { t: 'Kalit bor, lekin foydasiz', d: 'Serverdagi kalit **15 daqiqalik** va faqat bitta papkani o‘qiydi. Yonidagi `admin-backup.key` esa **tuzoq**: uni haqiqiy dastur hech qachon ishlatmaydi.', mark: { k: 'ok' }, m: [{ f: 's', t: 'k', k: 'x', l: 'admin-backup.key', i: 'tuzoq fayl' }, { f: 'k', t: 'j', k: 's', l: 'Tuzoqqa tegildi!' }] },
      { t: 'Tashqariga yo‘l yo‘q', d: 'Server faqat ro‘yxatdagi uchta manzilga chiqa oladi. Notanish manzil va til modeli manzili **yopiq**. Agent ma’lumotni ham, buyruqni ham o‘tkaza olmaydi.', mark: { n: 'ok' }, m: [{ f: 's', t: 'n', k: 'x', l: 'Notanish manzil', x: 'Ro‘yxatda yo‘q' }] },
      { t: 'Javob — soniyalarda', d: 'Tuzoqqa tegish — 100 % ishonchli signal. Tizim **so‘ramasdan**: kalitlarni bekor qildi, serverni tarmoqdan ajratdi, nusxasini dalil uchun saqladi. Keyin navbatchini uyg‘otdi.', mark: { j: 'ok', s: 'ok' }, m: [{ f: 'j', t: 'k', k: 'ok', l: 'Kalitlar bekor' }, { f: 'j', t: 's', k: 'ok', l: 'Server ajratildi' }], ask: { q: 'Nega odamdan avval so‘ralmadi?', o: ['Odam kerak emas', 'Agent soniyalarda ishlaydi, odam uyg‘onguncha 20 daqiqa o‘tadi. Shuning uchun **oldindan kelishilgan** amal avtomatik bajariladi', 'Odam xato qiladi'], a: 1, w: 'Nima avtomatik yopilishini tinch kunda kelishib, sinab qo‘yasiz. Odam esa keyin tekshiradi va kerak bo‘lsa qaytaradi.' } },
    ], end: { t: 'Besh ish, hech biri yangi emas', d: '1) panelni yashirish; 2) 24 soatda yangilash; 3) qisqa muddatli kalit; 4) chiqishni cheklash; 5) tuzoq va avtomatik javob. Shu beshtasi AI hujumning eng kuchli tomonini — **tezligini** yo‘qqa chiqaradi.' } },
  ],
}
