// NAT: butun uy bitta ochiq manzil ortida
const nodes = {
  a: { label: 'Noutbuk', sub: '192.168.1.23', icon: 'browser', x: 8, y: 18, mx: 20, my: 9, c: 'blue' },
  b: { label: 'Telefon', sub: '192.168.1.31', icon: 'phone', x: 8, y: 84, mx: 78, my: 9, c: 'violet' },
  r: { label: 'Router (NAT)', sub: '84.54.70.12', icon: 'router', x: 42, y: 50, mx: 48, my: 40, c: 'teal' },
  s: { label: 'app.uz', sub: '203.0.113.10:443', icon: 'server', x: 88, y: 20, mx: 22, my: 78, c: 'amber' },
  h: { label: 'Tashqaridagi kimdir', sub: '198.51.100.7', icon: 'bug', x: 88, y: 84, mx: 80, my: 78, c: 'coral' },
}
export default {
  title: 'NAT: uydagi hamma qurilma bitta manzil bilan chiqadi', intro: 'Uydagi telefon va noutbukning ichki manzili bor (`192.168…`), internet bunday manzillarni bilmaydi. Tashqariga faqat routerning bitta **ochiq** manzili ko‘rinadi.\n**NAT nima:** router har so‘rovdagi ichki manzilni o‘zinikiga almashtiradi va kim nima so‘raganini jadvalga yozib qo‘yadi. Javob kelganda shu jadvalga qarab egasiga beradi.', nodes,
  watch: ['Server kimning manzilini ko‘radi?', 'Javob kimga tegishli ekanini router qayerdan biladi?'],
  kinds: { req: ['So‘rov', 'blue'], res: ['Javob', 'green'], in: ['Kutilmagan', 'coral'], tun: ['Tunnel', 'violet'] },
  variants: [
    { id: 'out', label: 'Ichkaridan', steps: [
      { t: 'Noutbuk so‘rov yubordi', d: 'Noutbuk so‘rov yubordi. Router undagi ichki manzilni **o‘zining manziliga** almashtirdi va jadvalga yozdi: “40017-port — noutbukniki”.', m: [{ f: 'a', t: 'r', k: 'req', l: '192.168.1.23:52431', set: { r: { ':40017': '→ .23:52431' } } }, { f: 'r', t: 's', k: 'req', l: '84.54.70.12:40017' }] },
      { t: 'Telefon ham o‘sha saytga', d: 'Telefon ham o‘sha saytga so‘rov yubordi. Router unga ham o‘z manzilini qo‘ydi, lekin boshqa port bilan: `40018`.\n**Server uchun** ikkalasi bitta manzildan kelgan so‘rovlar.', m: [{ f: 'b', t: 'r', k: 'req', l: '192.168.1.31:49800', set: { r: { ':40018': '→ .31:49800' } } }, { f: 'r', t: 's', k: 'req', l: '84.54.70.12:40018' }] },
      { t: 'Javob o‘z egasiga', d: 'Javob 40017-portga keldi. Router jadvalga qaraydi va uni noutbukka uzatadi. Jadval bo‘lmasa, kimga berishni bilmasdi.', m: [{ f: 's', t: 'r', k: 'res', l: '→ :40017' }, { f: 'r', t: 'a', k: 'res', l: '200 OK' }], ask: { q: 'Serverda “IP bo‘yicha 100 so‘rov” limiti bor. Ofisdagi 80 kishi bitta router ortida. Nima bo‘ladi?', o: ['Har kimga 100 tadan', 'Hammaga **birga** 100 ta', 'NAT limitni o‘chiradi'], a: 1, w: 'Tashqaridan qaraganda 80 kishining manzili bitta, shuning uchun limit ham umumiy bo‘lib qoladi. Limitni IP bo‘yicha emas, foydalanuvchi yoki token bo‘yicha qo‘ying.' } },
    ], end: { t: 'Yozuv faqat ichkaridan ochiladi', d: 'Jadvalga yozuv ichkaridan so‘rov ketganda qo‘shiladi va bir necha daqiqa harakat bo‘lmasa, o‘chadi. Uzoq ochiq turadigan ulanishlar (WebSocket) shuning uchun vaqti-vaqti bilan bo‘sh xabar — ping yuborib turadi.' } },
    { id: 'in', label: 'Tashqaridan', bad: true, steps: [
      { t: 'Birov to‘g‘ridan-to‘g‘ri ulanmoqchi', d: 'Tashqaridan kimdir routerning `:3000` portiga ulanmoqchi. Jadvalda bunday yozuv yo‘q, router uni qaysi qurilmaga berishni bilmaydi va **tashlab yuboradi**.', m: [{ f: 'h', t: 'r', k: 'in', l: '84.54.70.12:3000', mark: { r: 'bad' } }] },
      { t: 'Webhook ham yetib kelmaydi', d: '**Webhook** — biror voqea bo‘lganda tashqi xizmat sizning serveringizga o‘zi yuboradigan so‘rov, masalan “to‘lov o‘tdi”. To‘lov tizimi ham tashqarida, kompyuteringizdagi `localhost:3000` ga yo‘l topa olmaydi. Kodingiz to‘g‘ri bo‘lsa ham xabar kelmaydi.', m: [{ f: 's', t: 'r', k: 'in', l: 'POST /webhook' }] },
      { t: 'Yechim: tunnel', d: 'Yechim — **tunnel**: `cloudflared` yoki `ngrok` dasturi ulanishni sizning kompyuteringizdan, ya’ni ichkaridan ochadi. Webhook shu ochiq yo‘l orqali yetib keladi.', mark: { r: 'ok' }, m: [{ f: 'a', t: 's', via: ['r'], k: 'tun', l: 'tunnel ochildi' }, { f: 's', t: 'a', via: ['r'], k: 'tun', l: 'POST /webhook' }] },
    ], end: { t: 'NAT himoya uchun yaratilmagan', d: 'Begona ulanishlarni to‘sishi — uning qo‘shimcha ta’siri. Haqiqiy himoya uchun firewall kerak: ichkaridan ochilgan yo‘ldan istalgan narsa kirishi mumkin.' } },
  ],
}
