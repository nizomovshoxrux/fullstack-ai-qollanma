export default {
  kind: 'time', title: 'System design: to‘qqiz bekat', sx: 2.9, cats: { q: ['Savol', 'blue'], d: ['Dizayn', 'teal'], s: ['Sinov', 'coral'], r: ['Qaror', 'green'] },
  intro: 'Har dizayn — suhbatda ham, ishda ham — shu yo‘ldan yuradi. Birinchi ikki bekatni o‘tkazib yuborgan dizayn — **taxmin**. Misol: “vazifaga izoh yozilsa, ishtirokchilarga xabar borsin”.',
  events: [
    { t: 'Tizim nima qiladi', w: '1 · funksional', c: 'q', d: 'Izoh yozilganda ishtirokchilarga saytda va emailda xabar boradi. Foydalanuvchi emailni o‘chira oladi. **Nima qilmasligini** ham ayting: SMS yo‘q.' },
    { t: 'Qanday sharoitda', w: '2 · nofunksional', c: 'q', d: 'Sonlar bilan: 20 000 odam, kuniga 15 000 izoh, saqlash p95 < 200 ms, email 1 daqiqa kechiksa bo‘ladi, **yo‘qolmasin**. Cho‘qqida soniyasiga bittadan kam — demak katta tizim kerak emas.' },
    { t: 'Qaysi qismlar', w: '3 · komponentlar', c: 'd', d: 'API, PostgreSQL, outbox, worker, email xizmati, SSE. Har quti uchun savol: “buni olib tashlasak nima buziladi?”' },
    { t: 'Ma’lumot yo‘li', w: '4 · oqim', c: 'd', d: '`POST /comments` → bitta tranzaksiyada izoh va hodisa → `201`. Qolgani **fonda**: foydalanuvchi emailni kutmaydi.' },
    { t: 'Nima yiqiladi', w: '5 · nosozlik', c: 's', d: 'Email xizmati o‘chiq — navbatda kutadi. Worker ikki marta yuborishi mumkin — `(hodisa, odam)` bo‘yicha noyob kalit. Eng qimmatli bekat shu.' },
    { t: 'Kim nimaga ishonadi', w: '6 · xavfsizlik', c: 's', d: 'Ishtirokchilar tenant ichidan olinadi. Izoh matni emailda escape qilinadi — aks holda xat ichida begona havola ketadi.' },
    { t: 'Nimani berdik', w: '7 · trade-off', c: 'r', d: 'Sinxron yuborish soddaroq bo‘lardi. Lekin email 5 soniya jim qolsa, izoh ham saqlanmasdi. Murakkablik evaziga — ishonchlilik.' },
    { t: 'Uch quti, ikki strelka', w: '8 · diagramma', c: 'r', d: 'Shuning o‘zi yetadi. Diagramma — oxirgi bekatlardan biri: avval chizilgan chiroyli rasm savollarni **yashiradi**.' },
    { t: 'Yozib qo‘ying', w: '9 · ADR', c: 'r', d: '“Outbox + BullMQ. Muqobil: to‘g‘ridan-to‘g‘ri chaqiruv. Kuniga 1 mln hodisadan oshsa, qayta ko‘ramiz”. Oxirgi gap — eng foydalisi.' },
  ],
  end: { t: 'Bir bet yetadi', d: 'Ko‘pchilik funksiyalar uchun shu hajm to‘g‘ri. Yozib qo‘ymagan qaror esa olti oydan keyin “nega bunday qilgan ekanmiz?” degan savolga aylanadi.' },
}
