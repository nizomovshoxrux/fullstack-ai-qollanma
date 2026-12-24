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
const files = readdirSync(path.join(root, 'src/sim/scenes')).filter(f => f.endsWith('.js')).map(f => f.replace('.js', ''))
for (const f of files) if (!entries.some(e => e[6] === f)) errs.push(`${f}.js registry’da yo‘q`)
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log(`${entries.length} simulyatsiya · ${steps} qadam · ${msgs} xabar · ${tasks} terminal topshirig‘i — hammasi joyida`)
