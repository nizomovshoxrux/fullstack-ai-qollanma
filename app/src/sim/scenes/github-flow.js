// GitHub Flow: bitta vazifaning yo‘li
const nodes = {
  d: { label: 'Siz', sub: 'feature/42-login', icon: 'user', x: 6, y: 50, mx: 20, my: 9, c: 'blue' },
  g: { label: 'Pull request', sub: '#42', icon: 'branch', x: 34, y: 50, mx: 50, my: 34, c: 'violet' },
  c: { label: 'CI', sub: 'test, lint, build', icon: 'cog', x: 58, y: 16, mx: 18, my: 60, c: 'amber' },
  r: { label: 'Reviewer', sub: 'hamkasb', icon: 'eye', x: 58, y: 86, mx: 80, my: 60, c: 'teal' },
  m: { label: 'main', sub: 'himoyalangan', icon: 'shield', x: 92, y: 50, mx: 50, my: 90, c: 'green' },
}
export default {
  title: 'GitHub Flow: branch’dan main’gacha', intro: '`main` doim ishlaydigan holatda turadi. Unga to‘g‘ridan-to‘g‘ri push yo‘q: har o‘zgarish branch va pull request orqali o‘tadi.', nodes,
  watch: ['Kim yoki nima merge’ni to‘xtata oladi?', 'Review’dan keyingi tuzatish qayerga yoziladi?'],
  kinds: { p: ['push', 'blue'], ci: ['Tekshiruv', 'amber'], ok: ['Tasdiq', 'green'], no: ['Rad', 'coral'], c: ['Izoh', 'teal'] },
  variants: [
    { id: 'ok', label: 'Odatdagi yo‘l', steps: [
      { t: 'Branch va kichik commit’lar', d: '`git switch -c feature/42-login`. Branch nomida vazifa raqami bo‘lsa, keyin topish oson.', set: { d: { commit: '3 ta' } }, m: [{ f: 'd', t: 'g', k: 'p', l: 'git push -u origin HEAD' }] },
      { t: 'PR ochildi, CI o‘zi ishga tushdi', d: 'Tavsifda **nima**, **nega** va **qanday tekshirish** bor. CI yashil bo‘lmaguncha odamdan vaqt so‘ramang.', m: [{ f: 'g', t: 'c', k: 'ci', l: 'pull_request' }, { f: 'c', t: 'g', k: 'ok', l: 'testlar o‘tdi', set: { g: { CI: '✓' } } }] },
      { t: 'Review', d: 'Hamkasb izoh qoldirdi. Tuzatish — **o‘sha** branch’ga yangi commit: PR o‘zi yangilanadi va CI qayta yuradi.', m: [{ f: 'g', t: 'r', k: 'c', l: 'ko‘rib bering' }, { f: 'r', t: 'g', k: 'c', l: '“xato matni aniqroq bo‘lsin”' }, { f: 'd', t: 'g', k: 'p', l: 'tuzatish' }, { f: 'r', t: 'g', k: 'ok', l: 'approve', set: { g: { review: '✓' } } }] },
      { t: 'Squash merge va deploy', d: '`main` ga bitta commit tushdi, branch o‘chdi. Shu commit’dan avtomatik deploy boshlanadi.', m: [{ f: 'g', t: 'm', k: 'ok', l: 'squash merge', set: { m: { oxirgi: '#42' } } }] },
    ], end: { t: 'Bir PR — bir fikr', d: 'Kichik PR (300–400 qatorgacha) tez o‘qiladi va xato topiladi. 2000 qatorlik PR’ga esa odatda “LGTM” deb yoziladi, xolos.' } },
    { id: 'red', label: 'Himoya ishladi', bad: true, steps: [
      { t: 'Shoshilinch: to‘g‘ri main’ga', d: '`git push origin main` — rad etildi. **Branch protection** hatto administratorga ham qo‘llanadi (shunday sozlansa).', m: [{ f: 'd', t: 'm', via: ['g'], k: 'no', l: 'git push origin main' }, { f: 'm', t: 'd', via: ['g'], k: 'no', l: 'protected branch' }] },
      { t: 'CI yiqildi', d: 'PR ochildi, lekin test qizil. “Merge” tugmasi yopiq: majburiy tekshiruv o‘tmagan.', mark: { c: 'bad' }, m: [{ f: 'd', t: 'g', k: 'p', l: 'push' }, { f: 'g', t: 'c', k: 'ci', l: 'testlar' }, { f: 'c', t: 'g', k: 'no', l: '1 test yiqildi', set: { g: { CI: '✗' } } }], ask: { q: 'Testni `skip` qilib yashil qilsa bo‘ladi. Bu nimasi bilan yomon?', o: ['CI sekinlashadi', 'Test nimani qo‘riqlayotgani yo‘qoladi, xato `main` ga o‘tadi', 'GitHub taqiqlaydi'], a: 1, w: 'Yashil belgi endi hech narsani bildirmaydi. Test eskirgan bo‘lsa — uni alohida, izohi bilan o‘zgartiring.' } },
      { t: 'Tuzatib, qaytadan', d: 'Yangi push — yangi tekshiruv. Himoya sekinlashtirmadi: xatoni `main` da emas, branch’da topdi.', mark: { c: 'ok' }, m: [{ f: 'd', t: 'g', k: 'p', l: 'tuzatish' }, { f: 'g', t: 'c', k: 'ci', l: 'testlar' }, { f: 'c', t: 'g', k: 'ok', l: 'o‘tdi', set: { g: { CI: '✓' } } }] },
    ], end: { t: 'Uch sozlama', d: 'Settings → Branches: PR shart, CI o‘tishi shart, kamida bitta tasdiq. Yakka loyihada ham birinchi ikkitasini yoqing.' } },
  ],
}
