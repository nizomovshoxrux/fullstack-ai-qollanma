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
  title: 'Circuit breaker: ishlamayotgan xizmatga urilavermaslik', nodes, kinds, intro: '**Circuit breaker** — uydagi elektr saqlagichining dasturdagi nusxasi. Hamkor xizmat (masalan, to‘lov) ketma-ket xato bersa, saqlagich “uziladi”: so‘rovlar unga yuborilmaydi, foydalanuvchi darhol zaxira javob oladi. Biroz vaqtdan keyin bitta sinov so‘rovi ketadi.', watch: ['To‘lov xizmati ishlamasa, foydalanuvchi qancha kutadi?', 'U tiklanganini serverimiz qanday biladi?'],
  variants: [
    { id: 'no', label: 'Saqlagichsiz', bad: true, steps: [
      { t: 'Hamkor sekinlashdi', d: 'Saqlagich yo‘q. Hamkor 0,1 soniya o‘rniga 30 soniyada javob beryapti. Har so‘rov shu vaqt davomida ulanish va xotirani **band qilib turadi**.', mark: { h: 'bad' }, m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()', set: { a: { kutyapti: '3000' } } }] },
      { t: 'Bizning API ham yiqildi', d: 'Soniyasiga 100 so‘rov × 30 soniya = **3000** ta kutib turgan so‘rov. Endi to‘lovga aloqasi yo‘q sahifalar ham ochilmayapti.', mark: { a: 'bad' }, m: [{ f: 'h', t: 'a', via: ['b'], k: 'no', l: 'timeout' }, { f: 'a', t: 'u', k: 'no', l: '503 — hammasi' }] },
    ], end: { t: 'Bitta hamkor hammasini to‘xtatdi', d: 'Bitta hamkor butun saytni to‘xtatdi. Birinchi yordam — kutish vaqtini cheklash (timeout), ikkinchisi — saqlagich.' } },
    { id: 'yes', label: 'Saqlagich bilan', steps: [
      { t: 'CLOSED: hammasi o‘tadi', d: 'Oddiy holat, saqlagich ulangan (CLOSED). So‘rovlar o‘tyapti, u ketma-ket xatolarni sanaydi: hozir 0.', set: { b: { holat: 'CLOSED', xato: '0' } }, m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()' }, { f: 'h', t: 'a', via: ['b'], k: 'ok', l: 'to‘landi' }] },
      { t: 'Besh xato → OPEN', d: 'Hamkor ishdan chiqdi. Beshinchi xatodan keyin saqlagich **uzildi** (OPEN), endi unga hech narsa yuborilmaydi.', mark: { h: 'bad', b: 'bad' }, m: [{ f: 'a', t: 'h', via: ['b'], k: 'q', l: 'charge()' }, { f: 'h', t: 'b', k: 'no', l: '5-xato', set: { b: { holat: 'OPEN', xato: '5' } } }] },
      { t: 'Darhol zaxira javob', d: 'Foydalanuvchi kutmaydi, darhol javob oladi: “To‘lov qabul qilindi, tasdig‘i birozdan keyin keladi”. So‘rov navbatga yozildi. Hamkor esa **tiklanishga ulguradi**.', m: [{ f: 'u', t: 'a', k: 'q', l: 'to‘lov' }, { f: 'a', t: 'b', k: 'no', l: 'ochiq' }, { f: 'b', t: 'z', k: 'z', l: 'navbatga' }, { f: 'z', t: 'u', via: ['a'], k: 'z', l: '202 · kutilmoqda' }] },
      { t: '30 s dan keyin HALF-OPEN', d: '30 soniyadan keyin **bitta** sinov so‘rovi yuboriladi (HALF-OPEN). Yana xato bo‘lsa, yana 30 soniya kutiladi.', mark: { h: 'ok' }, m: [{ f: 'b', t: 'h', k: 'q', l: 'bitta sinov', set: { b: { holat: 'HALF-OPEN' } } }, { f: 'h', t: 'b', k: 'ok', l: 'ishladi' }] },
      { t: 'Yana CLOSED', d: 'Sinov o‘tdi, saqlagich qayta ulandi. Navbatdagi to‘lovlar ham ketdi.', mark: { b: 'ok' }, m: [{ f: 'z', t: 'h', via: ['b'], k: 'ok', l: 'navbatdagilar', set: { b: { holat: 'CLOSED', xato: '0' } } }], ask: { q: 'Qaysi xatolar hisoblanmasligi kerak?', o: ['Timeout', '`400` — bizning xatoimiz, hamkor sog‘lom', '`503`'], a: 1, w: '`400` — bizning so‘rovimiz noto‘g‘ri, hamkor sog‘lom. Bitta odamning xato kartasi hammaga to‘lovni o‘chirib qo‘ymasin. Faqat **vaqtinchalik** xatolar sanaladi.' } },
    ], end: { t: 'Uchta raqam', d: 'Uchta sozlama: nechta xatodan keyin uziladi (5), qancha turadi (30 soniya), nechta sinov (1). Uzilganda jurnalga yozing va xabar bering.' } },
  ],
}
