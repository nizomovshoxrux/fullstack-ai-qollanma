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
  intro: '**Kod agenti** — loyihangizdagi fayllarni o‘qib, o‘zgartirib, buyruqlarni ishlata oladigan AI. Ikki qismdan iborat. **Model** faqat o‘ylaydi va aytadi: “shu faylni o‘qi”, “shu buyruqni ishlat”. **Harness** (Claude Code dasturi) esa uni bajaradi, sizdan ruxsat so‘raydi va natijani modelga qaytaradi.',
  facts: [['Sikl', 'o‘yla → asbob → natija → yana o‘yla'], ['To‘xtash', 'model asbob chaqirmasa'], ['Xotira', 'faqat kontekstdagi narsa']],
  watch: ['Har qadamda suhbat qancha uzayadi?', 'Agent xato borligini qayerdan biladi?', '“Tayyor” degan gap nimaga asoslangan?'],
  nodes: N, seq: ['u', 'h', 'm', 'r', 't'],
  kinds: { ask: ['Xabar', 'amber'], call: ['Asbob chaqiruvi', 'violet'], res: ['Natija', 'blue'], ok: ['Yashil', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'verify', label: 'Tekshiruv bilan',
      steps: [
        { t: 'Aniq vazifa', d: 'Siz uch narsani aytdingiz: nima buzilgan, qayerda va **natija qanday tekshiriladi**.', m: [{ f: 'u', t: 'h', k: 'ask', l: 'vazifa', p: [['tasks.service.spec.ts dagi yiqilgan testni tuzat.', 'nima va qayerda'], ['Testni o‘zgartirma.', 'chegara'], ['Oxirida `npm test -- tasks` yashil bo‘lsin.', 'tekshiruv']] }, { f: 'h', t: 'm', k: 'ask', l: '+ CLAUDE.md, asboblar', set: { h: { kontekst: '19k token' } } }] },
        { t: 'Avval ko‘rish', d: 'Model taxmin qilmaydi, avval testni ishga tushirishni so‘raydi. Harness buyruqni bajaradi va chiqqan natijani qaytaradi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Bash: npm test' }, { f: 'h', t: 't', k: 'call', l: 'npm test -- tasks' }, { f: 't', t: 'h', k: 'err', l: '1 failed', p: [['✗ o‘chirilgan vazifa ro‘yxatda chiqmasin', ''], ['Expected: 2, Received: 3', 'mana aniq dalil']] }, { f: 'h', t: 'm', k: 'res', l: 'natija', set: { h: { kontekst: '22k token' } } }] },
        { t: 'Sababni o‘qish', d: 'Xatoni ko‘rgach, qayerga qarashni biladi: faylni o‘qiydi va o‘chirilgan vazifalar ajratilmaganini topadi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Read tasks.service.ts' }, { f: 'h', t: 'r', k: 'call', l: 'o‘qish' }, { f: 'r', t: 'h', k: 'res', l: '180 qator' }, { f: 'h', t: 'm', k: 'res', l: 'matn', set: { h: { kontekst: '25k token' } } }] },
        { t: 'Bitta qator tahrir', d: 'Butun faylni qayta yozmaydi, faqat kerakli bo‘lagini almashtiradi (`Edit`). Fayl o‘zgarishi uchun ruxsat so‘raladi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'u', k: 'ask', l: 'ruxsatmi?' }, { f: 'u', t: 'h', k: 'ok', l: 'ha' }, { f: 'h', t: 'r', k: 'call', l: '+ deletedAt: null', set: { r: { 'o‘zgardi': '1 qator' } } }] },
        { t: 'Yana tekshirish', d: 'Vazifada aytilgani uchun testni yana ishga tushirdi. Endi “tayyor” degani **dalilga** asoslangan.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Bash: npm test' }, { f: 'h', t: 't', k: 'call', l: 'npm test -- tasks' }, { f: 't', t: 'h', k: 'ok', l: '14 passed' }, { f: 'h', t: 'm', k: 'res', l: 'yashil', set: { h: { kontekst: '27k token' } } }] },
        { t: 'Sikl to‘xtadi', d: 'Model boshqa hech narsa so‘ramadi — ish tugadi, navbat sizniki. O‘zgargan qatorlarni ko‘rib chiqasiz.', m: [{ f: 'm', t: 'h', k: 'ask', l: 'nima qilindi' }, { f: 'h', t: 'u', k: 'ask', l: 'xulosa + diff' }] },
      ],
      end: { t: 'Tekshiruv buyrug‘i — eng foydali jumla', d: 'Eng foydali gap — natijani **nima bilan tekshirish**. Test, turlarni tekshirish yoki ekran surati bo‘lsa, agent xatosini sizdan oldin topadi.' },
    },
    {
      id: 'blind', label: 'Tekshiruvsiz', bad: true,
      steps: [
        { t: 'Noaniq vazifa', d: '“Ro‘yxatdagi xatoni tuzat”. Qaysi ro‘yxat, qanday xato, tuzalganini qayerdan bilamiz — aytilmagan.', m: [{ f: 'u', t: 'h', k: 'ask', l: '“xatoni tuzat”' }, { f: 'h', t: 'm', k: 'ask', l: '+ CLAUDE.md', set: { h: { kontekst: '19k token' } } }] },
        { t: 'Ko‘p qidirish', d: 'Agent taxmin qilib 14 ta fayl o‘qidi. Suhbat uzaydi, aniq dalil esa yo‘q.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Read × 14' }, { f: 'h', t: 'r', k: 'call', l: 'o‘qish' }, { f: 'r', t: 'h', k: 'res', l: '14 fayl', set: { h: { kontekst: '88k token' } } }] },
        { t: '“Tuzatdim!”', d: 'Saralash tartibini o‘zgartirdi, chunki u ham xatoga o‘xshardi. Testni ishga tushirmadi, lekin “tuzatdim” dedi.', mark: { t: 'bad' }, m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'r', k: 'call', l: 'orderBy o‘zgardi' }, { f: 'h', t: 'u', k: 'err', l: '“Tayyor”' }], ask: { q: 'Bu xatoni kim topadi?', o: ['Agentning o‘zi', 'Siz, review’da yoki undan keyin — foydalanuvchi'], a: 1, w: 'Agent natijasini nima bilan tekshirishni bilmasa, ishonch bilan aytilgan gap dalil o‘rniga o‘tib ketadi.' } },
      ],
      end: { t: 'Vaqt ketdi, muammo qoldi', d: 'Uch narsa yetishmadi: qayerda, qanday ko‘rinadi va **nima bilan tekshiriladi**. Bitta gap hammasini hal qilardi.' },
    },
    {
      id: 'retry', label: 'Edit xato berdi',
      steps: [
        { t: 'Noaniq bo‘lak', d: 'Model bitta qatorni almashtirmoqchi. Lekin bunday qator faylda **uch marta** bor, qaysi biri ekani noma’lum.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit' }, { f: 'h', t: 'r', k: 'call', l: 'qidirish' }, { f: 'r', t: 'h', k: 'err', l: '3 ta moslik' }] },
        { t: 'Xato modelga qaytdi', d: 'Dastur to‘xtab qolmadi, xatoning matni modelga qaytdi.', m: [{ f: 'h', t: 'm', k: 'err', l: 'xato matni', p: [['String to replace found 3 times.', 'nima bo‘ldi'], ['Add more surrounding context to make it unique.', 'nima qilish kerak']] }], ask: { q: 'Agent endi nima qiladi?', o: ['To‘xtaydi va sizdan so‘raydi', 'Atrofdagi qatorlarni qo‘shib, qayta uradi'], a: 1, w: 'Xato matnida nima bo‘lgani va **qanday tuzatish** yozilgan edi, shuning uchun model o‘zi tuzatdi. O‘zingiz funksiya yozsangiz ham xatoni shunday tushuntiring.' } },
        { t: 'Ikkinchi urinish', d: 'Endi funksiya nomini ham qo‘shib ko‘rsatdi. Bunday joy bitta — almashtirish o‘tdi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit (kengroq)' }, { f: 'h', t: 'r', k: 'call', l: '1 ta moslik' }, { f: 'r', t: 'h', k: 'ok', l: 'almashtirildi' }] },
      ],
      end: { t: 'Xato — siklning bir qismi', d: 'Agent bexato ishlagani uchun emas, xatosini **ko‘rib, tuzatgani** uchun foydali.' },
    },
    {
      id: 'steer', label: 'Yo‘nalish berish',
      steps: [
        { t: 'Noto‘g‘ri tomonga ketdi', d: 'Test yiqildi. Agent kodni emas, **testdagi kutilgan sonni** o‘zgartirmoqchi. Bu xatoni yashirish bo‘lardi.', mark: { m: 'bad' }, m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit …spec.ts' }, { f: 'h', t: 'u', k: 'ask', l: 'ruxsatmi?' }] },
        { t: 'Rad etish va sabab', d: 'Siz “yo‘q” deb qo‘ya qolmay, nega ekanini ham yozasiz. Agent buni eslab ishlaydi.', m: [{ f: 'u', t: 'h', k: 'ask', l: '“Test to‘g‘ri. O‘chirilganlar chiqmasligi kerak.”' }, { f: 'h', t: 'm', k: 'ask', l: 'izoh' }] },
        { t: 'Kurs o‘zgardi', d: 'Agent kodga qaytdi va kerakli shartni qo‘shdi.', m: [{ f: 'm', t: 'h', k: 'call', l: 'Edit tasks.service.ts' }, { f: 'h', t: 'r', k: 'call', l: '+ deletedAt: null' }, { f: 't', t: 'h', k: 'ok', l: '14 passed' }] },
      ],
      end: { t: 'Erta aralashish arzon', d: '`Esc` ishni darhol to‘xtatadi, qilingani saqlanadi. Bir xil tuzatishni ikkinchi marta yozayotgan bo‘lsangiz, uni `CLAUDE.md` ga qo‘shing.' },
    },
  ],
}
