// Avtorizatsiya matritsasi: endpoint × aktor, testlar shundan yaratiladi
const A = ['anonim', 'viewer', 'member', 'admin', 'boshqa tenant'], E = [['GET /tasks/:id', [401, 200, 200, 200, 404]], ['PATCH /tasks/:id', [401, 403, 200, 200, 404]], ['DELETE /tasks/:id', [401, 403, 403, 204, 404]], ['POST /members', [401, 403, 403, 201, 404]], ['GET /billing', [401, 403, 403, 403, 404]]]
export default {
  kind: 'blocks', title: 'Ruxsatlar matritsasi: 25 ta test bitta jadvaldan', cam: { h: 450, az: -.36, el: .74, floor: .7, pad: { x: 34, t: 24, b: 14 } },
  intro: 'Baland yashil ustun — ruxsat bor, past ustun — rad etilgan. Bu jadval **ma’lumot** sifatida yoziladi, testlar esa undan o‘zi yaratiladi.',
  watch: ['Boshqa tashkilot odami nega 403 emas, 404 oladi?', 'Yangi endpoint qo‘shilsa nima bo‘ladi?'],
  steps: [
    { t: 'Kirmagan odam: 401', d: 'Birinchi ustun — hammasi bir xil. Bittasi boshqacha chiqsa, o‘sha endpoint **ochiq qolgan**.' },
    { t: 'Rollar: 403 va 2xx', d: '`viewer` faqat o‘qiydi, `member` o‘zgartiradi, o‘chirish va taklif — `admin`. Billing esa hatto adminga ham yopiq: faqat owner.' },
    { t: 'Boshqa tashkilot: 404', d: 'Hamma qatorda. `403` “bor, lekin mumkin emas” degan bo‘lardi — ID’lar borligini oshkor qiladi.', ask: { q: 'Qo‘lda yozilgan bir-ikkita test bilan farqi nimada?', o: ['Tezroq ishlaydi', 'Hech kim o‘ylab ko‘rmagan katak ham tekshiriladi', 'Kod qisqaroq'], a: 1, w: 'Teshik odatda “bunisini kim ham sinaydi” degan katakda bo‘ladi: masalan, `viewer` va `DELETE`.' } },
    { t: 'Yangi endpoint, unutilgan qator', d: '`GET /export` qo‘shildi, matritsada yo‘q. Alohida test marshrutlar ro‘yxatini jadval bilan solishtiradi va **CI yiqiladi** — ruxsat haqida o‘ylashga majbur qiladi.' },
  ],
  end: { t: 'Jadval — hujjat ham', d: 'Yangi odam “kim nima qila oladi” degan savolga javobni shu yerdan topadi. Va u hech qachon eskirmaydi: testlar o‘tyapti.' },
  draw(i) {
    const o = []; if (i < 0) i = 2
    A.forEach((a, k) => o.push({ id: 'a' + k, p: [(k - 1.5) * 1.55, 0, -3.35], z: [1.35, .12, .6], c: 'body', l: a, lc: 'sm', la: 1 }))
    E.forEach(([e, cs], r) => { const z = (r - 2) * 1.12 - .1; o.push({ id: 'e' + r, p: [-4.75, 0, z], z: [2.6, .12, .8], c: 'body', l: e, lc: 'sm mono', la: 1 })
      cs.forEach((c, k) => { const ok = c < 300, hot = i === 0 ? k === 0 : i === 1 ? k > 0 && k < 4 : i === 2 ? k === 4 : false, dim = i < 3 && !hot; o.push({ id: `${r}-${k}`, p: [(k - 1.5) * 1.55, 0, z], z: [1.2, ok ? 1.15 : .34, .86], c: dim ? 'body2' : ok ? 'green' : c === 404 ? 'violet' : c === 401 ? 'gray' : 'coral', g: hot && ok ? .15 : 0, l: c, lc: dim ? 'sm' : ok ? 'inv' : 'sm', la: 1, k: 3 }) }) })
    if (i === 3) { const z = 3 * 1.12 - .1; o.push({ id: 'e5', p: [-4.75, 0, z], z: [2.6, .12, .8], c: 'amber', g: .3, l: 'GET /export', lc: 'bad mono', la: 1, from: 1.5 }); A.forEach((_, k) => o.push({ id: `5-${k}`, p: [(k - 1.5) * 1.55, 0, z], z: [1.2, .1, .86], c: 'amber', o: .45, l: '?', lc: 'bad', la: 1, from: 1.5 })) }
    return o
  },
}
