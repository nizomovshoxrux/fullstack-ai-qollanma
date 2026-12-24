/* Matndagi kod misollarini brauzerda bittalab bajaradi va content/runnable.json ni yozadi:
   “Sinab ko‘rish” tugmasi faqat haqiqatan ishlagan misolda chiqadi.
     python3 content/export_app.py                     → out/blocks.json
     cd app && RUNTEST=1 npx vite build --mode pages --outDir ../out/rt --emptyOutDir && cd ..
     npx --yes serve -l 8772 out/rt   (yoki istalgan statik server)
     node e2e/try-check.cjs [--all]                    → faqat yangi misollar (--all: hammasi qaytadan)
   So‘ng export_app.py yana bir marta ishga tushiriladi. */
const fs = require('fs'), path = require('path')
const { chromium } = require('playwright')
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'content', 'runnable.json')
const BASE = process.env.BASE_URL || 'http://localhost:8772/rt.html'
const N = Number(process.env.N || 3), ALL = process.argv.includes('--all')

const blocks = JSON.parse(fs.readFileSync(path.join(ROOT, 'out', 'blocks.json'), 'utf8'))
const uniq = [...new Map(blocks.map(b => [b.key, b])).values()]
const seen = path.join(ROOT, 'out', 'try-seen.json') // ishlamaganlari ham eslab qolinadi, har safar qayta sinalmaydi
const known = !ALL && fs.existsSync(seen) ? JSON.parse(fs.readFileSync(seen, 'utf8')) : {}

const VISIBLE = "test('ko‘rinadi', () => { const a = document.getElementById('app'); if (!a.textContent.trim() && !a.querySelector('input,button,svg,img,canvas,table,hr')) throw new Error('bo‘sh') })"
async function attempt(page, b0) {
  // ilovadagi kabi: “…” izohga aylanadi, <!--try … --> dagi qatorlar oxiriga qo‘shiladi
  const b = { ...b0, code: await page.evaluate(([c, l, m]) => window.__open(c, l) + (m ? '\n\n' + m : ''), [b0.code, b0.lang, b0.more || '']) }
  const errs = r => r.events.filter(e => e.type === 'error')
  const go = o => page.evaluate(o => window.__try(o), o)
  if (b.lang === 'sql') {
    const teaches = /ERROR/.test(b.code) // ataylab xato beradigan misol
    for (const db of ['', 'empty']) {
      const r = await go({ lang: 'sql', code: b.code, db })
      const e = errs(r)
      if (!e.length && r.events.some(x => x.type === 'table' || x.type === 'note')) return { how: db }
      if (teaches && !db && e.length && r.events.some(x => x.type === 'table')) return { how: db }
      if (db) return { why: e.length ? e[0].message : 'natija yo‘q' }
    }
  }
  if (b.lang === 'sh') {
    const tests = "test('kod', () => { if (sh.code !== 0) throw new Error('kod ' + sh.code + ' ' + sh.err.slice(0, 90)); if (/not found|o‘quv terminali/.test(sh.err)) throw new Error(sh.err.slice(0, 90)); if (!sh.out.trim() && sh.calls.length < 2) throw new Error('chiqish yo‘q') })"
    let why
    for (const db of ['', 'demo']) { // bo‘sh papkada yoki tayyor loyihada (demo-sh.js)
      const r = await go({ lang: 'sh', code: b.code, db, tests }), t = r.events.find(e => e.type === 'test'), e = errs(r)
      const out = r.events.some(x => x.type === 'sh' && x.chunks.some(c => c[0] === 1 && c[1].trim()))
      if (!e.length && t && t.ok && (out || db)) return { how: db }
      why = e.length ? e[0].message : t ? t.error || 'chiqish yo‘q' : 'tugamadi'
    }
    return { why }
  }
  if (b.lang === 'vue' || b.lang === 'html' || b.lang === 'jsx') {
    const r = await go({ lang: b.lang, code: b.code, visible: true, tests: VISIBLE, values: 'repl' })
    const e = errs(r), t = r.events.find(x => x.type === 'test'), w = r.events.find(x => x.type === 'log' && /^\[Vue\]/.test(x.parts.map(p => p.s).join(' ')))
    return e.length ? { why: e[0].message } : w ? { why: w.parts[0].s } : t && t.ok ? { how: '' } : { why: t ? t.error : 'bo‘sh' }
  }
  const tests = /\b(test|it)(\.each)?\s*\(/.test(b.code)
  const r = await go({ lang: b.lang, code: b.code, collectTests: tests, values: 'repl' })
  const e = errs(r), bad = r.events.find(x => x.type === 'test' && !x.ok)
  // misol qatorining xatosi: matnda xato haqida gap bo‘lsa — ataylab, aks holda kod parchasi (nomlar yetishmaydi)
  const val = r.events.filter(x => x.type === 'val'), broken = val.filter(x => x.k === 'err' && (/is not defined|is not a function/.test(x.s) || !/(Error|xato|✗|✕)/.test(b.code)))
  const out = r.events.some(x => x.type === 'log' || x.type === 'table' || x.type === 'test' || (x.type === 'val' && (x.k !== 'err' || /(Error|xato|✗|✕)/.test(b.code))))
  if (!e.length && !broken.length && r.status === 'ok' && !bad && out) return { how: '' }
  const why = e.length ? e[0].message : broken.length ? broken[0].s : r.status !== 'ok' ? r.status : bad ? 'test: ' + bad.name : 'natija yo‘q'
  if (b.lang === 'ts') { // faqat tiplar: muharrir ostidagi TypeScript paneli yetadi, agar hamma nom shu yerda bo‘lsa
    const errors = await page.evaluate(c => window.__types(c), b.code)
    const teaches = /(xato|Error|✗|✕|TS\d{4})/.test(b.code)
    const left = errors.filter(x => !(x.code === 2355 && b.code.includes('/* … */')))
    if (!left.some(x => x.unknownName || x.code === 2307 || x.code < 2000) && (teaches || !left.length || b0.kind === 'bad')) return { how: '' }
  }
  return { why }
}

;(async () => {
  const b = await chromium.launch(), todo = uniq.filter(x => !(x.key in known)), res = { ...known }
  let i = 0, done = 0
  const open = async () => { const p = await b.newPage(); await p.goto(BASE); await p.waitForFunction(() => window.__try); return p }
  const worker = async () => {
    let p = await open()
    while (i < todo.length) {
      const x = todo[i++]
      let r
      try { r = await Promise.race([attempt(p, x), new Promise((_, no) => setTimeout(() => no(new Error('30 soniyada tugamadi')), 30000))]) } catch (e) { r = { why: e.message.split('\n')[0] }; await p.close().catch(() => {}); p = await open() }
      res[x.key] = r
      if (++done % 100 === 0) console.log('…', done, '/', todo.length)
    }
    await p.close()
  }
  await Promise.all(Array.from({ length: N }, worker)); await b.close()
  fs.writeFileSync(seen, JSON.stringify(res))
  const run = {}
  for (const x of uniq.sort((a, c) => (a.key < c.key ? -1 : 1))) if (res[x.key] && 'how' in res[x.key]) run[x.key] = res[x.key].how
  fs.writeFileSync(OUT, JSON.stringify(run, null, 0).replace(/,/g, ',\n') + '\n')
  const by = {}
  for (const x of uniq) { const k = x.src + ' ' + x.lang; by[k] ||= [0, 0]; by[k][1]++; if (x.key in run) by[k][0]++ }
  for (const k of Object.keys(by).sort()) console.log(k.padEnd(10), by[k].join(' / '))
  console.log('jami', Object.keys(run).length, '/', uniq.length)
})()
