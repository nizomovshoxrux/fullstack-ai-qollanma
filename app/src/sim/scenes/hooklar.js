// Claude Code hook’lari: PreToolUse, PostToolUse, Stop
export default {
  title: 'Hook’lar: “iltimos” emas, majburiy qoida',
  intro: '`CLAUDE.md` ga “`.env` ga tegma” deb yozish — iltimos, agent unutishi mumkin. **Hook** esa — sizning kichik skriptingiz: agent biror ish qilishidan oldin yoki keyin uni **dasturning o‘zi** albatta ishga tushiradi. Skript ishni to‘xtatishi va sababini aytishi mumkin.',
  facts: [['Kirish', 'JSON, `stdin` orqali'], ['Bloklash', 'chiqish kodi `2` yoki `permissionDecision: "deny"`'], ['Joyi', '`.claude/settings.json` → `hooks`']],
  watch: ['Hook’ni kim ishga tushiradi: modelmi, dasturmi?', 'To‘xtatilganda agent nima qiladi?', 'Formatlash qachon bo‘ladi?'],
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
        { t: 'Claude faylni o‘zgartirmoqchi', d: 'Agent faylni o‘zgartirmoqchi. Bundan **oldin** dastur skriptingizni ishga tushirdi (`PreToolUse`) va unga qaysi fayl ekanini berdi.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Edit: tasks.service.ts', p: [['{ "hook_event_name": "PreToolUse",', 'Skript stdin’dan oladi'], ['  "tool_name": "Edit",', ''], ['  "tool_input": { "file_path": "src/tasks/tasks.service.ts" } }', '']] }] },
        { t: 'Hook ruxsat berdi', d: 'Skript yo‘lini tekshirdi: himoyalangan papkada emas. `0` qaytardi — “mumkin”.', m: [{ f: 'pre', t: 'tool', k: 'ok', l: 'exit 0' }] },
        { t: 'Asbob ishladi, keyin yana hook', d: 'Fayl yozilgach, ikkinchi skript ishladi (`PostToolUse`) va kodni formatladi. Agent buni eslab yurishi shart emas, **har safar** o‘zi bo‘ladi.', m: [{ f: 'tool', t: 'post', k: 'res', l: 'fayl yozildi' }, { f: 'post', t: 'cc', k: 'ok', l: 'formatlandi ✓' }] },
      ],
      end: { t: 'Kafolat — dasturda', d: 'Model unutadi, hook unutmaydi. Lekin tez ishlasin: 10 soniyalik tekshiruvni har o‘zgarishga emas, ishning oxiriga (`Stop`) qo‘ying.' },
    },
    {
      id: 'deny', label: 'Bloklash', bad: true,
      steps: [
        { t: 'Migratsiyani tahrirlash', d: 'Agent bazaga allaqachon qo‘llangan faylni “tuzatmoqchi”. Bu haqiqiy bazani buzadi.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Edit: migrations/0007.sql' }] },
        { t: 'Hook to‘xtatdi', d: 'Skript `migrations/` papkasini ko‘rib, `2` qaytardi — “mumkin emas”. Yozgan izohi **agentga** boradi: nega va o‘rniga nima qilish kerak.', mark: { pre: 'ok' }, m: [{ f: 'pre', t: 'cc', k: 'bad', l: 'exit 2 + sabab', p: [['stderr: Qo‘llangan migratsiya o‘zgartirilmaydi.', 'Claude buni o‘qiydi'], ['Yangi migratsiya yarating: pnpm db:generate', 'Va to‘g‘ri yo‘lni tanlaydi']] }], ask: { q: 'Claude endi nima qiladi?', o: ['Yana urinadi, foydalanuvchi bosmaguncha', 'Sababni o‘qib, yangi migratsiya yaratadi'], a: 1, w: 'Sababi yaxshi yozilsa, agent to‘g‘ri yo‘lni o‘zi topadi. Shuning uchun faqat “mumkin emas” demang.' } },
        { t: 'To‘g‘ri yo‘l', d: 'Agent eski faylga tegmay, yangisini yaratdi. Hook bunga qarshi emas.', m: [{ f: 'cc', t: 'pre', k: 'call', l: 'Bash: db:generate' }, { f: 'pre', t: 'tool', k: 'ok', l: 'exit 0' }, { f: 'tool', t: 'cc', k: 'res', l: '0008.sql ✓' }] },
      ],
      end: { t: 'Qoida + sabab', d: 'Oddiy taqiq (`.env` ni o‘qima) uchun `deny` yetadi. Hook — biroz o‘ylash kerak bo‘lganda: qaysi papka, buyruq ichida nima bor.' },
    },
    {
      id: 'stop', label: 'Stop: test majburiy',
      steps: [
        { t: 'Claude “tayyor” demoqchi', d: 'Agent “tayyor” demoqchi. Shu payt `Stop` hook ishga tushib, turlarni tekshiradi (`tsc --noEmit`).', m: [{ f: 'cc', t: 'post', k: 'hook', l: 'Stop' }] },
        { t: 'Tip xatosi bor — davom et', d: 'Xato topildi, hook `2` qaytardi: agent to‘xtay olmaydi, tuzatishi kerak. Xatoli kod sizgacha yetib kelmaydi.', mark: { post: 'bad' }, m: [{ f: 'post', t: 'cc', k: 'bad', l: 'TS2345: 2 xato' }, { f: 'cc', t: 'tool', k: 'call', l: 'Edit' }, { f: 'tool', t: 'cc', k: 'res', l: 'tuzatildi' }, { f: 'cc', t: 'post', k: 'hook', l: 'Stop' }, { f: 'post', t: 'cc', k: 'ok', l: 'xato yo‘q ✓' }] },
      ],
      end: { t: 'Tekshiruvni agentga ishonib topshirmang', d: '“Testni ishlat” degan iltimos unutilishi mumkin, `Stop` hook — yo‘q. Cheksiz aylanib qolmasligi uchun `stop_hook_active` ni tekshiring.' },
    },
  ],
}
