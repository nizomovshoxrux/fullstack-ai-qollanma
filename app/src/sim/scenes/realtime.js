// Real-time aloqa: polling, long polling, SSE, WebSocket — bir xil voqea, to‘rt xil narx
const nodes = {
  a: { label: 'Aziz', sub: 'doskani ochgan', icon: 'browser', x: 12, y: 30, mx: 18, my: 14, c: 'blue' },
  b: { label: 'Malika', sub: 'kartani suradi', icon: 'browser', x: 12, y: 76, mx: 82, my: 14, c: 'violet' },
  api: { label: 'API', sub: 'NestJS', icon: 'server', x: 54, y: 52, mx: 50, my: 50, c: 'teal' },
  rd: { label: 'Redis', sub: 'pub/sub', icon: 'zap', x: 88, y: 52, mx: 50, my: 86, c: 'amber' },
}
export default {
  title: 'Real-time: yangilik brauzerga qanday yetadi',
  intro: 'Aziz vazifalar doskasini ochib turibdi. Malika kartani “Bajarildi” ga surdi. Aziz sahifani yangilamasdan buni **qachon** ko‘radi? Oddiy saytda server o‘zi gap boshlay olmaydi, faqat so‘ralganda javob beradi. Buni hal qilishning to‘rt yo‘li bor.',
  facts: [['Voqea', '20-soniyada'], ['O‘lchaymiz', 'kechikish va behuda so‘rovlar'], ['HTTP', 'har doim mijoz boshlaydi']],
  watch: ['Hech narsa o‘zgarmaganda ham so‘rov ketyaptimi?', 'Voqeadan ekrangacha qancha vaqt o‘tdi?', 'Serverlar ikkita bo‘lsa, xabar qanday yetadi?'],
  nodes,
  kinds: { req: ['So‘rov', 'blue'], res: ['Javob', 'green'], empty: ['Bo‘sh javob', 'gray'], ev: ['Hodisa', 'amber'], push: ['Server yubordi', 'teal'], up: ['Ulanish', 'violet'] },
  variants: [
    {
      id: 'poll', label: 'Polling', bad: true,
      steps: [
        { t: 'Har 10 soniyada so‘rash', d: '**Polling** — brauzer har 10 soniyada “yangilik bormi?” deb so‘raydi. Eng oddiy usul.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '0 s' }, { f: 'api', t: 'a', k: 'empty', l: '304 o‘zgarmagan', at: '0 s', set: { a: { 'behuda': '1' } } }, { f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '10 s' }, { f: 'api', t: 'a', k: 'empty', l: '304 o‘zgarmagan', at: '10 s', set: { a: { 'behuda': '2' } } }] },
        { t: 'Voqea sodir bo‘ldi', d: 'Malika kartani surdi. Server buni biladi, lekin Azizga **ayta olmaydi**: gapni doim brauzer boshlaydi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '21 s' }, { f: 'api', t: 'b', k: 'res', l: '200', at: '21 s' }] },
        { t: 'Aziz keyingi navbatda biladi', d: 'Aziz keyingi so‘roqda biladi: 0 dan 10 soniyagacha kechikish. Tezroq so‘rasangiz, keraksiz so‘rovlar ko‘payadi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board', at: '30 s' }, { f: 'api', t: 'a', k: 'res', l: '200 yangi holat', at: '30 s', set: { a: { kechikish: '9 s' } } }], ask: { q: '5 000 kishi doskani ochib qo‘ygan, har biri 5 soniyada bir so‘raydi. Serverga soniyasiga nechta so‘rov keladi?', o: ['5 000', '1 000', '25 000'], a: 1, w: '5 000 ÷ 5 = 1 000. Deyarli hammasiga javob — “yangilik yo‘q”.' } },
      ],
      end: { t: 'Kechikish 5 soniya bo‘lsa yetadimi?', d: 'Polling yomon emas: “hisobot tayyormi?”, “to‘lov o‘tdimi?” kabi holatlarda eng ishonchli yo‘l. Muammo — odam ko‘p va so‘rash tez-tez bo‘lganda.', kv: [['Kechikish', '0–10 s'], ['Behuda so‘rov', 'ko‘p']] },
    },
    {
      id: 'long', label: 'Long polling',
      steps: [
        { t: 'Javobni ushlab turish', d: '**Long polling** — server “yo‘q” demaydi, so‘rovni ochiq ushlab turadi. Yangilik chiqqanda yoki 30 soniya o‘tganda javob beradi.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET /board/wait', at: '0 s', set: { api: { ochiq: '1 so‘rov' } } }] },
        { t: 'Voqea → darhol javob', d: 'Karta surildi — kutib turgan so‘rovga darhol javob ketdi. Deyarli kechikishsiz.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '20 s' }, { f: 'api', t: 'a', k: 'push', l: '200 yangi holat', at: '20.05 s', set: { a: { kechikish: '50 ms' }, api: { ochiq: null } } }] },
        { t: 'Qayta ulanish', d: 'Brauzer darhol keyingi so‘rovni ochadi. Oradagi qisqa vaqtda yana yangilik chiqsa, yo‘qolmasligi uchun brauzer oxirgi ko‘rgan raqamini ham aytadi: `?after=41`.', m: [{ f: 'a', t: 'api', k: 'req', l: 'GET …/wait?after=41', at: '20.1 s', set: { api: { ochiq: '1 so‘rov' } } }] },
      ],
      end: { t: 'Zaxira usul sifatida yaxshi', d: 'Eski tarmoqlarda ham ishlaydi, shuning uchun zaxira yo‘l sifatida yaxshi. Xabar tez-tez kelsa, SSE qulayroq.', kv: [['Kechikish', '~50 ms'], ['Har xabar', 'yangi so‘rov']] },
    },
    {
      id: 'sse', label: 'SSE',
      steps: [
        { t: 'Bitta so‘rov, tugamaydigan javob', d: '**SSE** — brauzer bitta so‘rov yuboradi, server esa javobni **tugatmaydi** va yangilik chiqqan sari ichiga yozib turadi.', m: [{ f: 'a', t: 'api', k: 'up', l: 'GET /board/events', at: '0 s', p: [['GET /board/events HTTP/2', 'Oddiy HTTP so‘rov: cookie, proksi, HTTP/2 — hammasi ishlaydi'], ['Accept: text/event-stream', '']], set: { api: { oqim: 'ochiq' } } }] },
        { t: 'API ikki nusxada', d: 'Malikaning so‘rovi boshqa serverga tushishi mumkin. Shuning uchun serverlar bir-biriga **Redis** orqali xabar beradi.', m: [{ f: 'b', t: 'api', k: 'req', l: 'PATCH /tasks/7', at: '20 s' }, { f: 'api', t: 'rd', k: 'ev', l: 'PUBLISH board:3', at: '20.01 s' }, { f: 'rd', t: 'api', k: 'ev', l: 'hamma nusxaga', at: '20.01 s' }] },
        { t: 'Xabar ekranga', d: 'Xabar Azizning ekraniga keldi: bir necha qatorli matn, yangi so‘rovsiz.', m: [{ f: 'api', t: 'a', k: 'push', l: 'event: task.moved', at: '20.05 s', p: [['id: 42', 'Uzilib qolsa, brauzer `Last-Event-ID: 42` bilan o‘zi qayta ulanadi'], ['event: task.moved', ''], ['data: {"id":7,"status":"done"}', '']], set: { a: { kechikish: '50 ms' } } }] },
        { t: 'Aloqa uzildi', d: 'Internet uzildi. Brauzer **o‘zi** qayta ulanadi va oxirgi xabar raqamini aytadi, server oradagilarini beradi. Buning uchun kod yozish shart emas.', m: [{ f: 'a', t: 'api', k: 'up', l: 'Last-Event-ID: 42', at: '65 s' }] },
      ],
      end: { t: 'Faqat server gapirsa — SSE yetadi', d: 'Faqat server gapiradigan joyga SSE yetadi: bildirishnoma, jonli doska, AI javobi.', kv: [['Kechikish', '~50 ms'], ['Yo‘nalish', 'server → mijoz']] },
    },
    {
      id: 'ws', label: 'WebSocket',
      steps: [
        { t: 'HTTP’dan WebSocket’ga o‘tish', d: '**WebSocket** — brauzer va server orasida doim ochiq turadigan ikki tomonlama aloqa. Ikkalasi ham xohlagan payt gapira oladi.', m: [{ f: 'a', t: 'api', k: 'up', l: 'Upgrade: websocket', at: '0 s' }, { f: 'api', t: 'a', k: 'up', l: '101 Switching', at: '0.05 s', set: { api: { kanal: 'ikki tomonlama' } } }, { f: 'b', t: 'api', k: 'up', l: 'Upgrade: websocket', at: '0.1 s' }] },
        { t: 'Ikkalasi ham yozadi', d: 'Malika kartani surayotganda har 50 millisekundda joyi yuboriladi, Aziz harakatni jonli ko‘radi. Har xabar bir necha bayt.', m: [{ f: 'b', t: 'api', k: 'ev', l: 'drag x=310', at: '20.00 s' }, { f: 'api', t: 'a', k: 'push', l: 'drag x=310', at: '20.03 s' }, { f: 'b', t: 'api', k: 'ev', l: 'drag x=355', at: '20.05 s' }, { f: 'api', t: 'a', k: 'push', l: 'drag x=355', at: '20.08 s', set: { a: { kechikish: '30 ms' } } }] },
        { t: 'Endi hammasi sizda', d: 'Lekin uzilganda qayta ulanish, yo‘qolgan xabarlarni olish, ruxsatni qayta tekshirish — hammasini o‘zingiz qilasiz.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'a', k: 'ev', l: 'ping', at: '50 s' }, { f: 'a', t: 'api', k: 'ev', l: 'pong', at: '50 s' }] },
      ],
      end: { t: 'Ikki tomon tez-tez gapirsa', d: 'Chat, o‘yin, birga tahrirlash uchun. “Jonli bo‘lsin” degan talabning ko‘piga SSE yoki polling yetadi.', kv: [['Kechikish', '~30 ms'], ['Murakkablik', 'eng yuqori']] },
    },
  ],
}
