export default {
  kind: 'anatomy', title: 'JWT: uch qism, ikki nuqta',
  intro: '**JWT** — server imzo qo‘ygan matn: “bu odam u_42, muddati 9:15 gacha”. U **shifrlangan emas**: ichini istalgan odam o‘qiy oladi. Lekin o‘zgartira olmaydi — imzo mos kelmay qoladi.',
  rows: [[['eyJhbGciOiJIUzI1NiIs…', 'h'], '.', ['eyJzdWIiOiJ1XzQyIi…', 'p'], '.', ['Q2xhdWRlIGlzIG5p…', 's']], [['"alg": "HS256"', 'alg'], ' ', ['"kid": "2026-11"', 'kid']], [['"sub": "u_42"', 'sub'], ' ', ['"aud": "taskflow-api"', 'aud'], ' ', ['"exp": 1798761600', 'exp']]],
  parts: {
    h: { t: 'Header', c: 'blue', d: '**Sarlavha.** Qaysi usul va qaysi kalit bilan imzolangani. Ko‘rinishi tushunarsiz bo‘lsa ham, bu shifrlash emas, faqat yozish usuli (base64url).' },
    alg: { t: 'Algoritm', c: 'blue', d: 'Imzo usuli. Server uni **shu yerdan o‘qib ishonmasin**: ruxsat berilgan usul kodda yozilgan bo‘lsin. Aks holda hujumchi `alg: "none"` deb yozib, imzosiz o‘tib ketadi.' },
    kid: { t: 'Kalit raqami', c: 'cyan', d: 'Kalit raqami. Kalit yangilanganda eskisi bilan berilgan tokenlar ham bir muddat ishlaydi. Raqam qaysi kalit bilan tekshirishni aytadi.' },
    p: { t: 'Payload', c: 'violet', d: '**Ma’lumot qismi**, undagi maydonlar *claim* deyiladi. Bu yerga parol yoki telefon yozmang: uni ochib o‘qish bir qatorlik ish.' },
    sub: { t: 'Kim', c: 'violet', d: 'Kim: foydalanuvchining `id` si. Roli ham yozilishi mumkin, lekin u token tugaguncha **eskiradi**: adminlikdan olingan odam yana 15 daqiqa admin bo‘lib qoladi.' },
    aud: { t: 'Kim uchun', c: 'teal', d: 'Qaysi xizmat uchun. Tekshirilmasa, boshqa ilovangiz uchun berilgan token bu yerda ham o‘tib ketadi.' },
    exp: { t: 'Qachongacha', c: 'amber', d: 'Qachongacha ishlaydi. 5–15 daqiqa qiling: tokenni qaytarib olib bo‘lmaydi, shuning uchun qisqa yashasin.' },
    s: { t: 'Imzo', c: 'coral', d: '**Imzo.** Birinchi ikki qism va maxfiy kalitdan hisoblanadi. Bitta harf o‘zgarsa ham mos kelmaydi, kalitni bilmagan odam yangisini yasay olmaydi.' },
  },
  end: { t: 'Tekshiruv tartibi', d: 'Tekshirish tartibi: usul ruxsat etilganmi → imzo → muddati → kim bergan → kim uchun. Birortasi o‘tmasa — `401`. Buni qo‘lda yozmang, `jose` kutubxonasi bor.' },
}
