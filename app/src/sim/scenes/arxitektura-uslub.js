// Uch arxitektura uslubi 3D’da: qatlamli, hexagonal, modulli monolit
const R = Math.PI / 180, box = (id, x, y, z, w, h, d, c, l, e = {}) => ({ id, p: [x, y, z], z: [w, h, d], c, l, lc: 'sm', la: .5, k: 2.4, ...e })
export default {
  kind: 'blocks', title: 'Uch arxitektura uslubi', cam: { h: 440, az: -.5, el: .62, floor: .6, pad: { x: 26, t: 26, b: 14 } },
  intro: 'Uslub bitta savolga javob beradi: **o‘zgarish kelganda qancha joy tegiladi?** Uchalasida ham bir xil TaskFlow — faqat qismlar boshqacha joylashgan.',
  watch: ['Baza almashsa, qaysi qismlar tegiladi?', 'Yangi xususiyat qo‘shilsa-chi?'],
  variants: [
    { id: 'l', label: 'Qatlamli', steps: [
      { t: 'Controller → Service → Repository', d: 'Eng tanish shakl. So‘rov yuqoridan pastga tushadi, har qatlam faqat pastdagisini chaqiradi.' },
      { t: 'Qayerda yaxshi', d: 'Oddiy CRUD: yaratish, o‘qish, o‘zgartirish. Yangi odam bir soatda tushunadi. Kichik loyiha uchun **shu yetadi**.' },
      { t: 'Baza almashdi', d: 'Service ichida Prisma tiplari, so‘rovlar, xato kodlari tarqalib ketgan. Repository bilan birga **service ham** qayta yoziladi.' },
    ], end: { t: 'Bog‘liqlik pastga qaragan', d: 'Biznes qoida (service) bazaga (repository) bog‘liq. Aynan shuni hexagonal teskari qiladi.' } },
    { id: 'h', label: 'Hexagonal', steps: [
      { t: 'O‘rtada — qoidalar', d: 'Domen: vazifa, holatlar, “arxivdagi loyihaga qo‘shib bo‘lmaydi”. Framework ham, SQL ham yo‘q — toza kod.' },
      { t: 'Atrofida — portlar', d: 'Domen **interfeys** e’lon qiladi: “menga `TasksRepository` kerak”. Kim bajarishini bilmaydi.' },
      { t: 'Tashqarida — adapterlar', d: 'HTTP, navbat — kiruvchi; PostgreSQL, Claude API — chiquvchi. Har biri o‘z portiga ulanadi.' },
      { t: 'Baza almashdi', d: 'Bitta adapter almashadi. Domen ham, uning testlari ham **tegilmadi**: testda baza o‘rniga xotiradagi adapter turibdi.', ask: { q: 'Bu uslub qachon ortiqcha?', o: ['Doim kerak', 'Qoidasi yo‘q CRUD’da: ko‘p fayl, foydasi kam', 'Faqat katta jamoada'], a: 1, w: '“Forma → jadval” xizmatida domen bo‘sh qoladi. Qoida ko‘p joyda esa — to‘lov, ruxsat, hisob-kitob — juda foydali.' } },
    ], end: { t: 'Bog‘liqlik ichkariga qaragan', d: 'Tashqi dunyo domenga moslashadi, aksincha emas. Boshqa nomlari: clean architecture, ports and adapters.' } },
    { id: 'm', label: 'Modulli monolit', steps: [
      { t: 'Avval mavzu bo‘yicha bo‘linadi', d: 'Tasks, Billing, Auth — har biri o‘z ichida qatlamli yoki hexagonal. Hammasi **bitta** jarayon, bitta deploy.' },
      { t: 'Orada — yupqa ko‘prik', d: 'Modullar faqat ommaviy funksiya yoki hodisa orqali gaplashadi. Boshqasining jadvaliga SQL yo‘q.' },
      { t: 'Billing o‘zgardi', d: 'Faqat bitta ustun tegildi. Kerak bo‘lsa, uni **butunligicha** alohida servisga ko‘chirish mumkin.' },
    ], end: { t: 'Ko‘p jamoalar uchun to‘g‘ri boshlanish', d: 'Mikroservisning foydasi (chegara) bor, narxi (tarmoq, tarqoq tranzaksiya, 12 ta deploy) yo‘q.' } },
  ],
  draw(i, v) {
    i = Math.max(0, i); const o = []
    if (v === 'l') { const hot = i === 2; [['ctl', 'Controller', 'blue'], ['srv', 'Service', 'teal'], ['rep', 'Repository', 'violet']].forEach(([id, l, c], k) => { const bad = hot && k > 0; o.push(box(id, 0, (2 - k) * 1.25 + .5, 0, 5.4, .55, 3.0, bad ? 'coral' : c, l, { g: bad ? .3 : 0, lc: bad ? 'bad' : 'on' })) }); o.push({ id: 'db', s: 'model', m: 'database', p: [0, 0, 0], z: .62, c: hot ? 'coral' : 'amber', l: hot ? 'yangi baza' : 'baza', lc: hot ? 'bad' : 'sm', la: 0, lz: 1.9 }); if (i < 2) o.push({ id: 'rq', s: 'ball', p: [3.1, i === 0 ? 3.4 : .4, .6], z: .24, c: 'amber', g: .5, l: 'so‘rov', lc: 'sm', la: 1, k: .9 }); return o }
    if (v === 'h') { o.push({ id: 'dom', s: 'cyl', p: [0, 0, 0], z: [2.7, 1.15, 2.7], c: 'blue', g: i === 0 ? .25 : .05, l: 'Domen', ls: 'qoidalar', lc: 'on', la: 1 }); if (i >= 1) { o.push({ id: 'port', s: 'ring', p: [0, .5, 0], z: 2.1, w: .06, r: [Math.PI / 2, 0, 0], c: 'green', g: .2 }) } const A = [['http', 'HTTP', 200, 'teal', 'browser'], ['q', 'Navbat', 140, 'teal', 'queue'], ['pg', i === 3 ? 'MySQL' : 'PostgreSQL', 340, i === 3 ? 'coral' : 'amber', 'database'], ['ai', 'Claude API', 40, 'violet', 'bot']]; A.forEach(([id, l, a, c, m]) => { const x = Math.cos(a * R) * 3.7, z = Math.sin(a * R) * 3.1; if (i >= 1) o.push({ id: 'p' + id, s: 'ball', p: [Math.cos(a * R) * 2.1, .32, Math.sin(a * R) * 2.1], z: .2, c: 'green', g: .3 }); if (i >= 2) { o.push({ id: id + (id === 'pg' && i === 3 ? '2' : ''), s: 'model', m, p: [x, 0, z], z: .74, c, l, lc: id === 'pg' && i === 3 ? 'bad' : 'sm', la: 0, from: 2 }); o.push({ id: 'l' + id, s: 'link', p: [x * .84, .5, z * .84], b: [Math.cos(a * R) * 2.3, .5, Math.sin(a * R) * 2.3], z: .05, c: id === 'pg' && i === 3 ? 'coral' : 'gray', sh: false }) } }); if (i === 1) o.push({ id: 'pl', s: 'ball', p: [2.1, .32, .4], z: .01, c: 'green', l: 'port: TasksRepository', lc: 'ok', la: 1 }); return o }
    ;[['Tasks', 'teal'], ['Billing', 'amber'], ['Auth', 'violet']].forEach(([l, c], k) => { const x = (k - 1) * 3.0, hot = i === 2 && k === 1, up = hot ? .9 : 0; ['controller', 'service', 'repo'].forEach((s, q) => o.push(box(l + q, x, (2 - q) * .72 + up, 0, 2.2, .5, 2.2, hot ? 'coral' : c, q === 0 ? l : null, { g: hot ? .25 : 0, lc: hot ? 'bad' : 'on', la: 1 }))); o.push({ id: 'd' + k, s: 'cyl', p: [x, 0, 1.9], z: [.8, .4, .8], c: hot ? 'coral' : 'gray', l: 'o‘z jadvallari', lc: 'sm', la: 0 }) })
    if (i >= 1) [[-1.5, 'b0'], [1.5, 'b1']].forEach(([x, id]) => o.push({ id, s: 'link', p: [x - .45, 1.7, 0], b: [x + .45, 1.7, 0], z: .1, c: 'green', g: .4, l: i === 1 ? 'API / hodisa' : null, lc: 'ok' }))
    return o
  },
}
