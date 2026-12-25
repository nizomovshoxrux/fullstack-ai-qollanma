// Brauzer rendering zanjiri: nima o‘zgarsa, qaysi bosqichlar qayta ishlaydi
const nodes = {
  h: { label: 'HTML', sub: 'matn', icon: 'file', x: 5, y: 18, mx: 18, my: 7, c: 'blue' },
  s: { label: 'CSS', sub: 'qoidalar', icon: 'swatch', x: 5, y: 84, mx: 80, my: 7, c: 'violet' },
  d: { label: 'DOM', sub: 'daraxt', icon: 'tree', x: 25, y: 18, mx: 18, my: 28, c: 'blue' },
  o: { label: 'CSSOM', sub: 'hisoblangan uslub', icon: 'layers', x: 25, y: 84, mx: 80, my: 28, c: 'violet' },
  l: { label: 'Layout', sub: 'o‘lcham va joy', icon: 'tiles', x: 47, y: 50, mx: 50, my: 48, c: 'amber' },
  p: { label: 'Paint', sub: 'piksellar', icon: 'pencil', x: 69, y: 50, mx: 24, my: 72, c: 'coral' },
  c: { label: 'Composite', sub: 'GPU qatlamlari', icon: 'layersS', x: 93, y: 50, mx: 76, my: 90, c: 'green' },
}
export default {
  title: 'HTML ekranga qanday chiziladi', intro: 'Serverdan matn keldi: HTML va CSS. Brauzer uni besh bosqichda rasmga aylantiradi: elementlar daraxti → uslublar → o‘lcham va joy → bo‘yash → qatlamlarni yig‘ish.\n**Nega bilish kerak:** keyin biror narsa o‘zgarsa, brauzer zanjirni **o‘sha bosqichdan** qayta boshlaydi. Qancha boshidan boshlansa, shuncha sekin.', nodes,
  watch: ['CSS kelmaguncha nega ekranda hech narsa chiqmaydi?', '`transform` bilan surish nega `left` bilan surishdan silliqroq?'],
  kinds: { n: ['Matn', 'blue'], t: ['Daraxt', 'violet'], g: ['Geometriya', 'amber'], x: ['Piksel', 'coral'], q: ['Qatlam', 'green'] },
  variants: [
    { id: 'first', label: 'Birinchi chizish', steps: [
      { t: 'HTML → DOM', d: 'Brauzer HTML’ni o‘qib, undan **DOM** — elementlar daraxtini quradi. Hammasi kelishini kutmaydi, kelgan qismini darhol o‘qiydi.\n**To‘xtab qoladigan joyi:** oddiy `<script>` uchrasa, uni yuklab, bajarib bo‘lguncha HTML’ni o‘qimaydi.', m: [{ f: 'h', t: 'd', k: 'n', l: '<main>…' }] },
      { t: 'CSS → CSSOM', d: 'CSS’dan har elementning uslubi hisoblanadi (**CSSOM**). CSS to‘liq kelmaguncha brauzer hech narsa chizmaydi: aks holda sahifa bir lahza bezaksiz ko‘rinib ketardi.', m: [{ f: 's', t: 'o', k: 'n', l: '.card { … }' }] },
      { t: 'Layout', d: '**Layout** — har elementning o‘lchami va ekrandagi joyi hisoblanadi. `display: none` bo‘lgan elementlar bu yerda qatnashmaydi.', m: [{ f: 'd', t: 'l', k: 't', l: 'elementlar' }, { f: 'o', t: 'l', k: 't', l: 'uslublar', set: { l: { '.card': '320 × 140' } } }] },
      { t: 'Paint va composite', d: '**Paint** — matn, rang va soyalar bo‘yaladi. **Composite** — tayyor qatlamlar videokartada ustma-ust qo‘yilib, ekranga chiqariladi.', m: [{ f: 'l', t: 'p', k: 'g', l: 'joylar' }, { f: 'p', t: 'c', k: 'x', l: 'bitmap' }] },
    ], end: { t: 'Birinchi ko‘rinish nimaga bog‘liq', d: 'CSS qancha kichik bo‘lsa va skriptlar HTML o‘qilishini to‘xtatmasa, sahifa shuncha tez ko‘rinadi. Birinchi narsa chizilgan payt **FCP** deyiladi.' } },
    { id: 'width', label: 'width / left', bad: true, steps: [
      { t: 'JS animatsiya: left o‘zgardi', d: 'JavaScript elementni `left` orqali surdi. Joyi o‘zgardi, shuning uchun **layout** qaytadan hisoblanadi — qo‘shni elementlar ham surilishi mumkinligi uchun ular ham tekshiriladi.', mark: { l: 'bad' }, m: [{ f: 'd', t: 'l', k: 't', l: 'left: 120px', set: { l: { ish: 'har kadrda' } } }] },
      { t: 'Zanjirning qolgani ham', d: 'Layout’dan keyin bo‘yash va yig‘ish ham qaytadan bajariladi. Silliq harakat uchun bularning hammasi **16 millisekundga** sig‘ishi kerak (soniyasiga 60 kadr).', mark: { p: 'bad' }, m: [{ f: 'l', t: 'p', k: 'g', l: 'qayta' }, { f: 'p', t: 'c', k: 'x', l: 'qayta' }], ask: { q: 'Sikl ichida `el.style.width = …` dan keyin darhol `el.offsetHeight` o‘qilsa, nima bo‘ladi?', o: ['Hech narsa', 'Brauzer har aylanishda layout’ni **majburan** qayta hisoblaydi', 'Qiymat noto‘g‘ri chiqadi'], a: 1, w: 'To‘g‘ri balandlikni aytish uchun brauzer hamma narsani shu zahoti qayta hisoblashga majbur. 100 ta elementda bu 100 marta bo‘ladi. Avval hammasini o‘qing, keyin hammasini yozing.' } },
    ], end: { t: 'Kuchsiz telefonda animatsiya qotadi', d: 'Kuchli noutbukda farqi sezilmaydi, arzon telefon esa 16 ms ga ulgurmaydi va harakat sakrab-sakrab ko‘rinadi.' } },
    { id: 'color', label: 'color', steps: [
      { t: 'Rang o‘zgardi', d: 'Faqat rang o‘zgardi. O‘lcham va joy o‘sha, shuning uchun layout **o‘tkazib yuboriladi**: faqat bo‘yash va yig‘ish bajariladi.', mark: { l: 'off' }, m: [{ f: 'o', t: 'p', k: 't', l: 'background', at: '' }, { f: 'p', t: 'c', k: 'x', l: 'faqat shu joy' }] },
    ], end: { t: 'O‘rtacha og‘irlikdagi ish', d: 'Tugma ustiga kelganda rangini o‘zgartirish uchun bemalol. Lekin katta maydonda soya yoki `blur` ni har kadrda o‘zgartirish qimmat.' } },
    { id: 'tr', label: 'transform', steps: [
      { t: 'Faqat composite', d: '`transform` bilan surilganda videokarta tayyor bo‘yalgan rasmni **siljitadi**, xolos. Layout ham, bo‘yash ham bajarilmaydi.', mark: { l: 'off', p: 'off', c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'q', l: 'translateX(120px)' }] },
      { t: 'JavaScript band bo‘lsa ham', d: 'CSS’dagi `transform` va `opacity` animatsiyasi JavaScript ishlaydigan oqimdan alohida yuradi. Shuning uchun JavaScript 200 ms band bo‘lib qolsa ham harakat silliq davom etadi.', mark: { c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'q', l: 'keyingi kadr' }] },
    ], end: { t: 'Animatsiyani shular bilan qiling', d: 'Surish — `translate`, kattalashtirish — `scale`, paydo bo‘lish — `opacity`. `width`, `top`, `left` ni animatsiya qilmang.', kv: [['`width`, `left`', 'layout + paint + composite'], ['`color`', 'paint + composite'], ['`transform`, `opacity`', 'faqat composite']] } },
  ],
}
