// stdin, stdout, stderr va quvur
const nodes = {
  f: { label: 'app.log', sub: '2 mln qator', icon: 'file', x: 6, y: 34, mx: 18, my: 8, c: 'cyan' },
  g: { label: 'grep 500', sub: 'mos qatorlar', icon: 'search', x: 29, y: 34, mx: 72, my: 20, c: 'blue' },
  s: { label: 'sort', sub: 'saralaydi', icon: 'bars', x: 51, y: 34, mx: 22, my: 42, c: 'teal' },
  u: { label: 'uniq -c', sub: 'sanaydi', icon: 'layers', x: 73, y: 34, mx: 74, my: 58, c: 'violet' },
  t: { label: 'Ekran', sub: 'terminal', icon: 'terminal', x: 94, y: 34, mx: 34, my: 92, c: 'green' },
  o: { label: 'top.txt', sub: 'natija fayli', icon: 'file', x: 94, y: 86, mx: 80, my: 92, c: 'amber' },
}
export default {
  title: 'Dastur natijasi qayerga boradi: oqimlar va quvur', intro: 'Terminaldagi har dasturning uchta yo‘li bor: `stdin` (0) — ma’lumot kiradi, `stdout` (1) — natija chiqadi, `stderr` (2) — xato xabarlari chiqadi.\n**Quvur `|`:** chapdagi dasturning natijasini ekranga chiqarmay, o‘ngdagi dasturga kirish qilib beradi.\n**Misol:** log faylidan 500-xatoli qatorlarni topamiz, saralaymiz va sanaymiz.',
  watch: ['Xato xabari ham quvur orqali o‘tadimi?', 'Dasturlar navbat bilan ishlaydimi yoki bir vaqtda?'], nodes,
  kinds: { out: ['stdout (1)', 'blue'], err: ['stderr (2)', 'coral'], in: ['stdin (0)', 'cyan'], w: ['Faylga', 'amber'] },
  variants: [
    { id: 'ok', label: 'Quvur', steps: [
      { t: 'Fayl o‘qiladi', d: '`grep 500 app.log` faylni qatorma-qator o‘qiydi va `500` bor qatorlarni qoldiradi.\n**Katta fayl ham muammo emas:** butun fayl xotiraga olinmaydi, bir vaqtda bitta qator o‘qiladi.', m: [{ f: 'f', t: 'g', k: 'in', l: 'qatorlar' }] },
      { t: 'Natija keyingi dasturga', d: 'Topilgan qatorlar ekranga emas, `sort` dasturiga boradi. Bunga `|` belgisi sabab.\n**Bir vaqtda ishlaydi:** `grep` tugashini kutmaymiz, u topgan qator darhol keyingisiga o‘tadi. Faqat `sort` hamma qatorni yig‘ib olgandan keyin javob beradi, chunki oxirgi qator ham tepaga chiqishi mumkin.', m: [{ f: 'g', t: 's', k: 'out', l: 'mos qatorlar' }, { f: 's', t: 'u', k: 'out', l: 'saralangan' }] },
      { t: 'Oxirgisi ekranga', d: '`uniq -c` bir xil qatorlarni bittaga birlashtirib, oldiga sonini yozadi.\n**Nega oldin `sort` kerak edi:** `uniq` faqat yonma-yon turgan takrorni ko‘radi. `sort` esa bir xil qatorlarni yonma-yon qo‘yadi.', m: [{ f: 'u', t: 't', k: 'out', l: '1284 GET /api/tasks' }] },
    ], end: { t: 'Kichik dasturlar zanjiri', d: 'Uchta oddiy dastur birga “qaysi xato necha marta bo‘lgan” degan savolga javob berdi. Har biri bitta ish qiladi: qidiradi, saralaydi, sanaydi. Quvur ularni ulaydi.' } },
    { id: 'err', label: 'Xato chiqdi', bad: true, steps: [
      { t: 'Fayl yo‘q', d: 'Bu safar `app.log` fayli yo‘q. `grep` xato xabarini 2-yo‘lga (`stderr`) yozadi.\n**Quvur xatoni o‘tkazmaydi:** `|` faqat 1-yo‘lni (natijani) uzatadi. Shuning uchun xabar to‘g‘ri ekranga chiqadi va hisobga aralashib ketmaydi.', mark: { f: 'bad' }, m: [{ f: 'g', t: 't', k: 'err', l: 'app.log: No such file' }] },
      { t: 'Qolganlari bo‘sh kirish oldi', d: '`sort` va `uniq` ga hech narsa kelmadi. Ular buni xato deb bilmaydi va bo‘sh natija bilan tugaydi.\n**Xavfli tomoni:** butun qatorning chiqish kodi `0` — “hammasi joyida” bo‘lib qoladi. Skript xatoni sezmay davom etadi.', m: [{ f: 'g', t: 's', k: 'out', l: '(bo‘sh)' }, { f: 's', t: 'u', k: 'out', l: '(bo‘sh)' }], ask: { q: 'Skript bunday xatoda to‘xtashi uchun boshiga nima yoziladi?', o: ['`set -o pipefail`', '`sudo`', '`2>/dev/null`'], a: 0, w: '`set -o pipefail` yozilsa, quvurdagi istalgan dastur xato bersa, butun qator xato hisoblanadi. `2>/dev/null` esa aksincha, xato xabarini yashiradi.' } },
    ], end: { t: 'Natija va xato alohida yo‘ldan ketadi', d: 'Shuning uchun natijani faylga yozayotganda ham xato xabari ekranda ko‘rinadi — siz uni o‘tkazib yubormaysiz.' } },
    { id: 'redir', label: 'Yo‘naltirish', steps: [
      { t: 'Natija faylga', d: '`> top.txt` natijani (1-yo‘l) ekran o‘rniga faylga yo‘naltiradi. Ekranda hech narsa chiqmaydi.\n**Ehtiyot bo‘ling:** shell faylni dastur ishga tushishidan oldin bo‘shatadi, eski mazmuni yo‘qoladi.', m: [{ f: 'u', t: 'o', k: 'w', l: '> top.txt' }] },
      { t: 'Xatoni ham qo‘shish', d: '`2>&1` — “2-yo‘l (xatolar) ham 1-yo‘l ketayotgan joyga borsin”. Natijada faylga ham natija, ham xato yoziladi.\n**Tartib muhim:** avval `> top.txt`, keyin `2>&1`. Teskari yozilsa, xatolar baribir ekranga chiqadi.', m: [{ f: 'g', t: 'o', k: 'err', l: '2>&1' }] },
    ], end: { t: 'Uchta belgini eslab qoling', d: '`|` — natijani keyingi dasturga beradi. `>` — natijani faylga yozadi. `2>` — faqat xatolarni faylga yozadi.' } },
  ],
}
