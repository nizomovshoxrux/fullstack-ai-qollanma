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
  title: 'API kaliti qayerda turadi', nodes, kinds, intro: '`sk-ant-…` — hisobingizdan pul yechish huquqi. Uni kim ko‘rsa, o‘sha ishlatadi.', watch: ['Kalit qaysi strelkada ketyapti?', 'Kim limitni tekshiryapti?'],
  variants: [
    { id: 'srv', label: 'Serverda', steps: [
      { t: 'Brauzer o‘z serverimizga', d: 'Faqat sessiya cookie’si va savol. Claude haqida brauzer **hech narsa bilmaydi**.', m: [{ f: 'u', t: 'a', k: 'q', l: 'POST /api/ai/ask' }] },
      { t: 'Avval nazorat', d: 'Kim so‘rayapti, bugun nechta so‘rov qildi, savol juda uzun emasmi. Shu yerda rad etilsa — bir tiyin ham sarflanmaydi.', m: [{ f: 'a', t: 'l', k: 'i', l: 'limit?' }, { f: 'l', t: 'a', k: 'ok', l: '12 / 50' }] },
      { t: 'Keyin Claude’ga', d: 'Prompt’ni **server** yig‘adi, kalit muhit o‘zgaruvchisidan olinadi.', m: [{ f: 'a', t: 'c', k: 'k', l: 'x-api-key: sk-ant-…' }, { f: 'c', t: 'a', k: 'ok', l: 'javob + usage' }] },
      { t: 'Hisob va javob', d: 'Token va narx yozib qo‘yildi. Javob tekshirilib, brauzerga ketdi.', m: [{ f: 'a', t: 'l', k: 'i', l: '1840 token' }, { f: 'a', t: 'u', k: 'ok', l: 'javob' }] },
    ], end: { t: 'Bitta eshik', d: 'Prompt’ni o‘zgartirish, modelni almashtirish, limit qo‘yish, o‘chirib qo‘yish — hammasi shu yerda, ilovani yangilamasdan.' } },
    { id: 'br', label: 'Brauzerda', bad: true, steps: [
      { t: '“Serversiz osonroq”', d: 'Kalit frontend kodida. SDK ham ogohlantiradi: opsiya nomi `dangerouslyAllowBrowser`.', mark: { a: 'off' }, m: [{ f: 'u', t: 'c', k: 'k', l: 'sk-ant-… ochiq' }] },
      { t: 'Bir daqiqada topiladi', d: 'DevTools → Network → header. Build qilingan faylda ham matn qidiruvi yetadi. `VITE_` bilan boshlangan o‘zgaruvchi — **ommaviy**.', mark: { u: 'bad' }, m: [{ f: 'x', t: 'u', k: 'no', l: 'Network paneli' }, { f: 'x', t: 'c', k: 'no', l: 'sizning kalitingiz bilan' }] },
      { t: 'Ertalabki hisob', d: 'Kalit sotildi yoki botga ulandi. Limit yo‘q, kim ishlatganini bilib bo‘lmaydi.', mark: { c: 'bad' }, m: [{ f: 'c', t: 'l', k: 'no', l: '$ 2 400' }], ask: { q: 'Kalit GitHub’ga tushib ketdi, 10 daqiqada o‘chirdingiz. Yetarlimi?', o: ['Ha, commit o‘chdi', 'Yo‘q: botlar soniyalarda ko‘radi — kalitni **bekor qilib**, yangisini oling', 'Repo yopiq bo‘lsa yetadi'], a: 1, w: 'Tarixdan o‘chirish izni yo‘qotmaydi. Birinchi ish — konsolda kalitni o‘chirish.' } },
    ], end: { t: 'Mobil ilova ham “brauzer”', d: 'APK ochiladi, ichidagi matn o‘qiladi. Kalit faqat o‘zingiz boshqaradigan serverda.' } },
  ],
}
