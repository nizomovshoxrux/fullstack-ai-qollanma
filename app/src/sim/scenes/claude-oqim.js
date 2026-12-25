// Claude API oqimi: SSE hodisalari
export default {
  title: 'Claude oqimi: javob ko‘z oldingizda yoziladi',
  intro: 'Tayyor javobni kutsa, odam 12 soniya bo‘sh ekranga qaraydi. **Oqim** (streaming) bilan birinchi so‘zlar 1 soniyada chiqadi: Claude yozganini darhol, bo‘lak-bo‘lak yuboradi, server esa ularni brauzerga uzatib turadi.',
  facts: [['Protokol', 'HTTP, `text/event-stream`'], ['Birinchi so‘z', '≈ 1 s'], ['To‘liq javob', '≈ 12 s']],
  watch: ['Maxfiy kalit qayerda turibdi?', 'Javob tugaganini qayerdan bilamiz?', 'Odam sahifani yopsa, nima bo‘ladi?'],
  nodes: {
    ui: { label: 'Brauzer', sub: 'chat UI', icon: 'browser', x: 12, y: 46, mx: 18, my: 22, c: 'blue' },
    api: { label: 'Backend', sub: 'API kaliti shu yerda', icon: 'server', x: 48, y: 46, mx: 50, my: 64, c: 'teal' },
    ai: { label: 'Claude API', sub: 'claude-sonnet-5-6', icon: 'sparkle', x: 88, y: 46, mx: 84, my: 22, c: 'violet' },
  },
  kinds: { req: ['So‘rov', 'amber'], ev: ['Oqim hodisasi', 'violet'], sse: ['Brauzerga', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'text', label: 'Matn oqimi',
      steps: [
        { t: 'Savol', d: 'Brauzer savolni **o‘zingizning serveringizga** yuboradi. Claude’ga so‘rovni server yuboradi, chunki maxfiy kalit faqat unda. `stream: true` — “bo‘laklab yubor” degani.', m: [{ f: 'ui', t: 'api', k: 'req', l: 'savol', at: '0 s' }, { f: 'api', t: 'ai', k: 'req', l: 'stream: true', at: '0.1 s', p: [['POST /v1/messages', ''], ['x-api-key: sk-ant-…', 'Faqat serverda!'], ['"stream": true', 'Javobni bo‘laklab yuborish'], ['"max_tokens": 1024', 'Yuqori chegara'], ['"messages": [{"role": "user", …}]', '']] }] },
        { t: 'message_start', d: 'Birinchi xabar: javob raqami va siz yuborgan matn **necha token** bo‘lgani. Matn hali yo‘q.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'message_start', at: '0.9 s', set: { api: { 'kirish': '412 token' } } }] },
        { t: 'Matn bo‘lak-bo‘lak', d: 'Endi matn keladi: har xabarda bir necha so‘z. Server uni **to‘plab turmaydi**, darhol brauzerga uzatadi. Oldida nginx bo‘lsa, `proxy_buffering off` kerak, aks holda u to‘plab qo‘yadi.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'delta: "Vazifani"', at: '1.0 s' }, { f: 'api', t: 'ui', k: 'sse', l: '"Vazifani"', set: { ui: { javob: 'Vazifani…' } } }, { f: 'ai', t: 'api', k: 'ev', l: 'delta: " ikki qismga"' }, { f: 'api', t: 'ui', k: 'sse', l: '" ikki qismga"', set: { ui: { javob: 'Vazifani ikki qismga…' } } }] },
        { t: 'message_delta: nega to‘xtadi', d: 'Oxirida **nega to‘xtagani** va nechta token yozilgani keladi. `end_turn` — gapini tugatdi. `max_tokens` — joy tugab, javob **uzilib qoldi**: buni odamga aytish kerak.', m: [{ f: 'ai', t: 'api', k: 'ev', l: 'message_delta', at: '11.8 s', i: 'stop_reason: end_turn, output_tokens: 386', set: { api: { chiqish: '386 token', stop: 'end_turn' } } }, { f: 'ai', t: 'api', k: 'ev', l: 'message_stop', at: '11.8 s' }, { f: 'api', t: 'ui', k: 'sse', l: 'event: done' }] },
      ],
      end: { t: 'Kutish 12 s dan 1 s ga tushdi', d: 'Jami vaqt o‘zgarmadi, lekin odam natijani darhol ko‘radi. Server token soni va to‘xtash sababini yozib qo‘yadi: narx shundan hisoblanadi.' },
    },
    {
      id: 'abort', label: 'Sahifa yopildi',
      steps: [
        { t: 'Oqim boshlandi', d: 'Javobning yarmi keldi.', set: { ui: { javob: 'yarmi…' } }, m: [{ f: 'ai', t: 'api', k: 'ev', l: 'delta …' }, { f: 'api', t: 'ui', k: 'sse', l: '…' }] },
        { t: 'Foydalanuvchi ketdi', d: 'Odam sahifani yopdi. Server buni `close` hodisasidan biladi. Hech narsa qilmasa, Claude yozishda davom etadi va siz **hech kim o‘qimaydigan** matnga pul to‘laysiz.', mark: { ui: 'off' }, m: [{ f: 'ui', t: 'api', k: 'err', l: 'ulanish yopildi' }], ask: { q: 'Server nima qilishi kerak?', o: ['Kutib, javobni bazaga yozish', '`stream.abort()` — so‘rovni bekor qilish'], a: 1, w: 'Javob keyin ham kerak bo‘lsa (masalan, suhbat tarixida), oxirigacha yozdirsa bo‘ladi. Lekin buni bilib turib tanlang.' } },
        { t: 'Bekor qilindi', d: '`stream.abort()` — “to‘xta”. Yozilgan qismiga to‘laysiz, qolganiga yo‘q.', mark: { api: 'ok' }, m: [{ f: 'api', t: 'ai', k: 'req', l: 'abort()' }] },
      ],
      end: { t: 'Bir qator kod: `req.on(\'close\', () => stream.abort())`', d: 'Xato yarim yo‘lda ham kelishi mumkin. Shunda sahifada “oxirigacha yuklanmadi, qayta urinish” degan tugma chiqsin.' },
    },
  ],
}
