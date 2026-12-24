// Claude API oqimi: SSE hodisalari
export default {
  title: 'Claude oqimi: javob ko‘z oldingizda yoziladi',
  intro: 'Oqimsiz so‘rovda foydalanuvchi 12 soniya bo‘sh ekranga qaraydi. Oqimda birinchi so‘zlar 1 soniyada keladi: server javobni **SSE hodisalari** sifatida bo‘lak-bo‘lak yuboradi. Backend ularni brauzerga uzatadi va oxirida `usage` ni hisoblaydi.',
  facts: [['Protokol', 'HTTP, `text/event-stream`'], ['Birinchi so‘z', '≈ 1 s'], ['To‘liq javob', '≈ 12 s']],
  watch: ['Kalit qayerda turadi — brauzerdami?', 'Javob tugaganini qanday bilamiz?', 'Foydalanuvchi sahifani yopsa-chi?'],
  nodes: {
    ui: { label: 'Brauzer', sub: 'chat UI', icon: 'browser', x: 12, y: 46, mx: 18, my: 42, c: 'blue' },
    api: { label: 'Backend', sub: 'API kaliti shu yerda', icon: 'server', x: 48, y: 46, mx: 55, my: 42, c: 'teal' },
    ai: { label: 'Claude API', sub: 'claude-sonnet-5-5', icon: 'sparkle', x: 88, y: 46, mx: 84, my: 42, c: 'violet' },
  },
  kinds: { req: ['So‘rov', 'amber'], ev: ['Oqim hodisasi', 'violet'], sse: ['Brauzerga', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'text', label: 'Matn oqimi',
      steps: [
        { t: 'Savol', d: 'Brauzer savolni **o‘z backend’ingizga** yuboradi. API kaliti faqat serverda — brauzerda bo‘lsa, uni hamma ko‘radi va sizning hisobingizdan ishlatadi.', m: [{ f: 'ui', t: 'api', k: 'req', l: 'savol', at: '0 s' }, { f: 'api', t: 'ai', k: 'req', l: 'stream: true', at: '0.1 s', p: [['POST /v1/messages', ''], ['x-api-key: sk-ant-…', 'Faqat serverda!'], ['"stream": true', 'Javobni bo‘laklab yuborish'], ['"max_tokens": 1024', 'Yuqori chegara'], ['"messages": [{"role": "user", …}]', '']] }] },
        { t: 'message_start', d: 'Birinchi hodisa: xabar ID’si va **kirish tokenlari** (`usage.input_tokens`). Matn hali yo‘q.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'message_start', at: '0.9 s', set: { api: { 'kirish': '412 token' } } }] },
        { t: 'Matn bo‘lak-bo‘lak', d: '`content_block_delta` hodisalari: har birida bir necha token. Backend har birini darhol brauzerga uzatadi — **to‘plab turmaydi**. Nginx oldida bo‘lsa, `proxy_buffering off` kerak.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'delta: "Vazifani"', at: '1.0 s' }, { f: 'api', t: 'ui', k: 'sse', l: '"Vazifani"', set: { ui: { javob: 'Vazifani…' } } }, { f: 'ai', t: 'api', k: 'ev', l: 'delta: " ikki qismga"' }, { f: 'api', t: 'ui', k: 'sse', l: '" ikki qismga"', set: { ui: { javob: 'Vazifani ikki qismga…' } } }] },
        { t: 'message_delta: nega to‘xtadi', d: 'Oxirida `stop_reason` va chiqish tokenlari keladi. `end_turn` — tabiiy tugadi. `max_tokens` bo‘lsa — javob **uzilgan**, buni foydalanuvchiga aytish kerak.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'message_delta', at: '11.8 s', i: 'stop_reason: end_turn, output_tokens: 386', set: { api: { chiqish: '386 token', stop: 'end_turn' } } }, { f: 'ai', t: 'api', k: 'ev', l: 'message_stop', at: '11.8 s' }, { f: 'api', t: 'ui', k: 'sse', l: 'event: done' }] },
      ],
      end: { t: 'Kutish 12 s dan 1 s ga tushdi', d: 'Umumiy vaqt o‘zgarmadi, lekin foydalanuvchi natijani darhol ko‘radi. Backend tokenlarni va `stop_reason` ni yozib boradi — xarajat hisobotining poydevori.' },
    },
    {
      id: 'abort', label: 'Sahifa yopildi',
      steps: [
        { t: 'Oqim boshlandi', d: 'Javobning yarmi kelgan.', set: { ui: { javob: 'yarmi…' } }, m: [{ f: 'ai', t: 'api', k: 'ev', l: 'delta …' }, { f: 'api', t: 'ui', k: 'sse', l: '…' }] },
        { t: 'Foydalanuvchi ketdi', d: 'Brauzer ulanishni yopdi. Backend buni `close` hodisasida biladi. Hech narsa qilmasa, Claude yozishda davom etadi — va siz **hech kim o‘qimaydigan** tokenlar uchun to‘laysiz.', mark: { ui: 'off' }, m: [{ f: 'ui', t: 'api', k: 'err', l: 'ulanish yopildi' }], ask: { q: 'Backend nima qilishi kerak?', o: ['Kutib, javobni bazaga yozish', '`stream.abort()` — so‘rovni bekor qilish'], a: 1, w: 'Agar javobni keyin ko‘rsatish kerak bo‘lmasa — bekor qiling. Kerak bo‘lsa (masalan, tarixda) — davom ettiring, lekin buni **ongli** qaror qiling.' } },
        { t: 'Bekor qilindi', d: '`stream.abort()` — Claude generatsiyani to‘xtatadi. Yozilgan tokenlar uchun to‘laysiz, qolganlari uchun emas.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'ai', k: 'req', l: 'abort()' }] },
      ],
      end: { t: 'Bir qator kod: `req.on(\'close\', () => stream.abort())`', d: 'Oqim — ikki tomonlama mas’uliyat: xato yarim yo‘lda ham kelishi mumkin (`overloaded_error`), shuning uchun UI “davomi yuklanmadi, qayta urinish” holatini ko‘rsatishi kerak.' },
    },
  ],
}
