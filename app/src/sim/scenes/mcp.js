// MCP 2026-07-28: holatsiz, server/discover, tools/list, tools/call
export default {
  title: 'MCP: AI dasturlar xizmatingizga qanday ulanadi',
  intro: '**MCP** — AI dasturlar tashqi xizmatlar bilan gaplashadigan umumiy til. TaskFlow uchun bitta **MCP server** yozsangiz, Claude ilovasi, Claude Code va boshqalar undagi funksiyalarni **o‘zi topib**, ishlata oladi. Har so‘rov mustaqil: server hech narsani eslab turmaydi.',
  facts: [['Transport', 'Streamable HTTP (`POST /mcp`)'], ['Protokol', 'JSON-RPC 2.0, versiya 2026-07-28'], ['Kirish', 'OAuth 2.1 token']],
  watch: ['Dastur qanday funksiyalar borligini qayerdan biladi?', 'Server hech narsa eslamasligi nimaga yordam beradi?', 'Natija kimga boradi?'],
  nodes: {
    app: { label: 'Claude ilovasi', sub: 'MCP klient', icon: 'sparkle', x: 13, y: 46, mx: 18, my: 42, c: 'violet' },
    srv: { label: 'MCP server', sub: 'taskflow', icon: 'server', x: 52, y: 46, mx: 58, my: 42, c: 'teal' },
    db: { label: 'TaskFlow bazasi', sub: '', icon: 'database', x: 88, y: 46, mx: 84, my: 72, c: 'amber' },
  },
  kinds: { rpc: ['JSON-RPC so‘rov', 'amber'], res: ['Natija', 'green'], db: ['Baza', 'cyan'], bad: ['Rad', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Kashf va chaqiruv',
      steps: [
        { t: 'server/discover', d: 'Dastur server bilan tanishadi: qaysi versiya, nimalarni biladi? Oldin alohida “ulanish” bosqichi bor edi, endi yo‘q.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'server/discover', p: [['POST /mcp', ''], ['Authorization: Bearer …', 'OAuth token — har so‘rovda'], ['{"jsonrpc":"2.0","id":1,"method":"server/discover",', ''], [' "params":{"_meta":{ /* protokol versiyasi, klient imkoniyatlari */ }}}', 'Har so‘rov o‘zi haqida to‘liq aytadi — server hech narsani eslab turmaydi']] }, { f: 'srv', t: 'app', k: 'res', l: 'versiyalar, imkoniyatlar' }] },
        { t: 'tools/list', d: 'Funksiyalar ro‘yxatini oladi: nomi, izohi, qanday qiymat olishi. Server ro‘yxatni qancha vaqt eslab qolsa bo‘lishini ham aytadi, har suhbatda qayta so‘ralmaydi.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/list' }, { f: 'srv', t: 'app', k: 'res', l: 'search_tasks, create_task', p: [['{ "name": "create_task",', ''], ['  "description": "Yangi vazifa yaratadi…",', 'Claude shuni o‘qib qaror qiladi'], ['  "inputSchema": { "title": "string", … },', ''], ['  "annotations": { "readOnlyHint": false } }', 'O‘zgartiradigan asbob — klient tasdiq so‘rashi mumkin'], ['"ttlMs": 300000', '5 daqiqa keshlash mumkin']], set: { app: { asboblar: '2' } } }] },
        { t: 'tools/call', d: 'Odam “Login sahifasi uchun vazifa och” dedi. Claude funksiyani tanladi, dastur (kerak bo‘lsa) odamdan tasdiq so‘radi va chaqirdi.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/call create_task' }, { f: 'srv', t: 'db', k: 'db', l: 'INSERT (u_7 huquqi)' }, { f: 'db', t: 'srv', k: 'db', l: 't_902' }, { f: 'srv', t: 'app', k: 'res', l: 'yaratildi: t_902' }] },
      ],
      end: { t: 'Bir marta yozing — hamma joyda ishlasin', d: 'Bir marta yozasiz, hamma AI dasturda ishlaydi. Server hech narsa eslamagani uchun uning bir nechta nusxasini yonma-yon ishlatsa bo‘ladi.' },
    },
    {
      id: 'auth', label: 'Tokensiz',
      steps: [
        { t: 'Ruxsatsiz so‘rov', d: 'Dastur ruxsatnomasiz (**token**) keldi. Server `401` qaytardi va ruxsatni **qayerdan** olishni ko‘rsatdi.', mark: { srv: 'ok' }, m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/call (tokensiz)' }, { f: 'srv', t: 'app', k: 'bad', l: '401 + metadata', p: [['WWW-Authenticate: Bearer resource_metadata="…"', 'Protected Resource Metadata — qaysi avtorizatsiya serveri']] }] },
        { t: 'OAuth orqali kirish', d: 'Dastur odamni kirish sahifasiga yuboradi, u rozi bo‘ladi, dastur token oladi va so‘rovni takrorlaydi. Token **faqat shu server uchun**, boshqa joyda o‘tmaydi.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'Bearer … (aud: taskflow)' }, { f: 'srv', t: 'app', k: 'res', l: 'natija' }] },
      ],
      end: { t: 'MCP server — oddiy himoyalangan API', d: 'MCP server — oddiy himoyalangan API: token, odamning huquqi, chegara, jurnal. Begona serverni ulashdan oldin o‘ylang: uning izohlari ham modelni aldashi mumkin.' },
    },
  ],
}
