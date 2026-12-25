// TaskFlow ma’lumotlar bazasi: jadvallar va tashqi kalitlar
const nodes = {
  o: { label: 'organizations', sub: 'id, name, slug', icon: 'nested', x: 8, y: 18, mx: 20, my: 7, c: 'violet' },
  m: { label: 'memberships', sub: 'org_id + user_id, role', icon: 'key', x: 34, y: 14, mx: 76, my: 16, c: 'amber' },
  u: { label: 'users', sub: 'id, email', icon: 'user', x: 62, y: 14, mx: 22, my: 32, c: 'blue' },
  p: { label: 'projects', sub: 'id, org_id', icon: 'folder', x: 14, y: 58, mx: 76, my: 44, c: 'violet' },
  t: { label: 'tasks', sub: 'org_id, project_id, …', icon: 'table', x: 48, y: 54, mx: 26, my: 60, c: 'teal' },
  c: { label: 'comments', sub: 'task_id, author_id', icon: 'chat', x: 88, y: 42, mx: 80, my: 72, c: 'cyan' },
  j: { label: 'task_labels', sub: 'task_id + label_id', icon: 'key', x: 66, y: 90, mx: 26, my: 88, c: 'amber' },
  l: { label: 'labels', sub: 'id, org_id, name', icon: 'flag', x: 30, y: 94, mx: 76, my: 95, c: 'green' },
}
const kinds = { fk: ['Tashqi kalit', 'blue'], cp: ['Ikki ustunli kalit', 'green'], no: ['Rad etildi', 'coral'] }
export default {
  title: 'TaskFlow bazasi: kim kimga bog‘langan', nodes, kinds, intro: 'Sakkizta jadval. Strelka — tashqi kalit: “bu qator **o‘sha yerdagi** qatorga tegishli”. Sxemani bo‘lak-bo‘lak quramiz.', watch: ['Rol nega `users` da emas?', '`tasks` da nega `org_id` ham takrorlangan?'],
  variants: [
    { id: 'er', label: 'Sxemani qurish', steps: [
      { t: 'Odam va tashkilot', d: 'Bitta odam bir nechta tashkilotda, har birida **boshqa rolda**. Shuning uchun rol na `users` da, na `organizations` da — o‘rtadagi jadvalda.', m: [{ f: 'm', t: 'o', k: 'fk', l: 'org_id' }, { f: 'm', t: 'u', k: 'fk', l: 'user_id' }] },
      { t: 'Loyiha va vazifa', d: 'Loyiha tashkilotga, vazifa loyihaga tegishli. Ikkinchi strelka ikki ustunli: `(org_id, project_id)`.', m: [{ f: 'p', t: 'o', k: 'fk', l: 'org_id' }, { f: 't', t: 'p', k: 'cp', l: '(org_id, project_id)' }, { f: 't', t: 'u', k: 'fk', l: 'assignee_id' }] },
      { t: 'Izohlar', d: 'Bitta vazifada ko‘p izoh: “ko‘p” tomonda kalit turadi. `tasks` jadvalida `comment_ids` ustuni **yo‘q**.', m: [{ f: 'c', t: 't', k: 'fk', l: 'task_id' }, { f: 'c', t: 'u', k: 'fk', l: 'author_id' }] },
      { t: 'Ko‘pga-ko‘p: belgilar', d: 'Vazifada bir nechta belgi, belgi bir nechta vazifada. Yana o‘rtada jadval — asosiy kaliti ikkala ustundan.', m: [{ f: 'j', t: 't', k: 'fk', l: 'task_id' }, { f: 'j', t: 'l', k: 'fk', l: 'label_id' }, { f: 'l', t: 'o', via: ['p'], k: 'fk', l: 'org_id' }], ask: { q: 'Nega vazifada `labels: ["bug", "shoshilinch"]` massivi emas?', o: ['Massiv sekin', 'Belgi nomi o‘zgarsa, hamma vazifani yangilash kerak bo‘ladi, xato yozilgani ham o‘tib ketadi', 'PostgreSQL’da massiv yo‘q'], a: 1, w: 'Alohida jadvalda nom **bir marta** yozilgan va tashqi kalit yo‘q belgini kiritmaydi.' } },
    ], end: { t: 'Hamma ID — uuidv7()', d: 'Vaqt bo‘yicha tartiblangan: indeksga qulay, tashqaridan taxmin qilib bo‘lmaydi. Vaqtlar — `timestamptz`.' } },
    { id: 'tenant', label: 'Begona loyiha', bad: true, steps: [
      { t: 'Kodda xato', d: 'O_7 tashkiloti foydalanuvchisi vazifani **O_8** ning loyihasiga ko‘chirmoqchi. Kodda tekshiruv unutilgan.', set: { t: { org_id: 'o_7' }, p: { 'org_id': 'o_8' } }, m: [{ f: 't', t: 'p', k: 'cp', l: '(o_7, p_1)' }] },
      { t: 'Baza rad etdi', d: 'Tashqi kalit ikki ustunli: `(o_7, p_1)` juftligi `projects` da **yo‘q**. Kod xato qilsa ham begona ma’lumot aralashmadi.', mark: { p: 'bad' }, m: [{ f: 'p', t: 't', k: 'no', l: 'violates foreign key' }] },
    ], end: { t: 'Takrorlangan org_id — ataylab', d: 'Normalizatsiya nuqtayi nazaridan ortiqcha. Lekin u qoidani **bazaning o‘ziga** yuklaydi va tenant bo‘yicha filtrni tezlashtiradi.' } },
  ],
}
