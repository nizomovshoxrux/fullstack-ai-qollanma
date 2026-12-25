export default {
  kind: 'cards', title: 'Ma’lumot tuzilmalari qayerda uchraydi', cols: 4,
  intro: 'Siz ularni har kuni ishlatasiz, faqat boshqa nom bilan. Avval oldidagi misollarga qarab **qaysi tuzilma** ekanini toping, keyin kartochkani aylantiring.',
  cards: [
    { m: 'table', t: '`Map`, `Set`, Redis, kesh', s: 'qaysi tuzilma?', a: 'Hash jadval', d: 'Kalitdan manzil hisoblanadi: qidirish o‘rtacha **O(1)**. Tartib kerak bo‘lsa — yaramaydi.' },
    { m: 'tree', t: 'Baza indeksi, fayl tizimi', s: 'qaysi tuzilma?', a: 'B-daraxt', d: 'Har tugunda yuzlab kalit: milliard qatorga 4–5 qavat. **Oraliq** qidiruv (`BETWEEN`) ham tez.' },
    { m: 'stack', t: 'Funksiya chaqiruvlari, undo', s: 'qaysi tuzilma?', a: 'Stek', d: 'Oxirgi kirgan birinchi chiqadi. `Ctrl+Z`, qavslarni tekshirish, chuqurlikka yurish.' },
    { m: 'queue', t: 'Event loop, BullMQ, printer', s: 'qaysi tuzilma?', a: 'Navbat', d: 'Birinchi kirgan birinchi chiqadi. Kenglikka yurish ham shunga tayanadi.' },
    { m: 'steps', t: 'Muddatli vazifalar, top-10', s: 'qaysi tuzilma?', a: 'Uyum (heap)', d: 'Eng muhimi doim tepada: ko‘rish O(1), qo‘shish va olish **O(log n)**.' },
    { m: 'branch', t: 'DOM, izohlar, JSON, papkalar', s: 'qaysi tuzilma?', a: 'Daraxt', d: 'Bitta ildiz, har tugunning bitta otasi bor. Aylanib chiqish — rekursiya yoki stek.' },
    { m: 'maze', t: 'Git tarixi, npm, CI bosqichlari', s: 'qaysi tuzilma?', a: 'Graf (DAG)', d: 'Yo‘nalishli va siklsiz. Topologik tartib — “avval nimani o‘rnatish kerak”.' },
    { m: 'bars', t: 'Ro‘yxat, bufer, embedding', s: 'qaysi tuzilma?', a: 'Massiv', d: 'Yonma-yon xotira: indeks bo‘yicha **O(1)** va protsessor keshi uchun eng qulay.' },
  ],
}
