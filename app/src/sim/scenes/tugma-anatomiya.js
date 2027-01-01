// Tugma anatomiyasi: qavatlar 3D’da ajraladi
const Q = [
  { id: 'hit', l: 'bosish maydoni', ls: '44 px', z: [5.6, .08, 2.9], c: 'cyan', o: .3 }, { id: 'ring', l: 'fokus halqasi', ls: '2 px + oraliq', z: [5, .1, 2.2], c: 'green', o: .5 },
  { id: 'base', l: 'fon', ls: 'action.bg · radius.md', z: [4.5, .3, 1.75], c: 'blue', o: 1 }, { id: 'state', l: 'holat', ls: 'hover · bosilgan', z: [4.5, .08, 1.75], c: 'body', o: .55 },
  { id: 'text', l: 'mazmun', ls: 'ikonka + matn', z: [2.4, .1, .62], c: 'body', o: 1 },
]
export default {
  kind: 'blocks', title: 'Oddiy tugma aslida nimalardan iborat', cam: { h: 430, az: -.5, el: .48, el2: .4, floor: .6, pad: { x: 24, t: 30, b: 14 } }, start: 5,
  intro: 'Tugma bitta to‘rtburchak bo‘lib ko‘rinadi, aslida u besh qavatdan iborat. Har birining o‘z vazifasi bor: bittasi unutilsa, kimdir tugmani ishlata olmaydi.',
  watch: ['Qaysi qavat ko‘rinmaydi, lekin baribir kerak?', 'Yuklanish paytida nima o‘zgarmaydi?'],
  steps: [
    { t: 'Bosish maydoni', d: '**Bosish maydoni** — barmoq tegadigan joy. Ko‘rinadigan belgi kichik bo‘lishi mumkin, uning atrofidagi maydon esa yo‘q: kamida **24 × 24 px**, qulayi 44 px.' },
    { t: 'Fokus halqasi', d: '**Fokus halqasi** — klaviatura bilan ishlaydigan odamga “hozir shu yerdasan” deb ko‘rsatadi. `:focus-visible` yozilsa, sichqoncha bilan bosilganda chiqmaydi. Fondan yaxshi ajralib tursin (3 : 1).' },
    { t: 'Fon', d: '**Fon** — tugmaning rangi va yumaloqligi. Aniq rang emas, nom yoziladi: `var(--action-bg)`, `var(--radius-md)`. “Xavfli” yoki “oddiy” tugmada aynan shu qavat almashadi.' },
    { t: 'Holat', d: '**Holat** — sichqoncha ustiga kelganda yoki bosilganda fon ustiga yupqa parda tushadi. Har tugmaga alohida to‘qroq rang tanlash shart emas.' },
    { t: 'Mazmun', d: '**Mazmun** — belgi, matn va ular orasidagi masofa. Matn bo‘lmasa, nomini albatta yozing: `aria-label="O‘chirish"`, aks holda ekran o‘qigich faqat “tugma” deydi.' },
    { t: 'Yuklanmoqda', d: '**Yuklanmoqda** — matn o‘rniga aylanma chiziq chiqadi, lekin tugmaning **eni o‘zgarmaydi**: yonidagi narsalar sakramaydi. Qayta bosish ham ishlamaydi.', ask: { q: 'Yuborish paytida tugma `disabled` bo‘lib qolsa, klaviaturadagi odamga nima bo‘ladi?', o: ['Hech narsa', 'Fokusni yo‘qotadi', 'Forma ikki marta yuboriladi'], a: 1, w: 'O‘chirilgan tugma fokusni ushlab tura olmaydi, odam sahifa boshiga tushib qoladi. Shuning uchun `disabled` o‘rniga ko‘pincha `aria-disabled` yoziladi va bosish e’tiborsiz qoldiriladi.' } },
  ],
  end: { t: 'Besh qavat, bitta komponent', d: 'Bu ish kutubxonada bir marta qilinadi. Har sahifada qaytadan qilinsa, albatta bittasi unutiladi.' },
  draw(i) {
    const n = i < 0 ? 5 : i, load = n >= 5, all = load, gap = .78
    const o = Q.map((q, k) => { const on = all ? k === 4 : k === n, y = .1 + k * gap + (on ? .12 : 0), hide = q.id === 'text' && load; return { id: q.id, p: [0, y, 0], z: hide ? [2.4, .06, .62] : q.z, c: q.c, o: hide ? .12 : q.o === 1 ? 1 : on ? Math.min(.95, q.o + .3) : q.o, g: on ? .3 : 0, l: q.l, ls: on ? q.ls : null, lc: on ? 'on' : 'sm', la: .5, lx: q.z[0] / 2 + .55, fade: true, sh: q.o === 1 } })
    o.push({ id: 'ic', s: 'ball', p: [-1.55, .1 + 4 * gap + (n === 4 ? .12 : 0), 0], z: load ? .02 : .24, c: 'blue', g: .2, sh: false }, { id: 'sp', s: 'ring', p: [0, .1 + 4 * gap + .55, 0], z: load ? .42 : .02, w: .16, arc: 4.4, c: 'blue', g: .5, o: load ? 1 : 0, fade: true, sh: false, r: [-.9, 0, 0] })
    return o
  },
}
