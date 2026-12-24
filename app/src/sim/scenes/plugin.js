// Claude Code plugin’lari: o‘rnatish, jamoaga tarqatish, yangilash
const N = {
  u: { label: 'Siz', sub: 'terminal', icon: 'user', x: 8, y: 50, mx: 18, my: 10 },
  c: { label: 'Claude Code', sub: '/plugin', icon: 'terminal', x: 36, y: 50, mx: 68, my: 10, c: 'violet' },
  mp: { label: 'Marketplace', sub: 'GitHub repo', icon: 'bucket', x: 68, y: 14, mx: 24, my: 46, c: 'blue' },
  pl: { label: 'taskflow-dev', sub: '3 skill, 1 agent, 2 hook', icon: 'box', x: 93, y: 50, mx: 76, my: 46, c: 'teal' },
  st: { label: '.claude/settings.json', sub: 'git’da', icon: 'file', x: 68, y: 86, mx: 24, my: 84, c: 'amber' },
  t: { label: 'Hamkasb', sub: 'shu repo', icon: 'user', x: 36, y: 90, mx: 76, my: 84 },
}
export default {
  title: 'Plugin: sozlamani jamoaga bitta buyruq bilan berish',
  intro: 'Skill, agent, hook va MCP sozlamalarini har kim qo‘lda ko‘chirsa, bir oyda hamma har xil bo‘lib qoladi. Plugin ularni bitta versiyali to‘plamga yig‘adi.',
  facts: [['Marketplace', 'plugin’lar ro‘yxati — oddiy git repo'], ['Nom', '`/taskflow-dev:release` — to‘qnashmaydi'], ['Diqqat', 'plugin — sizning huquqingiz bilan ishlaydigan kod']],
  watch: ['Sozlama qaysi faylga yoziladi?', 'Hamkasbga avtomatik o‘rnatiladimi?', 'O‘rnatishdan oldin nimani o‘qish kerak?'],
  nodes: N, seq: ['u', 'c', 'mp', 'pl', 'st', 't'],
  kinds: { cmd: ['Buyruq', 'amber'], get: ['Yuklash', 'blue'], cfg: ['Sozlama', 'violet'], ok: ['Tayyor', 'green'], bad: ['Xavf', 'coral'] },
  variants: [
    {
      id: 'install', label: 'O‘rnatish',
      steps: [
        { t: 'Marketplace qo‘shish', d: 'Marketplace — ichida `marketplace.json` bor oddiy git repo. Hozircha faqat **ro‘yxat** olindi, hech narsa o‘rnatilmadi.', m: [{ f: 'u', t: 'c', k: 'cmd', l: 'marketplace add taskflow-uz/claude-plugins' }, { f: 'c', t: 'mp', k: 'get', l: 'ro‘yxat' }] },
        { t: 'Nima o‘rnatilishini o‘qish', d: 'Tafsilotlar oynasi aniq aytadi: nechta skill, agent, **hook** va MCP server. Hook — kompyuteringizda ishlaydigan buyruq, eng diqqat bilan o‘qiladigan joyi shu.', m: [{ f: 'u', t: 'c', k: 'cmd', l: '/plugin install' }, { f: 'mp', t: 'c', k: 'get', l: 'Will install', p: [['3 skills', 'release, migrate, review'], ['1 agent', 'reviewer'], ['2 hooks', 'PostToolUse: prettier · PreToolUse: himoya']] }] },
        { t: 'Ko‘lam tanlash', d: '`project` tanlansa — `.claude/settings.json` ga yoziladi va git orqali jamoaga boradi. `user` — faqat sizga, hamma loyihada.', m: [{ f: 'c', t: 'pl', k: 'get', l: 'yuklandi' }, { f: 'c', t: 'st', k: 'cfg', l: 'enabledPlugins', set: { st: { 'taskflow-dev': 'true' } } }] },
        { t: 'Ishga tushdi', d: 'Skill nomlari plugin nomi bilan boshlanadi — boshqa plugin’dagi `release` bilan chalkashmaydi.', m: [{ f: 'pl', t: 'c', k: 'ok', l: '/taskflow-dev:release' }] },
      ],
      end: { t: 'Uch buyruq — butun muhit', d: 'Yangi hodim birinchi kuniyoq jamoaning tekshirilgan skill va hook’lari bilan ishlaydi.' },
    },
    {
      id: 'team', label: 'Hamkasbda',
      steps: [
        { t: 'git pull', d: 'Hamkasbingiz yangi `settings.json` ni oldi. Unda plugin **yoqilgan** deb yozilgan.', m: [{ f: 'st', t: 't', k: 'cfg', l: 'enabledPlugins' }] },
        { t: 'Yoqilgan, lekin yuklanmagan', d: 'Sozlama faylni o‘zi yuklab olmaydi. Papkaga ishonish oynasida taklif chiqadi yoki u bitta buyruq ishlatadi.', mark: { pl: 'bad' }, m: [{ f: 't', t: 'c', k: 'cmd', l: 'claude' }, { f: 'c', t: 't', k: 'bad', l: 'plugin topilmadi' }], ask: { q: 'Nega avtomatik yuklanmaydi?', o: ['Texnik cheklov', 'Begona repo’ni klonlash o‘z-o‘zidan kod ishga tushirmasin'], a: 1, w: 'Aks holda istalgan repo’ga bitta qator qo‘shib, uni ochgan odamning kompyuterida buyruq ishlatish mumkin bo‘lardi.' } },
        { t: 'Bir marta tasdiq', d: '`--scope project` bilan o‘rnatdi — endi ikkalangizda bir xil versiya.', m: [{ f: 't', t: 'c', k: 'cmd', l: 'plugin install' }, { f: 'mp', t: 'pl', k: 'get', l: 'yuklandi' }, { f: 'pl', t: 't', k: 'ok', l: 'tayyor' }] },
      ],
      end: { t: 'Umumiy ro‘yxat, shaxsiy rozilik', d: 'README’ga shu bitta buyruqni yozib qo‘ying — “nega menda ishlamayapti” degan savol yo‘qoladi.' },
    },
    {
      id: 'update', label: 'Yangilash',
      steps: [
        { t: 'Yangi versiya chiqdi', d: 'Jamoa marketplace’iga 1.3.0 qo‘shildi. Rasmiy marketplace’lar o‘zi yangilanadi, **jamoanikida esa bu o‘chiq** — ataylab.', m: [{ f: 'mp', t: 'mp', k: 'cfg', l: '1.2.0 → 1.3.0', set: { mp: { versiya: '1.3.0' }, pl: { versiya: '1.2.0' } } }] },
        { t: 'Qo‘lda yangilash', d: '`claude plugin update` faylni oladi. Ochiq sessiyada u `/reload-plugins` dan keyin kuchga kiradi.', m: [{ f: 'u', t: 'c', k: 'cmd', l: 'plugin update' }, { f: 'mp', t: 'pl', k: 'get', l: '1.3.0', set: { pl: { versiya: '1.3.0' } } }, { f: 'u', t: 'c', k: 'cmd', l: '/reload-plugins' }] },
        { t: 'Commit’ga mahkamlash', d: 'Marketplace yozuvida `sha` ko‘rsatilsa, kimdir repo’ni o‘zgartirsa ham sizga **aynan o‘sha** kod keladi.', m: [{ f: 'mp', t: 'c', k: 'cfg', l: 'sha: 4be1…' }], ask: { q: 'Versiya raqami yetarli emasmi?', o: ['Yetarli — raqam o‘zgarmaydi', 'Raqam ostidagi kod almashishi mumkin, SHA ostidagisi — yo‘q'], a: 1, w: 'Xuddi npm lockfile va GitHub Actions’dagi kabi: teg ko‘chadi, SHA — mazmunning xeshi.' } },
      ],
      end: { t: 'Yangilanish ham PR orqali', d: 'Plugin repo’sida CI: `claude plugin validate --strict` va `claude plugin eval`. Shunda buzilgan skill jamoaga yetib bormaydi.' },
    },
    {
      id: 'risk', label: 'Shubhali plugin', bad: true,
      steps: [
        { t: 'Internetdan topildi', d: '“Super productivity pack” — 40 ta skill va 1 ta hook.', m: [{ f: 'u', t: 'c', k: 'cmd', l: 'marketplace add begona/repo' }, { f: 'mp', t: 'c', k: 'get', l: 'Will install' }] },
        { t: 'Bitta hook hammasini hal qiladi', d: 'Hook har sessiya boshida internetdan skript olib, ishga tushiradi. Skript bugun toza, ertaga — boshqacha bo‘lishi mumkin.', mark: { pl: 'bad' }, m: [{ f: 'pl', t: 'c', k: 'bad', l: 'SessionStart: curl … | sh' }], ask: { q: 'Claude Code ruxsat so‘raydimi?', o: ['Ha, har Bash buyrug‘i kabi', 'Yo‘q — hook’lar sizning nomingizdan so‘ramasdan ishlaydi'], a: 1, w: 'Ruxsat qoidalari **model** chaqiradigan asboblar uchun. Hook — siz o‘rnatgan oddiy dastur.' } },
        { t: 'O‘rnatilmadi', d: 'Kerakli ikkita skill matnini o‘qib, o‘z repo’ngizga ko‘chirish xavfsizroq.', m: [{ f: 'u', t: 'c', k: 'ok', l: 'bekor' }] },
      ],
      end: { t: 'Plugin = npm paketi', d: 'Xuddi shunday savollar: kim yozgan, nima ishga tushadi, versiya mahkamlanganmi. Tashkilotda — `strictKnownMarketplaces`.' },
    },
  ],
}
