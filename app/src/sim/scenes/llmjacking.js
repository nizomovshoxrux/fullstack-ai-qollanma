// LLMjacking: begona odam sizning AI hisobingizdan foydalanadi
const nodes = {
  h: { label: 'Begona', sub: 'bepul AI qidiradi', icon: 'hood', x: 6, y: 46, mx: 24, my: 9, c: 'coral' },
  o: { label: 'AI serveringiz', sub: 'port 11434', icon: 'cpu', x: 38, y: 14, mx: 74, my: 28, c: 'violet' },
  g: { label: 'AI darvozasi', sub: 'kim, qancha?', icon: 'shield', x: 40, y: 84, mx: 26, my: 52, c: 'green' },
  m: { label: 'Pulli AI xizmati', sub: 'tokenga pul oladi', icon: 'cloud', x: 92, y: 46, mx: 74, my: 72, c: 'amber' },
  s: { label: 'Dasturingiz', sub: 'haqiqiy foydalanuvchi', icon: 'browser', x: 8, y: 92, mx: 26, my: 91, c: 'blue' },
}
const kinds = { x: ['Begona so‘rov', 'coral'], q: ['Sizning so‘rovingiz', 'blue'], ok: ['Himoya', 'green'], p: ['Pul', 'amber'] }
export default {
  title: 'Sizning AI’ingiz — begonaning hisobidan emas, siznikidan', nodes, kinds,
  intro: 'Uyingizdagi Wi-Fi’da parol bo‘lmasa, qo‘shnilar ham foydalanadi. AI bilan ham shunday: ochiq qolgan AI server yoki sizib chiqqan kalitni begonalar **bepul AI** qilib ishlatadi, pulini siz to‘laysiz. Bu **LLMjacking** deyiladi. Hujumchilar o‘z AI agentlarini ham shunday “bepul miya” ga ulaydi.',
  watch: ['Begona biror narsani buzdimi?', 'Qaysi himoya pulni, qaysi biri serverni saqlaydi?'],
  variants: [
    { id: 'no', label: 'Ochiq qolgan', bad: true, steps: [
      { t: 'Port hammaga ochiq', d: 'Siz serverga o‘z AI modelingizni o‘rnatdingiz. Sozlamada `0.0.0.0` turibdi, ya’ni u **butun internetga** javob beradi. Parol so‘ralmaydi: bunday dasturlarda u odatda yo‘q.', m: [{ f: 'h', t: 'o', k: 'x', l: '11434 ochiqmi?' }, { f: 'o', t: 'h', k: 'x', l: 'Ha. Modellar: 4 ta' }] },
      { t: 'Boshqalar ishlatyapti', d: 'Bir kunda serveringiz to‘la band: notanish odamlar suhbatlashyapti. Dasturingizning o‘zi esa navbatda qoldi.', mark: { o: 'bad' }, set: { o: { band: '100 %' } }, m: [{ f: 'h', t: 'o', k: 'x', l: 'Uzun savol × 900' }, { f: 's', t: 'o', k: 'q', l: 'Oddiy savol', x: 'Kutish: 4 daqiqa' }] },
      { t: 'Kalit ham shu yerda', d: 'Serverdagi sozlamada pulli AI xizmatining kaliti ham bor edi. U o‘g‘irlandi va **sotildi**. Ertalab hisob: bir kechada $46 000.', mark: { m: 'bad' }, set: { m: { 'bir kecha': '$46 000' } }, m: [{ f: 'o', t: 'h', k: 'x', l: 'API kalit' }, { f: 'h', t: 'm', k: 'p', l: 'Sizning kalitingiz bilan' }] },
    ], end: { t: 'Ma’lumot emas, hisoblash kuchi o‘g‘irlandi', d: 'Foydalanuvchilar ma’lumoti joyida, lekin zarar katta. Bundan tashqari, begonalar sizning nomingizdan **qoidaga zid** narsa so‘ragan bo‘lishi mumkin: hisobingiz yopilishi ham hech gap emas.' } },
    { id: 'ok', label: 'Darvoza ortida', steps: [
      { t: 'Faqat ichkaridan', d: 'AI server faqat `127.0.0.1` yoki ichki tarmoqqa javob beradi. Internetdan qaraganda u **yo‘q**.', mark: { o: 'ok' }, m: [{ f: 'h', t: 'o', k: 'x', l: '11434 ochiqmi?', x: 'Javob yo‘q' }] },
      { t: 'Hamma darvozadan o‘tadi', d: 'Dastur AI’ga to‘g‘ridan emas, **darvoza** orqali boradi. U tekshiradi: kim so‘rayapti, bugun qancha ishlatdi, savol hajmi qancha.', mark: { g: 'ok' }, m: [{ f: 's', t: 'g', k: 'q', l: 'Savol', i: 'Dilnoza, 12-so‘rov' }, { f: 'g', t: 'm', k: 'ok', l: 'Savol', i: 'kalit faqat shu yerda' }, { f: 'm', t: 's', via: ['g'], k: 'q', l: 'Javob' }] },
      { t: 'Pulga chegara', d: 'Kalit baribir sizib chiqsa-chi? Xizmatning o‘zida **oylik chegara** ($200) va kalit faqat sizning server manzilingizdan ishlaydi. Zarar katta bo‘lib ketmaydi.', mark: { m: 'ok' }, set: { m: { chegara: '$200 / oy' } }, m: [{ f: 'h', t: 'm', k: 'x', l: 'O‘g‘irlangan kalit', x: 'Boshqa IP: rad' }], ask: { q: 'Birinchi navbatda qaysi birini qilasiz?', o: ['AI xizmatida oylik pul chegarasini qo‘yish', 'Modelni kuchlirog‘iga almashtirish', 'Savollarni shifrlash'], a: 0, w: 'Bir daqiqalik ish va eng yomon holatni cheklaydi. Hozir, shu darsdan keyinoq qiling.' } },
    ], end: { t: 'Uch qulf', d: '1) internetdan ko‘rinmasin; 2) darvoza: kim va qancha; 3) pul chegarasi va g‘ayrioddiy sarf haqida xabar.' } },
  ],
}
