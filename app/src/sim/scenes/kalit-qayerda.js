// Claude API kaliti: serverda va brauzerda
const nodes = {
  u: { label: 'Foydalanuvchi', sub: 'Vue ilova', icon: 'browser', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  a: { label: 'TaskFlow API', sub: 'nazorat nuqtasi', icon: 'shield', x: 42, y: 50, mx: 74, my: 34, c: 'teal' },
  c: { label: 'Claude API', sub: 'pullik', icon: 'sparkle', x: 88, y: 22, mx: 26, my: 60, c: 'violet' },
  l: { label: 'Limit va hisob', sub: 'usage jadvali', icon: 'gauge', x: 60, y: 92, mx: 76, my: 84, c: 'amber' },
  x: { label: 'Begona odam', sub: 'DevTools ochdi', icon: 'bug', x: 12, y: 94, mx: 22, my: 90, c: 'coral' },
}
const kinds = { q: ['So‘rov', 'blue'], k: ['Kalit bilan', 'violet'], ok: ['Javob', 'green'], i: ['Hisob', 'amber'], no: ['O‘g‘irlik', 'coral'] }
export default {
  title: 'Maxfiy kalit qayerda turishi kerak', nodes, kinds, intro: '`sk-ant-…` — Claude’dan foydalanish kaliti. U sizning **hisobingizdan pul sarflaydi**: kim ko‘rsa, o‘sha ishlata oladi.', watch: ['Kalit qaysi yo‘ldan ketyapti?', 'Chegarani kim tekshiryapti?'],
  variants: [
    { id: 'srv', label: 'Serverda', steps: [
      { t: 'Brauzer o‘z serverimizga', d: 'Brauzer o‘z serverimizga savol va kirish belgisini (cookie) yubordi. Claude borligini u **bilmaydi ham**.', m: [{ f: 'u', t: 'a', k: 'q', l: 'POST /api/ai/ask' }] },
      { t: 'Avval nazorat', d: 'Server avval tekshiradi: kim so‘rayapti, bugun necha marta so‘radi, savol juda uzun emasmi? Shu yerda rad etilsa, bir tiyin ham ketmaydi.', m: [{ f: 'a', t: 'l', k: 'i', l: 'limit?' }, { f: 'l', t: 'a', k: 'ok', l: '12 / 50' }] },
      { t: 'Keyin Claude’ga', d: 'Modelga beriladigan ko‘rsatmani **server** yozadi, kalitni o‘z sozlamasidan oladi.', m: [{ f: 'a', t: 'c', k: 'k', l: 'x-api-key: sk-ant-…' }, { f: 'c', t: 'a', k: 'ok', l: 'javob + usage' }] },
      { t: 'Hisob va javob', d: 'Nechta token va qancha pul ketgani yozib qo‘yildi. Javob tekshirilib, brauzerga yuborildi.', m: [{ f: 'a', t: 'l', k: 'i', l: '1840 token' }, { f: 'a', t: 'u', k: 'ok', l: 'javob' }] },
    ], end: { t: 'Bitta eshik', d: 'Hammasi bitta eshikdan o‘tadi. Ko‘rsatmani, modelni yoki chegarani o‘zgartirish uchun ilovani yangilash shart emas.' } },
    { id: 'br', label: 'Brauzerda', bad: true, steps: [
      { t: '“Serversiz osonroq”', d: 'Kalit sayt kodining ichida. Kutubxonaning o‘zi ham ogohlantiradi: bunga ruxsat beradigan sozlama `dangerouslyAllowBrowser` (“xavfli”) deb ataladi.', mark: { a: 'off' }, m: [{ f: 'u', t: 'c', k: 'k', l: 'sk-ant-… ochiq' }] },
      { t: 'Bir daqiqada topiladi', d: 'Istalgan odam F12 bosib, “Network” bo‘limida kalitni ko‘radi. Tayyor sayt faylidan qidirsa ham topiladi. `VITE_` bilan boshlangan sozlama ham **hammaga ochiq**.', mark: { u: 'bad' }, m: [{ f: 'x', t: 'u', k: 'no', l: 'Network paneli' }, { f: 'x', t: 'c', k: 'no', l: 'sizning kalitingiz bilan' }] },
      { t: 'Ertalabki hisob', d: 'Kalit begona botga tushdi. Chegara yo‘q, kim ishlatganini ham bilib bo‘lmaydi.', mark: { c: 'bad' }, m: [{ f: 'c', t: 'l', k: 'no', l: '$ 2 400' }], ask: { q: 'Kalit GitHub’ga tushib ketdi, 10 daqiqada o‘chirdingiz. Yetarlimi?', o: ['Ha, commit o‘chdi', 'Yo‘q: botlar soniyalarda ko‘radi — kalitni **bekor qilib**, yangisini oling', 'Repo yopiq bo‘lsa yetadi'], a: 1, w: 'Tarixdan o‘chirgan bilan kalit nusxalanib bo‘lgan bo‘ladi. Birinchi ish — Console’da uni bekor qilish.' } },
    ], end: { t: 'Mobil ilova ham “brauzer”', d: 'Telefon ilovasi ham xavfli: uning fayli ochiladi va ichidagi matn o‘qiladi. Kalit faqat o‘z serveringizda tursin.' } },
  ],
}
