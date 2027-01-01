// Hujum yuzasi: internetdan ko‘rinadigan hamma narsa
const nodes = {
  b: { label: 'Skaner', sub: 'butun internetni aylanadi', icon: 'bug', x: 6, y: 50, mx: 22, my: 8, c: 'coral' },
  f: { label: 'Firewall', sub: 'qaysi eshik ochiq', icon: 'wall', x: 34, y: 50, mx: 74, my: 22, c: 'green' },
  a: { label: 'Sayt va API', sub: 'app.uz :443', icon: 'server', x: 62, y: 12, mx: 24, my: 40, c: 'blue' },
  t: { label: 'Eski sinov sayti', sub: 'test.app.uz', icon: 'box', x: 92, y: 34, mx: 76, my: 54, c: 'amber' },
  p: { label: 'Admin panel', sub: 'admin.app.uz', icon: 'panel', x: 62, y: 88, mx: 24, my: 72, c: 'violet' },
  d: { label: 'Baza', sub: 'port 5432', icon: 'database', x: 92, y: 88, mx: 76, my: 90, c: 'teal' },
}
const kinds = { x: ['Skanerlash', 'coral'], o: ['Ochiq eshik', 'amber'], ok: ['Himoya', 'green'] }
export default {
  title: 'Internet sizni har kuni tekshiradi', nodes, kinds,
  intro: 'Yangi server internetga chiqqach, uni **bir necha daqiqada** dasturlar topadi: ular hamma manzilni ketma-ket aylanadi. Sizni shaxsan tanlashmaydi, faqat ochiq eshik izlashadi. Internetdan ko‘rinadigan hamma narsa — **hujum yuzasi**.',
  watch: ['Qaysi eshik haqiqatan hammaga kerak?', 'Unutilgan sayt nega eng xavflisi?'],
  variants: [
    { id: 'no', label: 'Hamma eshik ochiq', bad: true, mark: {}, steps: [
      { t: 'Kim bor?', d: 'Skaner manzilga qisqa so‘rov yuboradi: “qaysi portlar ochiq?” Firewall sozlanmagan, hammasi javob berdi.', m: [{ f: 'b', t: 'f', k: 'x', l: 'Qaysi portlar ochiq?' }, { f: 'f', t: 'b', k: 'o', l: '22, 443, 5432, 8080' }] },
      { t: 'Baza tashqariga qarab turibdi', d: 'Dasturchi bazaga uydan ulanish uchun `5432` portni ochgan va unutgan. Endi butun dunyo unga parol terib ko‘ra oladi.', mark: { d: 'bad' }, m: [{ f: 'b', t: 'd', via: ['f'], k: 'x', l: 'postgres / postgres', i: 'eng ko‘p uchraydigan parol' }] },
      { t: 'Unutilgan sinov sayti', d: 'Bir yil oldingi sinov nusxasi hali ishlayapti: eski versiya, yangilanmagan, ichida **haqiqiy mijozlar** nusxasi. Nomini topish oson: har HTTPS sertifikat ochiq ro‘yxatga yoziladi.', mark: { t: 'bad' }, m: [{ f: 'b', t: 't', via: ['f'], k: 'x', l: 'test.app.uz', i: 'sertifikatlar ro‘yxatidan' }] },
      { t: 'Admin panel', d: 'Boshqaruv sahifasi hamma uchun ochiq. Undagi bitta xato — butun tizim. 2026-yildagi AI hujumlarining ko‘pi aynan shunday ochiq panellardan boshlangan.', mark: { p: 'bad' }, m: [{ f: 'b', t: 'p', via: ['f'], k: 'x', l: 'admin.app.uz', i: 'parol terib ko‘rish' }] },
    ], end: { t: 'To‘rtta eshik, bittasi kerak edi', d: 'Foydalanuvchiga faqat `443` kerak. Qolgan uchtasi — faqat hujumchiga foyda.' } },
    { id: 'ok', label: 'Keraksizi yopilgan', steps: [
      { t: 'Faqat bitta eshik', d: 'Firewall qoidasi: **hammasi yopiq, keraklisi ochiq**. Skaner faqat `443` ni ko‘rdi.', mark: { f: 'ok' }, m: [{ f: 'b', t: 'f', k: 'x', l: 'Qaysi portlar ochiq?' }, { f: 'f', t: 'b', k: 'ok', l: 'Faqat 443' }] },
      { t: 'Baza ichkarida', d: 'Bazaning tashqi manzili umuman yo‘q. Dasturchi unga **VPN** yoki SSH tunnel orqali ulanadi.', mark: { d: 'ok' }, m: [{ f: 'b', t: 'f', k: 'x', l: '5432?', x: 'Port yopiq' }] },
      { t: 'Eski sayt o‘chirildi', d: 'Ro‘yxat tuzildi: har bir domen, port va server — egasi kim, kerakmi? Egasi topilmagani **o‘chirildi**. Yo‘q narsani buzib bo‘lmaydi.', mark: { t: 'off' } },
      { t: 'Admin panel qulflandi', d: 'Panelga faqat kompaniya VPN’idan va passkey bilan kiriladi. Internetdan qaraganda u yo‘q.', mark: { p: 'ok' }, m: [{ f: 'b', t: 'f', k: 'x', l: 'admin.app.uz?', x: 'Faqat VPN’dan' }] },
    ], end: { t: 'Eng arzon himoya — yopish', d: 'Yangi dastur sotib olinmadi. Faqat ro‘yxat tuzildi va keraksizi yopildi. Buni har oy takrorlang: yangi eshiklar o‘zi ochilib qoladi.' } },
  ],
}
