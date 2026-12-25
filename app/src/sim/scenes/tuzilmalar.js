export default {
  kind: 'cards', title: 'Ma’lumot tuzilmalari: qaysi biri qayerda ishlaydi', cols: 4,
  intro: '**Ma’lumot tuzilmasi** — ma’lumotni saqlash usuli. Qaysi biri tanlangani qidirish yoki qo‘shish tez bo‘lishini belgilaydi. Bularni har kuni ishlatasiz, faqat nomi boshqa.\n**Nima qilasiz:** oldidagi misollarga qarab qaysi tuzilma ekanini o‘ylang, keyin kartochkani aylantiring.',
  cards: [
    { m: 'table', t: '`Map`, `Set`, Redis, kesh', s: 'qaysi tuzilma?', a: 'Hash jadval', d: 'Kalitning o‘zidan joyi hisoblanadi, shuning uchun ma’lumot qancha ko‘p bo‘lsa ham darhol topiladi: **O(1)**. Saralangan tartib kerak bo‘lsa, yaramaydi.' },
    { m: 'tree', t: 'Baza indeksi, fayl tizimi', s: 'qaysi tuzilma?', a: 'B-daraxt', d: 'Keng va past daraxt: har tugunda yuzlab kalit bor, milliard qator uchun 4–5 qavat yetadi. “100 dan 200 gacha” kabi **oraliq** qidiruv ham tez.' },
    { m: 'stack', t: 'Funksiya chaqiruvlari, undo', s: 'qaysi tuzilma?', a: 'Stek', d: 'Oxirgi qo‘yilgani birinchi olinadi, xuddi ustma-ust likopchalar kabi. `Ctrl+Z` oxirgi amalni bekor qiladi, funksiyalar ham shu tartibda tugaydi.' },
    { m: 'queue', t: 'Event loop, BullMQ, printer', s: 'qaysi tuzilma?', a: 'Navbat', d: 'Birinchi kelgani birinchi chiqadi, do‘kondagi navbat kabi. Vazifalar kelgan tartibda bajariladi.' },
    { m: 'steps', t: 'Muddatli vazifalar, top-10', s: 'qaysi tuzilma?', a: 'Uyum (heap)', d: 'Eng muhim element doim tepada turadi, uni darhol ko‘rish mumkin. Qo‘shish va olish ham tez: **O(log n)**.' },
    { m: 'branch', t: 'DOM, izohlar, JSON, papkalar', s: 'qaysi tuzilma?', a: 'Daraxt', d: 'Bitta boshlang‘ich element (ildiz) bor, qolgan har birining bitta otasi bor. Aylanib chiqish uchun rekursiya ishlatiladi.' },
    { m: 'maze', t: 'Git tarixi, npm, CI bosqichlari', s: 'qaysi tuzilma?', a: 'Graf (DAG)', d: 'Har narsa o‘zidan oldingisiga ishora qiladi va aylana hosil bo‘lmaydi. “Avval nimani o‘rnatish kerak” degan savolga javob beradi.' },
    { m: 'bars', t: 'Ro‘yxat, bufer, embedding', s: 'qaysi tuzilma?', a: 'Massiv', d: 'Elementlar xotirada yonma-yon turadi, shuning uchun raqami bo‘yicha darhol olinadi: **O(1)**. Qiymati bo‘yicha qidirish esa birma-bir ko‘rishni talab qiladi.' },
  ],
}
