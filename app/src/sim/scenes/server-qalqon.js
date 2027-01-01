// Serverni mustahkamlash: tashqaridan ichkariga yetti qatlam
const layers = [
  { id: 'c', l: 'Bulut firewall', s: 'faqat 80, 443', c: 'cyan', m: 'cloud', d: 'Server oldidagi birinchi eshik.' },
  { id: 's', l: 'SSH', s: 'faqat kalit, faqat VPN', c: 'blue', m: 'key', d: 'Serverga kirish usuli.' },
  { id: 'u', l: 'Yangilanishlar', s: 'har kecha avtomatik', c: 'green', m: 'loop', d: 'Ma’lum xatolarni yopish.' },
  { id: 'k', l: 'Konteyner', s: 'root emas, faqat o‘qish', c: 'violet', m: 'box', d: 'Dasturning alohida xonasi.' },
  { id: 'a', l: 'Dastur', s: 'kam ruxsatli hisob', c: 'teal', m: 'server', d: 'Kodingiz.' },
  { id: 'd', l: 'Ma’lumot', s: 'shifrlangan, zaxirasi bor', c: 'amber', m: 'database', d: 'Eng qimmat narsa.' },
]
export default {
  kind: 'stack', title: 'Serverni mustahkamlash: olti qatlam', layers,
  intro: 'Yangi olingan server — qulfi zavodda qo‘yilgan uy: hamma bir xil kalitni biladi. Uni **mustahkamlash** (hardening) kerak. Har qatlam oldingisi buzilgan deb hisoblaydi va o‘z eshigini alohida qulflaydi.',
  watch: ['Hujum qaysi qatlamda to‘xtadi?', 'Bitta qatlam ishlamasa, keyingisi nima qiladi?'],
  variants: [
    { id: 'ok', label: 'Hujum qayerda to‘xtaydi', steps: [
      { t: 'Port skaneri', on: 'c', d: 'Skaner bazaning `5432` portini qidirdi. Bulut firewall’da faqat `80` va `443` ochiq. So‘rov servergacha **yetib ham kelmadi**.', go: [['top', 'c', 'coral', '5432?']], x: { c: 'ok' } },
      { t: 'SSH’ga parol terish', on: 's', d: 'Internetdagi har serverga kuniga minglab marta `root / 123456` teriladi. Bu yerda **parol umuman yo‘q**: faqat kalit fayl bilan va faqat VPN ichidan.', go: [['top', 'c', 'coral', 'root / 123456'], ['c', 's', 'coral', 'root / 123456']], x: { s: 'ok' } },
      { t: 'Eski xato', on: 'u', d: 'Veb-server dasturida xato topildi va tuzatmasi chiqdi. Hujumchilar tuzatma chiqqan **kunning o‘zida** uni sinab ko‘ra boshlaydi. Server kechasi o‘zi yangilangan edi.', go: [['s', 'u', 'coral', 'ma’lum zaiflik']], x: { u: 'ok' } },
      { t: 'Dastur buzildi', on: 'k', d: 'Aytaylik, kodingizdagi xato orqali konteynerga kirildi. U yerda foydalanuvchi **root emas**, disk faqat o‘qiladi, yangi dastur yuklab olib bo‘lmaydi. Xona qulflangan.', go: [['u', 'k', 'coral', 'fayl yozish'], ['k', 'a', 'coral', 'dastur o‘rnatish']], x: { a: 'bad', k: 'ok' } },
      { t: 'Ma’lumot', on: 'd', d: 'Dastur hisobi faqat o‘z jadvallarini ko‘radi. Disk **shifrlangan**, zaxira nusxa esa boshqa joyda va uni shu serverdan o‘chirib bo‘lmaydi.', go: [['a', 'd', 'coral', 'DROP TABLE']], x: { d: 'ok' } },
    ], end: { t: 'Har qatlam “oldingisi buzildi” deb quriladi', d: 'Bitta mukammal devor emas, oltita oddiy eshik. Hujumchi hammasidan o‘tishi kerak, siz esa bittasida ushlasangiz yetadi.' } },
    { id: 'no', label: 'Zavod sozlamasi', bad: true, steps: [
      { t: 'Hammasi ochiq', on: 'c', d: 'Server “ishlab ketsin” deb barcha portlar ochiq qoldirilgan. Skaner 4 daqiqada topdi.', go: [['top', 'c', 'coral', 'nima ochiq?'], ['c', 's', 'coral', '22 ochiq']], x: { c: 'bad' } },
      { t: 'Parol topildi', on: 's', d: '`root` bilan parol orqali kirish yoqilgan. Uch kundan keyin parol topildi.', go: [['s', 'a', 'coral', 'root']], x: { s: 'bad' } },
      { t: 'Root — hamma narsa', on: 'd', d: 'Root hammasini qila oladi: bazani nusxalash, zaxirani o‘chirish, jurnalni tozalash. Bitta qatlam buzildi — qolgani yo‘q edi.', go: [['a', 'd', 'coral', 'nusxa va o‘chirish']], x: { u: 'off', k: 'off', a: 'bad', d: 'bad' } },
    ], end: { t: 'Zavod sozlamasi — vaqtinchalik', d: 'Bu ro‘yxatni bir marta qo‘lda qilmang, **skript** qilib yozing. Yangi server o‘sha skript bilan tayyor chiqadi.' } },
  ],
}
