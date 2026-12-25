export default {
  kind: 'time', title: 'Eski API versiyasini qanday o‘chirish kerak', sx: 3.1, cats: { n: ['Yangi versiya', 'green'], d: ['Ogohlantirish', 'amber'], x: ['O‘chirish', 'coral'] },
  intro: 'Yangi API versiyasi (v2) chiqdi. Eskisini ertaga o‘chirib bo‘lmaydi: uni kimdir hali ishlatyapti. Odamlarni buzmasdan ko‘chirish tartibi mana shunday.',
  events: [
    { t: 'v2 chiqdi', w: '2026-03-01', c: 'n', d: 'Ikkala versiya **birga** ishlaydi. Eskisida hech narsa o‘zgarmagan. O‘zgarishlar ro‘yxati va o‘tish qo‘llanmasi tayyor.' },
    { t: 'Kim ishlatyapti?', w: '2026-04', c: 'n', d: 'Jurnaldan eski versiyani kim ishlatayotgani aniqlanadi: qaysi mijoz, necha marta. Bu ro‘yxatsiz keyingi qadamlarning foydasi yo‘q.' },
    { t: 'Deprecation', w: '2026-06-01', c: 'd', d: 'Eski javoblarga `Deprecation` headeri qo‘shildi: “bu versiya eskirgan”, `Link` da yangisining manzili. Hammasi hali **ishlaydi**.' },
    { t: 'Shaxsan xabar', w: '2026-07', c: 'd', d: 'Headerni ko‘pchilik ko‘rmaydi. Shuning uchun ro‘yxatdagilarga xat yuboriladi: qachon o‘chadi, nima o‘zgaradi, yordam qayerda.' },
    { t: 'Sinov o‘chirish', w: '2026-10', c: 'd', d: 'Eski versiya bir necha marta 10 daqiqaga o‘chirib-yoqiladi. Xatni o‘qimaganlar shunda qo‘ng‘iroq qiladi — haqiqiy muddatdan **oldin**.' },
    { t: 'Sunset', w: '2027-01-01', c: 'x', d: '`Sunset` headerida oldindan aytilgan sana keldi. Eski versiyaga deyarli so‘rov kelmayotgani tekshirildi.' },
    { t: '410 Gone', w: '2027-01-02', c: 'x', d: '`404` emas, `410` qaytadi: “bor edi, endi yo‘q” va yangi hujjat havolasi. Kodning o‘zini bir-ikki haftadan keyin o‘chirasiz.' },
  ],
  end: { t: 'Eng yaxshi versiya — chiqmagani', d: 'Maydon **qo‘shish** hech kimni buzmaydi, buning uchun yangi versiya kerak emas. Mobil ilovalarga kamida olti oy vaqt bering.' },
}
