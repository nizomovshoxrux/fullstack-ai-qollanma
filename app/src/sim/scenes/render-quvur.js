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
  title: 'Matndan piksellargacha', intro: 'Brauzer sahifani besh bosqichda chizadi. Keyin biror narsa o‘zgarsa, zanjir **o‘sha bosqichdan** boshlab qayta ishlaydi. Qancha oldindan boshlansa, shuncha qimmat.', nodes,
  watch: ['CSS kelmaguncha nega hech narsa chizilmaydi?', '`transform` nega `left` dan silliqroq?'],
  kinds: { n: ['Matn', 'blue'], t: ['Daraxt', 'violet'], g: ['Geometriya', 'amber'], x: ['Piksel', 'coral'], q: ['Qatlam', 'green'] },
  variants: [
    { id: 'first', label: 'Birinchi chizish', steps: [
      { t: 'HTML → DOM', d: 'Brauzer HTML’ni kelishi bilan bo‘lak-bo‘lak o‘qiydi va DOM daraxtini quradi. `defer` siz `<script>` uchrasa — to‘xtab, skriptni kutadi.', m: [{ f: 'h', t: 'd', k: 'n', l: '<main>…' }] },
      { t: 'CSS → CSSOM', d: 'CSS **render-blocking**: to‘liq kelmaguncha brauzer hech narsa chizmaydi, aks holda sahifa uslubsiz “lip” etib ko‘rinardi.', m: [{ f: 's', t: 'o', k: 'n', l: '.card { … }' }] },
      { t: 'Layout', d: 'Ikki daraxt qo‘shiladi va har qutining **o‘lchami va joyi** hisoblanadi. `display: none` elementlar bu yerda yo‘q.', m: [{ f: 'd', t: 'l', k: 't', l: 'elementlar' }, { f: 'o', t: 'l', k: 't', l: 'uslublar', set: { l: { '.card': '320 × 140' } } }] },
      { t: 'Paint va composite', d: 'Matn, rang, soya — piksellarga aylanadi. Keyin GPU tayyor qatlamlarni ustma-ust qo‘yib ekranga chiqaradi.', m: [{ f: 'l', t: 'p', k: 'g', l: 'joylar' }, { f: 'p', t: 'c', k: 'x', l: 'bitmap' }] },
    ], end: { t: 'Zanjirning tezligi ikki narsada', d: 'Kritik CSS qancha kichik va skriptlar parse’ni to‘xtatmasa, birinchi ko‘rinish (FCP) shuncha tez.' } },
    { id: 'width', label: 'width / left', bad: true, steps: [
      { t: 'JS animatsiya: left o‘zgardi', d: 'Element joyi o‘zgardi — **layout** qayta hisoblanadi. Qo‘shnilar ham surilishi mumkin, brauzer ularni ham tekshiradi.', mark: { l: 'bad' }, m: [{ f: 'd', t: 'l', k: 't', l: 'left: 120px', set: { l: { ish: 'har kadrda' } } }] },
      { t: 'Zanjirning qolgani ham', d: 'Layout’dan keyin paint va composite ham shart. 60 kadr uchun bularning hammasiga **16 ms** bor.', mark: { p: 'bad' }, m: [{ f: 'l', t: 'p', k: 'g', l: 'qayta' }, { f: 'p', t: 'c', k: 'x', l: 'qayta' }], ask: { q: 'Tsiklda `el.style.width = …` dan keyin darhol `el.offsetHeight` o‘qilsa-chi?', o: ['Hech narsa', 'Brauzer har aylanishda layout’ni **majburan** hisoblaydi', 'Qiymat noto‘g‘ri chiqadi'], a: 1, w: 'Bu “layout thrashing”. Avval hammasini o‘qing, keyin hammasini yozing.' } },
    ], end: { t: 'Telefonda titraydi', d: 'Kuchli noutbukda sezilmaydi, arzon telefonda esa animatsiya sakraydi.' } },
    { id: 'color', label: 'color', steps: [
      { t: 'Rang o‘zgardi', d: 'O‘lcham va joy o‘sha-o‘sha: layout **o‘tkazib yuboriladi**, faqat paint va composite.', mark: { l: 'off' }, m: [{ f: 'o', t: 'p', k: 't', l: 'background', at: '' }, { f: 'p', t: 'c', k: 'x', l: 'faqat shu joy' }] },
    ], end: { t: 'O‘rtacha narx', d: 'Hover uchun bemalol. Katta maydonda `box-shadow` yoki `filter: blur` ni har kadrda o‘zgartirish esa qimmat.' } },
    { id: 'tr', label: 'transform', steps: [
      { t: 'Faqat composite', d: 'Element allaqachon alohida qatlamda. GPU tayyor rasmni **suradi**, xolos: layout ham, paint ham yo‘q.', mark: { l: 'off', p: 'off', c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'q', l: 'translateX(120px)' }] },
      { t: 'JavaScript band bo‘lsa ham', d: 'CSS’dagi `transform` va `opacity` animatsiyasi alohida oqimda (compositor) yuradi. Asosiy oqim 200 ms qotsa ham u silliq davom etadi.', mark: { c: 'ok' }, m: [{ f: 'o', t: 'c', k: 'q', l: 'keyingi kadr' }] },
    ], end: { t: 'Animatsiya qoidasi', d: 'Surish — `translate`, kattalashtirish — `scale`, paydo bo‘lish — `opacity`. `width`, `top`, `left` ni animatsiya qilmang.', kv: [['`width`, `left`', 'layout + paint + composite'], ['`color`', 'paint + composite'], ['`transform`, `opacity`', 'faqat composite']] } },
  ],
}
