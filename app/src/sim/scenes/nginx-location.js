// nginx location tanlash tartibi
import { isNarrow } from '../player.js'
const L = [['eq', '= /healthz', 'blue'], ['ast', '^~ /assets/', 'violet'], ['api', '/api/', 'teal'], ['root', '/', 'gray'], ['re', '~* \\.(png|svg)$', 'amber']]
const PLAN = {
  h: ['/healthz', [['eq', 'win']]],
  a: ['/api/tasks', [['eq', 'no'], ['api', 'keep'], ['re', 'no'], ['api', 'win']]],
  s: ['/assets/logo.png', [['eq', 'no'], ['ast', 'win']]],
  i: ['/img/a.png', [['eq', 'no'], ['root', 'keep'], ['re', 'win']]],
}
export default {
  kind: 'blocks', title: 'nginx qaysi location’ni tanlaydi', cam: { h: 430, az: -.2, el: .86, floor: .7, pad: { x: 34, t: 30, b: 12 }, tor: { el: 1.05, az: -.12, pad: { x: 30, t: 34, b: 16 } } },
  intro: 'Fayldagi tartib deyarli ahamiyatsiz. Qoida: **aniq** moslik → **eng uzun** prefiks → **regex**. Sariq shar — so‘rov.',
  watch: ['Regex qachon umuman tekshirilmaydi?', 'Bir nechta mos kelsa, qaysi biri yutadi?'],
  variants: [
    { id: 'h', label: '/healthz', steps: [{ t: 'Aniq moslik', d: '`= /healthz` — harfma-harf mos. Qolganlari **tekshirilmaydi ham**. Eng tez yo‘l: tez-tez so‘raladigan manzillar uchun.' }], end: { t: '= faqat aynan shu', d: '`/healthz/` (oxirida chiziqcha) yoki `/healthz?x=1`-chi? Birinchisi mos emas, ikkinchisi mos: query hisobga olinmaydi.' } },
    { id: 'a', label: '/api/tasks', steps: [{ t: 'Aniq moslik yo‘q', d: '`= /healthz` mos kelmadi.' }, { t: 'Eng uzun prefiks', d: '`/` ham mos, `/api/` ham. **Uzuni** eslab qolindi: `/api/`.' }, { t: 'Regex’lar', d: 'Prefiks `^~` siz — demak regex’lar ham ko‘riladi. `.png` yoki `.svg` bilan tugamaydi — mos emas.' }, { t: 'Eslab qolingan yutdi', d: 'Regex topilmagani uchun `/api/` ga qaytildi: `proxy_pass http://api`.' }], end: { t: 'Odatdagi yo‘l', d: 'Ko‘p so‘rovlar shunday ketadi: prefiks topiladi, regex’lar bekorga tekshiriladi.' } },
    { id: 's', label: '/assets/logo.png', steps: [{ t: 'Aniq moslik yo‘q', d: '`= /healthz` emas.' }, { t: '^~ — “bo‘ldi, qidirma”', d: 'Eng uzun prefiks `/assets/` va u `^~` bilan belgilangan: regex’lar **o‘tkazib yuboriladi**. Aks holda `.png` qoidasi uni tortib olardi.' }], end: { t: 'Nega kerak', d: '`/assets/` dagi fayllar nomida hash bor — ularga bir yillik kesh. `.png` qoidasidagi 30 kun bu yerga aralashmasin.' } },
    { id: 'i', label: '/img/a.png', steps: [{ t: 'Aniq moslik yo‘q', d: '`= /healthz` emas.' }, { t: 'Prefiks: faqat /', d: 'Eng uzun mos prefiks — `/`. Eslab qolindi.' }, { t: 'Regex yutdi', d: '`~* \\.(png|svg)$` mos keldi. Regex oddiy prefiksdan **ustun**, garchi faylda pastroqda yozilgan bo‘lsa ham.', ask: { q: 'Ikki regex ham mos kelsa-chi?', o: ['Uzuni yutadi', 'Faylda **birinchi** yozilgani yutadi', 'Xato'], a: 1, w: 'Tartib faqat regex’lar orasida muhim. Shuning uchun aniqrog‘ini yuqoriga yozing.' } }], end: { t: 'Kutilmagan natija manbai', d: '`location /img/` yozib, ichida `deny all` qilsangiz ham, `.png` fayllar baribir ochiladi: regex uni olib ketadi. `^~` qo‘ying.' } },
  ],
  draw(i, v) {
    const tor = isNarrow(), [url, P] = PLAN[v], k = i < 0 ? -1 : Math.min(i, P.length - 1), o = [], st = {}; for (let q = 0; q <= k; q++) st[P[q][0]] = P[q][1]
    L.forEach(([id, l, c], n) => { const s = st[id], cur = k >= 0 && P[k][0] === id, z = (n - 2) * 1.35; o.push({ id, p: [1.2 + (s === 'win' ? .5 : 0), 0, z], z: [4.6, s === 'win' ? .95 : .42, 1.02], c: s === 'win' ? 'green' : s === 'no' ? 'body2' : s === 'keep' ? 'amber' : k >= 0 ? 'body2' : c, g: s === 'win' ? .22 : cur ? .15 : 0, l: 'location ' + l, ls: s === 'win' ? (tor ? '✓' : 'tanlandi') : s === 'no' ? (tor ? '✗' : 'mos emas') : s === 'keep' ? 'eslab qolindi' : null, lc: (s === 'win' ? 'ok mono' : s === 'no' ? 'bad mono' : cur ? 'on mono' : 'mono') + ' row', la: 1, k: 2.8, stay: true }) })
    const at = k < 0 ? 0 : (L.findIndex(x => x[0] === P[k][0]) - 2) * 1.35
    o.push({ id: 'rq', s: 'ball', p: [-2.0, .1, at], z: .34, c: 'amber', g: .45, l: url, lc: 'on mono', la: 1, k: 2 }); return o
  },
}
