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
  intro: 'O‘nlab skill o‘rnatsangiz ham kontekst to‘lmaydi: agent avval faqat **nom va tavsif**ni ko‘radi. Matn — kerak bo‘lganda, qo‘shimcha fayllar — undan ham keyin.',
  facts: [['1-bosqich', 'tavsif — ~100 token, doim'], ['2-bosqich', '`SKILL.md` — chaqirilganda'], ['3-bosqich', 'fayl va skriptlar — o‘qilsa yoki ishlatilsa']],
  watch: ['Kontekst har qadamda qancha oshadi?', 'Skript matni kontekstga tushadimi?', 'Tavsif noaniq bo‘lsa nima bo‘ladi?'],
  nodes: N, seq: ['u', 'k', 'l', 'md', 'rf', 'sh'],
  kinds: { ask: ['So‘rov', 'amber'], load: ['Yuklash', 'blue'], run: ['Bajarish', 'violet'], out: ['Natija', 'green'], miss: ['Yuklanmadi', 'coral'] },
  variants: [
    {
      id: 'hit', label: 'Mos so‘rov',
      steps: [
        { t: 'Sessiya boshlandi', d: '12 ta skill o‘rnatilgan. Kontekstga faqat ularning nomi va tavsifi tushdi: 12 × ~100 token.', m: [{ f: 'l', t: 'k', k: 'load', l: 'nom + tavsif', set: { k: { skill: '1,2k token' } } }] },
        { t: 'So‘rov tavsifga mos keldi', d: '“`tasks` ga `priority` ustunini qo‘sh”. Tavsifda “Prisma sxemasi yoki migratsiya o‘zgarganda ishlat” deyilgan — agent shu skill’ni chaqirdi.', m: [{ f: 'u', t: 'k', k: 'ask', l: 'priority ustuni' }, { f: 'k', t: 'md', k: 'run', l: 'Skill: prisma-migrate' }, { f: 'md', t: 'k', k: 'load', l: '140 qator', set: { k: { skill: '3,3k token' } } }] },
        { t: 'Kerakli bitta fayl', d: '`SKILL.md` da: “Jadval 1 mln qatordan katta bo‘lsa `references/lock.md` ni o‘qi”. Jadval katta — agent faqat **shu** faylni ochdi, `rollback.md` ga tegmadi.', m: [{ f: 'k', t: 'rf', k: 'run', l: 'Read lock.md' }, { f: 'rf', t: 'k', k: 'load', l: 'lock.md', set: { k: { skill: '4,1k token' } } }] },
        { t: 'Skript bajariladi, o‘qilmaydi', d: '`check.sh` — 300 qator. Lekin kontekstga uning matni emas, **chiqishi** tushadi.', m: [{ f: 'k', t: 'sh', k: 'run', l: 'check.sh' }, { f: 'sh', t: 'k', k: 'out', l: '“OK: NOT NULL yo‘q”', set: { k: { skill: '4,2k token' } } }], ask: { q: 'Nega tekshiruvni skriptga yozgan yaxshi, matnga emas?', o: ['Skript chiroyliroq', 'Har safar bir xil ishlaydi va deyarli token yemaydi'], a: 1, w: 'Aniq qoida — skriptga, mulohaza talab qiladigan narsa — matnga.' } },
      ],
      end: { t: '4,2k token — 30k o‘rniga', d: 'Hamma ko‘rsatma, hamma fayl va skript bir vaqtda yuklansa, 30 ming tokendan oshardi. Bosqichma-bosqich yuklash shuni oldini oladi.' },
    },
    {
      id: 'vague', label: 'Noaniq tavsif', bad: true,
      steps: [
        { t: 'Skill bor, tavsifi umumiy', d: 'Tavsif: “Baza bilan ishlashda yordam beradigan foydali skill”. Qachon ishlatish kerakligi aytilmagan.', m: [{ f: 'l', t: 'k', k: 'load', l: '“foydali skill”', set: { k: { skill: '1,2k token' } } }] },
        { t: 'Agent uni chaqirmadi', d: 'So‘rovda “ustun qo‘sh” deyilgan. Tavsif bilan bog‘liqlik ko‘rinmadi — agent o‘z bilganicha qildi.', mark: { md: 'bad' }, m: [{ f: 'u', t: 'k', k: 'ask', l: 'priority ustuni' }, { f: 'k', t: 'md', k: 'miss', l: 'chaqirilmadi' }] },
        { t: 'Jamoa qoidasi buzildi', d: 'Migratsiya katta jadvalda `NOT NULL DEFAULT` bilan yozildi. Buni aynan skill to‘xtatishi kerak edi.', mark: { k: 'bad' }, m: [{ f: 'k', t: 'u', k: 'miss', l: 'migratsiya tayyor' }], ask: { q: 'Nimani tuzatamiz?', o: ['`SKILL.md` ni uzunroq yozamiz', 'Tavsifga vazifa va qachon ishlatishni yozamiz'], a: 1, w: 'Agent tanlash paytida faqat **tavsifni** ko‘radi. Ichidagi eng zo‘r matn ham chaqirilmasa — foydasiz.' } },
      ],
      end: { t: 'Tavsif — qidiruv kaliti', d: '“Nima qiladi” + “qachon ishlat” + foydalanuvchi aytadigan so‘zlar: sxema, ustun, migratsiya, `prisma migrate`.' },
    },
    {
      id: 'claudemd', label: 'Hammasi CLAUDE.md’da', bad: true,
      steps: [
        { t: 'Har narsa bitta faylda', d: 'Migratsiya, deploy, review, dizayn qoidalari — hammasi `CLAUDE.md` ga yozilgan: 1 400 qator.', m: [{ f: 'md', t: 'k', k: 'load', l: '1 400 qator', set: { k: { qoidalar: '21k token' } } }] },
        { t: 'Matndagi xatoni tuzatish', d: 'Bitta harf xatosini tuzatish uchun ham 21 ming token o‘qiladi — har sessiyada, har so‘rovda.', m: [{ f: 'u', t: 'k', k: 'ask', l: 'matnni tuzat' }, { f: 'k', t: 'u', k: 'out', l: '1 ta harf' }], ask: { q: 'Narxdan ham yomonroq oqibat?', o: ['Muhim qoida ko‘p matn ichida yo‘qoladi', 'Fayl sekin ochiladi'], a: 0, w: 'Qoida qancha ko‘p bo‘lsa, har biriga shuncha kam e’tibor beriladi.' } },
        { t: 'Ajratamiz', d: 'Doim kerak bo‘ladigani (buyruqlar, tuzilma) `CLAUDE.md` da qoladi. Jarayonlar — skill’larga.', m: [{ f: 'md', t: 'l', k: 'load', l: '→ 6 ta skill', set: { k: { qoidalar: '2k token' } } }] },
      ],
      end: { t: 'Doimiy — CLAUDE.md, vaqti-vaqti bilan — skill', d: 'Savol oddiy: “buni agent **har** vazifada bilishi kerakmi?” Yo‘q bo‘lsa — skill.' },
    },
  ],
}
