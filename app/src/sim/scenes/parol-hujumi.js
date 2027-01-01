// Parolga hujumning uch turi va ularni to‘xtatadigan narsa
const nodes = {
  h: { label: 'Hujumchi', sub: 'minglab IP’dan', icon: 'bug', x: 6, y: 52, mx: 22, my: 8, c: 'coral' },
  r: { label: 'Sizib chiqqan ro‘yxat', sub: 'boshqa saytdan', icon: 'file', x: 26, y: 12, mx: 76, my: 22, c: 'amber' },
  l: { label: 'Kirish sahifasi', sub: 'POST /login', icon: 'shield', x: 52, y: 52, mx: 28, my: 42, c: 'teal' },
  s: { label: 'Foydalanuvchilar', sub: 'parol xeshlari', icon: 'database', x: 92, y: 26, mx: 76, my: 62, c: 'violet' },
  u: { label: 'Haqiqiy egasi', sub: 'Dilnoza', icon: 'phone', x: 86, y: 90, mx: 28, my: 88, c: 'green' },
}
const kinds = { x: ['Urinish', 'coral'], ok: ['Himoya', 'green'], in: ['Kirdi', 'amber'] }
export default {
  title: 'Parolga hujum: terish, ro‘yxat va purkash', nodes, kinds,
  intro: 'Hujumchi parolni “topmaydi”. U yo **ko‘p variant** teradi, yo boshqa saytdan **sizib chiqqan** parolni sinaydi, yo bitta oddiy parolni **hamma odamga** tatbiq qiladi. Uchalasi uch xil ko‘rinadi, himoyasi ham har xil.',
  watch: ['Har turda bitta hisobga nechta urinish bo‘ldi?', 'Nega “5 martadan keyin bloklash” hammasini to‘xtatmaydi?'],
  variants: [
    { id: 'brute', label: 'Terish', bad: true, steps: [
      { t: 'Bitta odam, ko‘p parol', d: 'Dastur bitta hisobga ketma-ket parol teradi: `123456`, `dilnoza1990`, `qwerty`… Sekundiga yuzlab. Bu **brute force**.', set: { l: { urinish: '0' } }, m: [{ f: 'h', t: 'l', k: 'x', l: 'dilnoza / 123456', set: { l: { urinish: '1' } } }, { f: 'h', t: 'l', k: 'x', l: 'dilnoza / qwerty', set: { l: { urinish: '2 …' } } }] },
      { t: 'Chegara to‘xtatdi', d: 'Bitta hisobga 5 ta xatodan keyin **kutish** boshlanadi: 1, 2, 4, 8 daqiqa. Butunlay bloklamang: aks holda hujumchi xohlagan odamni saytdan haydab chiqaradi.', mark: { l: 'ok' }, m: [{ f: 'h', t: 'l', k: 'x', l: 'dilnoza / 111111', x: '8 daqiqa kuting' }] },
    ], end: { t: 'Eng oddiysi', d: 'Terishni hisob bo‘yicha chegara to‘xtatadi. Lekin keyingi ikki turda u yordam bermaydi.' } },
    { id: 'stuff', label: 'Ro‘yxat', bad: true, steps: [
      { t: 'Boshqa sayt buzilgan edi', d: 'Ikki yil oldin bir o‘yin sayti buzildi va millionlab “pochta + parol” internetga chiqdi. Dilnoza o‘sha parolni **sizning saytingizda ham** ishlatadi.', m: [{ f: 'r', t: 'h', k: 'x', l: 'dilnoza@… / Bahor2021', i: 'tayyor juftlik' }] },
      { t: 'Bir urinish — bir odam', d: 'Hujumchi har bir juftlikni **bir marta** sinaydi. “5 ta xato” chegarasi ishga tushmaydi, chunki har hisobga atigi bitta urinish. Bu **credential stuffing**.', mark: { s: 'bad' }, m: [{ f: 'h', t: 'l', k: 'x', l: 'dilnoza@… / Bahor2021' }, { f: 'l', t: 's', k: 'in', l: 'Parol to‘g‘ri' }], ask: { q: 'Buni nima to‘xtatadi?', o: ['Parolda bosh harf va belgi talab qilish', 'Parol sizib chiqqanlar ro‘yxatida borligini tekshirish va ikkinchi qadam', 'Captcha’ni kattalashtirish'], a: 1, w: 'Bahor2021 barcha talablardan o‘tadi: katta harf, raqam bor. Muammo parolning shaklida emas, uning **allaqachon ma’lum**ligida.' } },
    ], end: { t: 'Parol qayta ishlatilsa, boshqa saytning xatosi sizniki bo‘ladi', d: 'Himoya: ro‘yxatdan o‘tishda parolni sizib chiqqanlar bazasi bilan solishtirish va passkey taklif qilish.' } },
    { id: 'spray', label: 'Purkash', bad: true, steps: [
      { t: 'Bitta parol, ming odam', d: 'Hujumchi `Parol2027!` ni **hamma xodimga** bittadan sinaydi. Har hisobga bitta urinish, hech kim bloklanmaydi. Bu **password spraying**.', set: { l: { hisoblar: '1 000', urinish: '1 tadan' } }, m: [{ f: 'h', t: 'l', k: 'x', l: 'aziz / Parol2027!' }, { f: 'h', t: 'l', k: 'x', l: 'bekzod / Parol2027!' }] },
      { t: 'Kimdir shunday qo‘ygan', d: 'Ming kishidan bittasi chindan shunaqa parol qo‘ygan bo‘lsa kifoya. AI agentlar buni soatlab to‘xtamay qiladi.', mark: { s: 'bad' }, m: [{ f: 'h', t: 'l', k: 'x', l: 'malika / Parol2027!' }, { f: 'l', t: 's', k: 'in', l: 'Parol to‘g‘ri' }] },
    ], end: { t: 'Umumiy manzaraga qarang', d: 'Bitta hisobda hammasi joyida ko‘rinadi. Butun tizim bo‘yicha esa bir soatda ming xil hisobga xato kirish — aniq hujum. Shuning uchun **umumiy** sonni ham kuzating.' } },
    { id: 'ok', label: 'Himoya bilan', steps: [
      { t: 'To‘g‘ri parol ham yetmaydi', d: 'Kirish uchun **passkey** kerak: kalit telefonning o‘zida, serverda parol umuman yo‘q. Sizib chiqadigan narsa qolmadi.', mark: { l: 'ok' }, m: [{ f: 'h', t: 'l', k: 'x', l: 'dilnoza@… / Bahor2021', x: 'Passkey kerak' }, { f: 'u', t: 'l', k: 'ok', l: 'Yuz skaneri', i: 'imzo telefonda' }] },
      { t: 'Uch tomonlama chegara', d: 'Chegara uch xil hisoblanadi: **hisob** bo‘yicha (terish), **IP** bo‘yicha (bitta manbadan ko‘p), **butun sayt** bo‘yicha (purkash).', set: { l: { hisob: '5 / 15 daqiqa', IP: '20 / daqiqa', jami: '×10 oshsa signal' } }, m: [{ f: 'h', t: 'l', k: 'x', l: '900-urinish', x: 'Umumiy chegara' }] },
      { t: 'Egasiga xabar', d: 'Yangi qurilmadan kirilsa, egasiga xabar boradi: “Bu sizmidingiz?” Yo‘q deb bossa, hamma sessiya yopiladi.', m: [{ f: 'l', t: 'u', k: 'ok', l: 'Yangi qurilma. Sizmi?' }, { f: 'u', t: 'l', k: 'ok', l: 'Yo‘q, men emas' }] },
    ], end: { t: 'Parolsiz kirish hamma uch turni yo‘q qiladi', d: 'Passkey bo‘lsa, teradigan, sizib chiqadigan va purkaydigan parol yo‘q. Parol qolgan joyda esa uch tomonlama chegara shart.' } },
  ],
}
