export default {
  kind: 'time', title: 'API versiyasining hayoti', sx: 3.1, cats: { n: ['Yangi versiya', 'green'], d: ['Ogohlantirish', 'amber'], x: ['O‘chirish', 'coral'] },
  intro: 'Eski versiyani “ertaga o‘chiramiz” deb bo‘lmaydi: uni kimdir ishlatyapti. Mana shu yo‘l — mijozlarni sindirmasdan ko‘chirishning tartibi.',
  events: [
    { t: 'v2 chiqdi', w: '2026-03-01', c: 'n', d: 'Ikkala versiya **yonma-yon** ishlaydi. v1 javoblari o‘zgarmagan — mijoz hech narsani sezmaydi. Changelog va migratsiya qo‘llanmasi tayyor.' },
    { t: 'Kim ishlatyapti?', w: '2026-04', c: 'n', d: 'Log yoki metrikada v1 chaqiruvchilar ro‘yxati: API kaliti, versiya, soni. Ro‘yxat bo‘lmasa, keyingi qadamlarning ma’nosi yo‘q.' },
    { t: 'Deprecation', w: '2026-06-01', c: 'd', d: 'v1 javoblarida `Deprecation: @1780272000` (RFC 9745) va `Link: </v2/tasks>; rel="successor-version"`. Hujjatda ham “eskirgan” belgisi. Hamma narsa hali **ishlaydi**.' },
    { t: 'Shaxsan xabar', w: '2026-07', c: 'd', d: 'Header’ni ko‘pchilik ko‘rmaydi. Ro‘yxatdagi mijozlarga e-pochta: muddat, nima o‘zgaradi, qancha ish, yordam qayerda.' },
    { t: 'Sinov o‘chirish', w: '2026-10', c: 'd', d: '“Brownout”: v1 bir necha marta 10 daqiqaga o‘chirib yoqiladi. Xatni o‘qimaganlar aynan shunda qo‘ng‘iroq qiladi — haqiqiy muddatdan **oldin**.' },
    { t: 'Sunset', w: '2027-01-01', c: 'x', d: '`Sunset` header’ida (RFC 8594) oldindan aytilgan sana keldi. Qolgan trafik nolga yaqin ekaniga ishonch hosil qilindi.' },
    { t: '410 Gone', w: '2027-01-02', c: 'x', d: '`404` emas, `410`: “bor edi, endi yo‘q”. Javobda yangi versiya hujjatiga havola. Kodni esa bir-ikki haftadan keyin o‘chirasiz.' },
  ],
  end: { t: 'Eng yaxshi versiya — chiqmagani', d: 'Maydon **qo‘shish** hech kimni buzmaydi. v2 faqat ma’nosi yoki shakli o‘zgarsa kerak. Mobil ilovalar uchun muddat kamida olti oy.' },
}
