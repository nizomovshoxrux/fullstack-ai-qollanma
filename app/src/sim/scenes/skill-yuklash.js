// Agent Skills: bosqichma-bosqich yuklanish
const N = {
  u: { label: 'Siz', sub: 'so‘rov', icon: 'user', x: 8, y: 50, mx: 18, my: 10 },
  k: { label: 'Kontekst', sub: 'agent ko‘radigan joy', icon: 'layers', x: 36, y: 50, mx: 68, my: 10, c: 'violet' },
  l: { label: 'Tavsiflar', sub: '12 ta skill nomi', icon: 'list', x: 66, y: 14, mx: 24, my: 46, c: 'blue' },
  md: { label: 'SKILL.md', sub: 'prisma-migrate', icon: 'file', x: 66, y: 50, mx: 76, my: 46, c: 'teal' },
  rf: { label: 'references/', sub: '2 ta fayl', icon: 'book', x: 92, y: 50, mx: 24, my: 84 },
  sh: { label: 'scripts/', sub: 'check.sh', icon: 'terminal', x: 66, y: 86, mx: 76, my: 84, c: 'amber' },
}
export default {
  title: 'Skill qachon va qancha yuklanadi',
  intro: '**Skill** — bitta ishni qanday qilishni tushuntiradigan papka: masalan, “bazani qanday o‘zgartiramiz”. O‘nlab skill bo‘lsa ham, joy to‘lmaydi: agent avval faqat **nomi va izohini** ko‘radi. Matnini kerak bo‘lganda, qo‘shimcha fayllarini undan ham keyin o‘qiydi.',
  facts: [['1-bosqich', 'tavsif — ~100 token, doim'], ['2-bosqich', '`SKILL.md` — chaqirilganda'], ['3-bosqich', 'fayl va skriptlar — o‘qilsa yoki ishlatilsa']],
  watch: ['Har qadamda qancha joy band bo‘ladi?', 'Skriptning matni ham o‘qiladimi?', 'Izohi noaniq bo‘lsa, nima bo‘ladi?'],
  nodes: N, seq: ['u', 'k', 'l', 'md', 'rf', 'sh'],
  kinds: { ask: ['So‘rov', 'amber'], load: ['Yuklash', 'blue'], run: ['Bajarish', 'violet'], out: ['Natija', 'green'], miss: ['Yuklanmadi', 'coral'] },
  variants: [
    {
      id: 'hit', label: 'Mos so‘rov',
      steps: [
        { t: 'Sessiya boshlandi', d: '12 ta skill bor. Agent faqat ularning nomi va izohini ko‘rdi, har biri ~100 token.', m: [{ f: 'l', t: 'k', k: 'load', l: 'nom + tavsif', set: { k: { skill: '1,2k token' } } }] },
        { t: 'So‘rov tavsifga mos keldi', d: '“`tasks` ga `priority` ustunini qo‘sh”. Bitta skill izohida “jadval o‘zgarganda ishlat” deyilgan — agent shuni ochib, matnini o‘qidi.', m: [{ f: 'u', t: 'k', k: 'ask', l: 'priority ustuni' }, { f: 'k', t: 'md', k: 'run', l: 'Skill: prisma-migrate' }, { f: 'md', t: 'k', k: 'load', l: '140 qator', set: { k: { skill: '3,3k token' } } }] },
        { t: 'Kerakli bitta fayl', d: 'Matnida yozilgan: “Jadval katta bo‘lsa, `references/lock.md` ni o‘qi”. Jadval katta, agent faqat **shu** faylni ochdi, boshqasiga tegmadi.', m: [{ f: 'k', t: 'rf', k: 'run', l: 'Read lock.md' }, { f: 'rf', t: 'k', k: 'load', l: 'lock.md', set: { k: { skill: '4,1k token' } } }] },
        { t: 'Skript bajariladi, o‘qilmaydi', d: '`check.sh` skriptida 300 qator bor. Lekin agent uni o‘qimaydi, ishlatadi va faqat **natijasini** ko‘radi.', m: [{ f: 'k', t: 'sh', k: 'run', l: 'check.sh' }, { f: 'sh', t: 'k', k: 'out', l: '“OK: NOT NULL yo‘q”', set: { k: { skill: '4,2k token' } } }], ask: { q: 'Nega tekshiruvni matnga emas, skriptga yozgan yaxshi?', o: ['Skript chiroyliroq', 'Har safar bir xil ishlaydi va deyarli token yemaydi'], a: 1, w: 'Aniq tekshirsa bo‘ladigan narsa — skriptga. O‘ylab ko‘rish kerak bo‘lgani — matnga.' } },
      ],
      end: { t: '4,2k token — 30k o‘rniga', d: 'Bor-yo‘g‘i 4,2 ming token ketdi. Hammasi birdan yuklansa, 30 mingdan oshardi.' },
    },
    {
      id: 'vague', label: 'Noaniq tavsif', bad: true,
      steps: [
        { t: 'Skill bor, tavsifi umumiy', d: 'Skill bor, lekin izohi umumiy: “Baza bilan ishlashda yordam beradigan foydali skill”. Qachon kerakligi aytilmagan.', m: [{ f: 'l', t: 'k', k: 'load', l: '“foydali skill”', set: { k: { skill: '1,2k token' } } }] },
        { t: 'Agent uni chaqirmadi', d: 'So‘rovda “ustun qo‘sh” deyilgan. Agent bog‘liqligini ko‘rmadi va o‘z bilganicha qildi.', mark: { md: 'bad' }, m: [{ f: 'u', t: 'k', k: 'ask', l: 'priority ustuni' }, { f: 'k', t: 'md', k: 'miss', l: 'chaqirilmadi' }] },
        { t: 'Jamoa qoidasi buzildi', d: 'Natijada katta jadval xavfli usulda o‘zgartirildi. Aynan shu skill buni to‘xtatishi kerak edi.', mark: { k: 'bad' }, m: [{ f: 'k', t: 'u', k: 'miss', l: 'migratsiya tayyor' }], ask: { q: 'Nimani tuzatamiz?', o: ['`SKILL.md` ni uzunroq yozamiz', 'Tavsifga vazifa va qachon ishlatishni yozamiz'], a: 1, w: 'Agent tanlayotganda faqat **izohini** ko‘radi. Ochilmagan skill ichidagi eng zo‘r matn ham foydasiz.' } },
      ],
      end: { t: 'Tavsif — qidiruv kaliti', d: 'Izohda uch narsa bo‘lsin: nima qiladi, **qachon ishlatiladi** va odam aytadigan so‘zlar: ustun, jadval, migratsiya.' },
    },
    {
      id: 'claudemd', label: 'Hammasi CLAUDE.md’da', bad: true,
      steps: [
        { t: 'Har narsa bitta faylda', d: 'Boshqa yo‘l: hamma qoida bitta `CLAUDE.md` ga yozilgan — 1 400 qator.', m: [{ f: 'md', t: 'k', k: 'load', l: '1 400 qator', set: { k: { qoidalar: '21k token' } } }] },
        { t: 'Matndagi xatoni tuzatish', d: 'Endi bitta harfni tuzatish uchun ham 21 ming token o‘qiladi, har suhbatda.', m: [{ f: 'u', t: 'k', k: 'ask', l: 'matnni tuzat' }, { f: 'k', t: 'u', k: 'out', l: '1 ta harf' }], ask: { q: 'Puldan ham yomonroq oqibati nima?', o: ['Muhim qoida ko‘p matn ichida yo‘qoladi', 'Fayl sekin ochiladi'], a: 0, w: 'Qoida qancha ko‘p bo‘lsa, har biriga shuncha kam e’tibor beriladi.' } },
        { t: 'Ajratamiz', d: 'Doim kerak bo‘ladigani (buyruqlar, papkalar) `CLAUDE.md` da qoladi. Ayrim ishlarning tartibi — skill’larga.', m: [{ f: 'md', t: 'l', k: 'load', l: '→ 6 ta skill', set: { k: { qoidalar: '2k token' } } }] },
      ],
      end: { t: 'Doimiy — CLAUDE.md, vaqti-vaqti bilan — skill', d: 'Oddiy savol: “buni agent **har** vazifada bilishi kerakmi?” Yo‘q bo‘lsa — skill.' },
    },
  ],
}
