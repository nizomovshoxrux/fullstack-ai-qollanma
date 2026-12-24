// Real-time aloqa: polling, long polling, SSE, WebSocket — bir xil voqea, to‘rt xil narx
const nodes = {
  a: { label: 'Aziz', sub: 'doskani ochgan', icon: 'browser', x: 12, y: 30, mx: 18, my: 14, c: 'blue' },
  b: { label: 'Malika', sub: 'kartani suradi', icon: 'browser', x: 12, y: 76, mx: 82, my: 14, c: 'violet' },
  api: { label: 'API', sub: 'NestJS', icon: 'server', x: 54, y: 52, mx: 50, my: 50, c: 'teal' },
  rd: { label: 'Redis', sub: 'pub/sub', icon: 'zap', x: 88, y: 52, mx: 50, my: 86, c: 'amber' },
}
export default {
  title: 'Real-time: yangilik brauzerga qanday yetadi',
  intro: 'Aziz Kanban doskasini ochib turibdi. Malika kartani “Bajarildi”ga suradi. Aziz buni **qachon** ko‘radi va shuning uchun server nechta so‘rovga javob beradi?',
  facts: [['Voqea', '20-soniyada'], ['O‘lchaymiz', 'kechikish va behuda so‘rovlar'], ['HTTP', 'har doim mijoz boshlaydi']],
  watch: ['Hech narsa o‘zgarmaganda ham so‘rov ketyaptimi?', 'Voqeadan ekrangacha qancha vaqt o‘tdi?', 'API ikki nusxada bo‘lsa, xabar qanday yetadi?'],
  nodes,
  kinds: { req: ['So‘rov', 'blue'], res: ['Javob', 'green'], empty: ['Bo‘sh javob', 'gray'], ev: ['Hodisa', 'amber'], push: ['Server yubordi', 'teal'], up: ['Ulanish', 'violet'] },
  variants: [
    {
      id: 'poll', label: 'Polling', bad: true,
      steps: [
        { t: 'Har 10 soniyada so‘rash', d: '`setInterval(yangila, 10_000)`. Eng oddiy usul: server hech narsani eslab qolmaydi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '0 s' }, { f: 'api', t: 'a', k: 'empty', l: '304 o‘zgarmagan', at: '0 s', set: { a: { 'behuda': '1' } } }, { f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '10 s' }, { f: 'api', t: 'a', k: 'empty', l: '304 o‘zgarmagan', at: '10 s', set: { a: { 'behuda': '2' } } }] },
        { t: 'Voqea sodir bo‘ldi', d: 'Malika kartani surdi. Server buni biladi, lekin Azizga **ayta olmaydi**: HTTP’da gapni mijoz boshlaydi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '21 s' }, { f: 'api', t: 'b', k: 'res', l: '200', at: '21 s' }] },
        { t: 'Aziz keyingi navbatda biladi', d: 'Kechikish — 0 dan 10 soniyagacha, o‘rtacha 5. Tezroq bo‘lsin desangiz, oraliqni qisqartirasiz — so‘rovlar shuncha ko‘payadi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '30 s' }, { f: 'api', t: 'a', k: 'res', l: '200 yangi holat', at: '30 s', set: { a: { kechikish: '9 s' } } }], ask: { q: '5 000 kishi doskani ochib qo‘ygan, oraliq — 5 soniya. Server soniyasiga nechta so‘rov oladi?', o: ['5 000', '1 000', '25 000'], a: 1, w: '5 000 ÷ 5 = 1 000 so‘rov/s, deyarli hammasi — “o‘zgarmagan”.' } },
      ],
      end: { t: 'Kechikish 5 soniya bo‘lsa yetadimi?', d: 'Polling yomon emas: hisobot tayyorligini yoki to‘lov holatini kutishda — eng ishonchli yo‘l. `ETag` bilan bo‘sh javob arzon. Muammo — ko‘p foydalanuvchi va qisqa oraliq.', kv: [['Kechikish', '0–10 s'], ['Behuda so‘rov', 'ko‘p']] },
    },
    {
      id: 'long', label: 'Long polling',
      steps: [
        { t: 'Javobni ushlab turish', d: 'Server “yangilik yo‘q” demaydi — so‘rovni **ochiq qoldiradi**. Voqea bo‘lsa yoki 30 soniya o‘tsa, javob beradi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board/wait', at: '0 s', set: { api: { ochiq: '1 so‘rov' } } }] },
        { t: 'Voqea → darhol javob', d: 'Kutib turgan so‘rovga javob ketadi. Kechikish — bitta tarmoq yo‘li.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '20 s' }, { f: 'api', t: 'a', k: 'push', l: '200 yangi holat', at: '20.05 s', set: { a: { kechikish: '50 ms' }, api: { ochiq: null } } }] },
        { t: 'Qayta ulanish', d: 'Mijoz darhol keyingi so‘rovni ochadi. **Oradagi bo‘shliqda** yana voqea bo‘lsa-chi? Shuning uchun mijoz oxirgi ko‘rgan raqamini (`?after=41`) yuboradi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET …/wait?after=41', at: '20.1 s', set: { api: { ochiq: '1 so‘rov' } } }] },
      ],
      end: { t: 'Zaxira usul sifatida yaxshi', d: 'Eski proksi va korporativ tarmoqlarda ham ishlaydi. Har xabarga to‘liq HTTP sarlavhalari ketadi, tez-tez xabar bo‘lsa — SSE afzal.', kv: [['Kechikish', '~50 ms'], ['Har xabar', 'yangi so‘rov']] },
    },
    {
      id: 'sse', label: 'SSE',
      steps: [
        { t: 'Bitta so‘rov, tugamaydigan javob', d: '`new EventSource("/board/events")`. Server `Content-Type: text/event-stream` bilan javobni **yopmaydi** va xabarlarni ketma-ket yozib turadi.', m: [{ f: 'a', t: 'api', k: 'up', l: 'GET /board/events', at: '0 s', p: [['GET /board/events HTTP/2', 'Oddiy HTTP so‘rov: cookie, proksi, HTTP/2 — hammasi ishlaydi'], ['Accept: text/event-stream', '']], set: { api: { oqim: 'ochiq' } } }] },
        { t: 'API ikki nusxada', d: 'Malikaning so‘rovi boshqa nusxaga tushishi mumkin. Shuning uchun nusxalar o‘zaro **Redis pub/sub** orqali gaplashadi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '20 s' }, { f: 'api', t: 'rd', k: 'ev', l: 'PUBLISH board:3', at: '20.01 s' }, { f: 'rd', t: 'api', k: 'ev', l: 'hamma nusxaga', at: '20.01 s' }] },
        { t: 'Xabar ekranga', d: 'Matn ko‘rinishidagi qator, tamom. Yangi so‘rov yo‘q.', m: [{ f: 'api', t: 'a', k: 'push', l: 'event: task.moved', at: '20.05 s', p: [['id: 42', 'Uzilib qolsa, brauzer `Last-Event-ID: 42` bilan o‘zi qayta ulanadi'], ['event: task.moved', ''], ['data: {"id":7,"status":"done"}', '']], set: { a: { kechikish: '50 ms' } } }] },
        { t: 'Aloqa uzildi', d: 'Tunnel, Wi-Fi almashdi. `EventSource` **o‘zi** qayta ulanadi va oxirgi `id` ni yuboradi — server oradagi xabarlarni beradi.', m: [{ f: 'a', t: 'api', k: 'up', l: 'Last-Event-ID: 42', at: '65 s' }] },
      ],
      end: { t: 'Faqat server gapirsa — SSE yetadi', d: 'Bildirishnoma, jonli doska, AI javobi oqimi. Mijozdan serverga esa oddiy `POST`. Nginx’da `proxy_buffering off` ni unutmang.', kv: [['Kechikish', '~50 ms'], ['Yo‘nalish', 'server → mijoz']] },
    },
    {
      id: 'ws', label: 'WebSocket',
      steps: [
        { t: 'HTTP’dan WebSocket’ga o‘tish', d: '`Upgrade: websocket` — shu paytdan boshlab bu HTTP emas, ikki tomonlama kanal.', m: [{ f: 'a', t: 'api', k: 'up', l: 'Upgrade: websocket', at: '0 s' }, { f: 'api', t: 'a', k: 'up', l: '101 Switching', at: '0.05 s', set: { api: { kanal: 'ikki tomonlama' } } }, { f: 'b', t: 'api', k: 'up', l: 'Upgrade: websocket', at: '0.1 s' }] },
        { t: 'Ikkalasi ham yozadi', d: 'Malika kartani surayotganda har 50 ms da joyini yuboradi — Aziz harakatni jonli ko‘radi. Har xabar — bir necha bayt, sarlavhasiz.', m: [{ f: 'b', t: 'api', k: 'ev', l: 'drag x=310', at: '20.00 s' }, { f: 'api', t: 'a', k: 'push', l: 'drag x=310', at: '20.03 s' }, { f: 'b', t: 'api', k: 'ev', l: 'drag x=355', at: '20.05 s' }, { f: 'api', t: 'a', k: 'push', l: 'drag x=355', at: '20.08 s', set: { a: { kechikish: '30 ms' } } }] },
        { t: 'Endi hammasi sizda', d: 'Qayta ulanish, `ping/pong`, o‘tkazib yuborilgan xabarlar, ruxsatni qayta tekshirish, load balancer’da uzoq ulanish — bularni o‘zingiz (yoki kutubxona) yozadi.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'a', k: 'ev', l: 'ping', at: '50 s' }, { f: 'a', t: 'api', k: 'ev', l: 'pong', at: '50 s' }] },
      ],
      end: { t: 'Ikki tomon tez-tez gapirsa', d: 'Chat, o‘yin, birga tahrirlash, jonli kursor. “Real-time kerak” degan talabning ko‘pi uchun esa SSE yoki hatto polling yetadi.', kv: [['Kechikish', '~30 ms'], ['Murakkablik', 'eng yuqori']] },
    },
  ],
}
