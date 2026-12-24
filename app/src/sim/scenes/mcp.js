// MCP 2026-07-28: holatsiz, server/discover, tools/list, tools/call
export default {
  title: 'MCP: bitta server — hamma AI ilovalar uchun',
  intro: 'TaskFlow uchun bitta **MCP server** yozdingiz. Endi Claude ilovasi, Claude Code va boshqa klientlar undagi asboblarni **o‘zi topadi** va chaqiradi. Protokol — oddiy JSON-RPC; 2026-07-28 versiyasidan boshlab **holatsiz**: sessiya yo‘q, har so‘rov mustaqil.',
  facts: [['Transport', 'Streamable HTTP (`POST /mcp`)'], ['Protokol', 'JSON-RPC 2.0, versiya 2026-07-28'], ['Kirish', 'OAuth 2.1 token']],
  watch: ['Klient asboblarni qanday biladi?', 'Holatsizlik nimaga yordam beradi?', 'Asbob natijasi kimga boradi?'],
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
        { t: 'server/discover', d: 'Klient server bilan tanishadi: qaysi protokol versiyasi, qanday imkoniyatlar (asboblar, resurslar). `initialize` “qo‘l siqishuvi” va sessiya ID’si endi yo‘q.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'server/discover', p: [['POST /mcp', ''], ['Authorization: Bearer …', 'OAuth token — har so‘rovda'], ['{"jsonrpc":"2.0","id":1,"method":"server/discover",', ''], [' "params":{"_meta":{ /* protokol versiyasi, klient imkoniyatlari */ }}}', 'Har so‘rov o‘zi haqida to‘liq aytadi — server hech narsani eslab turmaydi']] }, { f: 'srv', t: 'app', k: 'res', l: 'versiyalar, imkoniyatlar' }] },
        { t: 'tools/list', d: 'Asboblar ro‘yxati: nom, tavsif, kirish sxemasi. Server `ttlMs` bilan qancha vaqt keshlash mumkinligini aytadi — har suhbatda qayta so‘ramaslik uchun.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/list' }, { f: 'srv', t: 'app', k: 'res', l: 'search_tasks, create_task', p: [['{ "name": "create_task",', ''], ['  "description": "Yangi vazifa yaratadi…",', 'Claude shuni o‘qib qaror qiladi'], ['  "inputSchema": { "title": "string", … },', ''], ['  "annotations": { "readOnlyHint": false } }', 'O‘zgartiradigan asbob — klient tasdiq so‘rashi mumkin'], ['"ttlMs": 300000', '5 daqiqa keshlash mumkin']], set: { app: { asboblar: '2' } } }] },
        { t: 'tools/call', d: 'Foydalanuvchi “Login sahifasi uchun vazifa och” dedi. Claude asbobni tanladi, klient (kerak bo‘lsa) foydalanuvchidan tasdiq so‘radi va chaqirdi.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/call create_task' }, { f: 'srv', t: 'db', k: 'db', l: 'INSERT (u_7 huquqi)' }, { f: 'db', t: 'srv', k: 'db', l: 't_902' }, { f: 'srv', t: 'app', k: 'res', l: 'yaratildi: t_902' }] },
      ],
      end: { t: 'Bir marta yozing — hamma joyda ishlasin', d: 'Integratsiyalar N×M emas, N+M. Holatsizlik tufayli serverni bir nechta nusxada, oddiy load balancer ortida ishlatish mumkin.' },
    },
    {
      id: 'auth', label: 'Tokensiz',
      steps: [
        { t: 'Ruxsatsiz so‘rov', d: 'Klient tokensiz keldi. Server `401` va qayerdan token olishni aytadi — `WWW-Authenticate` headerida metadata manzili.', mark: { srv: 'ok' }, m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'tools/call (tokensiz)' }, { f: 'srv', t: 'app', k: 'bad', l: '401 + metadata', p: [['WWW-Authenticate: Bearer resource_metadata="…"', 'Protected Resource Metadata — qaysi avtorizatsiya serveri']] }] },
        { t: 'OAuth orqali kirish', d: 'Klient foydalanuvchini avtorizatsiya serveriga yo‘naltiradi (PKCE), token oladi va so‘rovni takrorlaydi. Token **shu server uchun** (audience) — uni boshqa API’ga ishlatib bo‘lmaydi.', m: [{ f: 'app', t: 'srv', k: 'rpc', l: 'Bearer … (aud: taskflow)' }, { f: 'srv', t: 'app', k: 'res', l: 'natija' }] },
      ],
      end: { t: 'MCP server — oddiy himoyalangan API', d: 'Barcha qoidalar amal qiladi: token tekshiruvi, foydalanuvchi huquqi, rate limit, audit log. Asbob tavsifi esa — **ishonchsiz matn** bo‘lishi mumkin (begona serverlarni ulashdan oldin o‘ylang).' },
    },
  ],
}
