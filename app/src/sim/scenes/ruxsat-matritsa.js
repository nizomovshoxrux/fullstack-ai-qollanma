// Avtorizatsiya matritsasi: endpoint × aktor, testlar shundan yaratiladi
import { isNarrow } from '../ekran.js'
const A = ['anonim', 'viewer', 'member', 'admin', 'boshqa tenant'], E = [['GET /tasks/:id', [401, 200, 200, 200, 404]], ['PATCH /tasks/:id', [401, 403, 200, 200, 404]], ['DELETE /tasks/:id', [401, 403, 403, 204, 404]], ['POST /members', [401, 403, 403, 201, 404]], ['GET /billing', [401, 403, 403, 403, 404]]]
export default {
  kind: 'blocks', title: 'Ruxsatlar matritsasi: 25 ta test bitta jadvaldan', cam: { h: 470, az: -.18, el: .98, floor: .7, pad: { x: 34, t: 24, b: 14 }, tor: { h: 540, az: -.05, el: 1.12, pad: { x: 16, t: 34, b: 12 } } },
  intro: 'Qatorda — manzil, ustunda — kim so‘rayapti. Baland yashil ustun — ruxsat bor, past ustun — rad etilgan. Bu jadval kodda **ma’lumot** bo‘lib turadi, testlar undan o‘zi yaraladi.',
  watch: ['Boshqa tashkilot odami nega 403 emas, 404 oladi?', 'Yangi manzil qo‘shilib, jadvalga yozilmasa nima bo‘ladi?'],
  steps: [
    { t: 'Kirmagan odam: 401', d: 'Birinchi ustun — kirmagan odam, hammasida 401. Bittasi boshqacha chiqsa, o‘sha manzil **ochiq qolgan**.' },
    { t: 'Rollar: 403 va 2xx', d: '`viewer` faqat o‘qiydi, `member` o‘zgartiradi, `admin` o‘chiradi va odam taklif qiladi. To‘lov esa faqat `owner` ga.' },
    { t: 'Boshqa tashkilot: 404', d: 'Boshqa tashkilot odamiga hamma qatorda 404. 403 desak, “bunday vazifa bor” deb aytib qo‘ygan bo‘lardik.', ask: { q: 'Qo‘lda yozilgan bir-ikkita test bilan farqi nimada?', o: ['Tezroq ishlaydi', 'Hech kim o‘ylab ko‘rmagan katak ham tekshiriladi', 'Kod qisqaroq'], a: 1, w: 'Teshik odatda “buni kim ham sinaydi” degan joyda bo‘ladi: masalan, `viewer` va `DELETE`.' } },
    { t: 'Yangi endpoint, unutilgan qator', d: 'Yangi `GET /export` qo‘shildi, jadvalda esa yo‘q. Alohida test hamma manzilni jadval bilan solishtiradi va **yiqiladi**. Dasturchi ruxsat haqida o‘ylashga majbur bo‘ladi.' },
  ],
  end: { t: 'Jadval — hujjat ham', d: 'Bu jadval hujjat ham: yangi odam “kim nima qila oladi” degan savolga shu yerdan javob topadi. U eskirmaydi, chunki testlar unga tayanadi.' },
  draw(i) {
    const o = [], tor = isNarrow(), dz = tor ? 2.05 : 1.12, H = tor ? .62 : .8, Z = r => (r - 2) * dz - .1, top = h => ({ stay: true, la: .5, ly: h / 2 }) // raqam — katakning ustki yuzida
    // tor ekranda qator nomi — katakchalar ustidagi sarlavha
    const head = (id, r, l, c, lc, more) => o.push(tor ? { id, p: [-1.75, 0, Z(r) - 1.06], z: [.02, .02, .02], c, l, lc, la: .5, stay: true, ...more } : { id, p: [-4.75, 0, Z(r)], z: [2.6, .12, .8], c, l, lc, la: 1, ...more }); if (i < 0) i = 2
    A.forEach((a, k) => o.push({ id: 'a' + k, p: [(k - (tor ? 2 : 1.5)) * 1.55, 0, tor ? Z(0) - 2 : -3.35], z: [1.35, .12, .6], c: 'body', l: a.replace(' ', '\n'), lc: 'sm ml', la: 1, stay: true }))
    E.forEach(([e, cs], r) => { const z = Z(r); head('e' + r, r, e, 'body', 'sm mono')
      cs.forEach((c, k) => { const ok = c < 300, hot = i === 0 ? k === 0 : i === 1 ? k > 0 && k < 4 : i === 2 ? k === 4 : false, dim = i < 3 && !hot; o.push({ id: `${r}-${k}`, p: [(k - (tor ? 2 : 1.5)) * 1.55, 0, z], z: [1.2, ok ? H : .34, .86], c: dim ? 'body2' : ok ? 'green' : c === 404 ? 'violet' : c === 401 ? 'gray' : 'coral', g: hot && ok ? .15 : 0, l: c, lc: dim ? 'sm' : ok ? 'inv' : 'sm', k: 3, ...top(ok ? H : .34) }) }) })
    if (i === 3) { const z = Z(5); head('e5', 5, 'GET /export', 'amber', 'bad mono', { g: .3, from: 1.5 }); A.forEach((_, k) => o.push({ id: `5-${k}`, p: [(k - (tor ? 2 : 1.5)) * 1.55, 0, z], z: [1.2, .1, .86], c: 'amber', o: .45, l: '?', lc: 'bad', from: 1.5, ...top(.1) })) }
    return o
  },
}
