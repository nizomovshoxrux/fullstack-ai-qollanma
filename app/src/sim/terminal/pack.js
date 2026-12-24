// Topshiriqlar to‘plami bilan ishlash: boshlang‘ich holat va tekshiruv konteksti (ilova va sim-check uchun umumiy).
export function boot(P, i) {
  const sh = globalThis.__shell.create({ user: 'aziz', host: 'dev', cwd: P.cwd || '~', files: P.files, git: P.git, setup: P.setup, strict: true })
  if (P.init) P.init(sh)
  const n = i < 0 ? 0 : i
  for (let k = 0; k < n; k++) { const t = P.tasks[k]; if (t.setup) sh.run(t.setup, { tty: false }); solve(sh, t) }
  const t = P.tasks[i]
  if (t && t.fresh) return boot({ ...P, setup: t.fresh === true ? P.setup : t.fresh, tasks: [{ ...t, fresh: null }] }, 0)
  if (t && t.setup) sh.run(t.setup, { tty: false })
  if (t && t.init) t.init(sh)
  sh.hist = []; sh.seen = []
  return sh
}
// yechimni avtomatik bajarish: {edit} — muharrir ochilgandagi matn
export function solve(sh, t) {
  const log = []; let ed = null
  const old = { ...sh.hooks }
  sh.hooks.edit = (path, tool, cb) => { ed = { path, cb, text: (sh.get(path) || {}).s || '' } }
  sh.hooks.commitMsg = done => { ed = { done, text: '' }; return 0 }
  for (const c of t.sol) {
    if (c.edit !== undefined) { const e = ed, x = typeof c.edit === 'function' ? c.edit(e.text) : c.edit; ed = null; if (e.done) sh.git.resume(() => e.done(x)); else { sh.writeFile(e.path, x); if (e.cb) sh.git.resume(() => e.cb(x)) } continue }
    sh.clock += 3; sh.seen = []; const r = sh.run(c, { tty: true }); log.push({ cmd: c, code: r.code, out: r.out, err: r.err, seen: sh.seen.map(a => a.join(' ')) })
  }
  sh.hooks = old
  return log
}
export function context(sh, log, snap) {
  const last = log[log.length - 1] || { cmd: '', out: '', err: '', code: 0, seen: [] }
  const strip = s => s.replace(/\x1b\[[\d;]*m/g, '')
  return {
    sh, last: { ...last, out: strip(last.out) }, log, g: snap === undefined ? (sh.git.find() ? sh.git.snap() : null) : snap,
    // shu topshiriqda bajarilgan buyruqlar orasida bormi
    ran: re => log.some(l => l.seen.some(s => (re instanceof RegExp ? re.test(s) : s === re || s.startsWith(re + ' ')))),
    out: re => log.some(l => re.test(strip(l.out))),
    has: p => !!sh.get(p.replace(/^~/, sh.vars.HOME)), dir: p => (sh.get(p.replace(/^~/, sh.vars.HOME)) || {}).t === 'd',
    text: p => { const n = sh.get(p.replace(/^~/, sh.vars.HOME)); return n && n.t === 'f' ? n.s : null },
    mode: p => { const n = sh.get(p.replace(/^~/, sh.vars.HOME)); return n ? (n.m & 0o777).toString(8) : null },
    at: rv => sh.git.files(rv), cwd: sh.cwd.replace(sh.vars.HOME, '~'),
  }
}
