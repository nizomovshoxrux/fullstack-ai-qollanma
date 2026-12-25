export default {
  kind: 'cards', title: 'OWASP API Top 10 (2023)', cols: 5,
  intro: 'O‘nta xavf. Oldida — hujumchi nima qilishi, orqasida — nomi va TaskFlow’dagi himoya. Avval nomini eslashga harakat qiling.',
  cards: [
    { m: 'key:coral', t: 'ID’ni `t_8` ga almashtirib ko‘rdi', s: 'API1', a: 'BOLA — obyekt darajasi', d: 'Eng ko‘p uchraydigani. Har so‘rovda egasi tekshiriladi, begonasiga **404**.' },
    { m: 'lock:coral', t: 'Parolni cheksiz tanlab ko‘rdi', s: 'API2', a: 'Zaif autentifikatsiya', d: 'Urinishlar chegarasi, qisqa access token, passkey, xavfsiz parol tiklash.' },
    { m: 'braces:coral', t: '`"role": "admin"` ni ham qo‘shib yubordi', s: 'API3', a: 'Maydon darajasi', d: 'Kirishda `strictObject`, chiqishda javob sxemasi: ortiqcha maydon o‘qilmaydi ham, yozilmaydi ham.' },
    { m: 'gauge:coral', t: '`?limit=1000000` so‘radi', s: 'API4', a: 'Cheklanmagan resurs', d: 'Sahifa hajmi, tana hajmi, vaqt va so‘rov soniga yuqori chegara. AI chaqiruvlarida — pul chegarasi ham.' },
    { m: 'user:coral', t: 'Oddiy a’zo `/admin/export` ni chaqirdi', s: 'API5', a: 'Funksiya darajasi', d: 'Har endpoint’da rol tekshiruvi. Matritsa testi unutilganini topadi.' },
    { m: 'bot:coral', t: 'Bot chiptalarni 2 soniyada sotib oldi', s: 'API6', a: 'Biznes jarayonni suiiste’mol', d: 'Texnik xato yo‘q — odamga mo‘ljallangan jarayonni dastur bosyapti. Kutish, limit, tekshiruv.' },
    { m: 'globe:coral', t: 'Rasm URL’i o‘rniga `http://169.254.169.254`', s: 'API7', a: 'SSRF', d: 'Server ichki tarmoqqa so‘rov yuboradi. Host va IP tekshiruvi, redirect’larni cheklash.' },
    { m: 'sliders:coral', t: '`/debug` ochiq, xatoda stack trace', s: 'API8', a: 'Noto‘g‘ri sozlama', d: 'Xavfsizlik header’lari, aniq CORS, production’da qisqa xato matni.' },
    { m: 'folder:coral', t: 'Unutilgan `/api/v0` ni topdi', s: 'API9', a: 'Inventar yuritilmagan', d: 'Eski versiya va sinov muhiti ham himoyalangan bo‘lsin yoki o‘chirilsin. OpenAPI — ro‘yxat.' },
    { m: 'cloud:coral', t: 'Hamkor API’si zararli javob qaytardi', s: 'API10', a: 'Tashqi API’ga ishonch', d: 'Uning javobi ham **foydalanuvchi kiritmasi**dek: Zod, timeout, redirect’siz.' },
  ],
}
