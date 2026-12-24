// Kod agenti bitta vazifani qanday bajaradi
const N = {
  u: { label: 'Siz', sub: 'maqsad va chegara', icon: 'user', x: 7, y: 50, mx: 18, my: 8 },
  h: { label: 'Claude Code', sub: 'harness', icon: 'terminal', x: 33, y: 50, mx: 70, my: 8, c: 'violet' },
  m: { label: 'Claude', sub: 'model', icon: 'bot', x: 62, y: 14, mx: 24, my: 46, c: 'amber' },
  r: { label: 'Repo', sub: 'fayllar', icon: 'folder', x: 90, y: 50, mx: 76, my: 46, c: 'blue' },
  t: { label: 'Terminal', sub: 'test, git, build', icon: 'play', x: 62, y: 86, mx: 50, my: 86, c: 'teal' },
}
export default {
  title: 'Kod agenti: bitta jumladan yashil testgacha',
  intro: 'Model kompyuteringizga tegmaydi: u faqat “shu faylni o‘qi”, “shu buyruqni ishlat” deydi. Bajaradigan, ruxsat so‘raydigan va natijani qaytaradigan — **harness**.',
  facts: [['Sikl', 'o‘yla → asbob → natija → yana o‘yla'], ['To‘xtash', 'model asbob chaqirmasa'], ['Xotira', 'faqat kontekstdagi narsa']],
  watch: ['Har qadamda kontekst qancha o‘sadi?', 'Agent xatoni qayerdan biladi?', '“Tayyor” degan so‘z nimaga asoslangan?'],
  nodes: N, seq: ['u', 'h', 'm', 'r', 't'],
  kinds: { ask: ['Xabar', 'amber'], call: ['Asbob chaqiruvi', 'violet'], res: ['Natija', 'blue'], ok: ['Yashil', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'verify', label: 'Tekshiruv bilan',
      steps: [
        { t: 'Aniq vazifa', d: 'Siz nima buzilganini, qayerdaligini va **qanday tekshirishni** aytdingiz.', m: [{ f: 'u', t: 'h', k: 'ask', l: 'vazifa', p: [['tasks.service.spec.ts dagi yiqilgan testni tuzat.', 'nima va qayerda'], ['Testni o‘zgartirma.', 'chegara'], ['Oxirida `npm test -- tasks` yashil bo‘lsin.', 'tekshiruv']] }, { f: 'h', t: 'm', k: 'ask', l: '+ CLAUDE.md, asboblar', set: { h: { kontekst: '19k token' } } }] },
        { t: 'Avval ko‘rish', d: 'Model taxmin qilmaydi — testni ishga tushirishni so‘raydi. Harness buyruqni bajaradi va chiqishni qaytaradi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Bash: npm test' }, { f: 'h', t: 't', k: 'call', l: 'npm test -- tasks' }, { f: 't', t: 'h', k: 'err', l: '1 failed', p: [['✗ o‘chirilgan vazifa ro‘yxatda chiqmasin', ''], ['Expected: 2, Received: 3', 'mana aniq dalil']] }, { f: 'h', t: 'm', k: 'res', l: 'natija', set: { h: { kontekst: '22k token' } } }] },
        { t: 'Sababni o‘qish', d: 'Endi qayerga qarashni biladi: servis faylini o‘qiydi va `deletedAt` filtri yo‘qligini ko‘radi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Read tasks.service.ts' }, { f: 'h', t: 'r', k: 'call', l: 'o‘qish' }, { f: 'r', t: 'h', k: 'res', l: '180 qator' }, { f: 'h', t: 'm', k: 'res', l: 'matn', set: { h: { kontekst: '25k token' } } }] },
        { t: 'Bitta qator tahrir', d: 'Agent butun faylni qayta yozmaydi: `Edit` aniq bo‘lakni almashtiradi. Yozish — ruxsat so‘raladigan amal.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'u', k: 'ask', l: 'ruxsatmi?' }, { f: 'u', t: 'h', k: 'ok', l: 'ha' }, { f: 'h', t: 'r', k: 'call', l: '+ deletedAt: null', set: { r: { 'o‘zgardi': '1 qator' } } }] },
        { t: 'Yana tekshirish', d: 'Vazifada so‘ralgani uchun testni qayta ishga tushirdi. Endi “tayyor” degani **dalilga** asoslangan.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Bash: npm test' }, { f: 'h', t: 't', k: 'call', l: 'npm test -- tasks' }, { f: 't', t: 'h', k: 'ok', l: '14 passed' }, { f: 'h', t: 'm', k: 'res', l: 'yashil', set: { h: { kontekst: '27k token' } } }] },
        { t: 'Sikl to‘xtadi', d: 'Model asbob chaqirmasdan javob yozdi — navbat sizniki. Siz diff’ni o‘qiysiz.', m: [{ f: 'm', t: 'h', k: 'ask', l: 'nima qilindi' }, { f: 'h', t: 'u', k: 'ask', l: 'xulosa + diff' }] },
      ],
      end: { t: 'Tekshiruv buyrug‘i — eng foydali jumla', d: 'Agentga natijani **o‘zi o‘lchaydigan** yo‘l bering: test, typecheck, skrinshot. Shunda u xatosini sizdan oldin topadi.' },
    },
    {
      id: 'blind', label: 'Tekshiruvsiz', bad: true,
      steps: [
        { t: 'Noaniq vazifa', d: '“Ro‘yxatdagi xatoni tuzat”. Qaysi ro‘yxat, qanday xato, qayerdan bilamiz — aytilmagan.', m: [{ f: 'u', t: 'h', k: 'ask', l: '“xatoni tuzat”' }, { f: 'h', t: 'm', k: 'ask', l: '+ CLAUDE.md', set: { h: { kontekst: '19k token' } } }] },
        { t: 'Ko‘p qidirish', d: 'Agent taxmin bilan 14 ta faylni o‘qidi. Kontekst to‘ldi, hali birorta aniq dalil yo‘q.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Read × 14' }, { f: 'h', t: 'r', k: 'call', l: 'o‘qish' }, { f: 'r', t: 'h', k: 'res', l: '14 fayl', set: { h: { kontekst: '88k token' } } }] },
        { t: '“Tuzatdim!”', d: 'Saralash tartibini o‘zgartirdi — bu ham “xatoga” o‘xshardi. Test ishga tushirilmadi.', mark: { t: 'bad' }, m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'r', k: 'call', l: 'orderBy o‘zgardi' }, { f: 'h', t: 'u', k: 'err', l: '“Tayyor”' }], ask: { q: 'Bu xatoni kim topadi?', o: ['Agentning o‘zi', 'Siz, review’da yoki undan keyin — foydalanuvchi'], a: 1, w: 'Agent o‘z ishini tekshiradigan yo‘lni bilmasa, “ishonchli ohang” dalil o‘rnini bosib qo‘yadi.' } },
      ],
      end: { t: 'Vaqt ketdi, muammo qoldi', d: 'Uch narsa yetishmadi: qayerda, qanday ko‘rinadi va **nima bilan tekshiriladi**. Bitta jumla hammasini hal qilardi.' },
    },
    {
      id: 'retry', label: 'Edit xato berdi',
      steps: [
        { t: 'Noaniq bo‘lak', d: 'Model `return this.repo.find()` ni almashtirmoqchi. Faylda bu qator **uch marta** uchraydi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'r', k: 'call', l: 'qidirish' }, { f: 'r', t: 'h', k: 'err', l: '3 ta moslik' }] },
        { t: 'Xato modelga qaytdi', d: 'Harness jarayonni to‘xtatmadi: xato matni **oddiy natija** sifatida modelga ketdi.', m: [{ f: 'h', t: 'm', k: 'err', l: 'xato matni', p: [['String to replace found 3 times.', 'nima bo‘ldi'], ['Add more surrounding context to make it unique.', 'nima qilish kerak']] }], ask: { q: 'Agent endi nima qiladi?', o: ['To‘xtaydi va sizdan so‘raydi', 'Atrofdagi qatorlarni qo‘shib, qayta uradi'], a: 1, w: 'Yaxshi yozilgan xato matni — agent uchun ko‘rsatma. O‘zingiz asbob yozsangiz ham shunday qiling: nima xato va **qanday tuzatish** kerak.' } },
        { t: 'Ikkinchi urinish', d: 'Endi `old_string` funksiya nomi bilan birga — bitta moslik.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit (kengroq)' }, { f: 'h', t: 'r', k: 'call', l: '1 ta moslik' }, { f: 'r', t: 'h', k: 'ok', l: 'almashtirildi' }] },
      ],
      end: { t: 'Xato — siklning bir qismi', d: 'Agentni foydali qiladigan narsa bexato ishlashi emas, xatoni **ko‘rib, tuzatishi**.' },
    },
    {
      id: 'steer', label: 'Yo‘nalish berish',
      steps: [
        { t: 'Noto‘g‘ri tomonga ketdi', d: 'Test yiqildi. Agent kodni emas, **testdagi kutilgan qiymatni** 3 ga o‘zgartirmoqchi.', mark: { m: 'bad' }, m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit …spec.ts' }, { f: 'h', t: 'u', k: 'ask', l: 'ruxsatmi?' }] },
        { t: 'Rad etish va sabab', d: 'Faqat “yo‘q” emas — nega ekanini yozasiz. Bu matn ham kontekstga tushadi.', m: [{ f: 'u', t: 'h', k: 'ask', l: '“Test to‘g‘ri. O‘chirilganlar chiqmasligi kerak.”' }, { f: 'h', t: 'm', k: 'ask', l: 'izoh' }] },
        { t: 'Kurs o‘zgardi', d: 'Agent servisga qaytdi va filtrni qo‘shdi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit tasks.service.ts' }, { f: 'h', t: 'r', k: 'call', l: '+ deletedAt: null' }, { f: 't', t: 'h', k: 'ok', l: '14 passed' }] },
      ],
      end: { t: 'Erta aralashish arzon', d: '`Esc` ishni darhol to‘xtatadi va qilingan narsa saqlanadi. Shu tuzatishni ikkinchi marta yozayotgan bo‘lsangiz — uni `CLAUDE.md` ga qo‘shing.' },
    },
  ],
}
