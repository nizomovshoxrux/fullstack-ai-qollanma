// Sir sizishi: bulut kaliti ochiq repoga tushib qoldi
const nodes = {
  d: { label: 'Dasturchi', sub: 'git push', icon: 'user', x: 7, y: 50, mx: 24, my: 9, c: 'blue' },
  g: { label: 'GitHub', sub: 'ochiq repo', icon: 'cloud', x: 36, y: 50, mx: 74, my: 28, c: 'violet' },
  b: { label: 'Kalit qidiruvchi bot', sub: 'har push’ni o‘qiydi', icon: 'bug', x: 64, y: 12, mx: 26, my: 50, c: 'coral' },
  c: { label: 'Bulut hisobi', sub: 'serverlar, fayllar', icon: 'server', x: 93, y: 46, mx: 74, my: 70, c: 'amber' },
  p: { label: 'Push himoyasi', sub: 'sirni taniydi', icon: 'shield', x: 62, y: 92, mx: 26, my: 90, c: 'green' },
}
const kinds = { q: ['Kod', 'blue'], x: ['O‘g‘irlangan kalit', 'coral'], ok: ['Himoya', 'green'] }
export default {
  title: 'Kalit GitHub’ga tushdi: birinchi besh daqiqa', nodes, kinds,
  intro: 'Kodga parol yoki bulut kalitini yozib qo‘yish — uy kalitini eshik oldidagi gilam tagiga qo‘yishdek. Farqi shundaki, internetda **har bir gilamni** soniyasiga minglab dastur ko‘taradi.',
  watch: ['Faylni o‘chirib, yana push qilish yordam beradimi?', 'Kalit umuman bo‘lmasa-chi?'],
  variants: [
    { id: 'no', label: 'Kalit kodda', bad: true, steps: [
      { t: 'Bitta qator', d: 'Dasturchi sinash uchun bulut kalitini kodga yozdi va push qildi. Repo ochiq.', m: [{ f: 'd', t: 'g', k: 'q', l: 'git push', i: 'config.js ichida kalit' }] },
      { t: 'Bir daqiqada topildi', d: 'GitHub’dagi yangi o‘zgarishlar ochiq oqim bo‘lib turadi. Botlar undan kalitga o‘xshagan matnni qidiradi. Topilishi — **daqiqalar**.', mark: { g: 'bad' }, m: [{ f: 'b', t: 'g', k: 'x', l: 'Kalitga o‘xshash matn bormi?' }, { f: 'g', t: 'b', k: 'x', l: 'AKIA…', i: 'bulut kaliti' }] },
      { t: 'Sinab ko‘rildi', d: 'Bot kalitni sinadi: ishlayapti. O‘nlab qimmat server ishga tushdi: kimdir hisobingizdan kriptovalyuta topyapti. Ertalab hisob-faktura — $14 000.', mark: { c: 'bad' }, set: { c: { xarajat: '$14 000' } }, m: [{ f: 'b', t: 'c', k: 'x', l: '40 ta server och' }] },
      { t: 'O‘chirish yordam bermadi', d: 'Dasturchi qatorni o‘chirib, yana push qildi. Lekin **git tarixida** eski versiya turibdi, botlarda esa nusxasi bor.', m: [{ f: 'd', t: 'g', k: 'q', l: 'Kalitni o‘chirdim' }, { f: 'b', t: 'c', k: 'x', l: 'Kalit hali ishlayapti' }], ask: { q: 'Birinchi navbatda nima qilish kerak?', o: ['Git tarixini tozalash', 'Kalitni **bekor qilish** va yangisini olish', 'Repo’ni yopish'], a: 1, w: 'Sizib chiqqan kalit — begona kalit. Avval uni ishlamaydigan qiling, tarixni keyin tozalaysiz.' } },
    ], end: { t: 'Sizib chiqqan kalitni “qaytarib olib” bo‘lmaydi', d: 'Faqat bekor qilish mumkin. Shuning uchun har kalitni qanday almashtirishni **oldindan** biling.' } },
    { id: 'ok', label: 'Himoya bilan', steps: [
      { t: 'Push to‘xtatildi', d: 'GitHub’ning **push protection** sozlamasi kalitni tanidi va qabul qilmadi. Xato kompyuterdan chiqmay turib ushlandi.', mark: { p: 'ok' }, m: [{ f: 'd', t: 'g', k: 'q', l: 'git push', x: 'Ichida kalit bor' }, { f: 'p', t: 'd', k: 'ok', l: 'config.js, 12-qator' }] },
      { t: 'Kalitning o‘rni — sirlar ombori', d: 'Kodda faqat nomi qoladi: `process.env.S3_KEY`. Qiymati **sirlar omborida**: kim, qachon o‘qigani yoziladi, 90 kunda almashadi.', m: [{ f: 'd', t: 'g', k: 'ok', l: 'process.env.S3_KEY' }] },
      { t: 'Undan ham yaxshi: kalitsiz', d: 'CI va server bulutga **doimiy kalitsiz** kiradi: “men shu repo’ning shu branch’iman” deb isbotlaydi va 15 daqiqalik ruxsat oladi. Bu **OIDC** deyiladi. O‘g‘irlaydigan narsaning o‘zi yo‘q.', mark: { c: 'ok' }, m: [{ f: 'g', t: 'c', k: 'ok', l: 'Men app.uz repo’siman' }, { f: 'c', t: 'g', k: 'ok', l: 'Ruxsat: 15 daqiqa' }] },
    ], end: { t: 'Uch qadam', d: '1) push’da tekshirish; 2) sirlar ombori va muntazam almashtirish; 3) iloji bor joyda doimiy kalitdan voz kechish.' } },
  ],
}
