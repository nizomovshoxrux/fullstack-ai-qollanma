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
  title: 'Saytda muammo: sababini uch xil izdan topish', nodes, kinds, intro: 'Server ishlayotganda uch xil iz qoldiradi. **Metrika** (sonlar) — nimadir yomon ekanini aytadi. **Trace** (so‘rov yo‘li) — aynan qayerda ekanini. **Log** (jurnal) — nega ekanini. Uchalasini bitta raqam — `trace_id` bog‘laydi.', watch: ['Muammoni birinchi bo‘lib qaysi iz ko‘rsatdi?', 'Uchalasini nima bog‘ladi?'],
  variants: [
    { id: 'sig', label: 'Uch signal', steps: [
      { t: 'Bitta so‘rov — uch iz', d: 'Bitta so‘rovdan uchta iz chiqdi: jurnalga qator, sonlarga +1 va yo‘lining har qadami. Hammasida **bir xil** raqam.', m: [{ f: 'a', t: 'c', k: 'l', l: '{ level, trace_id, … }', p: [['level', '`info`'], ['trace_id', '`4bf92f…`'], ['route', '`/api/tasks`'], ['ms', '`812`']] }, { f: 'a', t: 'c', k: 't', l: 'span’lar' }] },
      { t: 'Har biri o‘z omboriga', d: 'Har biri o‘z omboriga ketdi: matnlar, sonlar va yo‘llar alohida saqlanadi, chunki ulardan qidirish usuli boshqa-boshqa.', m: [{ f: 'c', t: 'l', k: 'l', l: 'loglar' }, { f: 'p', t: 'a', via: ['c'], k: 'm', l: 'GET /metrics · 15 s' }, { f: 'c', t: 't', k: 't', l: 'treyslar' }] },
      { t: 'Bitta oynada', d: 'Grafana uchalasini bitta oynada ko‘rsatadi. Grafikdagi nuqtadan so‘rovga, undan uning jurnaliga bir bosishda o‘tasiz.', m: [{ f: 'l', t: 'g', k: 'g', l: 'LogQL' }, { f: 'p', t: 'g', k: 'g', l: 'PromQL' }, { f: 't', t: 'g', k: 'g', l: 'TraceQL' }] },
    ], end: { t: 'Narxi ham uch xil', d: 'Sonlar arzon, hammasini saqlang. So‘rov yo‘llari qimmatroq, 5–10 foizini oling (xatolarning hammasini). Jurnal eng qimmati, saqlash muddatini qo‘ying.' } },
    { id: 'find', label: 'Tungi qo‘ng‘iroq', steps: [
      { t: '03:12 — ogohlantirish', d: 'Tungi 03:12, telefonga xabar: “javoblarning 6 foizi xato, 5 daqiqadan beri”. Nima bo‘layotgani ma’lum, sababi hali yo‘q.', mark: { a: 'bad' }, m: [{ f: 'p', t: 'e', k: 'x', l: 'xato > 5 %' }] },
      { t: 'Metrika: qayerda', d: 'Grafikni ochdik: faqat bitta manzil, faqat 03:05 dan beri. Yangi versiya 03:04 da chiqqan ekan.', m: [{ f: 'p', t: 'g', k: 'm', l: 'route bo‘yicha' }] },
      { t: 'Trace: qaysi qadam', d: 'Bitta sekin so‘rovning yo‘lini ochdik: 2,9 soniya **bitta** SQL so‘roviga ketgan, qolgani millisekundlar.', m: [{ f: 't', t: 'g', k: 't', l: 'SELECT … 2.9 s' }] },
      { t: 'Log: nega', d: 'Shu raqam bilan jurnalni qidirdik: “so‘rov vaqti tugadi, `org=42`”. Katta tashkilot, yangi so‘rovga indeks qo‘yilmagan.', m: [{ f: 'l', t: 'g', k: 'l', l: 'timeout, org=42' }], ask: { q: 'Endi birinchi ish nima?', o: ['Indeks qo‘shish uchun kod yozish', 'Rollback, keyin bemalol sababini tuzatish', 'Ogohlantirishni o‘chirish'], a: 1, w: 'Avval sayt ishlasin. Aybdor versiya ko‘rinib turibdi, eskisiga qaytasiz, sababini esa bemalol tuzatasiz.' } },
    ], end: { t: '9 daqiqada topildi', d: '9 daqiqada topildi. Bularsiz serverga kirib, jurnalni qo‘lda varaqlash bir necha soat olardi.' } },
  ],
}
