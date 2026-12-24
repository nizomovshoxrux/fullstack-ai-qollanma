// CI/CD: yashil, test yiqildi, rollback
export default {
  title: 'CI/CD: kommitdan production’gacha',
  intro: '`git push` qildingiz. Keyingi 5 daqiqada kodingiz tekshiriladi, image quriladi va serverga chiqadi — odam aralashmaydi. Muhim g‘oya: **bir marta qurilgan image** hamma joyda ishlatiladi, serverda hech narsa qurilmaydi.',
  facts: [['Tekshiruv', 'lint, typecheck, test — parallel'], ['Image tegi', '`sha-3f2a1c` (commit)'], ['Deploy', 'yangi image → migratsiya → health → almashtirish']],
  watch: ['Test yiqilsa image quriladimi?', 'Sog‘lom bo‘lmagan versiya foydalanuvchiga yetadimi?', 'Orqaga qaytish qancha vaqt oladi?'],
  nodes: {
    d: { label: 'Dasturchi', sub: 'git push', icon: 'user', x: 8, y: 40, mx: 14, my: 14, c: 'blue' },
    gh: { label: 'GitHub Actions', sub: 'runner', icon: 'cog', x: 34, y: 40, mx: 52, my: 30, c: 'violet' },
    reg: { label: 'Registry', sub: 'ghcr.io', icon: 'box', x: 58, y: 80, mx: 20, my: 72, c: 'cyan' },
    srv: { label: 'Server', sub: 'production', icon: 'server', x: 66, y: 24, mx: 84, my: 56, c: 'teal' },
    u: { label: 'Foydalanuvchi', sub: '', icon: 'browser', x: 92, y: 60, mx: 74, my: 86, c: 'amber' },
  },
  kinds: { git: ['Git', 'blue'], ci: ['Tekshiruv', 'violet'], img: ['Image', 'cyan'], dep: ['Deploy', 'green'], bad: ['Xato', 'coral'] },
  variants: [
    {
      id: 'green', label: 'Yashil',
      steps: [
        { t: 'Push', d: 'Commit `3f2a1c` main’ga tushdi. Workflow o‘zi boshlanadi.', set: { srv: { ishlayapti: 'sha-a0b1' } }, m: [{ f: 'd', t: 'gh', k: 'git', l: '3f2a1c' }] },
        { t: 'Tekshiruvlar parallel', d: 'Lint, typecheck, testlar (haqiqiy PostgreSQL konteyneri bilan) bir vaqtda. Biri yiqilsa — hammasi to‘xtaydi.', m: [{ f: 'gh', t: 'gh', k: 'ci', l: 'lint ✓ test ✓ 412', set: { gh: { test: '412 ✓' } } }] },
        { t: 'Image quriladi va yuklanadi', d: 'Bitta image, tegi — commit SHA. `latest` emas: qaysi versiya ishlayotganini **aniq** bilish kerak.', m: [{ f: 'gh', t: 'reg', k: 'img', l: 'push sha-3f2a1c', set: { reg: { oxirgi: 'sha-3f2a1c' } } }] },
        { t: 'Deploy', d: 'Server **aynan shu** image’ni tortadi, migratsiyani qo‘llaydi, yangi konteynerni ishga tushiradi va `/health/ready` ni kutadi. Shundan keyingina trafik o‘tadi.', m: [{ f: 'gh', t: 'srv', k: 'dep', l: 'deploy 3f2a1c' }, { f: 'reg', t: 'srv', k: 'img', l: 'image', set: { srv: { ishlayapti: 'sha-3f2a1c ✓' } } }, { f: 'srv', t: 'u', k: 'dep', l: 'yangi versiya' }], mark: { srv: 'ok' } },
      ],
      end: { t: 'Push → production 5 daqiqada', d: 'Hech kim serverga SSH qilib “git pull” demadi. Kim, qachon, nimani chiqargani — git tarixida.' },
    },
    {
      id: 'red', label: 'Test yiqildi', bad: true,
      steps: [
        { t: 'Push', d: 'Bitta testni buzadigan o‘zgarish.', set: { srv: { ishlayapti: 'sha-a0b1' } }, m: [{ f: 'd', t: 'gh', k: 'git', l: 'b7d9e2' }] },
        { t: 'Test yiqildi', d: '`tasks.service.spec.ts` — begona tashkilot vazifasini ko‘rsatish xatosi. CI to‘xtadi.', mark: { gh: 'bad' }, m: [{ f: 'gh', t: 'gh', k: 'bad', l: 'test ✗ 1/412' }, { f: 'gh', t: 'd', k: 'bad', l: 'xato xabari' }], ask: { q: 'Production’da nima o‘zgardi?', o: ['Yangi versiya chiqdi', 'Hech narsa — eski versiya ishlayapti'], a: 1, w: 'Image qurilmadi, deploy boshlanmadi. Xato foydalanuvchiga emas, sizga yetdi. CI’ning butun ma’nosi shu.' } },
      ],
      end: { t: 'Xato 2 daqiqada, dasturchining oldida', d: 'Branch protection: main’ga faqat yashil CI bilan merge. “Shoshilinch” deb o‘chirib qo‘ymang — aynan shunda xatolar chiqadi.' },
    },
    {
      id: 'roll', label: 'Rollback', bad: true,
      steps: [
        { t: 'CI o‘tdi, lekin…', d: 'Testlar yashil. Production’da esa yangi environment o‘zgaruvchi (`AI_KEY`) unutilgan — ilova ishga tusha olmaydi.', set: { srv: { ishlayapti: 'sha-3f2a1c' } }, m: [{ f: 'gh', t: 'srv', k: 'dep', l: 'deploy 88aa10' }, { f: 'reg', t: 'srv', k: 'img', l: 'image' }] },
        { t: 'Health check o‘tmadi', d: 'Yangi konteyner 60 soniyada `/health/ready` ga 200 bermadi. Deploy skripti buni ko‘rdi — **eski konteyner hali ishlayapti**.', mark: { srv: 'bad' }, m: [{ f: 'srv', t: 'srv', k: 'bad', l: 'ready ✗ 503', set: { srv: { yangi: '88aa10 ✗' } } }] },
        { t: 'Avtomatik qaytish', d: 'Skript eski tegni qayta ishga tushiradi (`sha-3f2a1c` registry’da turibdi) va jamoaga xabar beradi. Bitta serverda bir necha soniya uzilish bo‘ladi, ikki nusxali (blue/green) deploy’da — umuman bo‘lmaydi.', mark: { srv: 'ok' }, m: [{ f: 'srv', t: 'srv', k: 'dep', l: '3f2a1c qoldi', set: { srv: { yangi: null, ishlayapti: 'sha-3f2a1c ✓' } } }, { f: 'srv', t: 'd', k: 'bad', l: 'deploy bekor' }] },
      ],
      end: { t: 'Rollback — tugma, panika emas', d: 'Har image registry’da saqlanadi → qaytish 30 soniya. Migratsiyalar esa **orqaga mos** bo‘lishi kerak: ustunni avval qo‘shing, keyingi deploy’da eskisini o‘chiring.' },
    },
  ],
}
