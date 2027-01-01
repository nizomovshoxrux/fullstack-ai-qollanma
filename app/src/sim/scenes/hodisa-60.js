// Hodisa: birinchi 60 daqiqa. Vahima bilan va reja bilan
const nodes = {
  k: { label: 'Kuzatuv', sub: 'signal berdi', icon: 'gauge', x: 7, y: 20, mx: 24, my: 9, c: 'amber' },
  n: { label: 'Navbatchi', sub: 'Aziz, 02:14', icon: 'user', x: 34, y: 50, mx: 74, my: 26, c: 'blue' },
  s: { label: 'Buzilgan server', sub: 'API-2', icon: 'server', x: 66, y: 16, mx: 26, my: 44, c: 'coral' },
  d: { label: 'Dalillar', sub: 'jurnal, disk nusxasi', icon: 'folder', x: 94, y: 40, mx: 74, my: 60, c: 'violet' },
  c: { label: 'Kalitlar', sub: 'parol va token’lar', icon: 'key', x: 66, y: 90, mx: 26, my: 78, c: 'green' },
  m: { label: 'Mijozlar va rahbar', sub: 'nima deymiz?', icon: 'chat', x: 8, y: 90, mx: 74, my: 92, c: 'teal' },
}
const kinds = { s: ['Signal', 'amber'], q: ['Harakat', 'blue'], ok: ['To‘g‘ri qadam', 'green'], x: ['Xato qadam', 'coral'] }
export default {
  title: 'Hujum bo‘ldi: birinchi 60 daqiqa', nodes, kinds,
  intro: 'Yong‘in chiqqanda hech kim o‘t o‘chirgich yo‘riqnomasini qidirmaydi: u devorda turadi. Hujum ham shunday. Kechasi soat ikkida odam yaxshi o‘ylamaydi, shuning uchun **oldindan yozilgan tartib** kerak.',
  watch: ['Serverni o‘chirib-yoqish nimani yo‘q qiladi?', 'Kalitlar nega dalildan keyin emas, deyarli birga almashtiriladi?'],
  variants: [
    { id: 'no', label: 'Vahima bilan', bad: true, steps: [
      { t: '02:14 — signal', d: 'Serverdan notanish manzilga trafik ketyapti. Aziz uyg‘ondi. Nima qilish yozilmagan.', m: [{ f: 'k', t: 'n', k: 's', l: 'API-2: g‘alati trafik' }] },
      { t: 'Serverni qayta yoqdi', d: 'U birinchi bo‘lib serverni **o‘chirib-yoqdi**. Xotiradagi izlar yo‘qoldi: kim kirgani, nima ishga tushirgani endi noma’lum.', mark: { d: 'off' }, m: [{ f: 'n', t: 's', k: 'x', l: 'reboot' }] },
      { t: 'Faylni o‘chirdi', d: 'Shubhali faylni ham o‘chirdi va “tuzatdim” deb uxlashga ketdi. Kalitlar esa o‘sha-o‘sha: hujumchi yana kirdi, bu safar boshqa serverga.', mark: { c: 'bad', s: 'bad' }, m: [{ f: 'n', t: 's', k: 'x', l: 'rm virus.sh' }, { f: 'c', t: 's', k: 'x', l: 'Eski kalit hali ishlaydi' }] },
      { t: 'Ertalab', d: 'Mijozlar hujumni ijtimoiy tarmoqdan bildi. Kompaniya “bilmaymiz” dedi: dalil yo‘q.', mark: { m: 'bad' } },
    ], end: { t: 'Yaxshi niyat, yomon tartib', d: 'Uch xato: dalilni yo‘q qildi, kalitlarni almashtirmadi, hech kimga aytmadi.' } },
    { id: 'ok', label: 'Reja bilan', steps: [
      { t: '0–5 daqiqa: haqiqatmi?', d: 'Aziz **yo‘riqnomani** ochdi. Birinchi savol: bu rostdan hujummi? Ikki belgi bor: notanish manzil va tunda admin kirishi. Ha. U sardorni uyg‘otdi va yozib borishni boshladi.', m: [{ f: 'k', t: 'n', k: 's', l: 'API-2: g‘alati trafik' }, { f: 'n', t: 'm', k: 'ok', l: 'Rahbarga: hodisa boshlandi' }] },
      { t: '5–15: ajratish', d: 'Server **o‘chirilmadi**, tarmoqdan **ajratildi**. Hujumchi endi uni boshqara olmaydi, xotiradagi izlar esa joyida.', mark: { s: 'off' }, m: [{ f: 'n', t: 's', k: 'ok', l: 'Tarmoqdan uz' }] },
      { t: '15–25: dalil', d: 'Disk va xotira nusxasi, jurnallar boshqa joyga saqlandi. Bu keyin “qanday kirdi?” degan savolga javob beradi va politsiyaga ham kerak.', mark: { d: 'ok' }, m: [{ f: 's', t: 'd', k: 'ok', l: 'Disk nusxasi, jurnal' }] },
      { t: '25–45: kalitlar', d: 'Shu server **ko‘rgan hamma** kalit almashtirildi: baza paroli, bulut, pochta xizmati. Foydalanuvchilar sessiyasi yopildi. Oldindan ro‘yxat bor edi, shuning uchun 20 daqiqa.', mark: { c: 'ok' }, m: [{ f: 'n', t: 'c', k: 'ok', l: 'Hammasini almashtir' }], ask: { q: 'Nega “qaysi kalit o‘g‘irlanganini aniqlaymiz, keyin o‘shani almashtiramiz” yomon reja?', o: ['Aniqlash soatlab cho‘ziladi, hujumchi esa kalitni daqiqalarda ishlatadi', 'Kalitlarni almashtirib bo‘lmaydi', 'Bu qonunga zid'], a: 0, w: 'Shubha bo‘lsa — almashtiriladi. Shuning uchun almashtirish **oson** bo‘lishi kerak: buni tinch kunda mashq qiling.' } },
      { t: '45–60: aytish', d: 'Mijozlarga qisqa va rost xabar: nima bo‘ldi, nimasi ma’lum, nima qilyapmiz, sizdan nima kerak. “Hammasi joyida” demang, taxmin ham qilmang.', mark: { m: 'ok' }, m: [{ f: 'n', t: 'm', k: 'ok', l: 'Nima bo‘ldi, nima qilyapmiz' }] },
    ], end: { t: 'Tartib: tekshir → ajrat → saqla → almashtir → ayt', d: 'Ertasiga esa **aybsiz tahlil**: kim aybdor emas, qaysi himoya yo‘q edi. Har hodisa bitta yangi qoida bilan tugasin.' } },
  ],
}
