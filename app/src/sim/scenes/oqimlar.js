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
  title: 'Uch oqim va quvur', intro: 'Har dasturda uchta oqim bor: `stdin` (0) — kirish, `stdout` (1) — natija, `stderr` (2) — xatolar. Quvur `|` chapdagining **1**-oqimini o‘ngdagining **0**-oqimiga ulaydi.',
  watch: ['Xato matni quvurga tushadimi?', 'Dasturlar navbat bilan ishlaydimi yoki birga?'], nodes,
  kinds: { out: ['stdout (1)', 'blue'], err: ['stderr (2)', 'coral'], in: ['stdin (0)', 'cyan'], w: ['Faylga', 'amber'] },
  variants: [
    { id: 'ok', label: 'Quvur', steps: [
      { t: 'Fayl o‘qiladi', d: '`grep 500 app.log` qatorlarni bittalab o‘qiydi. Butun fayl xotiraga olinmaydi — 10 GB ham muammo emas.', m: [{ f: 'f', t: 'g', k: 'in', l: 'qatorlar' }] },
      { t: 'Natija keyingi dasturga', d: '`|` ekran o‘rniga `sort` ni ulaydi. Uch dastur **bir vaqtda** ishlaydi, faqat `sort` oxirgi qatorni kutadi.', m: [{ f: 'g', t: 's', k: 'out', l: 'mos qatorlar' }, { f: 's', t: 'u', k: 'out', l: 'saralangan' }] },
      { t: 'Oxirgisi ekranga', d: '`uniq -c` yonma-yon bir xil qatorlarni sanaydi — shuning uchun avval `sort` kerak edi.', m: [{ f: 'u', t: 't', k: 'out', l: '1284 GET /api/tasks' }] },
    ], end: { t: 'Kichik dasturlar zanjiri', d: 'Har biri bitta ishni qiladi va oldingisining natijasini o‘qiydi. Unix’ning asosiy g‘oyasi shu.' } },
    { id: 'err', label: 'Xato chiqdi', bad: true, steps: [
      { t: 'Fayl yo‘q', d: '`grep` xatoni **2**-oqimga yozadi. Quvur esa faqat 1 ni uzatadi — xato to‘g‘ri ekranga chiqadi, hisobga aralashmaydi.', mark: { f: 'bad' }, m: [{ f: 'g', t: 't', k: 'err', l: 'app.log: No such file' }] },
      { t: 'Qolganlari bo‘sh kirish oldi', d: '`sort` va `uniq` xato haqida bilmaydi: ularga bo‘sh oqim keldi va jim tugadi. Zanjirning chiqish kodi ham **0**.', m: [{ f: 'g', t: 's', k: 'out', l: '(bo‘sh)' }, { f: 's', t: 'u', k: 'out', l: '(bo‘sh)' }], ask: { q: 'Skriptda bunday xato sezilishi uchun nima yoziladi?', o: ['`set -o pipefail`', '`sudo`', '`2>/dev/null`'], a: 0, w: '`pipefail` bilan zanjirdagi istalgan dastur yiqilsa, butun zanjir xato hisoblanadi. `2>/dev/null` esa xatoni yashiradi.' } },
    ], end: { t: 'Xatolar alohida yo‘lda', d: 'Shuning uchun natijani faylga yozganda ham (`> top.txt`) xato ekranda ko‘rinadi.' } },
    { id: 'redir', label: 'Yo‘naltirish', steps: [
      { t: 'Natija faylga', d: '`> top.txt` — 1-oqim faylga ketadi, ekran bo‘sh qoladi. Fayl shu zahoti bo‘shatiladi, dastur ishlashidan **oldin**.', m: [{ f: 'u', t: 'o', k: 'w', l: '> top.txt' }] },
      { t: 'Xatoni ham qo‘shish', d: '`2>&1` — “2-oqim ham 1 ketayotgan joyga ketsin”. Tartib muhim: avval `> top.txt`, keyin `2>&1`.', m: [{ f: 'g', t: 'o', k: 'err', l: '2>&1' }] },
    ], end: { t: 'Uch belgi', d: '`|` — dasturga, `>` — faylga, `2>` — faqat xatoni.' } },
  ],
}
