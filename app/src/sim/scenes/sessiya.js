// Claude Code: sessiya, kontekst, /clear, /rewind, davom ettirish
const N = {
  u: { label: 'Siz', sub: 'terminal', icon: 'user', x: 8, y: 50, mx: 18, my: 10 },
  s: { label: 'Sessiya', sub: 'kontekst oynasi', icon: 'terminal', x: 38, y: 50, mx: 68, my: 10, c: 'violet' },
  md: { label: 'CLAUDE.md', sub: 'har sessiyada o‘qiladi', icon: 'file', x: 68, y: 14, mx: 24, my: 46, c: 'blue' },
  f: { label: 'Loyiha fayllari', sub: 'kod', icon: 'folder', x: 68, y: 50, mx: 76, my: 46, c: 'teal' },
  j: { label: 'Suhbat tarixi', sub: '~/.claude/projects', icon: 'database', x: 68, y: 86, mx: 24, my: 84 },
  g: { label: 'Git', sub: 'commit’lar', icon: 'branch', x: 93, y: 50, mx: 76, my: 84, c: 'amber' },
}
export default {
  title: 'Claude Code sessiyasi: nima esda qoladi, nima o‘chadi',
  intro: 'Uch xil “xotira” bor va ular ko‘p chalkashtiriladi: **suhbat** (agent hozir nimani biladi), **fayllar** (kod va `CLAUDE.md`) va **git** (saqlangan versiyalar). Qaysi buyruq qaysi biriga ta’sir qilishini ko‘ring.',
  facts: [['/clear', 'kontekst bo‘shaydi, fayllar qoladi'], ['/rewind', 'agent tahrirlagan fayl va suhbat qaytadi'], ['claude -c', 'oxirgi suhbat davom etadi']],
  watch: ['`/clear` dan keyin agent nimani biladi?', '`/rewind` nimani qaytara olmaydi?', 'Ertaga davom ettirish uchun nima kerak?'],
  nodes: N, seq: ['u', 's', 'md', 'f', 'j', 'g'],
  kinds: { cmd: ['Buyruq', 'amber'], read: ['O‘qish', 'blue'], write: ['Yozish', 'violet'], ok: ['Saqlandi', 'green'], bad: ['Qaytmaydi', 'coral'] },
  variants: [
    {
      id: 'clear', label: 'Bir vazifa — bir sessiya',
      steps: [
        { t: 'claude', d: 'Yangi suhbat bo‘sh boshlanadi. Birinchi bo‘lib `CLAUDE.md` o‘qiladi: loyiha qoidalarini agent har safar shundan biladi.', m: [{ f: 'u', t: 's', k: 'cmd', l: 'claude' }, { f: 'md', t: 's', k: 'read', l: 'qoidalar', set: { s: { kontekst: '9 %' } } }] },
        { t: 'Birinchi vazifa', d: 'Agent fayl o‘qidi, test ishlatdi, kodni o‘zgartirdi. Hammasi suhbatda joy oldi.', m: [{ f: 's', t: 'f', k: 'read', l: 'o‘qish, test' }, { f: 's', t: 'f', k: 'write', l: 'Edit', set: { s: { kontekst: '46 %' }, f: { 'o‘zgardi': '3 fayl' } } }] },
        { t: 'Commit', d: 'Vazifa tugadi, natijani git’ga saqladik. Endi u suhbatga bog‘liq emas.', m: [{ f: 's', t: 'g', k: 'ok', l: 'commit', set: { g: { commit: 'a41f' } } }] },
        { t: '/clear', d: 'Keyingi vazifa boshqa mavzuda. Eski fayllar va xatolar endi faqat xalaqit beradi, shuning uchun `/clear`.', m: [{ f: 'u', t: 's', k: 'cmd', l: '/clear' }, { f: 's', t: 'j', k: 'ok', l: 'eskisi saqlandi', set: { s: { kontekst: '9 %' } } }], ask: { q: '`/clear` dan keyin nima yo‘qoldi?', o: ['Yozilgan kod', 'Faqat suhbat: kod, commit va CLAUDE.md joyida'], a: 1, w: 'Kod diskda turibdi. Agent esa hozirgina nima qilganini **eslamaydi**, kerak bo‘lsa git tarixidan o‘qiydi.' } },
      ],
      end: { t: 'Toza kontekst — aniq javob', d: 'Bitta suhbatda besh xil mavzu bo‘lsa, agent chalkashadi va qimmatlashadi. Vazifa tugadi — saqlang va `/clear`.' },
    },
    {
      id: 'rewind', label: '/rewind: orqaga',
      steps: [
        { t: 'Jasoratli o‘zgarish', d: '“Holatni Pinia’ga ko‘chir” dedingiz. Agent 6 ta faylni o‘zgartirdi va oxirida `npm run format` ni ishlatdi.', m: [{ f: 'u', t: 's', k: 'cmd', l: 'refaktor' }, { f: 's', t: 'f', k: 'write', l: 'Edit × 6', set: { f: { 'o‘zgardi': '6 fayl' } } }, { f: 's', t: 'f', k: 'write', l: 'Bash: format', set: { f: { formatlandi: '31 fayl' } } }] },
        { t: 'Yoqmadi', d: 'Yoqmadi. `Esc` `Esc` (yoki `/rewind`) bilan oldingi joyga qaytasiz: kodni, suhbatni yoki ikkalasini.', m: [{ f: 'u', t: 's', k: 'cmd', l: 'Esc Esc' }, { f: 's', t: 'f', k: 'ok', l: '6 fayl qaytdi', set: { f: { 'o‘zgardi': '0 fayl' } } }] },
        { t: '31 ta fayl qaytmadi', d: 'Lekin 31 ta fayl qaytmadi. Orqaga qaytarish faqat agent **o‘zi** yozgan fayllarni biladi. Buyruq o‘zgartirganlarini (`npm run format`) ko‘rmaydi.', mark: { f: 'bad' }, m: [{ f: 's', t: 'f', k: 'bad', l: 'format qoldi' }], ask: { q: 'Endi eng oson yo‘l qaysi?', o: ['Fayllarni qo‘lda tiklash', '`git restore .` — agar ishdan oldin commit bo‘lsa'], a: 1, w: 'Shuning uchun katta o‘zgarishdan **oldin** git’ga saqlang. `/rewind` git’ning o‘rnini bosmaydi.' } },
        { t: 'Git qutqardi', d: 'Oxirgi saqlangan joydan hammasi tiklandi.', m: [{ f: 'g', t: 'f', k: 'ok', l: 'git restore .', set: { f: { formatlandi: '0 fayl' } } }] },
      ],
      end: { t: 'Checkpoint — qoralama, git — tarix', d: 'Bazadagi o‘zgarish, yuborilgan xat va saytga chiqarish umuman qaytmaydi. Bunday buyruqlar ruxsatsiz bajarilmasin.' },
    },
    {
      id: 'resume', label: 'Ertaga davom etish',
      steps: [
        { t: 'Ish yarim qoldi', d: 'Kech bo‘ldi, terminalni yopdingiz. Suhbat diskka yozib borilgan.', m: [{ f: 'u', t: 's', k: 'cmd', l: '/rename oauth' }, { f: 's', t: 'j', k: 'ok', l: 'JSONL', set: { j: { nom: 'oauth' } } }] },
        { t: 'claude --resume oauth', d: 'Ertalab `claude --resume` bilan o‘sha suhbat to‘liq qaytdi: agent kechagi qarorlarni biladi.', m: [{ f: 'u', t: 's', k: 'cmd', l: '--resume oauth' }, { f: 'j', t: 's', k: 'read', l: 'suhbat', set: { s: { kontekst: '61 %' } } }] },
        { t: 'Ikki yo‘lni sinash', d: '`/branch` suhbatni ikkiga ajratadi: birida bir yo‘lni, ikkinchisida boshqasini sinaysiz. Asl suhbat o‘zgarmaydi.', m: [{ f: 'u', t: 's', k: 'cmd', l: '/branch' }, { f: 's', t: 'j', k: 'ok', l: 'yangi ID' }] },
        { t: 'Yoki toza boshlash', d: 'Suhbat 61 foiz to‘lgan. Ko‘pincha yaxshirog‘i: qarorlarni `PLAN.md` ga yozdirib, yangi toza suhbatni shu fayldan boshlash.', m: [{ f: 's', t: 'f', k: 'write', l: 'PLAN.md' }, { f: 'u', t: 's', k: 'cmd', l: '/clear', set: { s: { kontekst: '10 %' } } }, { f: 'f', t: 's', k: 'read', l: 'PLAN.md' }] },
      ],
      end: { t: 'Muhim narsa — faylda', d: 'Suhbat eskiradi, fayl esa qoladi. Reja, qaror va qoidani faylga yozing: uni hamkasbingiz ham o‘qiydi.' },
    },
  ],
}
