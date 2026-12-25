// Simulyatsiya ssenariylarini tekshiradi: node app/sim-check.mjs  (CI’da ham ishlaydi)
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
const root = path.dirname(fileURLToPath(import.meta.url))
const reg = readFileSync(path.join(root, 'src/sim/registry.js'), 'utf8')
const entries = [...reg.matchAll(/\{ id: '([a-z0-9-]+)', kind: '(\w+)', vol: (\d), ch: (\d+),.*?import\('\.\/(scenes|widgets|terminal\/packs)\/([\w-]+)\.(js|vue)'\)/g)]
const COLORS = ['blue', 'teal', 'amber', 'coral', 'violet', 'green', 'cyan', 'gray']
const errs = []
await import(pathToFileURL(path.join(root, 'src/runner/shell.js')))
await import(pathToFileURL(path.join(root, 'src/runner/git-emu.js')))
const { boot, solve, context } = await import(pathToFileURL(path.join(root, 'src/sim/terminal/pack.js')))
let tasks = 0
const seen = new Set()
let steps = 0, msgs = 0
const icons = new Set([...readFileSync(path.join(root, 'src/lib/icons.js'), 'utf8').matchAll(/^\s{2}(\w+): '/gm)].map(m => m[1]))
for (const [, id, kind, , , dir, file] of entries) {
  const e = m => errs.push(`${id}: ${m}`)
  if (seen.has(id)) e('takroriy id')
  seen.add(id)
  if (dir === 'widgets') continue
  if (dir === 'terminal/packs') { // har topshiriq: boshida bajarilmagan, namunaviy yechimdan keyin bajarilgan bo‘lsin
    const P = (await import(pathToFileURL(path.join(root, 'src/sim/terminal/packs', file + '.js')))).default
    if (P.id !== id || kind !== 'term') e('id yoki kind mos emas')
    P.tasks.forEach((t, i) => {
      tasks++
      const w = `${i + 1}. ${t.t}`
      try {
        const sh = boot(P, i)
        if (t.ok(context(sh, []))) e(w + ': hech narsa qilmasdan bajarilgan')
        const log = solve(sh, t), c = context(sh, log)
        if (!t.ok(c)) e(`${w}: yechim o‘tmadi\n${log.map(l => `    $ ${l.cmd}\n${(l.out + l.err).replace(/\x1b\[[\d;]*m/g, '').replace(/^/gm, '      ')}`).join('\n')}`)
        for (const k of ['t', 'd', 'hint', 'done']) if (!t[k]) e(`${w}: ${k} yo‘q`)
      } catch (x) { e(`${w}: ${x.message}`) }
    })
    continue
  }
  const S = (await import(pathToFileURL(path.join(root, 'src/sim/scenes', file + '.js')))).default
  if ((S.kind === 'trace') !== (kind === 'trace')) e('kind mos emas')
  if (!S.title) e('title yo‘q')
  const vs = S.variants || [{ id: 'main', steps: S.steps, code: S.code, panels: S.panels }]
  for (const v of vs) {
    if (!(v.intro || S.intro)) e(v.id + ': intro yo‘q')
    if (!(v.end || S.end)) e(v.id + ': end yo‘q')
    for (const [i, st] of v.steps.entries()) {
      steps++
      const w = `${v.id}#${i + 1}`
      if (!st.d) e(w + ': matn yo‘q')
      if (st.ask && !(st.ask.a >= 0 && st.ask.a < st.ask.o.length && st.ask.w)) e(w + ': ask noto‘g‘ri')
      if (S.kind === 'trace') {
        const code = (v.code || S.code || '').replace(/\n$/, '').split('\n')
        const [a, b] = Array.isArray(st.line) ? st.line : [st.line, st.line]
        if (a && (a < 1 || b > code.length || !code[a - 1].trim())) e(`${w}: qator ${a}-${b} bo‘sh yoki yo‘q`)
        const ps = new Set((v.panels || S.panels).map(p => p.id))
        const live = new Set()
        for (const o of st.ops || []) if (['push', 'pop', 'clear'].includes(o[0]) && !ps.has(o[1])) e(`${w}: panel ${o[1]}`)
        void live
      } else {
        for (const h of [...(st.hl || []), ...Object.keys(st.set || {}), ...Object.keys(st.mark || {})]) if (!S.nodes[h]) e(`${w}: tugun ${h}`)
        for (const m of st.m || []) {
          if (m.via && (!Array.isArray(m.via) || m.via.some(x => !S.nodes[x]))) e(`${w}: via massiv emas yoki tugun yo‘q`)
          msgs++
          for (const n of [m.f, m.t, ...(m.via || []), ...Object.keys(m.set || {}), ...Object.keys(m.mark || {})]) if (!S.nodes[n]) e(`${w}: tugun ${n}`)
          if (!S.kinds[m.k]) e(`${w}: tur ${m.k}`)
          if (!m.l) e(`${w}: yorliq yo‘q`)
          for (const r of m.p || []) if (!Array.isArray(r) || r.length !== 2) e(`${w}: payload qatori ${JSON.stringify(r)}`)
        }
      }
    }
  }
  if (S.nodes) for (const [k, n] of Object.entries(S.nodes)) { if (!icons.has(n.icon)) e(`${k}: ikona ${n.icon}`); if (n.c && !COLORS.includes(n.c)) e(`${k}: rang ${n.c}`) }
  if (S.kinds) for (const [k, v] of Object.entries(S.kinds)) if (!COLORS.includes(v[1])) e(`tur ${k}: rang ${v[1]}`)
}
// arxitektura topshiriqlari: boshlang‘ich dizayn o‘tmasin, yechim o‘tsin, `best` — haqiqatan eng arzon narx
await import(pathToFileURL(path.join(root, 'src/runner/sdsim.js')))
const { MISSIONS, FREE, startOf, designOf, check } = await import(pathToFileURL(path.join(root, 'src/sim/arch/missions.js')))
for (const m of MISSIONS) {
  const e = x => errs.push(`arxitektura/${m.id}: ${x}`), go = st => { const r = globalThis.__sd.run(designOf(m, st), m.sc); return { r, ok: check(m, r).every(g => g.ok) } }
  for (const k of ['t', 'd', 'hint', 'done', 'best']) if (!m[k]) e(k + ' yo‘q')
  if (go(startOf(m)).ok) e('hech narsa qilmasdan bajarilgan')
  if (!go({ ...startOf(m), ...m.sol }).ok) e('yechim o‘tmadi: ' + check(m, go({ ...startOf(m), ...m.sol }).r).filter(g => !g.ok).map(g => g.t + ' → ' + g.v).join('; '))
  let all = [{}]; for (const [n, f, v] of m.ctl) all = all.flatMap(o => (v || [true, false]).map(x => ({ ...o, [n + '.' + f]: x })))
  const best = Math.min(...all.map(go).filter(x => x.ok).map(x => x.r.cost))
  if (best !== m.best) e(`eng arzon yechim ${best}, yozilgani ${m.best}`)
}
globalThis.__sd.run(designOf(FREE, startOf(FREE)), { rps: 300, seconds: 30 })
const files = readdirSync(path.join(root, 'src/sim/scenes')).filter(f => f.endsWith('.js')).map(f => f.replace('.js', ''))
for (const f of files) if (!entries.some(e => e[6] === f)) errs.push(`${f}.js registry’da yo‘q`)
// kod ranglash (Pygments) token sinflari ilova sinflari bilan to‘qnashmasin: `.sb` — ham yon panel, ham shablon satri edi
const TOKENS = 'c c1 ch cm cp cpf cs dl err esc g gd ge gh gi go gp gr gs gt gu il k kc kd kn kp kr kt l ld m mb mf mh mi mo mx n na nb nc nd ne nf ni nl nn nt nv nx o ow p pi py s s1 s2 sa sb sc sd se sh si sr ss sx vc vg vi vm w x'.split(' ')
for (const f of readdirSync(path.join(root, 'src/styles')).filter(f => f.endsWith('.css') && f !== 'code.css')) {
  const css = readFileSync(path.join(root, 'src/styles', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of css.matchAll(/(?:^|[}{;,])\s*\.([a-z0-9]+)(?=[\s,{:.>\[])/g)) if (TOKENS.includes(m[1])) errs.push(`${f}: “.${m[1]}” — kod ranglash tokeni bilan bir xil nom, sinfni qayta nomlang`)
}
// har simulyatsiyaning 3D rasmchasi va tugun modellari bor bo‘lsin
{
  const { THUMB } = await import(pathToFileURL(path.join(root, 'src/sim/thumbs.js'))), src = readFileSync(path.join(root, 'src/sim/three/models.js'), 'utf8')
  const MD = new Set([...src.matchAll(/^  (\w+): \(K/gm)].map(m => m[1]).concat('layersS'))
  for (const id of seen) if (!THUMB[id]) errs.push(`${id}: 3D rasmcha yo‘q (src/sim/thumbs.js)`)
  for (const [id, list] of Object.entries(THUMB)) { if (!seen.has(id)) errs.push(`thumbs.js: “${id}” degan simulyatsiya yo‘q`); for (const x of list) { const [n, c] = x.split(':'); if (!MD.has(n)) errs.push(`thumbs.js/${id}: “${n}” modeli yo‘q`); if (c && !COLORS.includes(c)) errs.push(`thumbs.js/${id}: “${c}” rangi yo‘q`) } }
  for (const f of readdirSync(path.join(root, 'src/sim/scenes'))) for (const m of readFileSync(path.join(root, 'src/sim/scenes', f), 'utf8').matchAll(/icon: '(\w+)'/g)) if (!MD.has(m[1])) errs.push(`${f}: “${m[1]}” ikonasiga 3D model yo‘q`)
}
// yo‘q ikona nomi jimgina bo‘sh joy qoldiradi: shablonlardagi <Icon name="…"> larni ham tekshiramiz
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]))
for (const f of walk(path.join(root, 'src')).filter(f => f.endsWith('.vue'))) {
  for (const m of readFileSync(f, 'utf8').matchAll(/<Icon\s[^>]*?(:?)\bname="([^"]+)"/g)) {
    const names = m[1] ? [...m[2].matchAll(/[?:]\s*'([a-zA-Z]+)'/g)].map(x => x[1]) : [m[2]]
    for (const n of names) if (!icons.has(n)) errs.push(`${path.relative(root, f)}: ikona “${n}” yo‘q`)
  }
}
// chipta zali: har usul o‘z xatosini ko‘rsatsin, atomar usullarda bitta o‘rin ikki marta sotilmasin
{
  const { simulate, hall, SEATS, END } = await import(pathToFileURL(path.join(root, 'src/sim/chipta.js')))
  for (const n of [120, 240, 480]) {
    const r = (m, h = 600) => { const ev = simulate(m, n, h), x = hall(ev, END, m, h).m, twice = ev.filter(e => e.k === 'sold').length !== new Set(ev.filter(e => e.k === 'sold').map(e => e.seat)).size; return { ...x, twice } }
    const a = r('naive'), b = r('late'), c = r('hold'), d = r('ttl'), short = r('ttl', 180), e = m => errs.push(`chipta/${n}: ${m}`)
    if (!(a.dup > 20)) e('“tekshir, keyin yoz” ortiqcha chipta bermadi')
    if (b.dup || c.dup || d.dup || b.twice || c.twice || d.twice) e('atomar usulda o‘rin ikki marta sotildi')
    if (b.refund !== a.dup) e('to‘lovda tekshirish: qaytarilgan pul ortiqcha chiptalar soniga teng emas')
    if (!(c.dead > 5) || c.sold + c.dead > SEATS) e('muddatsiz band: egasiz o‘rinlar soni noto‘g‘ri')
    if (!(d.sold > c.sold && d.dead <= 2)) e('muddatli band o‘rinlarni qaytarmadi')
    if (!(short.refund > d.refund)) e('qisqa muddat ko‘proq kechikkan to‘lov bermadi')
  }
}
// savol-mashqlar: to‘g‘ri javob o‘tsin, boshlang‘ich holat o‘tmasin, xato variantlar izohli bo‘lsin
const { grade, correct, optOrder, emptyAnswer } = await import(pathToFileURL(path.join(root, 'src/runner/quiz.js')))
const SPECS = (await import('./specs-read.mjs')).readSpecs()
let quizzes = 0, asks = 0
for (const sp of Object.values(SPECS).filter(s => s.mode === 'quiz')) {
  quizzes++
  if (!sp.qs.length) errs.push(`${sp.id}: savol yo‘q`)
  if (sp.qs.length > 1 && !sp.intro) errs.push(`${sp.id}: intro yo‘q`)
  sp.qs.forEach((q, i) => {
    asks++
    const e = m => errs.push(`${sp.id} #${i + 1} (${q.k}): ${m}`)
    try {
      if (!q.q) e('savol matni yo‘q')
      for (const t of [q.q, q.n, sp.intro, sp.note, ...(q.o || []).flatMap(o => [o.t, o.w])]) if (t && ((t.match(/`/g) || []).length % 2 || /<\/?[a-z]+>/.test(t.replace(/`[^`]*`/g, '')))) e('juft bo‘lmagan ` yoki kod belgisiz teg: ' + t.slice(0, 60))
      if (!grade(q, correct(q)).ok) e('namunaviy javob o‘tmadi: ' + grade(q, correct(q)).msg)
      if (grade(q, emptyAnswer(q, sp.id + '#' + i)).ok) e('hech narsa qilmasdan to‘g‘ri')
      if (q.k === 'pick' || q.k === 'many') {
        const ts = q.o.map(o => o.t), ok = q.o.filter(o => o.ok).length
        if (new Set(ts).size !== ts.length) e('takroriy variant')
        if (!ok || ok === q.o.length) e(`to‘g‘ri variantlar soni ${ok}/${q.o.length}`)
        if (q.k === 'pick' && q.o.length < 2) e('variant kam')
        if (q.k === 'pick' && !q.fix) for (const o of q.o) if (!o.ok && !o.w) e(`izohsiz xato variant: ${o.t}`)
        if (q.k === 'many') for (const o of q.o) if (!o.w && !o.ok) e(`izohsiz xato variant: ${o.t}`)
        if (q.k === 'pick' && q.o.filter(o => o.ok).some(o => !o.w) && !q.n) e('to‘g‘ri variantda izoh yo‘q')
      }
      if (q.k === 'order' && (q.o.length < 3 || new Set(q.o.map(o => o.r)).size < 2)) e('qadam kam')
      if (q.k === 'line') { const n = q.code ? q.code.split('\n').length : 0; if (!q.o.some(o => o.ok)) e('to‘g‘ri qator yo‘q'); for (const o of q.o) if (o.l < 1 || o.l > n || !q.code.split('\n')[o.l - 1].trim()) e(`qator ${o.l} yo‘q yoki bo‘sh`) }
      if (q.k === 'fill') { if (!q.a) e('namuna yo‘q'); if (!(q.need || q.any)) e('shart yo‘q'); for (const r of [...(q.need || []), ...(q.bad || [])]) if (!r[2]) e(`izohsiz shart /${r[0]}/`) }
      void optOrder
    } catch (x) { e(x.message) }
  })
}
// uzunlik ishora bo‘lmasin: “eng uzuni to‘g‘ri” (yoki eng qisqasi) deb topib bo‘ladigan savollar ko‘payib ketmasin
const own = Object.values(SPECS).filter(s => s.mode === 'quiz').flatMap(s => s.qs.map((q, i) => ({ id: `${s.id} #${i + 1}`, q }))).filter(x => x.q.k === 'pick' && !x.q.fix)
const rank = { uzun: 0, qisqa: 0 }, place = [0, 0, 0]
for (const { id, q } of own) {
  const right = q.o.find(o => o.ok).t.length, wrong = q.o.filter(o => !o.ok).map(o => o.t.length)
  if (right > Math.max(...wrong)) rank.uzun++
  if (right < Math.min(...wrong)) rank.qisqa++
  if (right > 40 && right > 1.6 * Math.max(...wrong)) errs.push(`${id}: to‘g‘ri variant uzunligidan bilinib turadi (${right} va ${Math.max(...wrong)})`)
}
for (const s of Object.values(SPECS).filter(x => x.mode === 'quiz')) s.qs.forEach((q, i) => { if (q.k === 'pick' && !q.fix && q.o.length === 3) place[optOrder(q, s.id + '#' + i).findIndex(j => q.o[j].ok)]++ })
for (const [k, n] of Object.entries(rank)) if (n > own.length / 2) errs.push(`to‘g‘ri javob ${n}/${own.length} savolda eng ${k} variant: uzunligiga qarab topsa bo‘ladi`)
if (Math.max(...place) > own.length / 2) errs.push(`to‘g‘ri javob ko‘pincha bir xil o‘rinda: ${place.join('/')}`)
// ilovadagi har bir mashqning tekshiruvi bormi
const noCheck = readdirSync(path.join(root, 'public')).filter(f => /^content.*\.json$/.test(f)).flatMap(f => { const x = JSON.parse(readFileSync(path.join(root, 'public', f), 'utf8')).exercises; return (Array.isArray(x) ? x : Object.values(x)).map(y => y.id) }).filter(id => !SPECS[id])
if (process.env.STRICT !== '0' && noCheck.length) errs.push(`tekshiruvsiz mashqlar (${noCheck.length}): ${noCheck.join(' ')}`)
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log(`${entries.length} simulyatsiya · ${steps} qadam · ${msgs} xabar · ${tasks} terminal topshirig‘i · ${MISSIONS.length} arxitektura topshirig‘i · ${quizzes} savol-mashq (${asks} savol) — hammasi joyida\nvariantlar: to‘g‘risi eng uzun ${rank.uzun}, eng qisqa ${rank.qisqa} / ${own.length} savolda; o‘rni ${place.join('/')}`)
