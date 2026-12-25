// Tugma anatomiyasi: qavatlar 3D’da ajraladi
const Q = [
  { id: 'hit', l: 'bosish maydoni', ls: '44 px', z: [5.6, .08, 2.9], c: 'cyan', o: .3 }, { id: 'ring', l: 'fokus halqasi', ls: '2 px + oraliq', z: [5, .1, 2.2], c: 'green', o: .5 },
  { id: 'base', l: 'sirt', ls: 'action.bg · radius.md', z: [4.5, .3, 1.75], c: 'blue', o: 1 }, { id: 'state', l: 'holat qavati', ls: 'hover · bosilgan', z: [4.5, .08, 1.75], c: 'body', o: .55 },
  { id: 'text', l: 'mazmun', ls: 'ikonka + matn', z: [2.4, .1, .62], c: 'body', o: 1 },
]
export default {
  kind: 'blocks', title: 'Tugma anatomiyasi', cam: { h: 430, az: -.5, el: .48, floor: .6, pad: { x: 24, t: 30, b: 14 } }, start: 5,
  intro: 'Oddiy tugma — besh qavat. Har qavatning **o‘z tokeni** va o‘z talabi bor; ulardan biri unutilsa, kimdir uni ishlata olmaydi.',
  watch: ['Qaysi qavat ko‘rinmaydi, lekin baribir kerak?', 'Yuklanish paytida nima o‘zgarmaydi?'],
  steps: [
    { t: 'Bosish maydoni', d: 'Barmoq uchun joy. WCAG 2.2 ning AA darajasi kamida **24 × 24 px** so‘raydi, qulay o‘lcham esa 44 px. Kichik ikonkaning o‘zi kichik qolishi mumkin, atrofidagi maydon — yo‘q.' },
    { t: 'Fokus halqasi', d: 'Klaviaturadagi odamning “kursori”. `:focus-visible` bilan: sichqonchada chiqmaydi. Fon bilan kontrasti kamida 3 : 1.' },
    { t: 'Sirt', d: 'Rang va radius — faqat tokenlardan: `var(--action-bg)`, `var(--radius-md)`. Variant almashsa, aynan shu qavat o‘zgaradi.' },
    { t: 'Holat qavati', d: 'Hover va bosilish: sirt ustidagi yupqa parda. Har variant uchun alohida “to‘qroq” rang tanlash shart emas — `color-mix()` yetadi.' },
    { t: 'Mazmun', d: 'Ikonka, matn va ular orasidagi `gap`. Faqat ikonka bo‘lsa — nomi **majburiy**: `aria-label="O‘chirish"`.' },
    { t: 'Yuklanmoqda', d: 'Matn o‘rniga aylanma chiziq, lekin tugmaning **eni o‘zgarmaydi** — yonidagi narsalar sakramaydi. `aria-busy` va qayta bosishdan himoya.', ask: { q: 'Yuborish paytida tugma `disabled` bo‘lib qolsa, klaviaturadagi odamga nima bo‘ladi?', o: ['Hech narsa', 'Fokusni yo‘qotadi', 'Forma ikki marta yuboriladi'], a: 1, w: 'O‘chirilgan element fokusni ushlab tura olmaydi. Shuning uchun ko‘p tizimlar yuklanishda `aria-disabled` + bosishni e’tiborsiz qoldirishni tanlaydi.' } },
  ],
  end: { t: 'Besh qavat, bitta komponent', d: 'Bu ish bir marta, kutubxonada qilinadi. Har sahifada qaytadan qilinsa, albatta bittasi unutiladi.' },
  draw(i) {
    const n = i < 0 ? 5 : i, load = n >= 5, all = load, gap = .78
    const o = Q.map((q, k) => { const on = all ? k === 4 : k === n, y = .1 + k * gap + (on ? .12 : 0), hide = q.id === 'text' && load; return { id: q.id, p: [0, y, 0], z: hide ? [2.4, .06, .62] : q.z, c: q.c, o: hide ? .12 : q.o === 1 ? 1 : on ? Math.min(.95, q.o + .3) : q.o, g: on ? .3 : 0, l: q.l, ls: on ? q.ls : null, lc: on ? 'on' : 'sm', la: .5, lx: q.z[0] / 2 + .55, fade: true, sh: q.o === 1 } })
    o.push({ id: 'ic', s: 'ball', p: [-1.55, .1 + 4 * gap + (n === 4 ? .12 : 0), 0], z: load ? .02 : .24, c: 'blue', g: .2, sh: false }, { id: 'sp', s: 'ring', p: [0, .1 + 4 * gap + .55, 0], z: load ? .42 : .02, w: .16, arc: 4.4, c: 'blue', g: .5, o: load ? 1 : 0, fade: true, sh: false, r: [-.9, 0, 0] })
    return o
  },
}
