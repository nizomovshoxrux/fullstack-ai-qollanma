// GitHub Flow: bitta vazifaning yo‘li
const nodes = {
  d: { label: 'Siz', sub: 'feature/42-login', icon: 'user', x: 6, y: 50, mx: 20, my: 9, c: 'blue' },
  g: { label: 'Pull request', sub: '#42', icon: 'branch', x: 34, y: 50, mx: 50, my: 34, c: 'violet' },
  c: { label: 'CI', sub: 'test, lint, build', icon: 'cog', x: 58, y: 16, mx: 18, my: 60, c: 'amber' },
  r: { label: 'Reviewer', sub: 'hamkasb', icon: 'eye', x: 58, y: 86, mx: 80, my: 60, c: 'teal' },
  m: { label: 'main', sub: 'himoyalangan', icon: 'shield', x: 92, y: 50, mx: 50, my: 90, c: 'green' },
}
export default {
  title: 'GitHub Flow: kod main’ga qanday yetib boradi', intro: '**GitHub Flow** — jamoada ishlash tartibi. `main` branch’ida doim ishlaydigan kod turadi, unga hech kim to‘g‘ridan-to‘g‘ri yozmaydi.\n**Pull request (PR):** “mana shu o‘zgarishlarimni `main` ga qo‘shaylik” degan taklif. Uni avval avtomatik testlar, keyin hamkasb tekshiradi.', nodes,
  watch: ['Qo‘shishni kim yoki nima to‘xtata oladi?', 'Hamkasb izoh qoldirsa, tuzatish qayerga yoziladi?'],
  kinds: { p: ['push', 'blue'], ci: ['Tekshiruv', 'amber'], ok: ['Tasdiq', 'green'], no: ['Rad', 'coral'], c: ['Izoh', 'teal'] },
  variants: [
    { id: 'ok', label: 'Odatdagi yo‘l', steps: [
      { t: 'Branch va kichik commit’lar', d: '`git switch -c feature/42-login` — yangi branch ochadi va unga o‘tadi. Ishni shu yerda kichik commit’lar bilan yozasiz, `main` ga ta’sir qilmaydi.\n**Nomdagi 42** — vazifa raqami: keyin bu branch nima uchun ochilganini topish oson.', set: { d: { commit: '3 ta' } }, m: [{ f: 'd', t: 'g', k: 'p', l: 'git push -u origin HEAD' }] },
      { t: 'PR ochildi, CI o‘zi ishga tushdi', d: 'Branch’ni GitHub’ga yuborib, PR ochasiz. Tavsifida nima qilingani, nega va qanday tekshirish yoziladi.\n**CI** (continuous integration) — PR ochilishi bilan testlarni o‘zi ishga tushiradigan xizmat. Testlar o‘tmaguncha hamkasbdan ko‘rib berishni so‘ramang.', m: [{ f: 'g', t: 'c', k: 'ci', l: 'pull_request' }, { f: 'c', t: 'g', k: 'ok', l: 'testlar o‘tdi', set: { g: { CI: '✓' } } }] },
      { t: 'Review', d: 'Hamkasb kodni o‘qib, izoh qoldirdi. Tuzatishni **o‘sha** branch’ga yangi commit qilib yozasiz.\n**Yangi PR kerak emas:** ochiq turgan PR o‘zi yangilanadi va testlar qaytadan ishlaydi.', m: [{ f: 'g', t: 'r', k: 'c', l: 'ko‘rib bering' }, { f: 'r', t: 'g', k: 'c', l: '“xato matni aniqroq bo‘lsin”' }, { f: 'd', t: 'g', k: 'p', l: 'tuzatish' }, { f: 'r', t: 'g', k: 'ok', l: 'approve', set: { g: { review: '✓' } } }] },
      { t: 'Squash merge va deploy', d: 'Tasdiq olindi, branch bitta commit bo‘lib `main` ga qo‘shildi va o‘chirildi. Shundan keyin yangi versiya serverga avtomatik joylanadi.', m: [{ f: 'g', t: 'm', k: 'ok', l: 'squash merge', set: { m: { oxirgi: '#42' } } }] },
    ], end: { t: 'PR kichik bo‘lsin', d: '300–400 qatorgacha bo‘lgan PR diqqat bilan o‘qiladi va xatosi topiladi. 2000 qatorlik PR’ni esa odatda o‘qimasdan tasdiqlab yuborishadi.' } },
    { id: 'red', label: 'Himoya ishladi', bad: true, steps: [
      { t: 'Shoshilinch: to‘g‘ri main’ga', d: 'Kimdir shoshilib, `main` ga to‘g‘ridan-to‘g‘ri yozmoqchi bo‘ldi: `git push origin main`. GitHub rad etdi.\n**Sababi:** `main` da himoya yoqilgan (branch protection). Sozlansa, u administratorga ham amal qiladi.', m: [{ f: 'd', t: 'm', via: ['g'], k: 'no', l: 'git push origin main' }, { f: 'm', t: 'd', via: ['g'], k: 'no', l: 'protected branch' }] },
      { t: 'CI yiqildi', d: 'PR ochildi, lekin bitta test yiqildi. “Merge” tugmasi yopiq turadi: majburiy tekshiruv o‘tmaguncha qo‘shib bo‘lmaydi.', mark: { c: 'bad' }, m: [{ f: 'd', t: 'g', k: 'p', l: 'push' }, { f: 'g', t: 'c', k: 'ci', l: 'testlar' }, { f: 'c', t: 'g', k: 'no', l: '1 test yiqildi', set: { g: { CI: '✗' } } }], ask: { q: 'Yiqilgan testni `skip` bilan o‘chirib qo‘ysa, belgi yashil bo‘ladi. Buning nimasi yomon?', o: ['CI sekinlashadi', 'Test nimani qo‘riqlayotgani yo‘qoladi, xato `main` ga o‘tadi', 'GitHub taqiqlaydi'], a: 1, w: 'Test biror xatoni ushlab turardi. U o‘chirilsa, belgi yashil, lekin xato `main` ga o‘tib ketadi. Test eskirgan bo‘lsa, uni alohida o‘zgartiring va sababini yozing.' } },
      { t: 'Tuzatib, qaytadan', d: 'Xato tuzatilib, qayta yuborildi, testlar yana ishladi va o‘tdi. Himoya xatoni foydalanuvchiga yetmasdan, branch’dayoq to‘xtatdi.', mark: { c: 'ok' }, m: [{ f: 'd', t: 'g', k: 'p', l: 'tuzatish' }, { f: 'g', t: 'c', k: 'ci', l: 'testlar' }, { f: 'c', t: 'g', k: 'ok', l: 'o‘tdi', set: { g: { CI: '✓' } } }] },
    ], end: { t: 'Himoyani shunday yoqing', d: 'GitHub’da Settings → Branches: PR majburiy, CI o‘tishi majburiy, kamida bitta tasdiq kerak. Yolg‘iz ishlasangiz ham birinchi ikkitasini yoqing.' } },
  ],
}
