// Kuzatuv tizimi: log, metrika, trace
const nodes = {
  a: { label: 'TaskFlow API', sub: 'ilova', icon: 'server', x: 5, y: 50, mx: 22, my: 8, c: 'blue' },
  c: { label: 'Collector', sub: 'Alloy yoki OTel', icon: 'pipe', x: 29, y: 50, mx: 76, my: 24, c: 'gray' },
  l: { label: 'Loki', sub: 'loglar', icon: 'list', x: 55, y: 14, mx: 20, my: 44, c: 'amber' },
  p: { label: 'Prometheus', sub: 'metrikalar', icon: 'curve', x: 57, y: 54, mx: 50, my: 56, c: 'coral' },
  t: { label: 'Tempo', sub: 'treyslar', icon: 'bars', x: 55, y: 94, mx: 80, my: 44, c: 'violet' },
  g: { label: 'Grafana', sub: 'siz qaraydigan joy', icon: 'gauge', x: 85, y: 34, mx: 28, my: 86, c: 'green' },
  e: { label: 'Alertmanager', sub: 'telefoningiz', icon: 'phone', x: 92, y: 88, mx: 78, my: 82, c: 'cyan' },
}
const kinds = { l: ['Log', 'amber'], m: ['Metrika', 'coral'], t: ['Trace', 'violet'], g: ['Ko‘rish', 'green'], x: ['Ogohlantirish', 'cyan'] }
export default {
  title: 'Uch signal, bitta voqea', nodes, kinds, intro: 'Metrika **nimadir yomon** ekanini, trace **qayerda** ekanini, log **nega** ekanini aytadi. Uchalasini `trace_id` bog‘laydi.', watch: ['Muammoni birinchi qaysi signal ko‘rsatdi?', 'Uchalasini nima bog‘ladi?'],
  variants: [
    { id: 'sig', label: 'Uch signal', steps: [
      { t: 'Bitta so‘rov — uch iz', d: 'Ilova log’ni stdout’ga JSON qilib yozadi, metrikani sanaydi, har bosqich uchun span ochadi. Hammasida **bir xil** `trace_id`.', m: [{ f: 'a', t: 'c', k: 'l', l: '{ level, trace_id, … }', p: [['level', '`info`'], ['trace_id', '`4bf92f…`'], ['route', '`/api/tasks`'], ['ms', '`812`']] }, { f: 'a', t: 'c', k: 't', l: 'span’lar' }] },
      { t: 'Har biri o‘z omboriga', d: 'Loglar — matn, metrikalar — sonlar, treyslar — daraxt. Boshqa-boshqa ombor, chunki so‘rash usuli boshqacha.', m: [{ f: 'c', t: 'l', k: 'l', l: 'loglar' }, { f: 'p', t: 'a', via: ['c'], k: 'm', l: 'GET /metrics · 15 s' }, { f: 'c', t: 't', k: 't', l: 'treyslar' }] },
      { t: 'Bitta oynada', d: 'Grafana uchalasini o‘qiydi. Grafikdagi nuqtadan treysga, treysdan shu so‘rovning loglariga — bir bosishda.', m: [{ f: 'l', t: 'g', k: 'g', l: 'LogQL' }, { f: 'p', t: 'g', k: 'g', l: 'PromQL' }, { f: 't', t: 'g', k: 'g', l: 'TraceQL' }] },
    ], end: { t: 'Narxi ham uch xil', d: 'Metrika arzon — hammasini saqlang. Trace qimmat — namuna oling (xatolar 100 %, qolgani 5–10 %). Log eng qimmati — muddat qo‘ying.' } },
    { id: 'find', label: 'Tungi qo‘ng‘iroq', steps: [
      { t: '03:12 — ogohlantirish', d: '“Javoblarning 6 % i xato, 5 daqiqadan beri”. Metrika **nima** bo‘layotganini aytdi, sababini emas.', mark: { a: 'bad' }, m: [{ f: 'p', t: 'e', k: 'x', l: 'xato > 5 %' }] },
      { t: 'Metrika: qayerda', d: 'Grafik: faqat `/api/projects/:id/stats`, faqat 03:05 dan. Deploy 03:04 da bo‘lgan.', m: [{ f: 'p', t: 'g', k: 'm', l: 'route bo‘yicha' }] },
      { t: 'Trace: qaysi qadam', d: 'Sekin so‘rovning treysi: 2.9 soniya **bitta** SQL’da, qolgani millisekundlar.', m: [{ f: 't', t: 'g', k: 't', l: 'SELECT … 2.9 s' }] },
      { t: 'Log: nega', d: 'Shu `trace_id` bo‘yicha log: `canceling statement due to statement timeout`, `org=42`. Katta tashkilot, yangi so‘rovda indeks yo‘q.', m: [{ f: 'l', t: 'g', k: 'l', l: 'timeout, org=42' }], ask: { q: 'Endi birinchi ish nima?', o: ['Indeks qo‘shish uchun kod yozish', 'Rollback, keyin bemalol sababini tuzatish', 'Ogohlantirishni o‘chirish'], a: 1, w: 'Avval foydalanuvchini qutqaring. 03:04 dagi versiya aybdorligi ko‘rinib turibdi.' } },
    ], end: { t: '9 daqiqada topildi', d: 'Kuzatuvsiz bu “serverga kirib, loglarni varaqlash” bo‘lardi — odatda bir necha soat.' } },
  ],
}
