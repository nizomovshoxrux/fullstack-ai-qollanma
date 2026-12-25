// Holatsiz servis: sessiya va fayllar tashqarida
const nodes = {
  z: { label: 'Aziz', sub: 'brauzer', icon: 'user', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  l: { label: 'Load balancer', sub: '', icon: 'scales', x: 30, y: 50, mx: 74, my: 24, c: 'violet' },
  a: { label: 'API 1', sub: '', icon: 'server', x: 56, y: 16, mx: 24, my: 48, c: 'teal' },
  b: { label: 'API 2', sub: '', icon: 'server', x: 56, y: 86, mx: 76, my: 48, c: 'teal' },
  r: { label: 'Redis', sub: 'sessiyalar', icon: 'zap', x: 92, y: 24, mx: 26, my: 86, c: 'coral' },
  s: { label: 'S3', sub: 'fayllar', icon: 'bucket', x: 92, y: 80, mx: 76, my: 86, c: 'amber' },
}
const kinds = { q: ['So‘rov', 'blue'], w: ['Saqlash', 'amber'], ok: ['Javob', 'green'], no: ['Topilmadi', 'coral'] }
export default {
  title: 'Holatsiz servis: istalgan nusxa javob beradi', nodes, kinds, intro: 'Dasturning ikkinchi nusxasini ishga tushirish oson. Lekin birinchi server kim kirganini **o‘z xotirasida** eslab qolgan bo‘lsa, ikkinchisi buni bilmaydi. O‘zida hech narsa saqlamaydigan server **holatsiz** (stateless) deyiladi.', watch: ['Kim kirgani qayerda yozib qo‘yildi?', 'Server o‘chsa, nima yo‘qoladi?'],
  variants: [
    { id: 'bad', label: 'Xotirada', bad: true, steps: [
      { t: 'Kirish: API 1', d: 'Aziz tizimga kirdi. Birinchi server buni o‘z xotirasiga yozib qo‘ydi. Yuklagan rasmi ham shu serverning papkasida.', m: [{ f: 'z', t: 'l', k: 'q', l: 'POST /login' }, { f: 'l', t: 'a', k: 'q', l: 'login', set: { a: { sessiya: 'Aziz', rasm: 'avatar.png' } } }, { f: 'a', t: 'z', via: ['l'], k: 'ok', l: 'cookie' }] },
      { t: 'Keyingi so‘rov: API 2', d: 'Load balancer keyingi so‘rovni ikkinchi serverga yubordi. U Azizni birinchi marta ko‘ryapti: “**siz kimsiz?**” Aziz yana kirish sahifasiga tushdi.', mark: { b: 'bad' }, m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'z', via: ['l'], k: 'no', l: '401' }] },
      { t: 'Vaqtincha yamoq: sticky session', d: 'Vaqtincha yechim: “Azizni doim birinchi serverga yubor” (**sticky session**). Lekin o‘sha server qayta ishga tushsa, hamma **chiqib ketadi**.', mark: { a: 'bad' }, m: [{ f: 'l', t: 'a', k: 'q', l: 'doim shu yerga' }, { f: 'a', t: 'z', via: ['l'], k: 'no', l: 'restart: sessiya yo‘q' }] },
    ], end: { t: 'Kundalik alomati', d: 'Belgilari: “goh kiraman, goh chiqib ketaman”, “rasm ba’zan ochilmaydi”. Sababi bitta: ikki server, ma’lumot esa bittasining ichida.' } },
    { id: 'ok', label: 'Tashqarida', steps: [
      { t: 'Sessiya Redis’da, fayl S3’da', d: 'Endi kim kirgani **Redis’da**, rasmlar **S3 omborida** — ikkala server ham ko‘radigan umumiy joyda.', m: [{ f: 'z', t: 'l', k: 'q', l: 'POST /login' }, { f: 'l', t: 'a', k: 'q', l: 'login' }, { f: 'a', t: 'r', k: 'w', l: 'sess:k3f9', set: { r: { 'sess:k3f9': 'Aziz' } } }, { f: 'a', t: 's', k: 'w', l: 'avatar.png', set: { s: { fayl: 'avatar.png' } } }] },
      { t: 'Istalgan nusxa', d: 'So‘rov ikkinchi serverga tushdi. U ham o‘sha joydan o‘qidi. Aziz hech narsani sezmadi.', m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'r', k: 'q', l: 'sess:k3f9?' }, { f: 'r', t: 'b', k: 'ok', l: 'Aziz' }, { f: 'b', t: 'z', via: ['l'], k: 'ok', l: '200' }] },
      { t: 'Nusxani o‘chiramiz', d: 'Birinchi server o‘chirildi — hech narsa yo‘qolmadi. Endi serverlarni xohlagancha qo‘shib, olib turish mumkin.', mark: { a: 'off' }, m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'z', via: ['l'], k: 'ok', l: '200' }], ask: { q: 'Dastur ichidagi taymer har kecha hisobot yuboradi. Dasturning uch nusxasi ishlayapti. Nima bo‘ladi?', o: ['Bitta xat', '**Uchta** bir xil xat', 'Xat umuman ketmaydi'], a: 1, w: 'Taymer har nusxada alohida ishlaydi. Jadval bo‘yicha ish bitta joyda tursin: navbat rejalashtiruvchisi yoki cron.' } },
    ], end: { t: 'Tekshirish', d: 'O‘zingizni tekshiring: istalgan serverni to‘satdan o‘chiring. Hech kim sezmasa — to‘g‘ri qilgansiz.' } },
  ],
}
