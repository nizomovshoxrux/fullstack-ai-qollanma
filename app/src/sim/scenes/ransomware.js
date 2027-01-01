// To‘lov talab qiladigan hujum (ransomware) va zaxira nusxa
const nodes = {
  h: { label: 'Hujumchi', sub: 'to‘lov so‘raydi', icon: 'hood', x: 6, y: 24, mx: 24, my: 9, c: 'coral' },
  s: { label: 'Serverlar', sub: 'sayt va dastur', icon: 'server', x: 38, y: 24, mx: 74, my: 26, c: 'teal' },
  d: { label: 'Baza', sub: 'asosiy', icon: 'database', x: 66, y: 24, mx: 26, my: 44, c: 'amber' },
  z: { label: '1-zaxira', sub: 'shu serverda', icon: 'backup', x: 94, y: 24, mx: 74, my: 60, c: 'violet' },
  o: { label: '2-zaxira', sub: 'boshqa hisob, o‘chmaydi', icon: 'cloud', x: 80, y: 90, mx: 26, my: 78, c: 'blue' },
  j: { label: 'Jamoa', sub: 'tiklaydi', icon: 'user', x: 24, y: 90, mx: 74, my: 92, c: 'green' },
}
const kinds = { x: ['Hujum', 'coral'], ok: ['Tiklash', 'green'], n: ['Nusxa', 'blue'] }
export default {
  title: 'Hamma fayl qulflandi: to‘laymizmi, tiklaymizmi?', nodes, kinds,
  intro: 'Uyingizga kirib, hamma eshikning qulfini almashtirib, “yangi kalit 2 milliard” degan xat qoldirishdi. **Ransomware** shu: fayllaringiz shifrlanadi, kaliti hujumchida. Sizni bitta narsa qutqaradi: **boshqa joyda** turgan va **sinab ko‘rilgan** zaxira nusxa.',
  watch: ['Hujumchi avval nimani yo‘q qildi?', 'Ikkinchi zaxirani u nega o‘chira olmadi?'],
  variants: [
    { id: 'no', label: 'Zaxira yonida', bad: true, steps: [
      { t: 'O‘n ikki kun jimjit', d: 'Hujumchi ikki hafta oldin kirgan. U shoshilmaydi: qayerda nima borligini o‘rganadi, kalitlarni yig‘adi.', m: [{ f: 'h', t: 's', k: 'x', l: 'O‘g‘irlangan parol' }, { f: 's', t: 'd', k: 'x', l: 'Nima qayerda?' }] },
      { t: 'Avval zaxira', d: 'Birinchi ishi — **zaxirani o‘chirish**. U o‘sha serverda, o‘sha parol bilan edi.', mark: { z: 'bad' }, m: [{ f: 's', t: 'z', via: ['d'], k: 'x', l: 'Hamma nusxani o‘chir' }] },
      { t: 'Juma, 23:40', d: 'Hamma fayl bir soatda shifrlandi. Ekranda: “48 soat, 60 ming dollar”. Ma’lumot nusxasi ham olingan: “to‘lamasangiz, chiqaramiz”.', mark: { s: 'bad', d: 'bad' }, m: [{ f: 'h', t: 's', k: 'x', l: 'Shifrla' }, { f: 'h', t: 'd', via: ['s'], k: 'x', l: 'Shifrla' }] },
    ], end: { t: 'To‘lash — kafolat emas', d: 'FBI to‘lamaslikni maslahat beradi: to‘laganlarning bir qismi ma’lumotini baribir qaytarib olmagan, ko‘pi esa **yana** hujumga uchragan.' } },
    { id: 'ok', label: '3-2-1 qoidasi', steps: [
      { t: 'Zaxira qoidasi', d: '**3-2-1:** uchta nusxa, ikki xil joyda, bittasi butunlay **boshqa hisobda**. Har kecha avtomatik. Ikkinchisi 30 kun davomida o‘chirilmaydigan qilib yozilgan.', mark: { o: 'ok' }, m: [{ f: 'd', t: 'z', k: 'n', l: 'Nusxa 1' }, { f: 'd', t: 'o', k: 'n', l: 'Nusxa 2', i: '30 kun o‘chmaydi' }] },
      { t: 'O‘sha juma', d: 'Hujumchi yana kirdi va birinchi zaxirani o‘chirdi. Ikkinchisiga esa paroli yetmadi, yetganida ham bulut o‘chirishga **ruxsat bermaydi**.', mark: { s: 'bad', d: 'bad', z: 'bad' }, m: [{ f: 'h', t: 's', k: 'x', l: 'Shifrla' }, { f: 'h', t: 'o', via: ['s'], k: 'x', l: 'Nusxani o‘chir', x: '30 kungacha yopiq' }] },
      { t: 'Yangi serverda tiklash', d: 'Jamoa buzilgan serverni **tuzatmadi**, yangisini ochdi. Hamma parol almashtirildi, kirilgan teshik yopildi, keyin 2-nusxadan tiklandi.', mark: { s: 'ok', d: 'ok' }, m: [{ f: 'o', t: 'd', k: 'ok', l: 'Kechagi nusxa' }, { f: 'j', t: 's', k: 'ok', l: 'Yangi server, yangi kalitlar' }] },
      { t: 'To‘rt soat', d: 'Sayt dushanba emas, **shu kechaning o‘zida** ishladi: jamoa buni har uch oyda mashq qilgan. Yo‘qolgani — bir kunlik yozuvlar.', set: { j: { tiklash: '4 soat', 'yo‘qolgani': '1 kun' } }, ask: { q: 'Zaxira har kecha olinadi. Nimani unutish oson?', o: ['Nomini chiroyli qo‘yish', 'Undan **tiklab ko‘rish**: nusxa bor-u, ochilmasligi mumkin', 'Uni siqish'], a: 1, w: 'Sinab ko‘rilmagan zaxira — umid, himoya emas. Har uch oyda bir marta bo‘sh serverga tiklab, vaqtini o‘lchang.' } },
    ], end: { t: 'To‘lov emas, tayyorlik', d: 'Uch ish: o‘chmaydigan ikkinchi nusxa, uch oyda bir tiklash mashqi va “birinchi soatda kim nima qiladi” ro‘yxati.' } },
  ],
}
