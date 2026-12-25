// NAT: butun uy bitta ochiq manzil ortida
const nodes = {
  a: { label: 'Noutbuk', sub: '192.168.1.23', icon: 'browser', x: 8, y: 18, mx: 20, my: 9, c: 'blue' },
  b: { label: 'Telefon', sub: '192.168.1.31', icon: 'phone', x: 8, y: 84, mx: 78, my: 9, c: 'violet' },
  r: { label: 'Router (NAT)', sub: '84.54.70.12', icon: 'router', x: 42, y: 50, mx: 48, my: 40, c: 'teal' },
  s: { label: 'app.uz', sub: '203.0.113.10:443', icon: 'server', x: 88, y: 20, mx: 22, my: 78, c: 'amber' },
  h: { label: 'Tashqaridagi kimdir', sub: '198.51.100.7', icon: 'bug', x: 88, y: 84, mx: 80, my: 78, c: 'coral' },
}
export default {
  title: 'NAT: butun uy bitta manzil ortida', intro: 'Uydagi qurilmalarda ichki manzil bor (`192.168…`), internet ularni tanimaydi. Router hammasining o‘rniga bitta **ochiq** manzil bilan gaplashadi va kim nima so‘raganini jadvalda eslab qoladi.', nodes,
  watch: ['Server kimning manzilini ko‘radi?', 'Javob kimga tegishli ekanini router qayerdan biladi?'],
  kinds: { req: ['So‘rov', 'blue'], res: ['Javob', 'green'], in: ['Kutilmagan', 'coral'], tun: ['Tunnel', 'violet'] },
  variants: [
    { id: 'out', label: 'Ichkaridan', steps: [
      { t: 'Noutbuk so‘rov yubordi', d: 'Paketda ichki manzil turibdi. Router uni **o‘z manziliga** almashtiradi va jadvalga yozadi.', m: [{ f: 'a', t: 'r', k: 'req', l: '192.168.1.23:52431', set: { r: { ':40017': '→ .23:52431' } } }, { f: 'r', t: 's', k: 'req', l: '84.54.70.12:40017' }] },
      { t: 'Telefon ham o‘sha saytga', d: 'Manzil bir xil, lekin port boshqa: `40018`. Server uchun bu — bitta mijozning ikki ulanishi.', m: [{ f: 'b', t: 'r', k: 'req', l: '192.168.1.31:49800', set: { r: { ':40018': '→ .31:49800' } } }, { f: 'r', t: 's', k: 'req', l: '84.54.70.12:40018' }] },
      { t: 'Javob o‘z egasiga', d: 'Router portga qaraydi: 40017 — noutbukniki. Jadval bo‘lmasa, javobni kimga berishni bilmasdi.', m: [{ f: 's', t: 'r', k: 'res', l: '→ :40017' }, { f: 'r', t: 'a', k: 'res', l: '200 OK' }], ask: { q: 'Serverda “IP bo‘yicha 100 so‘rov” limiti bor. Ofisdagi 80 kishi bitta router ortida. Nima bo‘ladi?', o: ['Har kimga 100 tadan', 'Hammaga **birga** 100 ta', 'NAT limitni o‘chiradi'], a: 1, w: 'Server uchun ularning manzili bitta. Shuning uchun limitni foydalanuvchi yoki token bo‘yicha qo‘yish yaxshi.' } },
    ], end: { t: 'Jadval — NAT’ning xotirasi', d: 'Yozuv faqat **ichkaridan** ochilgan ulanishda paydo bo‘ladi va bir necha daqiqa jim tursa o‘chadi. Uzoq WebSocket’lar shuning uchun ping yuborib turadi.' } },
    { id: 'in', label: 'Tashqaridan', bad: true, steps: [
      { t: 'Birov to‘g‘ridan-to‘g‘ri ulanmoqchi', d: 'Router’ga `:3000` ga paket keldi. Jadvalda bunday yozuv yo‘q: kimga berishni bilmaydi va **tashlab yuboradi**.', m: [{ f: 'h', t: 'r', k: 'in', l: '84.54.70.12:3000', mark: { r: 'bad' } }] },
      { t: 'Webhook ham yetib kelmaydi', d: 'To‘lov tizimi ham tashqarida. Noutbukdagi `localhost:3000` unga ko‘rinmaydi — kod to‘g‘ri, yo‘l yo‘q.', m: [{ f: 's', t: 'r', k: 'in', l: 'POST /webhook' }] },
      { t: 'Yechim: tunnel', d: '`cloudflared` yoki `ngrok` ulanishni **ichkaridan** ochadi va ochiq turadi. Webhook shu tayyor yo‘ldan keladi.', mark: { r: 'ok' }, m: [{ f: 'a', t: 's', via: ['r'], k: 'tun', l: 'tunnel ochildi' }, { f: 's', t: 'a', via: ['r'], k: 'tun', l: 'POST /webhook' }] },
    ], end: { t: 'NAT — devor emas, yon ta’sir', d: 'U tasodifan himoya ham qiladi, lekin firewall o‘rnini bosmaydi: ichkaridan ochilgan yo‘ldan hamma narsa kirishi mumkin.' } },
  ],
}
