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
  title: 'O‘zi tarqaladigan paket', nodes, kinds, intro: '2025-yil kuzidan beri npm’da “worm”lar bor: qurbon bo‘lgan har kompyuter **keyingi hujum manbasi**ga aylanadi.', watch: ['Sikl qayerda yopiladi?', 'Qaysi himoya qaysi halqani uzadi?'],
  variants: [
    { id: 'worm', label: 'Qurt tarqaldi', bad: true, steps: [
      { t: 'Birinchi token', d: 'Muallifga “npm hisobingizni tasdiqlang” degan soxta xat. Yoki CI’dagi `pull_request_target` teshigi.', m: [{ f: 'h', t: 'm', k: 'x', l: 'fishing xati' }, { f: 'm', t: 'h', k: 'x', l: 'npm token', set: { h: { token: '1' } } }] },
      { t: 'Zararli versiya chiqdi', d: 'Haftasiga millionlab marta yuklanadigan paketning **1.2.4** versiyasi. Kodi deyarli o‘sha, faqat `preinstall` qo‘shilgan.', mark: { n: 'bad' }, m: [{ f: 'h', t: 'n', k: 'p', l: 'publish 1.2.4' }] },
      { t: 'Oddiy npm install', d: 'Kodni import qilish shart emas: skript **o‘rnatish paytida** ishlaydi. Atrofdagi `~/.npmrc`, `GITHUB_TOKEN`, bulut kalitlari, AI agent sozlamalari — hammasi o‘qiladi.', mark: { d: 'bad' }, m: [{ f: 'n', t: 'd', k: 'i', l: 'preinstall' }, { f: 'd', t: 't', k: 'x', l: 'o‘qidi' }, { f: 't', t: 'h', k: 'x', l: 'yangi token’lar', set: { h: { token: '1 → 40' } } }] },
      { t: 'Sikl yopildi', d: 'O‘g‘irlangan token bilan **sizning** paketlaringiz ham zararlanadi. Endi qurt o‘zi yuradi, hujumchi kerak emas.', m: [{ f: 'h', t: 'n', k: 'p', l: 'yana 40 ta paket' }] },
    ], end: { t: 'Bir kechada yuzlab paket', d: 'Zararli versiyalar odatda bir necha soat ichida topiladi va o‘chiriladi. Demak, **shoshilmagan** odam zarar ko‘rmaydi.' } },
    { id: 'def', label: 'Himoya bilan', steps: [
      { t: 'Token o‘g‘irlashga arzimaydi', d: 'Publish faqat **trusted publishing** (OIDC) orqali: doimiy token yo‘q. Hisobda 2FA.', mark: { m: 'ok' }, m: [{ f: 'h', t: 'm', k: 'x', l: 'fishing xati' }, { f: 'm', t: 'h', k: 'ok', l: 'token yo‘q' }] },
      { t: 'Yangi versiya kutadi', d: '`minimumReleaseAge` — 3 kun. Zararli versiya chiqdi — sizga yetib kelguncha o‘chirilgan bo‘ladi.', m: [{ f: 'n', t: 'd', k: 'ok', l: '1.2.4 — hali yosh' }], mark: { d: 'ok' } },
      { t: 'Skript ishlamaydi', d: 'npm 12 va pnpm’da install skriptlari standart holatda o‘chiq. Kerakligi — ro‘yxat bilan ochiladi.', m: [{ f: 'n', t: 'd', k: 'ok', l: 'preinstall o‘chiq' }] },
      { t: 'O‘qisa ham kam narsa', d: 'CI’da qisqa muddatli va kam huquqli token’lar. Hodisa bo‘lsa — hammasini almashtirish rejasi tayyor.', mark: { t: 'ok' }, m: [{ f: 'd', t: 't', k: 'ok', l: '15 daqiqalik token' }], ask: { q: 'Paketda “provenance” belgisi bor. Demak xavfsizmi?', o: ['Ha, imzolangan', 'Yo‘q: CI’ning o‘zi buzilgan bo‘lsa, imzo haqiqiy, kod zararli', 'Provenance yolg‘on belgi'], a: 1, w: '2026-yil iyunida aynan shunday bo‘ldi. Provenance “qayerda yig‘ilgan”ini aytadi, “yaxshi kod” deganini emas.' } },
    ], end: { t: 'Eng arzoni — kutish', d: 'Bitta sozlama qatori hujumlarning katta qismini chetlab o‘tadi. Shoshilinch xavfsizlik yangilanishi uchun istisno qoldiring.' } },
  ],
}
