// Webhook: HMAC imzo, takrorlash himoyasi va idempotentlik
export default {
  title: 'Webhook: so‘rov haqiqatan provayderdanmi?',
  intro: 'To‘lov tizimi “to‘lov o‘tdi” deb **sizning** serveringizga so‘rov yuboradi. Manzil ochiq — uni istalgan kishi topib, yolg‘on so‘rov yuborishi mumkin. Himoya: ikkala tomon biladigan **sir** bilan yasalgan imzo.',
  facts: [['Imzo', '`HMAC-SHA256(sir, vaqt + "." + tana)`'], ['Vaqt oynasi', '5 daqiqa'], ['Yetkazish', 'kamida bir marta — takror kelishi mumkin']],
  watch: ['Hujumchi tanani biladi, sirni emas — nima qila oladi?', 'Haqiqiy so‘rovni 1 soatdan keyin qayta yuborsachi?', 'Bir xil hodisa ikki marta kelsachi?'],
  nodes: {
    pay: { label: 'To‘lov tizimi', sub: 'sirni biladi', icon: 'key', x: 13, y: 26, mx: 20, my: 18, c: 'violet' },
    api: { label: 'Sizning API', sub: '/webhooks/pay', icon: 'server', x: 54, y: 40, mx: 60, my: 42, c: 'teal' },
    db: { label: 'Baza', sub: 'hodisalar', icon: 'database', x: 88, y: 40, mx: 84, my: 78, c: 'amber' },
    att: { label: 'Hujumchi', sub: 'sirni bilmaydi', icon: 'bug', x: 13, y: 80, mx: 20, my: 82, c: 'coral' },
  },
  kinds: { wh: ['Webhook', 'amber'], ok: ['Javob', 'green'], db: ['Baza', 'violet'], bad: ['Hujum / rad', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Haqiqiy',
      steps: [
        { t: 'Imzolangan so‘rov', d: 'Provayder tanani va vaqtni sir bilan imzolaydi. Imzo header’da.', m: [{ f: 'pay', t: 'api', k: 'wh', l: 'payment.paid', p: [['POST /webhooks/pay', ''], ['X-Signature: t=1766556000,v1=9f2c4e…', '`t` — yuborilgan vaqt, `v1` — HMAC natijasi (hex)'], ['', ''], ['{"id":"evt_81","type":"payment.paid","amount":50000}', 'Imzo aynan shu baytlar ustidan hisoblangan']] }] },
        { t: 'Tekshirish', d: 'API xuddi shu formulani o‘zi hisoblaydi va **doimiy vaqtli** solishtiradi (`timingSafeEqual`). Muhim: tanani JSON’ga aylantirmasdan, **xom baytlari** ustidan — bitta bo‘sh joy ham imzoni buzadi.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT evt_81', set: { db: { evt_81: 'yangi ✓' } } }] },
        { t: 'Tez javob', d: 'Hodisa saqlandi — darhol `200`. Og‘ir ish (chek, email) navbatda. Provayder odatda bir necha soniya kutadi, javob bo‘lmasa qayta yuboradi.', m: [{ f: 'api', t: 'pay', k: 'ok', l: '200' }] },
        { t: 'Takror keldi', d: 'Tarmoq uzilgani uchun provayder o‘sha hodisani qayta yubordi. `evt_81` bazada bor (`UNIQUE`) → e’tiborsiz, lekin baribir `200`.', m: [{ f: 'pay', t: 'api', k: 'wh', l: 'evt_81 (yana)' }, { f: 'api', t: 'pay', k: 'ok', l: '200, takror' }] },
      ],
      end: { t: 'Imzo → saqlash → 200 → navbat', d: 'Webhook qabul qilish tartibi. Ishni handler ichida qilmang: provayder timeout bo‘lib, yana va yana yuboradi.' },
    },
    {
      id: 'fake', label: 'Soxta so‘rov', bad: true,
      steps: [
        { t: 'Hujumchi manzilni topdi', d: 'Tanani o‘zi yozdi: “50 mln to‘landi”. Lekin **sirni bilmaydi** — imzo yasay olmaydi.', m: [{ f: 'att', t: 'api', k: 'bad', l: 'payment.paid 50 mln', p: [['X-Signature: t=…,v1=aaaaaaaa…', 'Taxminiy imzo'], ['{"amount":50000000}', '']] }] },
        { t: 'Rad etildi', d: 'API’ning hisobi: `d41c…`, kelgani: `aaaa…` → mos emas → `401`. Bazaga hech narsa yozilmadi.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'att', k: 'bad', l: '401' }] },
      ],
      end: { t: 'Imzosiz webhook — ochiq eshik', d: 'IP manzil bo‘yicha tekshiruv yetarli emas (IP o‘zgaradi, soxtalashtiriladi). Imzo — majburiy.' },
    },
    {
      id: 'replay', label: 'Takrorlash hujumi', bad: true,
      steps: [
        { t: 'Haqiqiy so‘rov ushlandi', d: 'Hujumchi log yoki proksi orqali **haqiqiy imzolangan** so‘rovni nusxaladi. Imzo to‘g‘ri!', set: { att: { nusxa: 'evt_81 (14:00)' } }, hl: ['att', 'pay'] },
        { t: 'Bir soatdan keyin', d: 'Imzo to‘g‘ri, lekin `t` = 14:00, hozir 15:00. 5 daqiqalik oyna o‘tgan → rad.', mark: { api: 'ok' }, m: [{ f: 'att', t: 'api', k: 'bad', l: 'evt_81 nusxa' }, { f: 'api', t: 'att', k: 'bad', l: '400 eski' }] },
        { t: 'Darhol yuborsa', d: 'Vaqt oynasi ichida bo‘lsa ham — `evt_81` bazada bor, ikkinchi marta bajarilmaydi. Shuning uchun **ikkala** himoya kerak: vaqt va noyob ID.', m: [{ f: 'att', t: 'api', k: 'bad', l: 'evt_81 (tez)' }, { f: 'api', t: 'db', k: 'db', l: 'allaqachon bor' }] },
      ],
      end: { t: 'Uch tekshiruv', d: '1) imzo, 2) vaqt ≤ 5 daqiqa, 3) hodisa ID’si noyob. Bobdagi `verifyWebhook` mashqi aynan shuni so‘raydi.' },
    },
  ],
}
