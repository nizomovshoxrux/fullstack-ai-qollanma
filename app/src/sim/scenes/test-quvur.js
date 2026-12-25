// CI’dagi testlar tartibi: tezdan sekinga
const nodes = {
  p: { label: 'Pull request', sub: '', icon: 'branch', x: 5, y: 50, mx: 20, my: 7, c: 'blue' },
  i: { label: 'Install', sub: '~30 s', icon: 'box', x: 23, y: 50, mx: 78, my: 18, c: 'gray' },
  l: { label: 'Lint + tip', sub: '~40 s', icon: 'type', x: 41, y: 50, mx: 22, my: 34, c: 'violet' },
  u: { label: 'Vitest', sub: '~1 daq', icon: 'flask', x: 59, y: 50, mx: 78, my: 50, c: 'green' },
  b: { label: 'Build', sub: '~1 daq', icon: 'cog', x: 77, y: 50, mx: 22, my: 68, c: 'amber' },
  e: { label: 'Playwright', sub: '3–6 daq', icon: 'browser', x: 95, y: 50, mx: 72, my: 90, c: 'teal' },
}
const kinds = { go: ['Keyingi qadam', 'blue'], ok: ['O‘tdi', 'green'], no: ['Yiqildi', 'coral'] }
export default {
  title: 'CI’dagi testlar: tezdan sekinga', nodes, kinds, intro: 'Tartib bekorga emas: eng arzon tekshiruv birinchi turadi. Xato bo‘lsa, qimmat qadamlargacha bormaydi.', watch: ['Xato necha soniyada bilindi?', 'E2E nega oxirida?'],
  variants: [
    { id: 'ok', label: 'Yashil', steps: [
      { t: 'Lockfile bo‘yicha o‘rnatish', d: '`--frozen-lockfile`: lockfile eskirgan bo‘lsa, **yiqiladi** — jimgina boshqa versiya o‘rnatmaydi.', m: [{ f: 'p', t: 'i', k: 'go', l: 'push', at: '0 s' }] },
      { t: 'Lint va tiplar', d: 'Hech narsa ishga tushirilmaydi — faqat o‘qiladi. Eng ko‘p xato aynan shu yerda ushlanadi.', m: [{ f: 'i', t: 'l', k: 'ok', l: 'tayyor', at: '30 s' }] },
      { t: 'Unit va komponent testlari', d: 'Yuzlab test bir daqiqada: brauzer o‘rniga jsdom yoki yengil muhit.', m: [{ f: 'l', t: 'u', k: 'ok', l: 'toza', at: '70 s' }] },
      { t: 'Build', d: 'Production build ham test: import xatosi yoki unutilgan muhit o‘zgaruvchisi faqat shu yerda chiqishi mumkin.', m: [{ f: 'u', t: 'b', k: 'ok', l: '412 test', at: '130 s' }] },
      { t: 'E2E: haqiqiy brauzer', d: 'Faqat asosiy yo‘llar: kirish, vazifa yaratish, to‘lov. Yiqilsa — trace va video artefakt bo‘lib saqlanadi.', m: [{ f: 'b', t: 'e', k: 'ok', l: 'tayyor build', at: '190 s' }] },
    ], end: { t: '~8 daqiqa', d: '10 daqiqadan oshsa, odamlar natijani kutmay boshqa ishga o‘tadi. Shunda E2E’ni bo‘laklab (shard) parallel yuriting.' } },
    { id: 'type', label: 'Tip xatosi', bad: true, steps: [
      { t: '70 soniyada to‘xtadi', d: '`Property \'titel\' does not exist`. Vitest, build va E2E **boshlanmadi** — 6 daqiqa va pul tejaldi.', mark: { l: 'bad', u: 'off', b: 'off', e: 'off' }, m: [{ f: 'p', t: 'i', k: 'go', l: 'push', at: '0 s' }, { f: 'i', t: 'l', k: 'ok', l: 'tayyor', at: '30 s' }, { f: 'l', t: 'p', k: 'no', l: 'TS2551', at: '70 s' }] },
    ], end: { t: 'Tez “yo‘q” — yaxshi “yo‘q”', d: 'Tartib teskari bo‘lsa, xuddi shu xatoni 6 daqiqadan keyin bilardingiz.' } },
    { id: 'flaky', label: 'Goh o‘tadi, goh yo‘q', bad: true, steps: [
      { t: 'E2E yiqildi', d: 'Kod o‘zgarmagan joyda. “Qayta ishga tushir” bosildi — o‘tdi.', mark: { e: 'bad' }, m: [{ f: 'b', t: 'e', k: 'go', l: '1-urinish', at: '190 s' }, { f: 'e', t: 'p', k: 'no', l: 'timeout', at: '430 s' }, { f: 'b', t: 'e', k: 'ok', l: '2-urinish', at: '440 s' }] },
      { t: 'Bir oydan keyin', d: 'Hech kim qizilga ishonmaydi: “yana o‘sha test”. Haqiqiy xato ham **qayta bosish** bilan o‘tkazib yuboriladi.', m: [{ f: 'e', t: 'p', k: 'no', l: 'haqiqiy xato' }, { f: 'p', t: 'e', k: 'go', l: '“qayta urin”' }], ask: { q: 'Flaky testni nima qilish kerak?', o: ['`retries: 5` qo‘yish', 'Ajratib qo‘yish va sababini topish: odatda `waitForTimeout` yoki umumiy ma’lumot', 'O‘chirib tashlash'], a: 1, w: 'Karantin — vaqtinchalik. Playwright trace’i qaysi lahzada nima kutilganini ko‘rsatadi.' } },
    ], end: { t: 'Qizil doim ma’noli bo‘lsin', d: 'Ishonchsiz test testsizlikdan yomonroq: u e’tibor bermaslikka o‘rgatadi.' } },
  ],
}
