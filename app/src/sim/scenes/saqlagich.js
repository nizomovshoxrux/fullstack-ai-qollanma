// Circuit breaker: closed → open → half-open
const nodes = {
  u: { label: 'Mijozlar', sub: '100 so‘rov/s', icon: 'user', x: 6, y: 50, mx: 20, my: 9, c: 'blue' },
  a: { label: 'Bizning API', sub: '', icon: 'server', x: 34, y: 50, mx: 74, my: 28, c: 'teal' },
  b: { label: 'Saqlagich', sub: 'circuit breaker', icon: 'toggle', x: 62, y: 50, mx: 26, my: 52, c: 'green' },
  h: { label: 'To‘lov xizmati', sub: 'hamkor', icon: 'cloud', x: 93, y: 26, mx: 76, my: 72, c: 'violet' },
  z: { label: 'Zaxira javob', sub: 'navbat yoki kesh', icon: 'box', x: 62, y: 94, mx: 28, my: 92, c: 'amber' },
}
const kinds = { q: ['So‘rov', 'blue'], ok: ['Javob', 'green'], no: ['Xato', 'coral'], z: ['Zaxira', 'amber'] }
export default {
  title: 'Circuit breaker: yiqilganni urmaslik', nodes, kinds, intro: 'Uydagi elektr saqlagichidek: qisqa tutashuv bo‘lsa, uzib qo‘yadi. Hamkor xizmat javob bermay qolganda uni **yana** urish — ikkalangizga ham zarar.', watch: ['Hamkor yiqilganda foydalanuvchi qancha kutadi?', 'Tiklanganini qanday biladi?'],
  variants: [
    { id: 'no', label: 'Saqlagichsiz', bad: true, steps: [
      { t: 'Hamkor sekinlashdi', d: 'Javob 100 ms o‘rniga 30 soniya. Har so‘rov o‘sha vaqt davomida ulanish va xotira **egallab turadi**.', mark: { h: 'bad' }, m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()', set: { a: { kutyapti: '3000' } } }] },
      { t: 'Bizning API ham yiqildi', d: '100 so‘rov/s × 30 s = **3000** ta osilib turgan so‘rov. To‘lovga aloqasi yo‘q sahifalar ham ochilmayapti.', mark: { a: 'bad' }, m: [{ f: 'h', t: 'a', via: ['b'], k: 'no', l: 'timeout' }, { f: 'a', t: 'u', k: 'no', l: '503 — hammasi' }] },
    ], end: { t: 'Bitta hamkor hammasini to‘xtatdi', d: 'Buni “cascading failure” deyiladi. Birinchi yordam — timeout, ikkinchisi — saqlagich.' } },
    { id: 'yes', label: 'Saqlagich bilan', steps: [
      { t: 'CLOSED: hammasi o‘tadi', d: 'Oddiy holat. Saqlagich ketma-ket xatolarni sanaydi: hozir 0.', set: { b: { holat: 'CLOSED', xato: '0' } }, m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()' }, { f: 'h', t: 'a', via: ['b'], k: 'ok', l: 'to‘landi' }] },
      { t: 'Besh xato → OPEN', d: 'Hamkor yiqildi. Beshinchi xatodan keyin saqlagich **ochildi** — endi hech narsa o‘tmaydi.', mark: { h: 'bad', b: 'bad' }, m: [{ f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()' }, { f: 'h', t: 'b', k: 'no', l: '5-xato', set: { b: { holat: 'OPEN', xato: '5' } } }] },
      { t: 'Darhol zaxira javob', d: 'Foydalanuvchi 1 ms da: “To‘lov qabul qilindi, tasdig‘i bir necha daqiqada keladi”. So‘rov navbatda. Hamkor esa **nafas olyapti**.', m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'b', k: 'no', l: 'ochiq' }, { f: 'b', t: 'z', k: 'z', l: 'navbatga' }, { f: 'z', t: 'u', via: ['a'], k: 'z', l: '202 · kutilmoqda' }] },
      { t: '30 s dan keyin HALF-OPEN', d: '**Bitta** sinov so‘rovi o‘tkaziladi. Yana xato bo‘lsa — yana 30 soniya ochiq.', mark: { h: 'ok' }, m: [{ f: 'b', t: 'h', k: 'q', l: 'bitta sinov', set: { b: { holat: 'HALF-OPEN' } } }, { f: 'h', t: 'b', k: 'ok', l: 'ishladi' }] },
      { t: 'Yana CLOSED', d: 'Sinov o‘tdi — hisoblagich nolga, eshik ochiq. Navbatdagi to‘lovlar ham ketdi.', mark: { b: 'ok' }, m: [{ f: 'z', t: 'h', via: ['b'], k: 'ok', l: 'navbatdagilar', set: { b: { holat: 'CLOSED', xato: '0' } } }], ask: { q: 'Qaysi xatolar hisoblanmasligi kerak?', o: ['Timeout', '`400` — bizning xatoimiz, hamkor sog‘lom', '`503`'], a: 1, w: 'Bitta foydalanuvchining noto‘g‘ri kartasi butun to‘lovni o‘chirib qo‘ymasin. Faqat **vaqtinchalik** xatolar sanaladi.' } },
    ], end: { t: 'Uchta raqam', d: 'Nechta xato (5), qancha ochiq (30 s), nechta sinov (1). Holat almashganda — log va ogohlantirish: buni kimdir bilishi kerak.' } },
  ],
}
