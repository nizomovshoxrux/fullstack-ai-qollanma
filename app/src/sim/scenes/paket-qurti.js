// npm “worm”: o‘z-o‘zidan tarqaladigan zararli paket
const nodes = {
  h: { label: 'Hujumchi', sub: '', icon: 'bug', x: 8, y: 16, mx: 20, my: 8, c: 'coral' },
  m: { label: 'Muallif', sub: 'maintainer', icon: 'user', x: 38, y: 12, mx: 78, my: 14, c: 'amber' },
  n: { label: 'npm', sub: 'reyestr', icon: 'globe', x: 72, y: 26, mx: 50, my: 38, c: 'violet' },
  d: { label: 'Sizning CI', sub: 'install', icon: 'cog', x: 92, y: 80, mx: 78, my: 66, c: 'blue' },
  t: { label: 'Token’lar', sub: 'npm, GitHub, bulut', icon: 'key', x: 46, y: 88, mx: 24, my: 88, c: 'teal' },
}
const kinds = { x: ['Hujum', 'coral'], p: ['Publish', 'violet'], i: ['O‘rnatish', 'blue'], ok: ['Himoya', 'green'] }
export default {
  title: 'Zararli npm paketi o‘zi qanday tarqaladi', nodes, kinds, intro: 'npm’da **qurt** (worm) — o‘zi tarqaladigan zararli kod. U o‘rnatilgan har kompyuterdan tokenlarni o‘g‘irlaydi va ular bilan shu odamning paketlarini ham zararlaydi. Shunday qilib har qurbon keyingi hujumning manbasi bo‘ladi.\n**Token** — npm yoki GitHub’ga parolsiz kirish kaliti.', watch: ['Aylana qayerda yopiladi?', 'Qaysi himoya qaysi qadamni to‘xtatadi?'],
  variants: [
    { id: 'worm', label: 'Qurt tarqaldi', bad: true, steps: [
      { t: 'Birinchi token', d: 'Paket muallifiga “npm hisobingizni tasdiqlang” degan soxta xat keldi. U kirish ma’lumotini kiritdi va token hujumchiga o‘tdi.', m: [{ f: 'h', t: 'm', k: 'x', l: 'fishing xati' }, { f: 'm', t: 'h', k: 'x', l: 'npm token', set: { h: { token: '1' } } }] },
      { t: 'Zararli versiya chiqdi', d: 'Har hafta millionlab marta yuklanadigan paketning **1.2.4** versiyasi chiqdi. Kodi deyarli o‘sha, faqat o‘rnatishda ishlaydigan `preinstall` skripti qo‘shilgan.', mark: { n: 'bad' }, m: [{ f: 'h', t: 'n', k: 'p', l: 'publish 1.2.4' }] },
      { t: 'Oddiy npm install', d: 'Siz oddiy `npm install` yozdingiz. Paketni kodda ishlatish shart emas: skript **o‘rnatish paytida** ishlaydi va tokenlar, bulut kalitlari, AI sozlamalarini o‘qiydi.', mark: { d: 'bad' }, m: [{ f: 'n', t: 'd', k: 'i', l: 'preinstall' }, { f: 'd', t: 't', k: 'x', l: 'o‘qidi' }, { f: 't', t: 'h', k: 'x', l: 'yangi token’lar', set: { h: { token: '1 → 40' } } }] },
      { t: 'Sikl yopildi', d: 'O‘g‘irlangan token bilan endi **sizning** paketlaringizga ham skript qo‘shildi. Aylana yopildi: hujumchi hech narsa qilmasa ham davom etadi.', m: [{ f: 'h', t: 'n', k: 'p', l: 'yana 40 ta paket' }] },
    ], end: { t: 'Bir kechada yuzlab paket', d: 'Bunday versiyalar odatda bir necha soatda topilib, o‘chiriladi. Demak, yangi versiyani darhol olmagan odam zarar ko‘rmaydi.' } },
    { id: 'def', label: 'Himoya bilan', steps: [
      { t: 'Token o‘g‘irlashga arzimaydi', d: 'Paketni faqat CI chiqaradi va doimiy token umuman yo‘q (**trusted publishing**). Hisobda ikki bosqichli kirish yoqilgan. O‘g‘irlaydigan narsa yo‘q.', mark: { m: 'ok' }, m: [{ f: 'h', t: 'm', k: 'x', l: 'fishing xati' }, { f: 'm', t: 'h', k: 'ok', l: 'token yo‘q' }] },
      { t: 'Yangi versiya kutadi', d: '`minimumReleaseAge` — yangi versiyani 3 kun kutib oladi. Zararlisi shu vaqt ichida o‘chiriladi.', m: [{ f: 'n', t: 'd', k: 'ok', l: '1.2.4 — hali yosh' }], mark: { d: 'ok' } },
      { t: 'Skript ishlamaydi', d: 'npm 12 va pnpm’da paketlarning o‘rnatish skriptlari odatda o‘chiq. Kerak bo‘lganiga alohida ruxsat berasiz.', m: [{ f: 'n', t: 'd', k: 'ok', l: 'preinstall o‘chiq' }] },
      { t: 'O‘qisa ham kam narsa', d: 'Serverdagi tokenlar qisqa muddatli va huquqi kam. O‘g‘irlansa ham zarar oz. Hammasini almashtirish rejasi oldindan yozilgan.', mark: { t: 'ok' }, m: [{ f: 'd', t: 't', k: 'ok', l: '15 daqiqalik token' }], ask: { q: 'Paketda “provenance” (qayerda yig‘ilgani tasdiqlangan) belgisi bor. Demak xavfsizmi?', o: ['Ha, imzolangan', 'Yo‘q: CI’ning o‘zi buzilgan bo‘lsa, imzo haqiqiy, kod zararli', 'Provenance yolg‘on belgi'], a: 1, w: '2026-yil iyunida aynan shunday bo‘ldi. Bu belgi “qayerda yig‘ilgan” degan savolga javob beradi, “kodi yaxshimi” deganiga emas.' } },
    ], end: { t: 'Eng arzoni — kutish', d: 'Bitta sozlama qatori ko‘p hujumni chetlab o‘tadi. Faqat shoshilinch xavfsizlik yangilanishlari uchun istisno qoldiring.' } },
  ],
}
