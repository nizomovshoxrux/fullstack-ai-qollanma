export default {
  kind: 'cards', title: 'API’dagi o‘nta eng ko‘p uchraydigan xavf', cols: 5,
  intro: 'OWASP — xavfsizlik mutaxassislari tashkiloti, u eng ko‘p uchraydigan xatolar ro‘yxatini yuritadi. Oldida hujumchi nima qilgani yozilgan: avval xato nimada ekanini o‘zingiz o‘ylab ko‘ring, keyin aylantiring.',
  cards: [
    { m: 'key:coral', t: 'Manzildagi raqamni `t_8` ga almashtirib, birovning vazifasini ochdi', s: 'API1', a: 'BOLA — obyekt darajasi', d: 'Eng ko‘p uchraydigani. Har so‘rovda vazifa kimniki ekanini tekshiring, begonasiga **404** qaytaring.' },
    { m: 'lock:coral', t: 'Parolni minglab marta sinab ko‘rdi, hech kim to‘xtatmadi', s: 'API2', a: 'Zaif autentifikatsiya', d: 'Kirish tizimi zaif. Urinishlarni cheklang, tokenlar qisqa muddatli bo‘lsin, parolni tiklash xavfsiz bo‘lsin.' },
    { m: 'braces:coral', t: 'So‘rovga `"role": "admin"` ni ham qo‘shib yubordi', s: 'API3', a: 'Maydon darajasi', d: 'Server ortiqcha maydonni qabul qildi. Kirishda faqat ruxsat berilgan maydonlar, chiqishda ham faqat ko‘rsatsa bo‘ladiganlari o‘tsin.' },
    { m: 'gauge:coral', t: '`?limit=1000000` deb million qator so‘radi', s: 'API4', a: 'Cheklanmagan resurs', d: 'Hech narsa cheklanmagan. Sahifa, fayl hajmi, vaqt va so‘rov soniga yuqori chegara qo‘ying. AI chaqiruvida — pulga ham.' },
    { m: 'user:coral', t: 'Oddiy a’zo `/admin/export` manzilini chaqirdi', s: 'API5', a: 'Funksiya darajasi', d: 'Tugma yashirilgan, lekin server rolni tekshirmagan. Har manzilda rol tekshirilsin.' },
    { m: 'bot:coral', t: 'Bot hamma chiptani 2 soniyada sotib oldi', s: 'API6', a: 'Biznes jarayonni suiiste’mol', d: 'Kodda xato yo‘q, lekin odamga mo‘ljallangan ishni dastur bajaryapti. Odam boshiga chegara va botdan himoya kerak.' },
    { m: 'globe:coral', t: 'Rasm havolasi o‘rniga serverning ichki manzilini yozdi', s: 'API7', a: 'SSRF', d: 'Server o‘zining ichki tarmog‘iga so‘rov yuborib, javobini hujumchiga berdi. Havola qayerga olib borishini yuborishdan oldin tekshiring.' },
    { m: 'sliders:coral', t: '`/debug` sahifasi ochiq, xatoda kodning ichi ko‘rinib turibdi', s: 'API8', a: 'Noto‘g‘ri sozlama', d: 'Sozlama noto‘g‘ri. Xavfsizlik headerlarini yoqing, CORS’ni aniq yozing, xatoda foydalanuvchiga qisqa matn bering.' },
    { m: 'folder:coral', t: 'Hamma unutgan eski `/api/v0` ni topdi', s: 'API9', a: 'Inventar yuritilmagan', d: 'Eski versiya va sinov serveri ham himoyalangan bo‘lsin yoki o‘chirilsin. Qanday manzillar borligini hujjatda yuriting.' },
    { m: 'cloud:coral', t: 'Hamkorning API’si zararli javob qaytardi', s: 'API10', a: 'Tashqi API’ga ishonch', d: 'Boshqa tizimdan kelgan javob ham begona ma’lumot. Uni ham sxema bilan tekshiring va kutish vaqtini cheklang.' },
  ],
}
