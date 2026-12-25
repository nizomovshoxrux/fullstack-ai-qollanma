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
  title: 'Kod yuborilganda testlar qanday ketma-ketlikda ishlaydi', nodes, kinds, intro: 'Kodni GitHub’ga yuborsangiz, server uni o‘zi tekshiradi — bu **CI** deyiladi. Tekshiruvlar tezidan sekiniga qarab turadi: xato bo‘lsa, darhol to‘xtaydi va uzoq ishlaydiganlari boshlanmaydi.', watch: ['Xato necha soniyada ma’lum bo‘ldi?', 'Brauzerdagi test (E2E) nega oxirida turadi?'],
  variants: [
    { id: 'ok', label: 'Yashil', steps: [
      { t: 'Lockfile bo‘yicha o‘rnatish', d: 'Avval paketlar o‘rnatiladi. `--frozen-lockfile` — aynan lock fayldagi versiyalar. Fayl `package.json` ga mos kelmasa, shu yerda **to‘xtaydi**.', m: [{ f: 'p', t: 'i', k: 'go', l: 'push', at: '0 s' }] },
      { t: 'Lint va tiplar', d: 'Lint va tiplar tekshiriladi. Kod ishga tushmaydi, faqat o‘qiladi. Eng ko‘p xato shu yerda, 40 soniyada topiladi.', m: [{ f: 'i', t: 'l', k: 'ok', l: 'tayyor', at: '30 s' }] },
      { t: 'Unit va komponent testlari', d: 'Funksiya va komponentlar tekshiriladi: yuzlab test bir daqiqada. Haqiqiy brauzer o‘rniga uning yengil nusxasi ishlaydi.', m: [{ f: 'l', t: 'u', k: 'ok', l: 'toza', at: '70 s' }] },
      { t: 'Build', d: 'Sayt haqiqiysidek yig‘iladi. Bu ham tekshiruv: noto‘g‘ri `import` yoki unutilgan sozlama ba’zan faqat shu yerda chiqadi.', m: [{ f: 'u', t: 'b', k: 'ok', l: '412 test', at: '130 s' }] },
      { t: 'E2E: haqiqiy brauzer', d: 'Oxirida haqiqiy brauzer ochiladi va eng muhim yo‘llar bosib chiqiladi: kirish, vazifa yaratish, to‘lov. Yiqilsa, nima bo‘lgani yozib qo‘yiladi (trace va video).', m: [{ f: 'b', t: 'e', k: 'ok', l: 'tayyor build', at: '190 s' }] },
    ], end: { t: '~8 daqiqa', d: '10 daqiqadan oshsa, odamlar natijani kutmay qo‘yadi. Unda brauzer testlarini bo‘lib, bir vaqtda ishlating (**shard**).' } },
    { id: 'type', label: 'Tip xatosi', bad: true, steps: [
      { t: '70 soniyada to‘xtadi', d: 'Kodda `titel` deb xato yozilgan, TypeScript uni topdi. Keyingi uch bosqich **boshlanmadi** — 6 daqiqa tejaldi.', mark: { l: 'bad', u: 'off', b: 'off', e: 'off' }, m: [{ f: 'p', t: 'i', k: 'go', l: 'push', at: '0 s' }, { f: 'i', t: 'l', k: 'ok', l: 'tayyor', at: '30 s' }, { f: 'l', t: 'p', k: 'no', l: 'TS2551', at: '70 s' }] },
    ], end: { t: 'Tez “yo‘q” — yaxshi “yo‘q”', d: 'Brauzer testlari birinchi turganda, xuddi shu xatoni 6 daqiqadan keyin bilardingiz.' } },
    { id: 'flaky', label: 'Goh o‘tadi, goh yo‘q', bad: true, steps: [
      { t: 'E2E yiqildi', d: 'Brauzer testi yiqildi, lekin siz o‘zgartirmagan joyda. “Qayta ishga tushir” bosildi — o‘tdi. Bunday test **flaky** deyiladi: goh o‘tadi, goh yo‘q.', mark: { e: 'bad' }, m: [{ f: 'b', t: 'e', k: 'go', l: '1-urinish', at: '190 s' }, { f: 'e', t: 'p', k: 'no', l: 'timeout', at: '430 s' }, { f: 'b', t: 'e', k: 'ok', l: '2-urinish', at: '440 s' }] },
      { t: 'Bir oydan keyin', d: 'Bir oydan keyin hech kim qizilga ishonmaydi. Haqiqiy xato chiqqanda ham “yana o‘sha” deb **qayta bosib** o‘tkazib yuborishadi.', m: [{ f: 'e', t: 'p', k: 'no', l: 'haqiqiy xato' }, { f: 'p', t: 'e', k: 'go', l: '“qayta urin”' }], ask: { q: 'Flaky testni nima qilish kerak?', o: ['`retries: 5` qo‘yish', 'Ajratib qo‘yish va sababini topish: odatda `waitForTimeout` yoki umumiy ma’lumot', 'O‘chirib tashlash'], a: 1, w: 'Ajratib qo‘yish — vaqtinchalik chora. Playwright yozib olgan trace test qaysi paytda nimani kutganini ko‘rsatadi, sababini shundan topasiz.' } },
    ], end: { t: 'Qizil doim ma’noli bo‘lsin', d: 'Ishonib bo‘lmaydigan test yo‘qligidan yomonroq: u odamlarni xatoga e’tibor bermaslikka o‘rgatadi.' } },
  ],
}
