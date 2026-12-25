// CI/CD: yashil, test yiqildi, rollback
export default {
  title: 'Kod yuborildi: u saytga qanday chiqadi',
  intro: '`git push` qildingiz. Keyingi 5 daqiqada kod o‘zi tekshiriladi, image qilib yig‘iladi va serverga chiqadi — odam aralashmaydi. Tekshirish qismi **CI**, chiqarish qismi **CD** deyiladi. Muhimi: image **bir marta** yig‘iladi va hamma joyda aynan shu ishlatiladi.',
  facts: [['Tekshiruv', 'lint, typecheck, test — parallel'], ['Image tegi', '`sha-3f2a1c` (commit)'], ['Deploy', 'yangi image → migratsiya → health → almashtirish']],
  watch: ['Test o‘tmasa, image yig‘iladimi?', 'Ishlamaydigan versiya odamlarga yetib boradimi?', 'Eski versiyaga qaytish qancha vaqt oladi?'],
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
        { t: 'Push', d: 'O‘zgarish `main` ga tushdi, tekshiruv o‘zi boshlandi.', set: { srv: { ishlayapti: 'sha-a0b1' } }, m: [{ f: 'd', t: 'gh', k: 'git', l: '3f2a1c' }] },
        { t: 'Tekshiruvlar parallel', d: 'Kod uslubi, tiplar va testlar bir vaqtda tekshiriladi, testlarda haqiqiy PostgreSQL ishlaydi. Bittasi o‘tmasa, hammasi to‘xtaydi.', m: [{ f: 'gh', t: 'gh', k: 'ci', l: 'lint ✓ test ✓ 412', set: { gh: { test: '412 ✓' } } }] },
        { t: 'Image quriladi va yuklanadi', d: 'Image yig‘ilib, omborga qo‘yildi. Nomida kodning aniq raqami bor (`latest` emas): serverda qaysi versiya turganini doim bilasiz.', m: [{ f: 'gh', t: 'reg', k: 'img', l: 'push sha-3f2a1c', set: { reg: { oxirgi: 'sha-3f2a1c' } } }] },
        { t: 'Deploy', d: 'Server **aynan shu** image’ni yuklab oldi, jadvallarni yangiladi, yangi versiyani ochdi va “tayyormisan?” deb so‘radi. Tayyor bo‘lgachgina odamlar unga o‘tkaziladi.', m: [{ f: 'gh', t: 'srv', k: 'dep', l: 'deploy 3f2a1c' }, { f: 'reg', t: 'srv', k: 'img', l: 'image', set: { srv: { ishlayapti: 'sha-3f2a1c ✓' } } }, { f: 'srv', t: 'u', k: 'dep', l: 'yangi versiya' }], mark: { srv: 'ok' } },
      ],
      end: { t: 'Push → production 5 daqiqada', d: 'Hech kim serverga kirib, qo‘lda buyruq yozmadi. Kim, qachon, nimani chiqargani git tarixida turibdi.' },
    },
    {
      id: 'red', label: 'Test yiqildi', bad: true,
      steps: [
        { t: 'Push', d: 'Bu safar o‘zgarishda xato bor.', set: { srv: { ishlayapti: 'sha-a0b1' } }, m: [{ f: 'd', t: 'gh', k: 'git', l: 'b7d9e2' }] },
        { t: 'Test yiqildi', d: 'Test uni topdi: boshqa tashkilotning vazifasi ko‘rinib qolyapti ekan. Jarayon shu yerda to‘xtadi.', mark: { gh: 'bad' }, m: [{ f: 'gh', t: 'gh', k: 'bad', l: 'test ✗ 1/412' }, { f: 'gh', t: 'd', k: 'bad', l: 'xato xabari' }], ask: { q: 'Production’da nima o‘zgardi?', o: ['Yangi versiya chiqdi', 'Hech narsa — eski versiya ishlayapti'], a: 1, w: 'Image yig‘ilmadi, hech narsa chiqmadi. Xato foydalanuvchiga emas, sizga yetib keldi.' } },
      ],
      end: { t: 'Xato 2 daqiqada, dasturchining oldida', d: '`main` ga faqat testlari o‘tgan kod qo‘shilsin. “Shoshilinch” deb buni o‘chirib qo‘ymang: xatolar aynan shunda chiqadi.' },
    },
    {
      id: 'roll', label: 'Rollback', bad: true,
      steps: [
        { t: 'CI o‘tdi, lekin…', d: 'Testlar o‘tdi, lekin serverda yangi sozlama (`AI_KEY`) yozilmagan. Dastur ishga tusha olmayapti.', set: { srv: { ishlayapti: 'sha-3f2a1c' } }, m: [{ f: 'gh', t: 'srv', k: 'dep', l: 'deploy 88aa10' }, { f: 'reg', t: 'srv', k: 'img', l: 'image' }] },
        { t: 'Health check o‘tmadi', d: 'Yangi versiya 60 soniyada “tayyorman” demadi. Chiqaruvchi skript buni ko‘rdi, **eski versiya esa hali ishlayapti**.', mark: { srv: 'bad' }, m: [{ f: 'srv', t: 'srv', k: 'bad', l: 'ready ✗ 503', set: { srv: { yangi: '88aa10 ✗' } } }] },
        { t: 'Avtomatik qaytish', d: 'Skript eski versiyani qoldirdi va jamoaga xabar berdi. Eski image omborda turgani uchun qaytish oson.', mark: { srv: 'ok' }, m: [{ f: 'srv', t: 'srv', k: 'dep', l: '3f2a1c qoldi', set: { srv: { yangi: null, ishlayapti: 'sha-3f2a1c ✓' } } }, { f: 'srv', t: 'd', k: 'bad', l: 'deploy bekor' }] },
      ],
      end: { t: 'Rollback — tugma, panika emas', d: 'Qaytish 30 soniya oladi. Lekin bazadagi o‘zgarish orqaga qaytmaydi, shuning uchun u eski kodni buzmaydigan bo‘lsin: ustunni avval qo‘shing, eskisini keyingi safar o‘chiring.' },
    },
  ],
}
