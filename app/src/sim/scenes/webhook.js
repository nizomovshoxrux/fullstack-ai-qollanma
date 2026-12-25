// Webhook: HMAC imzo, takrorlash himoyasi va idempotentlik
export default {
  title: 'Webhook: boshqa tizimdan kelgan xabarga ishonsa bo‘ladimi?',
  intro: '**Webhook** — boshqa tizim sizning serveringizga o‘zi yuboradigan xabar. Masalan, to‘lov tizimi “to‘lov o‘tdi” deydi.\nLekin manzil ochiq, istalgan odam shunday xabar yuborishi mumkin. Shuning uchun to‘lov tizimi xabarga faqat u va siz biladigan **maxfiy so‘z** bilan imzo qo‘yadi.',
  facts: [['Imzo', '`HMAC-SHA256(sir, vaqt + "." + tana)`'], ['Vaqt oynasi', '5 daqiqa'], ['Yetkazish', 'kamida bir marta — takror kelishi mumkin']],
  watch: ['Hujumchi maxfiy so‘zni bilmasa, nima qila oladi?', 'Haqiqiy xabarni ushlab olib, bir soatdan keyin yuborsa-chi?', 'Bitta xabar ikki marta kelsa-chi?'],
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
        { t: 'Imzolangan so‘rov', d: 'To‘lov tizimi xabar matni va vaqtdan maxfiy so‘z yordamida **imzo** hisoblaydi va uni headerga qo‘shib yuboradi.', m: [{ f: 'pay', t: 'api', k: 'wh', l: 'payment.paid', p: [['POST /webhooks/pay', ''], ['X-Signature: t=1766556000,v1=9f2c4e…', '`t` — yuborilgan vaqt, `v1` — HMAC natijasi (hex)'], ['', ''], ['{"id":"evt_81","type":"payment.paid","amount":50000}', 'Imzo aynan shu baytlar ustidan hisoblangan']] }] },
        { t: 'Tekshirish', d: 'Serveringiz xuddi shu hisobni o‘zi qilib, ikkisini solishtiradi. Hisob xabarning **aynan kelgan baytlaridan** qilinadi: JSON’ga aylantirib qayta yozsangiz, bitta bo‘sh joy ham natijani buzadi.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT evt_81', set: { db: { evt_81: 'yangi ✓' } } }] },
        { t: 'Tez javob', d: 'Xabar saqlandi va darhol `200` qaytdi. Chek yasash, xat yuborish keyin, navbatda bajariladi. Kutib qolsa, to‘lov tizimi “yetib bormadi” deb o‘ylab qayta yuboradi.', m: [{ f: 'api', t: 'pay', k: 'ok', l: '200' }] },
        { t: 'Takror keldi', d: 'Aloqa uzildi va shu xabar yana keldi. `evt_81` bazada bor, demak ish ikkinchi marta bajarilmaydi. Javob baribir `200`, aks holda yana yuboradi.', m: [{ f: 'pay', t: 'api', k: 'wh', l: 'evt_81 (yana)' }, { f: 'api', t: 'pay', k: 'ok', l: '200, takror' }] },
      ],
      end: { t: 'Imzo → saqlash → 200 → navbat', d: 'Tartib: imzoni tekshirish → saqlash → `200` → og‘ir ish navbatda.' },
    },
    {
      id: 'fake', label: 'Soxta so‘rov', bad: true,
      steps: [
        { t: 'Hujumchi manzilni topdi', d: 'Hujumchi manzilni topib, “50 million to‘landi” deb yozdi. Lekin maxfiy so‘zni **bilmaydi**, imzoni taxminan yozadi.', m: [{ f: 'att', t: 'api', k: 'bad', l: 'payment.paid 50 mln', p: [['X-Signature: t=…,v1=aaaaaaaa…', 'Taxminiy imzo'], ['{"amount":50000000}', '']] }] },
        { t: 'Rad etildi', d: 'Server hisoblagan imzo boshqa chiqdi. Mos emas — `401`, bazaga hech narsa yozilmaydi.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'att', k: 'bad', l: '401' }] },
      ],
      end: { t: 'Imzosiz webhook — ochiq eshik', d: 'Faqat IP manzilini tekshirish yetmaydi: u o‘zgaradi. Imzo majburiy.' },
    },
    {
      id: 'replay', label: 'Takrorlash hujumi', bad: true,
      steps: [
        { t: 'Haqiqiy so‘rov ushlandi', d: 'Hujumchi **haqiqiy** xabarni ushlab, nusxa oldi. Imzosi to‘g‘ri!', set: { att: { nusxa: 'evt_81 (14:00)' } }, hl: ['att', 'pay'] },
        { t: 'Bir soatdan keyin', d: 'Imzo to‘g‘ri, lekin xabar bir soat oldin yozilgan. 5 daqiqadan eskisi qabul qilinmaydi.', mark: { api: 'ok' }, m: [{ f: 'att', t: 'api', k: 'bad', l: 'evt_81 nusxa' }, { f: 'api', t: 'att', k: 'bad', l: '400 eski' }] },
        { t: 'Darhol yuborsa', d: 'Darhol yuborsa ham o‘tmaydi: `evt_81` bazada bor, ish takrorlanmaydi. Shuning uchun **ikkala** himoya kerak: vaqt va takrorlanmas raqam.', m: [{ f: 'att', t: 'api', k: 'bad', l: 'evt_81 (tez)' }, { f: 'api', t: 'db', k: 'db', l: 'allaqachon bor' }] },
      ],
      end: { t: 'Uch tekshiruv', d: 'Uch tekshiruv: imzo, vaqti 5 daqiqadan eski emasmi, bu xabar oldin kelmaganmi. Bobdagi `verifyWebhook` mashqi shuni so‘raydi.' },
    },
  ],
}
