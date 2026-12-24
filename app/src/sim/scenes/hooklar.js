// Claude Code hook’lari: PreToolUse, PostToolUse, Stop
export default {
  title: 'Hook’lar: “iltimos” emas, majburiy qoida',
  intro: 'CLAUDE.md da “`.env` ga tegma” deb yozish — iltimos. **Hook** — Claude Code asbobni chaqirishdan oldin yoki keyin **albatta** ishga tushiradigan sizning buyrug‘ingiz. U qarorni to‘xtata oladi va sababini Claude’ga aytadi.',
  facts: [['Kirish', 'JSON, `stdin` orqali'], ['Bloklash', 'chiqish kodi `2` yoki `permissionDecision: "deny"`'], ['Joyi', '`.claude/settings.json` → `hooks`']],
  watch: ['Hook’ni kim ishga tushiradi — model yoki dastur?', 'Bloklanganda Claude nima qiladi?', 'Formatlash qachon ishlaydi?'],
  nodes: {
    cc: { label: 'Claude Code', sub: 'agent', icon: 'terminal', x: 13, y: 46, mx: 18, my: 42, c: 'violet' },
    pre: { label: 'PreToolUse', sub: 'sizning skript', icon: 'shield', x: 44, y: 18, mx: 54, my: 14, c: 'coral' },
    tool: { label: 'Asbob', sub: 'Edit, Bash', icon: 'tool', x: 78, y: 46, mx: 82, my: 42, c: 'amber' },
    post: { label: 'PostToolUse', sub: 'prettier', icon: 'check', x: 44, y: 82, mx: 54, my: 76, c: 'teal' },
  },
  kinds: { call: ['Asbob chaqiruvi', 'violet'], hook: ['Hook', 'coral'], res: ['Natija', 'amber'], ok: ['Ruxsat / tayyor', 'green'], bad: ['Bloklandi', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Ruxsat + formatlash',
      steps: [
        { t: 'Claude faylni o‘zgartirmoqchi', d: 'Chaqiruv asbobga borishdan **oldin** hook’larga tushadi. Matcher `Edit|Write` mos keldi.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Edit: tasks.service.ts', p: [['{ "hook_event_name": "PreToolUse",', 'Skript stdin’dan oladi'], ['  "tool_name": "Edit",', ''], ['  "tool_input": { "file_path": "src/tasks/tasks.service.ts" } }', '']] }] },
        { t: 'Hook ruxsat berdi', d: 'Skript fayl yo‘lini tekshirdi: himoyalangan papkada emas → chiqish kodi `0`, davom etadi.', m: [{ f: 'pre', t: 'tool', k: 'ok', l: 'exit 0' }] },
        { t: 'Asbob ishladi, keyin yana hook', d: 'Fayl yozildi → `PostToolUse` avtomatik `prettier --write` qildi. Formatlashni Claude “eslab” yurishi shart emas — **har safar** bo‘ladi.', m: [{ f: 'tool', t: 'post', k: 'res', l: 'fayl yozildi' }, { f: 'post', t: 'cc', k: 'ok', l: 'formatlandi ✓' }] },
      ],
      end: { t: 'Kafolat — dasturda', d: 'Model unutishi mumkin, hook — yo‘q. Lekin hook’lar tez bo‘lsin: har tahrirda 10 soniyalik `tsc` agentni qiynaydi — uni `Stop` ga qo‘ying.' },
    },
    {
      id: 'deny', label: 'Bloklash', bad: true,
      steps: [
        { t: 'Migratsiyani tahrirlash', d: 'Claude qo‘llangan migratsiya faylini “tuzatmoqchi” — bu production bazani buzadi.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Edit: migrations/0007.sql' }] },
        { t: 'Hook to‘xtatdi', d: 'Skript `migrations/` ni ko‘rdi va `2` kodi bilan chiqdi. `stderr` matni **Claude’ga** boradi — shunchaki “yo‘q” emas, nima qilish kerakligi ham.', mark: { pre: 'ok' }, m: [{ f: 'pre', t: 'cc', k: 'bad', l: 'exit 2 + sabab', p: [['stderr: Qo‘llangan migratsiya o‘zgartirilmaydi.', 'Claude buni o‘qiydi'], ['Yangi migratsiya yarating: pnpm db:generate', 'Va to‘g‘ri yo‘lni tanlaydi']] }], ask: { q: 'Claude endi nima qiladi?', o: ['Yana urinadi, foydalanuvchi bosmaguncha', 'Sababni o‘qib, yangi migratsiya yaratadi'], a: 1, w: 'Yaxshi yozilgan sabab — agentni to‘g‘ri yo‘lga soladi. Shuning uchun faqat “bloklandi” demang.' } },
        { t: 'To‘g‘ri yo‘l', d: 'Claude yangi migratsiya yaratdi — hook bunga qarshi emas.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Bash: db:generate' }, { f: 'pre', t: 'tool', k: 'ok', l: 'exit 0' }, { f: 'tool', t: 'cc', k: 'res', l: '0008.sql ✓' }] },
      ],
      end: { t: 'Qoida + sabab', d: 'Hook ruxsat qoidalaridan (deny) ustun emas — ular qo‘shiladi. `.env` o‘qishni `deny` bilan, murakkab mantiqni (fayl yo‘li, buyruq tarkibi) hook bilan yozing.' },
    },
    {
      id: 'stop', label: 'Stop: test majburiy',
      steps: [
        { t: 'Claude “tayyor” demoqchi', d: 'Agent ishni tugatmoqchi. `Stop` hook ishga tushadi va `tsc --noEmit` ni bajaradi.', m: [{ f: 'cc', t: 'post', k: 'hook', l: 'Stop' }] },
        { t: 'Tip xatosi bor — davom et', d: 'Hook `exit 2` bilan xatolarni qaytardi: Claude to‘xtay olmaydi, tuzatishi kerak. “Kompilyatsiya bo‘lmaydigan” natija sizga umuman yetmaydi.', mark: { post: 'bad' }, m: [{ f: 'post', t: 'cc', k: 'bad', l: 'TS2345: 2 xato' }, { f: 'cc', t: 'tool', k: 'call', l: 'Edit' }, { f: 'tool', t: 'cc', k: 'res', l: 'tuzatildi' }, { f: 'cc', t: 'post', k: 'hook', l: 'Stop' }, { f: 'post', t: 'cc', k: 'ok', l: 'xato yo‘q ✓' }] },
      ],
      end: { t: 'Tekshiruvni agentga ishonib topshirmang', d: '“Testni ishga tushir” iltimosi unutilishi mumkin, `Stop` hook — yo‘q. Cheksiz aylanmasligi uchun `stop_hook_active` ni tekshiring.' },
    },
  ],
}
