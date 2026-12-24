/* O‘quv git: haqiqiy obyekt modeli (blob/tree/commit, SHA-1), index, ref’lar, merge/rebase, masofaviy repo’lar.
   Xabarlar va xeshlar haqiqiy git bilan bir xil. shell.js bilan birga ishlaydi. */
;(function (G) {
  'use strict'
  const S = (G.__shell = G.__shell || {})
  const Z7 = '0000000', Z40 = '0'.repeat(40)

  S.git = function (sh, lib) {
    const { sha1, hex, utf8, blen, cmp, globTest, glob2re, getopt, ShErr, MON, DAY } = lib
    const o0 = (sh.opts && sh.opts.git) || {}
    const G0 = { 'init.defaultbranch': 'main' }
    if (o0.identity !== false) { G0['user.name'] = o0.name || 'Aziz Karimov'; G0['user.email'] = o0.email || 'aziz@app.uz' }
    const git = { cfg: G0, remotes: {}, last: null }
    sh.git = git
    const die = (m, c) => { throw new ShErr('fatal: ' + m, c || 128) }
    const fail = (m, c) => { throw new ShErr(m, c || 1) }
    const T7 = h => h.slice(0, 7)

    /* ================= obyektlar ================= */
    class Repo {
      constructor(work) { this.work = work; this.o = new Map(); this.refs = new Map(); this.head = { ref: 'refs/heads/' + (git.cfg['init.defaultbranch'] || 'master') }; this.ix = new Map(); this.um = new Map(); this.cfg = {}; this.logs = new Map(); this.op = null; this.tags = new Map() }
      clone() { const r = new Repo(this.work); r.o = new Map(this.o); r.refs = new Map(this.refs); r.head = { ...this.head }; r.ix = new Map(this.ix); r.um = new Map(this.um); r.cfg = { ...this.cfg }; r.logs = new Map([...this.logs].map(([k, v]) => [k, v.slice()])); return r }
    }
    const raw = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16))
    const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), b = new Uint8Array(n); let i = 0; for (const x of a) { b.set(x, i); i += x.length } return b }
    function store(R, type, bytes, obj, dry) { const id = hex(sha1(cat(utf8(`${type} ${bytes.length}\0`), bytes))); if (!dry && !R.o.has(id)) R.o.set(id, { type, size: bytes.length, ...obj }); return id }
    const blob = (R, s, dry) => store(R, 'blob', utf8(s), { s }, dry)
    function tree(R, m) {
      const dirs = new Map(), ent = []
      for (const [p, e] of m) { const i = p.indexOf('/'); if (i < 0) ent.push([p, e.m, e.h]); else { const d = p.slice(0, i); if (!dirs.has(d)) dirs.set(d, new Map()); dirs.get(d).set(p.slice(i + 1), e) } }
      for (const [d, x] of dirs) ent.push([d, '40000', tree(R, x)])
      ent.sort((a, b) => cmp(a[0] + (a[1] === '40000' ? '/' : ''), b[0] + (b[1] === '40000' ? '/' : '')))
      return store(R, 'tree', cat(...ent.map(e => cat(utf8(`${e[1]} ${e[0]}\0`), raw(e[2])))), { e: ent })
    }
    const sig = (n, e, t) => `${n} <${e}> ${t} +0500`
    function commitObj(R, c) {
      const b = `tree ${c.tree}\n${c.p.map(x => `parent ${x}\n`).join('')}author ${sig(c.an, c.ae, c.at)}\ncommitter ${sig(c.cn, c.ce, c.ct)}\n\n${c.msg}`
      return store(R, 'commit', utf8(b), { ...c, raw: b })
    }
    const obj = (R, h) => R.o.get(h)
    const subj = c => c.msg.split('\n')[0]
    function flat(R, h, pre, out) { out = out || new Map(); if (!h) return out; for (const [n, m, x] of obj(R, h).e) { if (m === '40000') flat(R, x, (pre || '') + n + '/', out); else out.set((pre || '') + n, { h: x, m }) } return out }
    const cTree = (R, c) => (c ? flat(R, obj(R, c).tree) : new Map())
    const headId = R => (R.head.id ? R.head.id : R.refs.get(R.head.ref) || null)
    const branch = R => (R.head.ref ? R.head.ref.slice(11) : null)
    const text = (R, h) => (h ? obj(R, h).s : '')

    /* ---------- sozlamalar ---------- */
    const getCfg = (R, k) => { k = lc(k); return over[k] !== undefined ? over[k] : R && R.cfg[k] !== undefined ? R.cfg[k] : git.cfg[k] }
    const lc = k => { const p = k.split('.'); return p.length > 2 ? p[0].toLowerCase() + '.' + p.slice(1, -1).join('.') + '.' + p[p.length - 1].toLowerCase() : k.toLowerCase() }
    let over = {}
    const ini = (c) => { const sec = {}; for (const k of Object.keys(c)) { const p = k.split('.'), s = p.length > 2 ? `${p[0]} "${p.slice(1, -1).join('.')}"` : p[0]; (sec[s] ||= []).push([({ defaultbranch: 'defaultBranch', repositoryformatversion: 'repositoryformatversion' })[p[p.length - 1]] || p[p.length - 1], c[k]]) } return Object.entries(sec).map(([s, l]) => `[${s}]\n` + l.map(([k, v]) => `\t${k} = ${v}\n`).join('')).join('') }
    function ident(R) {
      const n = sh.vars.GIT_AUTHOR_NAME || getCfg(R, 'user.name'), e = sh.vars.GIT_AUTHOR_EMAIL || getCfg(R, 'user.email')
      if (!n || !e) throw new ShErr(`Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account's default identity.\nOmit --global to set the identity only in this repository.\n\nfatal: unable to auto-detect email address (got '${sh.user}@${sh.host}.(none)')`, 128)
      return { n, e }
    }

    /* ---------- repo’ni topish ---------- */
    function find(p) { let d = sh.abs(p || '.'); for (;;) { const n = sh.get(d === '/' ? '/.git' : d + '/.git'); if (n && n.repo) { n.repo.work = d; return n.repo } const m = sh.get(d); if (m && m.repo && m.repo.bare) return m.repo; if (d === '/') return null; d = d.slice(0, d.lastIndexOf('/')) || '/' } }
    const need = () => find() || die('not a git repository (or any of the parent directories): .git')
    git.find = find
    const relTo = (R, p) => { const a = sh.abs(p); return a === R.work ? '' : a.startsWith(R.work === '/' ? '/' : R.work + '/') ? a.slice(R.work === '/' ? 1 : R.work.length + 1) : null }
    // ko‘rsatish uchun: joriy papkaga nisbatan yo‘l
    const disp = (R, p) => { const c = relTo(R, sh.cwd); if (!c) return p; const a = c.split('/'), b = p.split('/'); let i = 0; while (i < a.length && i < b.length - (p.endsWith('/') ? 0 : 1) && a[i] === b[i]) i++; return '../'.repeat(a.length - i) + b.slice(i).join('/') || './' }

    /* ---------- ish papkasi ---------- */
    function wt(R) {
      const out = new Map()
      const rec = (pre, n) => { for (const [k, c] of n.c) { if (k === '.git') continue; if (c.t === 'd') { if (c.c.get('.git') && c.c.get('.git').repo) { out.set(pre + k + '/', { nested: true }); continue } rec(pre + k + '/', c) } else out.set(pre + k, c) } }
      const n = sh.get(R.work); if (n) rec('', n)
      return out
    }
    const wmode = n => (n.t === 'l' ? '120000' : n.m & 0o100 ? '100755' : '100644'), wtext = n => (n.t === 'l' ? n.to : n.s)
    function whash(n) { const s = wtext(n); if (n._gs !== s) { n._gs = s; n._gh = blob(null, s, true) } return n._gh }
    function writeW(R, p, s, m) { const f = (R.work === '/' ? '' : R.work) + '/' + p; const parts = p.split('/'); let d = R.work; for (let i = 0; i < parts.length - 1; i++) { d += '/' + parts[i]; const n = sh.get(d); if (n && n.t !== 'd') sh.get(sh.dirname(d)).c.delete(parts[i]) } const old = sh.get(f, false); if (old && old.t === 'f') { old.s = s; old.m = m === '100755' ? old.m | 0o111 : old.m & ~0o111; old.mt = sh.clock } else sh.put(f, s, m === '100755' ? 0o755 : 0o644) }
    function rmW(R, p) { const parts = p.split('/'), chain = [sh.get(R.work)]; for (let i = 0; i < parts.length - 1; i++) { const n = chain[i] && chain[i].c && chain[i].c.get(parts[i]); if (!n) return; chain.push(n) } const last = chain[chain.length - 1]; if (last.c) last.c.delete(parts[parts.length - 1]); for (let i = parts.length - 2; i >= 0; i--) if (chain[i + 1].c.size === 0) chain[i].c.delete(parts[i]); else break }

    /* ---------- .gitignore ---------- */
    function ignorer(R, W) {
      const rules = []
      const add = (dir, s) => { for (let l of s.split('\n')) { l = l.replace(/\r$/, '').replace(/(^|[^\\])\s+$/, '$1'); if (!l || l[0] === '#') continue; let neg = false; if (l[0] === '!') { neg = true; l = l.slice(1) } l = l.replace(/^\\([#!])/, '$1'); let dirOnly = false; if (l.endsWith('/')) { dirOnly = true; l = l.replace(/\/+$/, '') } const anch = l.includes('/'); l = l.replace(/^\//, ''); if (!l) continue; rules.push({ dir, neg, dirOnly, re: new RegExp('^' + (anch ? '' : '(?:.*\\/)?') + glob2re(l, true).replace(/^\(\?:\.\*\\\/\)\?/, '(?:.*\\/)?') + '$'), src: l }) } }
      ;[...W.keys()].filter(p => p === '.gitignore' || p.endsWith('/.gitignore')).sort((a, b) => a.split('/').length - b.split('/').length || cmp(a, b)).forEach(p => add(p.slice(0, -10), W.get(p).s || ''))
      const one = (p, isD) => { let r = null; for (const x of rules) { if (x.dirOnly && !isD) continue; if (!p.startsWith(x.dir)) continue; if (x.re.test(p.slice(x.dir.length))) r = x } return r }
      const top = p => { const seg = p.split('/'); let cur = ''; for (let i = 0; i < seg.length; i++) { cur += (i ? '/' : '') + seg[i]; const r = one(cur, i < seg.length - 1); if (r && !r.neg) return i < seg.length - 1 ? cur + '/' : cur } return p }
      const f = (p) => { const seg = p.replace(/\/$/, '').split('/'); let cur = ''; for (let i = 0; i < seg.length; i++) { cur += (i ? '/' : '') + seg[i]; const r = one(cur, i < seg.length - 1 || p.endsWith('/')); if (r && !r.neg) return r } return null }
      f.top = top
      return f
    }

    /* ---------- farqlar ---------- */
    function diffM(a, b) { const out = []; for (const p of new Set([...a.keys(), ...b.keys()])) { const x = a.get(p), y = b.get(p); if (x && y) { if (x.h !== y.h || x.m !== y.m) out.push({ p, x: 'M', a: x, b: y }) } else out.push(y ? { p, x: 'A', b: y } : { p, x: 'D', a: x }) } return out.sort((q, w) => cmp(q.p, w.p)) }
    function simil(s, t) { // diffcore-rename: qator bo‘laklari bo‘yicha
      if (s === t) return 100
      const ch = x => { const m = new Map(); for (const l of x.split(/(?<=\n)/)) for (let i = 0; i < l.length; i += 64) { const k = l.slice(i, i + 64); m.set(k, (m.get(k) || 0) + blen(k)) } return m }
      const a = ch(s), b = ch(t), big = Math.max(blen(s), blen(t)); let c = 0; if (!big || !s || !t) return 0
      for (const [k, v] of a) c += Math.min(v, b.get(k) || 0)
      return Math.floor(Math.floor((c * 60000) / big) * 100 / 60000)
    }
    function renames(R, d, txt) {
      const D = d.filter(x => x.x === 'D'), A = d.filter(x => x.x === 'A'); if (!D.length || !A.length) return d
      const t = (e) => (txt ? txt(e) : text(R, e.h)), pairs = []
      for (const a of A) for (const b of D) { const s = a.b.h === b.a.h ? 100 : simil(t(b.a), t(a.b)); if (s >= 50 && t(a.b) !== '') pairs.push([s, a.p.split('/').pop() === b.p.split('/').pop() ? 1 : 0, a, b]) }
      pairs.sort((x, y) => y[0] - x[0] || y[1] - x[1])
      const used = new Set(), res = new Map()
      for (const [s, , a, b] of pairs) { if (used.has(a) || used.has(b)) continue; used.add(a); used.add(b); res.set(a, { p: a.p, from: b.p, x: 'R', s, a: b.a, b: a.b }) }
      return d.filter(x => !(x.x === 'D' && used.has(x))).map(x => res.get(x) || x)
    }
    const quoteP = p => p
    function patch(R, d, io, o) { // bitta fayl
      const tx = o.txt || (e => text(R, e.h)), c = (k, s) => sh.col(io, k, s)
      const a = d.a ? tx(d.a) : '', b = d.b ? tx(d.b) : '', pa = d.from || d.p
      let h = c('1', `diff --git a/${quoteP(pa)} b/${quoteP(d.p)}`) + '\n'; const L = s => (h += c('1', s) + '\n')
      if (d.x === 'A') L(`new file mode ${d.b.m}`); else if (d.x === 'D') L(`deleted file mode ${d.a.m}`); else if (d.a.m !== d.b.m) { L(`old mode ${d.a.m}`); L(`new mode ${d.b.m}`) }
      if (d.from) { L(`similarity index ${d.s}%`); L(`rename from ${d.from}`); L(`rename to ${d.p}`) }
      const ha = d.a ? T7(d.a.h) : Z7, hb = d.b ? T7(d.b.h) : Z7
      if (ha === hb) return h
      L(`index ${ha}..${hb}${d.a && d.b && d.a.m === d.b.m ? ' ' + d.a.m : ''}`)
      if (a === b) return h
      L(d.a ? `--- a/${pa}` : '--- /dev/null'); L(d.b ? `+++ b/${d.p}` : '+++ /dev/null')
      return h + lib.unified(a, b, o.ctx == null ? 3 : o.ctx, io, sh.color && io.tty ? sh.col : null, true)
    }
    function numstat(R, d, tx) { tx = tx || (e => text(R, e.h)); const s = lib.script(sp(d.a ? tx(d.a) : ''), sp(d.b ? tx(d.b) : '')); return [s.filter(x => x[0] === '+').length, s.filter(x => x[0] === '-').length] }
    const sp = s => (s === '' ? [] : s.split(/(?<=\n)/))
    const rnm = (a, b) => { // a/{x => y}/c
      const x = a.split('/'), y = b.split('/'); let i = 0; while (i < x.length - 1 && i < y.length - 1 && x[i] === y[i]) i++
      let j = 0; while (j < x.length - 1 - i && j < y.length - 1 - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++
      if (x[x.length - 1] !== y[y.length - 1]) j = 0
      const pre = x.slice(0, i).join('/'), suf = j ? x.slice(x.length - j).join('/') : ''
      return i || j ? `${pre ? pre + '/' : ''}{${x.slice(i, x.length - j).join('/')} => ${y.slice(i, y.length - j).join('/')}}${suf ? '/' + suf : ''}` : `${a} => ${b}`
    }
    function stat(R, ds, io, tx, sum) {
      if (!ds.length) return ''
      const r = ds.map(d => ({ n: d.from ? rnm(d.from, d.p) : d.p, s: numstat(R, d, tx) })), wn = Math.max(...r.map(x => x.n.length)), mx = Math.max(...r.map(x => x.s[0] + x.s[1])), wc = String(mx).length, wg = Math.max(10, 80 - wn - wc - 6)
      const sc = n => (mx <= wg ? n : n ? 1 + Math.floor((n * (wg - 1)) / mx) : 0)
      let o = r.map(x => { let [a, d] = x.s; const tot = a + d; if (mx > wg && tot) { const t = sc(tot); if (a < d) { a = sc(a); d = t - a } else { d = sc(d); a = t - d } } return ` ${x.n.padEnd(wn)} | ${String(tot).padStart(wc)}${tot ? ' ' + sh.col(io, '32', '+'.repeat(a)) + sh.col(io, '31', '-'.repeat(d)) : ''}\n` }).join('')
      if (sum === 'only') o = ''
      const A = r.reduce((s, x) => s + x.s[0], 0), D = r.reduce((s, x) => s + x.s[1], 0)
      o += ` ${r.length} file${r.length === 1 ? '' : 's'} changed${A ? `, ${A} insertion${A === 1 ? '' : 's'}(+)` : ''}${D ? `, ${D} deletion${D === 1 ? '' : 's'}(-)` : ''}${!A && !D ? ', 0 insertions(+), 0 deletions(-)' : ''}\n`.replace(', 0 insertions(+), 0 deletions(-)', r.some(x => x.n) && ds.every(d => d.from || (d.a && d.b && d.a.h === d.b.h) || !A) ? ', 0 insertions(+), 0 deletions(-)' : '')
      return o
    }
    const modeSum = ds => ds.map(d => (d.x === 'A' ? ` create mode ${d.b.m} ${d.p}\n` : d.x === 'D' ? ` delete mode ${d.a.m} ${d.p}\n` : d.from ? ` rename ${rnm(d.from, d.p)} (${d.s}%)\n` : d.a.m !== d.b.m ? ` mode change ${d.a.m} => ${d.b.m} ${d.p}\n` : '')).join('')

    /* ---------- pathspec ---------- */
    function spec(R, list) { // → predikat
      const c = relTo(R, sh.cwd) || ''
      const ps = list.map(x => { if (x === ':/' || x === ':/.') return { all: true, x }; let e = false; if (x.startsWith(':!') || x.startsWith(':^')) { e = true; x = x.slice(2) } if (/[*?[]/.test(x)) return { x, e, re: new RegExp('^' + glob2re((c ? c + '/' : '') + x) + '$') }; const r = relTo(R, x); if (r === null) die(`${x}: '${x}' is outside repository at '${R.work}'`); return { x, e, r } })
      const hit = (q, p) => q.all || (q.re ? q.re.test(p) : q.r === '' || p === q.r || p.startsWith(q.r + '/'))
      const pos = ps.filter(q => !q.e), neg = ps.filter(q => q.e)
      const f = p => (!pos.length || pos.some(q => hit(q, p))) && !neg.some(q => hit(q, p))
      f.list = pos; f.hit = hit
      return f
    }

    /* ---------- ref va revision ---------- */
    function logRef(R, ref, o, n, msg) { const i = who(R); if (!R.logs.has(ref)) R.logs.set(ref, []); R.logs.get(ref).push({ o: o || Z40, n, t: sh.clock, msg, ...i }) }
    const who = R => ({ an: getCfg(R, 'user.name') || sh.user, ae: getCfg(R, 'user.email') || '' })
    function setRef(R, ref, id, msg) { const o = R.refs.get(ref); if (id === null) { R.refs.delete(ref); R.logs.delete(ref); return } R.refs.set(ref, id); if (msg) logRef(R, ref, o, id, msg) }
    function moveHead(R, id, msg) { const o = headId(R); if (R.head.ref) { R.refs.set(R.head.ref, id); if (msg) logRef(R, R.head.ref, o, id, msg) } else R.head = { id }; if (msg) logRef(R, 'HEAD', o, id, msg) }
    const upOf = (R, b) => { const r = R.cfg[`branch.${b}.remote`], m = R.cfg[`branch.${b}.merge`]; return r && m ? { remote: r, ref: m, track: r === '.' ? m : `refs/remotes/${r}/${m.slice(11)}`, name: r === '.' ? m.slice(11) : `${r}/${m.slice(11)}` } : null }
    function refOf(R, n) { for (const p of ['', 'refs/', 'refs/tags/', 'refs/heads/', 'refs/remotes/']) if (R.refs.has(p + n) && (p + n).startsWith('refs/')) return p + n; if (R.refs.has('refs/remotes/' + n + '/HEAD')) return 'refs/remotes/' + n + '/HEAD'; return null }
    const peel = (R, h) => { let x = obj(R, h); while (x && x.type === 'tag') { h = x.obj; x = obj(R, h) } return h }
    function rev(R, s, soft) { // → obyekt xeshi (commit)
      const no = () => { if (soft) return null; die(`ambiguous argument '${s}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`) }
      let m = /^([^~^:@]*|@)?((?:@\{[^}]*\})?)((?:[~^](?:\{\w*\}|\d*))*)$/.exec(s); if (!m) return no()
      let [, b, at, ops] = m, id
      if (at) {
        const x = at.slice(2, -1); if (x === 'u' || x === 'upstream') { const br = b && b !== '@' && b !== 'HEAD' ? b : branch(R), u = br && upOf(R, br); if (!u) return soft ? null : die(`no upstream configured for branch '${br}'`); id = R.refs.get(u.track) } else if (/^-\d+$/.test(x)) { const hs = (R.logs.get('HEAD') || []).filter(l => /^checkout: moving from/.test(l.msg)).reverse()[-x - 1]; if (!hs) return no(); id = rev(R, /from (\S+) to/.exec(hs.msg)[1], soft) } else { const nm = !b || b === '@' ? (b === '' ? branch(R) || 'HEAD' : 'HEAD') : b, L = nm === 'HEAD' ? R.logs.get('HEAD') : R.logs.get(refOf(R, nm)); const k = Number(x); if (!L || isNaN(k) || k > L.length) return no(); id = k === L.length ? L[0].o : L[L.length - 1 - k].n; if (id === Z40) return no() }
      } else if (!b || b === 'HEAD' || b === '@') { id = headId(R); if (!id) return no() } else if (b === 'FETCH_HEAD') id = R.fetchHead; else if (b === 'ORIG_HEAD') id = R.orig; else if (b === 'MERGE_HEAD') id = R.op && R.op.k === 'merge' ? R.op.id : null; else if (b === 'stash') id = R.refs.get('refs/stash') || no()
      else { const r = refOf(R, b); if (r) id = R.refs.get(r); else if (/^[0-9a-f]{4,40}$/.test(b)) { const l = [...R.o.keys()].filter(h => h.startsWith(b)); const cs = l.filter(h => obj(R, h).type === 'commit'); if (l.length === 1 || cs.length === 1) id = cs[0] || l[0]; else return no() } else return no() }
      if (!id) return no()
      for (const op of ops.match(/[~^](?:\{\w*\}|\d*)/g) || []) { id = peel(R, id); const c = obj(R, id); if (/\{/.test(op)) { if (op.includes('tree')) return c.tree; continue } const n = op.length > 1 ? +op.slice(1) : 1; if (op[0] === '~') { for (let i = 0; i < n; i++) { id = obj(R, id).p[0]; if (!id) return no() } } else if (n) { id = c.p[n - 1]; if (!id) return no() } }
      return id
    }
    const crev = (R, s, soft) => { const h = rev(R, s, soft); return h ? peel(R, h) : null }
    function ancestors(R, ids) { const s = new Set(), q = [].concat(ids).filter(Boolean); while (q.length) { const h = q.pop(); if (s.has(h) || !obj(R, h)) continue; s.add(h); q.push(...obj(R, h).p) } return s }
    const isAnc = (R, a, b) => ancestors(R, b).has(a)
    function mbase(R, a, b) { const A = ancestors(R, a), c = [...ancestors(R, b)].filter(x => A.has(x)); return c.filter(x => !c.some(y => y !== x && isAnc(R, x, y))).sort((x, y) => obj(R, y).ct - obj(R, x).ct) }
    const count = (R, a, b) => { const x = ancestors(R, a); return [...ancestors(R, b)].filter(h => !x.has(h)).length } // b dagi a da yo‘qlar

    /* ---------- holat ---------- */
    function state(R) {
      const H = cTree(R, headId(R)), W = wt(R), ig = ignorer(R, W)
      const st = diffM(H, new Map([...R.ix].filter(([p]) => !R.um.has(p)))).filter(d => !R.um.has(d.p)), un = []
      for (const [p, e] of [...R.ix].sort((a, b) => cmp(a[0], b[0]))) { if (R.um.has(p)) continue; const n = W.get(p); if (!n || n.nested) un.push({ p, x: 'D', a: e }); else { const h = whash(n), m = wmode(n); if (h !== e.h || m !== e.m) un.push({ p, x: 'M', a: e, b: { h, m, s: wtext(n) } }) } }
      const tr = new Set([...R.ix.keys(), ...R.um.keys()]), nt = [], igd = [], dirs = new Set(); for (const p of tr) { let i = -1; while ((i = p.indexOf('/', i + 1)) > 0) dirs.add(p.slice(0, i + 1)) }
      const all = []
      for (const [p, n] of W) { if (tr.has(p)) continue; if (ig(p)) { igd.push(p); continue } all.push(p); let i = -1, d = null; while ((i = p.indexOf('/', i + 1)) > 0) if (!dirs.has(p.slice(0, i + 1))) { d = p.slice(0, i + 1); break } nt.push(d || (n.nested ? p : p)) }
      return { st: renames(R, st), un, nt: [...new Set(nt)].sort(cmp), all: all.sort(cmp), ig: [...new Set(igd.map(ig.top))].sort(cmp), um: [...R.um.keys()].sort(cmp), W, H }
    }
    git.state = state
    const UMK = u => (u[2] && u[3] ? (u[1] ? ['both modified', 'UU'] : ['both added', 'AA']) : u[2] ? (u[1] ? ['deleted by them', 'UD'] : ['added by us', 'AU']) : u[3] ? (u[1] ? ['deleted by us', 'DU'] : ['added by them', 'UA']) : ['both deleted', 'DD'])
    function trackMsg(R, b) {
      const u = b && upOf(R, b); if (!u) return ''
      const t = R.refs.get(u.track), h = R.refs.get('refs/heads/' + b); if (!h) return ''
      if (!t) return `Your branch is based on '${u.name}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n`
      const a = count(R, t, h), bh = count(R, h, t), s = n => (n === 1 ? '' : 's')
      if (!a && !bh) return `Your branch is up to date with '${u.name}'.\n`
      if (!bh) return `Your branch is ahead of '${u.name}' by ${a} commit${s(a)}.\n  (use "git push" to publish your local commits)\n`
      if (!a) return `Your branch is behind '${u.name}' by ${bh} commit${s(bh)}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`
      return `Your branch and '${u.name}' have diverged,\nand have ${a} and ${bh} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)\n`
    }
    function longStatus(R, io, o) {
      o = o || {}
      const s = state(R), c = (k, x) => sh.col(io, k, x), b = branch(R), init = !headId(R); let t = ''; if (o.uf === 'all') s.nt = s.all; if (o.uf === 'no') s.nt = []
      const dt = R.op && R.op.k === 'rebase' ? null : b
      if (R.op && R.op.k === 'rebase') { const op = R.op; t += `${op.i ? 'interactive rebase in progress' : 'interactive rebase in progress'}; onto ${T7(op.onto)}\n`; const dn = op.done.slice(-2); t += `Last command${op.done.length > 1 ? 's' : ''} done (${op.done.length} command${op.done.length > 1 ? 's' : ''} done):\n` + dn.map(x => `   ${x.a} ${T7(x.id)} ${subj(obj(R, x.id))}\n`).join('') + (op.done.length > 2 ? '  (see more in file .git/rebase-merge/done)\n' : ''); const nx = op.todo; t += nx.length ? `Next command${nx.length > 1 ? 's' : ''} to do (${nx.length} remaining command${nx.length > 1 ? 's' : ''}):\n` + nx.slice(0, 2).map(x => `   ${x.a} ${T7(x.id)} ${subj(obj(R, x.id))}\n`).join('') + '  (use "git rebase --edit-todo" to view and edit)\n' : 'No commands remaining.\n'; t += `You are currently rebasing${op.br ? ` branch '${op.br}'` : ''} on '${T7(op.onto)}'.\n` + (s.um.length ? '  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n' : '  (all conflicts fixed: run "git rebase --continue")\n') + '\n' } else if (dt) t += `On branch ${dt}\n` + (init ? '' : (x => (x ? x + '\n' : ''))(trackMsg(R, dt))); else { const from = R.det || T7(headId(R)); t += c('31', `HEAD detached ${R.detId === headId(R) ? 'at' : 'from'} `) + from + '\n' }
      if (R.op && R.op.k === 'merge') t += s.um.length ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\n' : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n\n'
      if (R.op && (R.op.k === 'cherry-pick' || R.op.k === 'revert')) t += `You are currently ${R.op.k === 'revert' ? 'reverting' : 'cherry-picking'} commit ${T7(R.op.id)}.\n` + (s.um.length ? `  (fix conflicts and run "git ${R.op.k} --continue")\n` : `  (all conflicts fixed: run "git ${R.op.k} --continue")\n`) + `  (use "git ${R.op.k} --skip" to skip this patch)\n  (use "git ${R.op.k} --abort" to cancel the ${R.op.k} operation)\n\n`
      if (R.bis) t += `You are currently bisecting, started from branch '${R.bis.from}'.\n  (use "git bisect reset" to get back to the original branch)\n\n`
      if (init) t += (t.endsWith('\n\n') ? '' : '\n') + (o.commit ? 'Initial commit\n\n' : 'No commits yet\n\n')
      const K = { M: 'modified', A: 'new file', D: 'deleted', R: 'renamed' }, row = (d, k) => '\t' + c(k, `${(K[d.x] + ':').padEnd(12)}${d.from ? disp(R, d.from) + ' -> ' : ''}${disp(R, d.p)}`) + '\n'
      if (s.st.length) t += 'Changes to be committed:\n' + (init ? '  (use "git rm --cached <file>..." to unstage)\n' : R.op && R.op.k === 'merge' ? '' : '  (use "git restore --staged <file>..." to unstage)\n') + s.st.map(d => row(d, '32')).join('') + '\n'
      if (s.um.length) t += 'Unmerged paths:\n' + (!R.op || !/^(merge|cherry-pick)$/.test(R.op.k) ? '  (use "git restore --staged <file>..." to unstage)\n' : '') + (s.um.some(p => /deleted/.test(UMK(R.um.get(p))[0])) ? '  (use "git add/rm <file>..." as appropriate to mark resolution)\n' : '  (use "git add <file>..." to mark resolution)\n') + s.um.map(p => '\t' + c('31', `${(UMK(R.um.get(p))[0] + ':').padEnd(s.um.some(q => UMK(R.um.get(q))[0].length > 13) ? 17 : 17)}${disp(R, p)}`) + '\n').join('') + '\n'
      if (s.un.length) t += 'Changes not staged for commit:\n' + `  (use "git add${s.un.some(d => d.x === 'D') ? '/rm' : ''} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n` + s.un.map(d => row(d, '31')).join('') + '\n'
      if (s.nt.length) t += 'Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n' + s.nt.map(p => '\t' + c('31', disp(R, p)) + '\n').join('') + '\n'
      if (o.ignored && s.ig.length) t += 'Ignored files:\n  (use "git add -f <file>..." to include in what will be committed)\n' + s.ig.map(p => '\t' + c('31', disp(R, p)) + '\n').join('') + '\n'
      if (!s.st.length) t += s.un.length || s.um.length ? 'no changes added to commit (use "git add" and/or "git commit -a")\n' : s.nt.length ? 'nothing added to commit but untracked files present (use "git add" to track)\n' : init ? 'nothing to commit (create/copy files and use "git add" to track)\n' : R.op && R.op.k === 'merge' ? '' : 'nothing to commit, working tree clean\n'
      return { t: s.st.length || !t.endsWith('\n\n') ? t : t, s }
    }
    git.promptBranch = () => { const R = find(); if (!R) return null; return { b: branch(R) || T7(headId(R) || Z7), op: R.op ? { merge: 'MERGING', rebase: 'REBASE', 'cherry-pick': 'CHERRY-PICKING', revert: 'REVERTING' }[R.op.k] : R.bis ? 'BISECTING' : null } }

    /* ---------- checkout: daraxt almashtirish ---------- */
    function switchTree(R, to, what, force) { // to: Map; muvaffaqiyatsiz bo‘lsa xato
      const from = cTree(R, headId(R)), W = wt(R), ds = diffM(from, to), dirty = [], unt = []
      const newIx = new Map(R.ix)
      if (!force) for (const d of ds) { const i = R.ix.get(d.p), n = W.get(d.p), want = to.get(d.p); if (d.a) { const ixCh = !i || i.h !== d.a.h || i.m !== d.a.m, wCh = n ? !i || whash(n) !== i.h : false; if (ixCh && !(want && i && i.h === want.h) || (wCh && !(want && whash(n) === want.h))) dirty.push(d.p) } else if (n && (!want || whash(n) !== want.h)) (i ? dirty : unt).push(d.p); else if (i && want && i.h !== want.h) dirty.push(d.p) }
      if (dirty.length) fail(`error: Your local changes to the following files would be overwritten by ${what}:\n${dirty.map(p => '\t' + p + '\n').join('')}Please commit your changes or stash them before you ${what === 'checkout' ? 'switch branches' : what}.${unt.length ? `\nerror: The following untracked working tree files would be overwritten by ${what}:\n${unt.map(p => '\t' + p + '\n').join('')}Please move or remove them before you ${what === 'checkout' ? 'switch branches' : what}.` : ''}\nAborting`)
      if (unt.length) fail(`error: The following untracked working tree files would be overwritten by ${what}:\n${unt.map(p => '\t' + p + '\n').join('')}Please move or remove them before you ${what === 'checkout' ? 'switch branches' : what}.\nAborting`)
      if (force) { for (const [p] of R.ix) if (!to.has(p) && W.has(p)) rmW(R, p); for (const p of R.um.keys()) if (!to.has(p) && W.has(p)) rmW(R, p); for (const [p, e] of to) { const n = W.get(p); if (!n || whash(n) !== e.h || wmode(n) !== e.m) writeW(R, p, text(R, e.h), e.m) } R.ix = new Map(to); R.um = new Map(); return ds }
      for (const d of ds) { if (d.b) { writeW(R, d.p, text(R, d.b.h), d.b.m); newIx.set(d.p, d.b) } else { rmW(R, d.p); newIx.delete(d.p) } }
      R.ix = newIx
      return ds
    }
    /* ---------- uch tomonlama daraxt birlashtirish ---------- */
    function mergeTrees(R, B, O, T, la, lb) {
      const out = new Map(), um = new Map(), msg = [], wf = new Map()
      const eq = (x, y) => (!x && !y) || (x && y && x.h === y.h && x.m === y.m)
      // aniq nom o‘zgarishlarini kuzatish: bir tomon nomini o‘zgartirgan, ikkinchisi tahrirlagan
      const mv = (X, Y) => { for (const d of renames(R, diffM(B, X))) if (d.from && Y.has(d.from) && !Y.has(d.p) && !X.has(d.from)) { const y = Y.get(d.from); if (!eq(y, B.get(d.from)) || true) { B = new Map(B); B.set(d.p, B.get(d.from)); B.delete(d.from); Y = new Map(Y); Y.set(d.p, y); Y.delete(d.from) } } return Y }
      T = mv(O, T); O = mv(T, O)
      for (const p of [...new Set([...B.keys(), ...O.keys(), ...T.keys()])].sort(cmp)) {
        const b = B.get(p), o = O.get(p), t = T.get(p)
        if (eq(o, t) || eq(b, t)) { if (o) out.set(p, o); continue }
        if (eq(b, o)) { if (t) out.set(p, t); continue }
        if (o && t) {
          msg.push(`Auto-merging ${p}`)
          const r = lib.merge3(b ? text(R, b.h) : '', text(R, o.h), text(R, t.h), la, lb)
          if (r.conflicts) { msg.push(`CONFLICT (${b ? 'content' : 'add/add'}): Merge conflict in ${p}`); um.set(p, { ...(b ? { 1: b } : {}), 2: o, 3: t }); wf.set(p, { s: r.text, m: o.m }); out.set(p, o) } else out.set(p, { h: blob(R, r.text), m: b && o.m === b.m ? t.m : o.m })
        } else { const kept = o || t; msg.push(`CONFLICT (modify/delete): ${p} deleted in ${o ? lb : la} and modified in ${o ? la : lb}.  Version ${o ? la : lb} of ${p} left in tree.`); um.set(p, { 1: b, ...(o ? { 2: o } : { 3: t }) }); wf.set(p, { s: text(R, kept.h), m: kept.m }); out.set(p, kept) }
      }
      return { out, um, msg, wf }
    }
    function applyMerge(R, m, what) { // natijani ish papkasi va index’ga yozish
      switchTree(R, m.out, what)
      for (const [p, f] of m.wf) writeW(R, p, f.s, f.m)
      R.um = new Map(m.um); for (const p of m.um.keys()) R.ix.delete(p)
    }

    /* ---------- commit yaratish ---------- */
    function mk(R, treeId, parents, msg, o) { o = o || {}; const i = ident(R); return commitObj(R, { tree: treeId, p: parents, an: o.an || i.n, ae: o.ae || i.e, at: o.at || sh.clock, cn: getCfg(R, 'user.name') || i.n, ce: getCfg(R, 'user.email') || i.e, ct: sh.clock, msg: msg.replace(/\s+$/, '') + (o.nonl ? '' : '\n') }) }
    const fdate = t => { const d = new Date((t + 18000) * 1000), z = x => String(x).padStart(2, '0'); return `${DAY[d.getUTCDay()]} ${MON[d.getUTCMonth()]} ${d.getUTCDate()} ${z(d.getUTCHours())}:${z(d.getUTCMinutes())}:${z(d.getUTCSeconds())} ${d.getUTCFullYear()} +0500` }
    const iso = (t, k) => { const d = new Date((t + 18000) * 1000).toISOString(); return k === 'short' ? d.slice(0, 10) : k === 'strict' ? d.slice(0, 19) + '+05:00' : d.slice(0, 10) + ' ' + d.slice(11, 19) + ' +0500' }
    const ago = t => { const s = Math.max(0, sh.clock - t), f = (n, u) => `${n} ${u}${n === 1 ? '' : 's'} ago`; if (s < 90) return f(s, 'second'); const m = Math.floor((s + 30) / 60); if (m < 90) return f(m, 'minute'); const h = Math.floor((m + 30) / 60); if (h < 36) return f(h, 'hour'); const d = Math.floor((h + 12) / 24); if (d < 14) return f(d, 'day'); if (d < 70) return f(Math.floor((d + 3) / 7), 'week'); if (d < 365) return f(Math.floor((d + 15) / 30), 'month'); return f(Math.floor((d + 183) / 365), 'year') }
    function summary(R, id, parentTree, io, extra, root) { const c = obj(R, id), b = branch(R), ds = renames(R, diffM(parentTree, cTree(R, id))); io.out(`[${b || 'detached HEAD'}${root ? ' (root-commit)' : ''} ${T7(id)}] ${subj(c)}\n` + (extra || '') + (c.p.length > 1 ? '' : stat(R, ds, io, null, 'only') + modeSum(ds))) }
    function hook(R, name, io, args) { const p = R.work + '/.git/hooks/' + name, n = sh.get(p); if (!n || !(n.m & 0o111)) return 0; const c = sh.cwd; sh.cwd = R.work; try { return sh.call([p, ...(args || [])], { ...io, out: io.err }) } finally { sh.cwd = c } }

    /* ================= log va graf ================= */
    function walk(R, starts, not, topo, first) {
      const ex = ancestors(R, not), seen = new Set(), q = [], out = []; let n = 0
      const push = h => { if (seen.has(h) || ex.has(h) || !obj(R, h)) return; seen.add(h); q.push([obj(R, h).ct, n++, h]) }
      starts.forEach(push)
      while (q.length) { q.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const h = q.shift()[2]; out.push(h); const p = obj(R, h).p; (first ? p.slice(0, 1) : p).forEach(push) }
      if (!topo) return out
      const S = new Set(out), deg = new Map(out.map(h => [h, 1])), par = h => (first ? obj(R, h).p.slice(0, 1) : obj(R, h).p).filter(p => S.has(p))
      out.forEach(h => par(h).forEach(p => deg.set(p, deg.get(p) + 1)))
      const st = out.filter(h => deg.get(h) === 1).reverse(), res = []
      while (st.length) { const h = st.pop(); res.push(h); for (const p of par(h)) { deg.set(p, deg.get(p) - 1); if (deg.get(p) === 1) st.push(p) } }
      return res
    }
    git.walk = walk
    // git’ning graph.c algoritmi
    function graph(io) {
      const g = { cols: [], nc: [], map: [], old: [], w: 0, st: 'PAD', prev: 'PAD', ci: 0, pci: 0, ml: 0, ea: 0, pea: 0, ex: 0, c: null, ps: [], colr: 0 }
      const CL = ['31', '32', '33', '34', '35', '36', '1;31', '1;32', '1;33', '1;34', '1;35', '1;36'], ch = (c, x) => sh.col(io, CL[c.k % 12], x), us = s => { g.prev = g.st; g.st = s }
      const fnd = c => g.nc.findIndex(x => x.c === c), dash = () => g.ps.length + g.ml - 3, pre = () => g.ps.length >= 3 && g.ci < g.cols.length - 1 && g.ex < dash() * 2
      const ok = () => g.map.every((t, i) => t < 0 || t === i >> 1)
      const ins = (c, idx) => {
        let i = fnd(c), mi
        if (i < 0) { i = g.nc.length; const o = g.cols.find(x => x.c === c); g.nc.push({ c, k: o ? o.k : g.colr }) }
        if (g.ps.length > 1 && idx > -1 && g.ml === -1) { const d = idx - i, s = d > 1 ? 2 * d - 3 : 1; g.ml = d > 0 ? 0 : 1; g.ea = g.ps.length + g.ml - 2; mi = g.w + (g.ml - 1) * s; g.w += 2 * g.ml } else if (g.ea > 0 && i === g.map[g.w - 2]) { mi = g.w - 2; g.ea = -1 } else { mi = g.w; g.w += 2 }
        g.map[mi] = i
      }
      return {
        update(c, ps) {
          g.c = c; g.ps = ps; g.pci = g.ci; const o = g.cols; g.cols = g.nc; g.nc = o; g.nc.length = 0; g.nc = []
          const mx = g.cols.length + ps.length; g.map = new Array(2 * mx).fill(-1); g.w = 0; g.pea = g.ea; g.ea = 0
          let seen = false, inC = true
          for (let i = 0; i <= g.cols.length; i++) { let cc; if (i === g.cols.length) { if (seen) break; inC = false; cc = c } else cc = g.cols[i].c; if (cc === c) { seen = true; g.ci = i; g.ml = -1; for (const p of ps) { if (ps.length > 1 || !inC) g.colr++; ins(p, i) } if (!ps.length) g.w += 2 } else ins(cc, -1) }
          while (g.map.length > 1 && g.map[g.map.length - 1] < 0) g.map.pop()
          g.ex = 0; const s = g.st !== 'PAD' ? 'SKIP' : pre() ? 'PRE' : 'COMMIT'; g.st = s
        },
        width() { return g.w },
        next() { // {s, commit}
          let l = '', commit = false
          if (g.st === 'PAD') l = this.pad()
          else if (g.st === 'SKIP') { l = '...'; us(pre() ? 'PRE' : 'COMMIT') } else if (g.st === 'PRE') { let sn = false; g.cols.forEach((c, i) => { if (c.c === g.c) { sn = true; l += ch(c, '|') + ' '.repeat(g.ex) } else if (sn && g.ex === 0) l += ch(c, g.prev === 'POST' && g.pci < i ? '\\' : '|'); else if (sn) l += ch(c, '\\'); else l += ch(c, '|'); l += ' ' }); g.ex++; if (!pre()) us('COMMIT') } else if (g.st === 'COMMIT') {
            commit = true; let sn = false
            for (let i = 0; i <= g.cols.length; i++) { const c = g.cols[i]; let cc; if (i === g.cols.length) { if (sn) break; cc = g.c } else cc = c.c; if (cc === g.c) { sn = true; l += '*'; if (dash() > 0) { const d = dash(); for (let k = 0; k < d; k++) { const j = g.map[(g.ci + k + 2) * 2], x = g.nc[j] || g.nc[g.nc.length - 1]; l += ch(x, '-') + ch(x, k === d - 1 ? '.' : '-') } } } else if (sn && g.ea > 1) l += ch(c, '\\'); else if (sn && g.ea === 1) l += ch(c, g.prev === 'POST' && g.pea > 0 && g.pci < i ? '\\' : '|'); else if (g.prev === 'COLL' && g.old[2 * i + 1] === i && g.map[2 * i] < i) l += ch(c, '/'); else l += ch(c, '|'); l += ' ' }
            us(g.ps.length > 1 ? 'POST' : ok() ? 'PAD' : 'COLL')
          } else if (g.st === 'POST') {
            let sn = false, pc = null
            for (let i = 0; i <= g.cols.length; i++) { const c = g.cols[i]; let cc; if (i === g.cols.length) { if (sn) break; cc = g.c } else cc = c.c; if (cc === g.c) { let ix = g.ml; sn = true; g.ps.forEach((p, j) => { l += ch(g.nc[fnd(p)], ['/', '|', '\\'][ix]); if (ix === 2) { if (g.ea > 0 || j < g.ps.length - 1) l += ' ' } else ix++ }); if (g.ea === 0) l += ' ' } else if (sn) l += ch(c, g.ea > 0 ? '\\' : '|') + ' '; else { l += ch(c, '|'); if (g.ml !== 0 || i !== g.ci - 1) l += pc ? ch(pc, '_') : ' ' } if (cc === g.ps[0]) pc = c }
            us(ok() ? 'PAD' : 'COLL')
          } else if (g.st === 'COLL') {
            const old = g.map; let uh = false, he = -1, ht = -1; const m = new Array(old.length).fill(-1)
            for (let i = 0; i < old.length; i++) { const t = old[i]; if (t < 0) continue; if (t * 2 === i) m[i] = t; else if (m[i - 1] < 0) { m[i - 1] = t; if (he === -1) { he = i; ht = t; for (let j = t * 2 + 3; j < i - 2; j += 2) m[j] = t } } else if (m[i - 1] !== t) { m[i - 2] = t; if (he === -1) { ht = t; he = i - 1; for (let j = t * 2 + 3; j < i - 2; j += 2) m[j] = t } } }
            g.old = m.slice(); if (m[m.length - 1] < 0) m.pop(); g.map = m
            for (let i = 0; i < m.length; i++) { const t = m[i]; if (t < 0) l += ' '; else if (t * 2 === i) l += ch(g.nc[t], '|'); else if (t === ht && i !== he - 1) { if (i !== t * 2 + 3) m[i] = -1; uh = true; l += ch(g.nc[t], '_') } else { if (uh && i < he) m[i] = -1; l += ch(g.nc[t], '/') } }
            if (ok()) us('PAD')
          }
          const vis = l.replace(/\x1b\[[\d;]*m/g, '').length
          return { s: l + ' '.repeat(Math.max(0, g.w - vis)), commit }
        },
        pad() { if (g.st !== 'COMMIT' && g.st !== 'PAD') return this.next().s; if (g.st === 'PAD') { let l = ''; g.nc.forEach(c => (l += ch(c, '|') + ' ')); return l + ' '.repeat(Math.max(0, g.w - g.nc.length * 2)) } let l = ''; g.cols.forEach(c => { l += ch(c, '|'); l += c.c === g.c && g.ps.length > 2 ? ' '.repeat((g.ps.length - 2) * 2) : ' ' }); g.prev = 'PAD'; return l + ' '.repeat(Math.max(0, g.w - l.replace(/\x1b\[[\d;]*m/g, '').length)) },
        done() { return g.st === 'PAD' },
      }
    }
    function decor(R, io) {
      const m = new Map(), add = (id, s) => { id = peel(R, id); if (!m.has(id)) m.set(id, []); m.get(id).push(s) }, h = headId(R), b = branch(R)
      if (h) add(h, ['1;36', b ? `HEAD -> ` : 'HEAD', b])
      for (const r of [...R.refs.keys()].sort(cmp).reverse()) { if (b && r === 'refs/heads/' + b) continue; if (r === 'refs/stash') { add(R.refs.get(r), ['1;35', 'refs/stash']); continue } add(R.refs.get(r), r.startsWith('refs/tags/') ? ['1;33', 'tag: ' + r.slice(10)] : r.startsWith('refs/remotes/') ? ['1;31', r.slice(13)] : ['1;32', r.slice(11)]) }
      return id => { const l = m.get(id); return l ? l.map(x => (x[2] ? sh.col(io, '1;36', x[1]) + sh.col(io, '1;32', x[2]) : sh.col(io, x[0], x[1]))).join(sh.col(io, '33', ', ')) : '' }
    }
    function pretty(f, R, id, dec, io, date) {
      const c = obj(R, id); let col = ''
      const s = f.replace(/%(C\([^)]*\)|C(?:red|green|blue|yellow|reset|cyan|magenta)|[ac][nedrtiIs]|[hHtTpPsbBdDnx%gG](?:[dsD]|\d\d)?)/g, (m, k) => {
        if (k[0] === 'C') { if (!(sh.color && io.tty)) return ''; const n = k.replace(/^C\(?|\)$/g, '').replace('auto,', '').replace('bold ', '1;').replace(/\w+$/, x => ({ red: 31, green: 32, yellow: 33, blue: 34, magenta: 35, cyan: 36, reset: 0, auto: 0 })[x] ?? 0); col = n; return `\x1b[${n}m` }
        const A = k[0] === 'a'; if (/^[ac][nedrtiIs]$/.test(k)) { const n = A ? c.an : c.cn, e = A ? c.ae : c.ce, t = A ? c.at : c.ct; return { n, e, d: date === 'short' ? iso(t, 'short') : date === 'iso' ? iso(t) : date === 'relative' ? ago(t) : fdate(t), r: ago(t), t, i: iso(t), I: iso(t, 'strict'), s: iso(t, 'short') }[k[1]] }
        return { h: T7(id), H: id, t: T7(c.tree), T: c.tree, p: c.p.map(T7).join(' '), P: c.p.join(' '), s: subj(c), b: c.msg.split('\n').slice(2).join('\n'), B: c.msg, d: dec(id) ? ` (${dec(id)})` : '', D: dec(id), n: '\n', '%': '%' }[k] ?? m
      })
      return s + (col && col !== '0' ? '\x1b[0m' : '')
    }
    function commitText(R, id, o, dec, io) { // → qatorlar
      const c = obj(R, id), d = dec(id), dd = d ? sh.col(io, '33', ' (') + d + sh.col(io, '33', ')') : ''
      if (o.fmt !== undefined) return pretty(o.fmt, R, id, dec, io, o.date).split('\n')
      if (o.oneline) return [sh.col(io, '33', o.full ? id : T7(id)) + dd + ' ' + subj(c)]
      const l = [sh.col(io, '33', 'commit ' + id) + dd]; if (c.p.length > 1) l.push('Merge: ' + c.p.map(T7).join(' '))
      l.push(`Author: ${c.an} <${c.ae}>`); if (o.fuller) { l[l.length - 1] = `Author:     ${c.an} <${c.ae}>`; l.push(`AuthorDate: ${fdate(c.at)}`, `Commit:     ${c.cn} <${c.ce}>`, `CommitDate: ${fdate(c.ct)}`) } else l.push(`Date:   ${o.date === 'short' ? iso(c.at, 'short') : o.date === 'iso' ? iso(c.at) : o.date === 'relative' ? ago(c.at) : fdate(c.at)}`)
      return [...l, '', ...c.msg.replace(/\n$/, '').split('\n').map(x => (x ? '    ' + x : '    ').replace(/^ {4}$/, '    '))].map(x => (x === '    ' ? '    ' : x))
    }
    function commitDiff(R, id, io, o, sel) { const c = obj(R, id); if (c.p.length > 1 && !o.m) return ''; let ds = renames(R, diffM(cTree(R, c.p[0]), cTree(R, id))); if (sel) ds = ds.filter(d => sel(d.p)); return ds.length ? difOut(R, ds, io, o) : '' }
    function difOut(R, ds, io, o) { if (o.stat) return stat(R, ds, io, o.txt) + (o.summary ? modeSum(ds) : ''); if (o.nameOnly) return ds.map(d => d.p + '\n').join(''); if (o.nameStatus) return ds.map(d => (d.from ? `R${String(d.s).padStart(3, '0')}\t${d.from}\t${d.p}` : `${d.x}\t${d.p}`) + '\n').join(''); if (o.numstat) return ds.map(d => numstat(R, d, o.txt).join('\t') + '\t' + d.p + '\n').join(''); if (o.shortstat) return stat(R, ds, io, o.txt, 'only'); return ds.map(d => patch(R, d, io, o)).join('') }
    function range(R, args) { const inc = [], exc = [], sym = []; for (const a of args) { let m; if ((m = /^(.*?)\.\.\.(.*)$/.exec(a))) { const x = crev(R, m[1] || 'HEAD'), y = crev(R, m[2] || 'HEAD'); inc.push(x, y); exc.push(...mbase(R, x, y)); sym.push(x, y) } else if ((m = /^(.*?)\.\.(.*)$/.exec(a))) { exc.push(crev(R, m[1] || 'HEAD')); inc.push(crev(R, m[2] || 'HEAD')) } else if (a[0] === '^') exc.push(crev(R, a.slice(1))); else inc.push(crev(R, a)) } return { inc, exc, sym } }
    // argumentlarni revision va yo‘llarga ajratish
    function splitRP(R, a) { const i = a.indexOf('--'); if (i >= 0) return [a.slice(0, i), a.slice(i + 1)]; const rv = [], ps = []; for (const x of a) { if (!ps.length && (/\.\./.test(x) && !/^\.\.\/?/.test(x) || crev(R, x.replace(/^\^/, ''), true))) rv.push(x); else { if (!sh.get(x) && !/[*?[]/.test(x) && !R.ix.has(relTo(R, x))) die(`ambiguous argument '${x}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`); ps.push(x) } } return [rv, ps] }
    const DL = { stat: 'stat', 'name-only': 'nameOnly', 'name-status': 'nameStatus', numstat: 'numstat', shortstat: 'shortstat', summary: 'summary', patch: 'p', 'no-patch': 's', unified: 'U:' }

    /* ================= buyruqlar ================= */
    const cmd = {}
    git.cmds = cmd
    cmd.init = (a, io) => {
      const [o, r] = getopt('git init', a, 'b:q', { bare: 'bare', 'initial-branch': 'b:', quiet: 'q' }, 129); const d = sh.abs(r[0] || '.'); if (r[0]) sh.mkdirp(d)
      const n = sh.get(d); if (!n) die(`cannot mkdir ${r[0]}`); if (o.bare) { const B = new Repo(d); B.bare = true; n.repo = B; n.c.set('HEAD', sh.mkF(`ref: ${B.head.ref}\n`)); for (const k of ['objects', 'refs', 'hooks']) n.c.set(k, sh.mkD()); if (!o.q) io.out(`Initialized empty Git repository in ${d}/\n`); return }
      const ex = n.c.get('.git')
      if (ex && ex.repo) { io.out(`Reinitialized existing Git repository in ${d}/.git/\n`); return }
      const R = new Repo(d); if (o.b) R.head = { ref: 'refs/heads/' + o.b }
      R.cfg = { 'core.repositoryformatversion': '0', 'core.filemode': 'true', 'core.bare': 'false', 'core.logallrefupdates': 'true' }
      const g = sh.mkD(); g.repo = R; n.c.set('.git', g); const hk = sh.mkD(); g.c.set('hooks', hk); hk.c.set('pre-commit.sample', sh.mkF('#!/bin/sh\n# Namuna. Ishga tushishi uchun nomidan .sample ni olib tashlang.\n', 0o755)); sync(R)
      if (!o.q) io.out(`Initialized empty Git repository in ${d === '/' ? '' : d}/.git/\n`)
    }
    cmd.config = (a, io) => {
      const [o, r] = getopt('git config', a, 'l', { global: 'global', local: 'local', system: 'sys', list: 'l', unset: 'unset', get: 'get', add: 'add', 'show-origin': 'so' }, 129)
      if (r[0] === 'list') { o.l = 1; r.shift() } else if (r[0] === 'get' || r[0] === 'set') r.shift(); else if (r[0] === 'unset') { o.unset = 1; r.shift() }
      const R = find(), tgt = o.global ? git.cfg : R ? R.cfg : null
      if (o.l) { const p = c => Object.entries(c).map(([k, v]) => `${k}=${v}\n`).join(''); io.out((o.local ? '' : p(git.cfg)) + (R && !o.global ? p(R.cfg) : '')); return }
      if (!r.length) fail('usage: git config [<options>]', 129); const k = lc(r[0]); if (!k.includes('.')) fail(`error: key does not contain a section: ${r[0]}`, 1)
      if (o.unset) { if (!tgt || tgt[k] === undefined) return 5; delete tgt[k] } else if (r.length === 1) { const v = o.global ? git.cfg[k] : getCfg(R, k); if (v === undefined) return 1; io.out(v + '\n'); return } else { if (!tgt) die('not in a git directory'); tgt[k] = r.slice(1).join(' ') }
      if (o.global) sh.put(sh.vars.HOME + '/.gitconfig', ini(git.cfg)); else if (R) sync(R)
    }
    cmd.status = (a, io) => {
      const [o] = getopt('git status', a.map(x => (/^-u(all|no|normal)?$|^--untracked-files/.test(x) ? '--uf=' + (/(all|no|normal)$/.exec(x) || ['all'])[0] : x)), 'sbv', { uf: 'uf:', short: 's', branch: 'b', porcelain: 'pp?', ignored: 'ignored', long: 'long' }, 129), R = need()
      if (!o.s && !o.pp) { io.out(longStatus(R, io, o).t); return }
      const s = state(R); if (o.uf === 'all') s.nt = s.all; if (o.uf === 'no') s.nt = []; const c = (k, x) => sh.col(io, k, x)
      if (o.b) { const b = branch(R), u = b && upOf(R, b), h = headId(R); let l = '## ' + (h ? '' : 'No commits yet on ') + (b ? c('32', b) : 'HEAD (no branch)'); if (u && !R.refs.has(u.track)) l += '...' + c('31', u.name) + ' [' + c('31', 'gone') + ']'; else if (u && h) { const x = count(R, R.refs.get(u.track), h), y = count(R, h, R.refs.get(u.track)); l += '...' + c('31', u.name) + (x || y ? ` [${[x && `ahead ${x}`, y && `behind ${y}`].filter(Boolean).join(', ')}]` : '') } io.out(l + '\n') }
      const m = new Map(); for (const d of s.st) m.set(d.p, [d.x, ' ', d.from]); for (const d of s.un) { const e = m.get(d.p) || [' ', ' ']; e[1] = d.x; m.set(d.p, e) } for (const p of s.um) { const k = UMK(R.um.get(p))[1]; m.set(p, [k[0], k[1], null, 1]) }
      const dp = p => (o.pp ? p : disp(R, p))
      for (const [p, e] of [...m].sort((x, y) => cmp(x[0], y[0]))) io.out((e[3] ? c('31', e[0] + e[1]) : c('32', e[0]) + c('31', e[1])) + ' ' + (e[2] ? dp(e[2]) + ' -> ' : '') + dp(p) + '\n')
      s.nt.forEach(p => io.out(c('31', '??') + ' ' + dp(p) + '\n')); if (o.ignored) s.ig.forEach(p => io.out('!! ' + dp(p) + '\n'))
    }
    cmd.add = (a, io) => {
      const [o, r] = getopt('git add', a, 'AuvfpnN', { all: 'A', update: 'u', force: 'f', verbose: 'v', patch: 'p', 'dry-run': 'n', renormalize: 'x' }, 129), R = need()
      if (o.p) fail('git add -p: bu terminalda interaktiv tanlash yo‘q — butun faylni qo‘shing')
      if (!r.length && !o.A && !o.u) { io.err('Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?\nhint: Disable this message with "git config advice.addEmptyPathspec false"\n'); return }
      const s = state(R), sel = r.length ? spec(R, r) : () => true, ig = ignorer(R, s.W)
      const all = [...s.W.keys()], bad = []
      if (r.length) for (const q of sel.list) { const inIx = [...R.ix.keys(), ...R.um.keys()].some(p => sel.hit(q, p)), inW = all.filter(p => sel.hit(q, p)); if (!inIx && !inW.length) { const n = q.re ? null : sh.get(q.x); if (n && n.t === 'd') continue; die(`pathspec '${q.x}' did not match any files`) } if (!o.f && !q.re && q.r !== '' && !q.all && !inIx && inW.length && inW.every(p => ig(p))) bad.push(q.r) }
      for (const p of [...R.ix.keys(), ...R.um.keys()]) { if (!sel(p)) continue; const n = s.W.get(p); if (n) { const e = { h: blob(R, wtext(n)), m: wmode(n) }, was = R.ix.get(p); if (!was || was.h !== e.h || was.m !== e.m) { if (o.v) io.out(`add '${p}'\n`); if (!o.n) R.ix.set(p, e) } R.um.delete(p) } else { if (o.v) io.out(`remove '${p}'\n`); if (!o.n) { R.ix.delete(p); R.um.delete(p) } } }
      if (!o.u) for (const p of all) { if (R.ix.has(p) || !sel(p)) continue; const n = s.W.get(p); if (n.nested || (!o.f && ig(p))) continue; if (o.v || o.n) io.out(`add '${p}'\n`); if (!o.n) R.ix.set(p, { h: blob(R, wtext(n)), m: wmode(n) }) }
      if (bad.length) fail(`The following paths are ignored by one of your .gitignore files:\n${bad.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Disable this message with "git config advice.addIgnoredFile false"`)
    }
    cmd.stage = cmd.add
    cmd.rm = (a, io) => { const [o, r] = getopt('git rm', a, 'rfqn', { cached: 'cached', force: 'f', quiet: 'q' }, 129), R = need(); if (!r.length) die('No pathspec was given. Which files should I remove?', 128); const sel = spec(R, r), hit = [...R.ix.keys(), ...R.um.keys()].filter(sel).sort(cmp); for (const q of sel.list) if (!hit.some(p => sel.hit(q, p))) die(`pathspec '${q.x}' did not match any files`); if (!o.r) for (const q of sel.list) if (!q.re && !R.ix.has(q.r) && !R.um.has(q.r)) die(`not removing '${q.x}' recursively without -r`); const s = state(R), un = new Set(s.un.filter(d => d.x === 'M').map(d => d.p)), sg = new Set(s.st.map(d => d.p)); if (!o.f && !o.cached) { const x = hit.filter(p => un.has(p) || sg.has(p)); if (x.length) { const lm = x.filter(p => un.has(p) && !sg.has(p)); fail(`error: the following file${x.length > 1 ? 's have' : ' has'} ${lm.length ? 'local modifications' : 'changes staged in the index'}:\n${x.map(p => '    ' + p + '\n').join('')}(use --cached to keep the file, or -f to force removal)`) } } for (const p of hit) { R.ix.delete(p); R.um.delete(p); if (!o.cached) rmW(R, p); if (!o.q) io.out(`rm '${p}'\n`) } }
    cmd.mv = (a, io) => { const [, r] = getopt('git mv', a, 'fv', {}, 129), R = need(), to = r.pop(); for (const f of r) { const p = relTo(R, f), n = sh.get(f); if (!n) die(`bad source, source=${f}, destination=${to}`); const tn = sh.get(to), dst = tn && tn.t === 'd' ? to.replace(/\/$/, '') + '/' + sh.base(f) : to, q = relTo(R, dst), hits = [...R.ix.keys()].filter(x => x === p || x.startsWith(p + '/')); if (!hits.length) die(`not under version control, source=${f}, destination=${dst}`); if (sh.get(dst)) die(`destination exists, source=${f}, destination=${dst}`); if (!sh.get(sh.dirname(dst))) die(`renaming '${f}' failed: No such file or directory`); for (const h of hits) { R.ix.set(q + h.slice(p.length), R.ix.get(h)); R.ix.delete(h) } sh.call(['mv', f, dst], io) } }
    cmd.commit = (a, io) => {
      a = a.flatMap(x => (/^-am$/.test(x) ? ['-a', '-m'] : [x]))
      const [o, r] = getopt('git commit', a, 'm:aqnvC:F:s', { message: 'm:', all: 'a', amend: 'amend', 'no-edit': 'noedit', 'allow-empty': 'empty', 'allow-empty-message': 'em', 'no-verify': 'n', quiet: 'q', fixup: 'fixup:', author: 'author:', file: 'F:', signoff: 's', date: 'date:' }, 129), R = need(), h = headId(R)
      if (R.op && R.op.k === 'merge' && o.amend) die('You are in the middle of a merge -- cannot amend.')
      ident(R)
      if (o.amend && !h) die('You have nothing to amend.')
      if (o.a) cmd.add(['-u'], io)
      if (r.length) { const sel = spec(R, r); for (const q of sel.list) if (![...R.ix.keys()].some(p => sel.hit(q, p))) fail(`error: pathspec '${q.x}' did not match any file(s) known to git`); cmd.add(r, io) }
      if (R.um.size) { io.err(`error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`); io.out([...R.um.keys()].map(p => `U\t${p}\n`).join('')); return 128 }
      const old = o.amend ? obj(R, h) : null, tr = tree(R, R.ix), pt = old ? (old.p[0] ? obj(R, old.p[0]).tree : null) : h ? obj(R, h).tree : null
      const merging = R.op && R.op.k === 'merge'
      if (!o.empty && !merging && (pt ? tr === pt : !R.ix.size) && !(old && old.p.length > 1)) { if (o.amend) { io.err('You asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with "git reset HEAD^".\n'); return 1 } io.out(longStatus(R, io, { commit: true }).t); return 1 }
      if (!o.n) { const x = hook(R, 'pre-commit', io); if (x) return 1 }
      let msg = o.m$ ? o.m$.join('\n\n') : o.F ? sh.readFile('git', o.F) : o.fixup ? 'fixup! ' + subj(obj(R, crev(R, o.fixup))) : o.C ? obj(R, crev(R, o.C)).msg : old ? old.msg : merging || (R.op && R.op.msg) ? (o.noedit && R.op.raw) || R.op.msg : null
      if (msg === null) { if (sh.hooks.commitMsg) { return sh.hooks.commitMsg(m => finish(m, sh.lastIo || io), longStatus(R, io).t) } fail("hint: Muharrir ochilmaydi — xabarni -m bilan bering: git commit -m \"...\"\nerror: there was a problem with the editor 'vi'.\nPlease supply the message using either -m or -F option.") }
      return finish(msg, io)
      function finish(msg, io) {
        if (!msg.trim() && !o.em) { io.err('Aborting commit due to empty commit message.\n'); return 1 }
        if (sh.get(R.work + '/.git/hooks/commit-msg')) { const f = R.work + '/.git/COMMIT_EDITMSG'; sh.put(f, msg + '\n'); if (hook(R, 'commit-msg', io, ['.git/COMMIT_EDITMSG'])) return 1; msg = sh.get(f).s }
        const au = o.author && /^(.*) <(.*)>$/.exec(o.author)
        const ps = old ? old.p : merging ? [h, R.op.id] : h ? [h] : [], pick = R.op && R.op.k === 'cherry-pick' ? obj(R, R.op.id) : null
        const id = mk(R, tr, ps, msg, old ? { an: old.an, ae: old.ae, at: old.at } : au ? { an: au[1], ae: au[2] } : pick ? { an: pick.an, ae: pick.ae, at: pick.at } : {})
        const kind = old ? 'commit (amend)' : merging ? 'commit (merge)' : R.op && R.op.k === 'cherry-pick' ? 'commit (cherry-pick)' : h ? 'commit' : 'commit (initial)'
        moveHead(R, id, `${kind}: ${subj(obj(R, id))}`); if (R.op && R.op.k !== 'rebase') R.op = null
        if (!o.q) summary(R, id, pt ? flat(R, pt) : new Map(), io, old || pick ? ` Date: ${fdate(obj(R, id).at)}\n` : au ? ` Author: ${au[1]} <${au[2]}>\n` : '', !h)
        hook(R, 'post-commit', io); return 0
      }
    }
    cmd.diff = (a, io) => {
      const [o, r0] = getopt('git diff', a, 'pU:swbM', { ...DL, staged: 'c', cached: 'c', quiet: 'q', 'exit-code': 'ec', 'word-diff': 'wd?', check: 'check', color: 'color?', 'merge-base': 'mb' }, 129), R = need(), [rv, ps] = splitRP(R, a.includes('--') ? [...r0.filter((x, i) => i < r0.length - a.slice(a.indexOf('--') + 1).length), '--', ...a.slice(a.indexOf('--') + 1)] : r0), sel = spec(R, ps); let ds
      const W = wt(R), wm = () => { const m = new Map(); for (const p of R.ix.keys()) { const n = W.get(p); if (n && !n.nested) m.set(p, { h: whash(n), m: wmode(n), s: wtext(n) }) } return m }
      const tx = e => (e.s !== undefined ? e.s : text(R, e.h))
      if (o.c) ds = diffM(cTree(R, rv[0] ? crev(R, rv[0]) : headId(R)), R.ix); else if (!rv.length) { ds = diffM(R.ix, wm()); if (R.um.size) { for (const p of [...R.um.keys()].sort(cmp)) if (sel(p)) io.out(cdiff(R, p, W.get(p), io)) } } else if (rv.length === 1) { const m = /^(.*?)(\.{2,3})(.*)$/.exec(rv[0]); if (m) { let x = crev(R, m[1] || 'HEAD'); const y = crev(R, m[3] || 'HEAD'); if (m[2] === '...') x = mbase(R, x, y)[0]; ds = diffM(cTree(R, x), cTree(R, y)) } else ds = diffM(cTree(R, crev(R, rv[0])), wm()) } else ds = diffM(cTree(R, crev(R, rv[0])), cTree(R, crev(R, rv[1])))
      ds = renames(R, ds.filter(d => sel(d.p) && !R.um.has(d.p)), tx); if (o.U !== undefined) o.ctx = +o.U
      if (!o.q) io.out(difOut(R, ds, io, { ...o, txt: tx })); return (o.q || o.ec) && ds.length ? 1 : 0
    }
    function cdiff(R, p, n, io) { // birlashtirilgan (combined) diff
      const u = R.um.get(p); if (!u[2] || !u[3] || !n) return `* Unmerged path ${p}\n`
      const c = (k, s) => sh.col(io, k, s), O = sp(text(R, u[2].h)), T = sp(text(R, u[3].h)), W = sp(wtext(n)), so = lib.script(O, W), st = lib.script(T, W)
      const mark = s => { const add = [], del = []; let i = 0; for (const [t, l] of s) { if (t === '-') (del[i] ||= []).push(l); else { add[i] = t === '+'; i++ } } return { add, del } }, A = mark(so), B = mark(st), rows = []
      for (let i = 0; i <= W.length; i++) { const da = A.del[i] || [], db = B.del[i] || []; const both = da.filter(l => db.includes(l)); da.forEach(l => rows.push([both.includes(l) ? '--' : '- ', l, i])); db.filter(l => !both.includes(l)).forEach(l => rows.push([' -', l, i])); if (i < W.length) rows.push([(A.add[i] ? '+' : ' ') + (B.add[i] ? '+' : ' '), W[i], i]) }
      const ch = rows.map((r, i) => (r[0] !== '  ' ? i : -1)).filter(i => i >= 0); if (!ch.length) return ''
      const f = Math.max(0, ch[0] - 3), t = Math.min(rows.length, ch[ch.length - 1] + 4), z = rows.slice(f, t), cnt = k => z.filter(k).length, off = k => rows.slice(0, f).filter(k).length + 1
      const inO = r => r[0][0] !== '+' && r[0] !== ' -', inT = r => r[0][1] !== '+' && r[0] !== '- ', inW = r => !r[0].includes('-')
      return c('1', `diff --cc ${p}`) + '\n' + c('1', `index ${T7(u[2].h)},${T7(u[3].h)}..${Z7}`) + '\n' + c('1', `--- a/${p}`) + '\n' + c('1', `+++ b/${p}`) + '\n' + c('36', `@@@ -${off(inO)},${cnt(inO)} -${off(inT)},${cnt(inT)} +${off(inW)},${cnt(inW)} @@@`) + '\n' + z.map(r => (r[0].includes('+') ? c('32', r[0] + r[1].replace(/\n$/, '')) : r[0].includes('-') ? c('31', r[0] + r[1].replace(/\n$/, '')) : '  ' + r[1].replace(/\n$/, '')) + '\n').join('')
    }
    cmd.log = (a, io) => {
      a = a.flatMap(x => (/^-\d+$/.test(x) ? ['-n', x.slice(1)] : [x]))
      const dd = a.indexOf('--'), tail = dd >= 0 ? a.slice(dd + 1) : null; if (dd >= 0) a = a.slice(0, dd)
      const [o, r] = getopt('git log', a, 'n:pS:G:L:iswM', { ...DL, oneline: 'oneline', graph: 'graph', all: 'all', branches: 'all', decorate: 'dec?', 'no-decorate': 'nodec', 'max-count': 'n:', author: 'author:', grep: 'grep:', pretty: 'fmt0:', format: 'fmt1:', reverse: 'rev', 'first-parent': 'first', merges: 'merges', 'no-merges': 'nomerges', date: 'date:', follow: 'follow', since: 'since:', after: 'since:', until: 'until:', 'abbrev-commit': 'abb', color: 'color?', 'topo-order': 'topo', 'date-order': 'do', cc: 'm', 'left-right': 'lr', remotes: 'rem', tags: 'tg' }, 129), R = need()
      const [rv, ps] = tail ? [r, tail] : splitRP(R, r)
      if (!headId(R) && !rv.length && !o.all) die(`your current branch '${branch(R)}' does not have any commits yet`)
      const g = range(R, rv); let st = g.inc; if (o.all) st = [...[...R.refs.keys()].sort(cmp).filter(x => x !== 'refs/stash').map(k => peel(R, R.refs.get(k))), headId(R), ...st].filter(Boolean); if (!st.length && !g.exc.length) st = [headId(R)]; else if (!st.length) st = [headId(R)]
      let l = walk(R, st, g.exc, o.graph || o.topo, o.first)
      const sel = ps.length ? spec(R, ps) : null, f0 = o.fmt1 !== undefined ? 'tformat:' + o.fmt1 : o.fmt0, F = {}
      if (f0 !== undefined) { if (f0 === 'oneline') { F.oneline = 1; F.full = 1 } else if (f0 === 'fuller') F.fuller = 1; else if (!/^(medium|short|full)$/.test(f0)) { F.fmt = f0.replace(/^t?format:/, ''); F.sep = /^format:/.test(f0) } } if (o.oneline) F.oneline = 1; F.date = o.date
      let follow = o.follow && ps.length === 1 ? relTo(R, ps[0]) : null
      const keep = h => {
        const c = obj(R, h)
        if (o.author && !new RegExp(o.author, 'i').test(`${c.an} <${c.ae}>`)) return false; if (o.grep && !new RegExp(o.grep, o.i ? 'i' : '').test(c.msg)) return false; if (o.merges && c.p.length < 2) return false; if (o.nomerges && c.p.length > 1) return false
        if (o.since || o.until) { const z = s => { const m = /^(\d+)\.?\s*(minute|hour|day|week)s?\.?\s*ago$/.exec(s); return m ? sh.clock - m[1] * { minute: 60, hour: 3600, day: 86400, week: 604800 }[m[2]] : Date.parse(s) / 1000 - 18000 }; if (o.since && c.ct < z(o.since)) return false; if (o.until && c.ct > z(o.until)) return false }
        if (o.S !== undefined) { const n = s => s.split(o.S).length; if (c.p.length > 1 || !diffM(cTree(R, c.p[0]), cTree(R, h)).some(d => n(d.a ? text(R, d.a.h) : '') !== n(d.b ? text(R, d.b.h) : ''))) return false }
        if (follow) { const d = renames(R, diffM(cTree(R, c.p[0]), cTree(R, h))).find(x => x.p === follow); if (!d) return false; if (d.from) follow = d.from; return true }
        if (sel) { if (c.p.length > 1) return c.p.every(p => diffM(cTree(R, p), cTree(R, h)).some(d => sel(d.p))); return diffM(cTree(R, c.p[0]), cTree(R, h)).some(d => sel(d.p) || (d.from && sel(d.from))) } return true
      }
      l = l.filter(keep); const kept = new Set(l), exS = ancestors(R, g.exc); if (o.n !== undefined) l = l.slice(0, +o.n); if (o.rev) l.reverse()
      const showDec = o.nodec || o.dec === 'no' ? false : o.dec || io.tty || (F.fmt && /%d|%D/.test(F.fmt)), dec = showDec ? decor(R, io) : () => ''
      const body = h => (o.p || o.stat || o.nameOnly || o.nameStatus || o.numstat || o.shortstat ? commitDiff(R, h, io, o, sel) : '')
      if (!o.graph) { let pb = ''; l.forEach((h, i) => { const t = commitText(R, h, F, dec, io).join('\n'), b = body(h), one = F.oneline || F.fmt !== undefined; if (F.fmt === '' && !F.sep) { io.out(b); return } io.out((i && (!one || (F.sep && pb)) ? '\n' : '') + t + (F.sep && i === l.length - 1 && !b ? '' : '\n') + (b ? (one ? (F.fmt !== undefined && !F.sep ? '\n' : '') : '\n') + b : '')); pb = b }); return }
      const gr = graph(io); let k = 0
      // tashlab ketilgan commit’lar bo‘lsa — ota sifatida eng yaqin ko‘rsatiladigan ajdod
      const near = (h, seen) => { if (kept.has(h)) return [h]; if (seen.has(h) || !obj(R, h)) return []; seen.add(h); return obj(R, h).p.flatMap(p => near(p, seen)) }
      const out = []
      for (const h of l) {
        const pa = o.first ? obj(R, h).p.slice(0, 1) : obj(R, h).p, ps2 = sel ? [...new Set(pa.flatMap(p => near(p, new Set())))] : pa.filter(p => (o.author || o.grep ? kept.has(p) : !exS.has(p)))
        gr.update(h, ps2); const T = commitText(R, h, F, dec, io), b = body(h)
        if (k++ && !F.oneline && F.fmt === undefined) out.push(gr.pad())
        let first = true; for (;;) { const x = gr.next(); if (x.commit) { out.push(x.s + T[0]); break } out.push(x.s); if (!first) continue; first = false }
        const rest = T.slice(1); if (b) rest.push(...(F.oneline ? [] : ['']), ...b.replace(/\n$/, '').split('\n'))
        for (const t of rest) out.push((gr.done() ? gr.pad() : gr.next().s) + t)
        while (!gr.done()) out.push(gr.next().s)
      }
      io.out(out.map(x => x.replace(/[ ]+$/, m => (sh.color && io.tty ? '' : m)) + '\n').join(''))
    }
    cmd.show = (a, io) => {
      const [o, r] = getopt('git show', a, 'psqU:', { ...DL, oneline: 'oneline', pretty: 'fmt0:', format: 'fmt1:' }, 129), R = need()
      for (const x of r.length ? r : ['HEAD']) {
        const c = x.indexOf(':'); if (c >= 0) { const t = cTree(R, x.slice(0, c) ? crev(R, x.slice(0, c)) : null), p = x.slice(c + 1).replace(/^\.\//, ''), e = (c === 0 ? R.ix : t).get(p); if (!e) die(`path '${p}' does not exist in '${x.slice(0, c)}'`); io.out(text(R, e.h)); continue }
        let h = rev(R, x); const ob = obj(R, h); if (ob.type === 'tag') { io.out(`tag ${ob.tag}\nTagger: ${ob.tn} <${ob.te}>\nDate:   ${fdate(ob.tt)}\n\n${ob.msg}\n`); h = ob.obj } else if (ob.type === 'blob') { io.out(ob.s); continue } else if (ob.type === 'tree') { io.out(`tree ${x}\n\n` + ob.e.map(e => e[0] + (e[1] === '40000' ? '/' : '') + '\n').join('')); continue }
        const F = { oneline: o.oneline, fmt: o.fmt1 !== undefined ? o.fmt1 : o.fmt0 !== undefined ? o.fmt0.replace(/^t?format:/, '') : undefined }, b = o.s || o.q ? '' : commitDiff(R, h, io, { p: 1, ...o }); io.out(F.fmt === '' ? b : commitText(R, h, F, io.tty ? decor(R, io) : () => '', io).join('\n') + '\n' + (b ? (o.oneline || /^format:/.test(o.fmt0 || '') ? '' : '\n') + b : ''))
      }
    }
    cmd.shortlog = (a, io) => { const [o, r] = getopt('git shortlog', a, 'sne', { summary: 's', numbered: 'n', email: 'e' }, 129), R = need(), m = new Map(); walk(R, [crev(R, r[0] || 'HEAD')], []).reverse().forEach(h => { const c = obj(R, h), k = c.an + (o.e ? ` <${c.ae}>` : ''); if (!m.has(k)) m.set(k, []); m.get(k).push(subj(c)) }); for (const [k, l] of [...m].sort((x, y) => (o.n ? y[1].length - x[1].length : 0) || cmp(x[0], y[0]))) io.out(o.s ? `${String(l.length).padStart(6)}\t${k}\n` : `${k} (${l.length}):\n${l.map(s => '      ' + s + '\n').join('')}\n`) }
    cmd.reflog = (a, io) => { if (a[0] === 'show') a.shift(); const R = need(), n = a.find(x => x[0] !== '-') || 'HEAD', L = R.logs.get(n === 'HEAD' ? n : refOf(R, n)) || [], k = a.includes('-n') ? +a[a.indexOf('-n') + 1] : /^-\d+$/.test(a[0] || '') ? -a[0] : Infinity; const dec = io.tty ? decor(R, io) : () => ''; L.slice().reverse().slice(0, k).forEach((l, i) => io.out(`${sh.col(io, '33', T7(l.n))}${dec(l.n) ? ` (${dec(l.n)})` : ''} ${n}@{${i}}: ${l.msg}\n`)) }

    /* ---------- branch / switch / checkout ---------- */
    const badName = n => /^-|[\s~^:?*[\\]|\.\.|\.lock$|\/$|^\/|\/\/|@\{|\.$|^\./.test(n)
    const setUp = (R, b, up) => { const i = up.indexOf('/'), rm = up.slice(0, i); if (R.cfg[`remote.${rm}.url`] !== undefined) { R.cfg[`branch.${b}.remote`] = rm; R.cfg[`branch.${b}.merge`] = 'refs/heads/' + up.slice(i + 1) } else { R.cfg[`branch.${b}.remote`] = '.'; R.cfg[`branch.${b}.merge`] = 'refs/heads/' + up } }
    cmd.branch = (a, io) => {
      const [o, r] = getopt('git branch', a, 'arvdDmMfu:tl', { all: 'a', remotes: 'r', delete: 'd', force: 'f', move: 'm', 'show-current': 'cur', 'set-upstream-to': 'u:', merged: 'merged?', 'no-merged': 'nomerged?', 'unset-upstream': 'unset', list: 'l', contains: 'cont:', sort: 'sort:' }, 129), R = need(), h = headId(R), b = branch(R)
      if (o.cur) { if (b) io.out(b + '\n'); return }
      if (o.u) { const t = refOf(R, o.u); if (!t) fail(`error: the requested upstream branch '${o.u}' does not exist\nhint: \nhint: If you are planning on basing your work on an upstream\nhint: branch that already exists at the remote, you may need to\nhint: run "git fetch" to retrieve it.\nhint: \nhint: If you are planning to push out a new local branch that\nhint: will track its remote counterpart, you may want to use\nhint: "git push -u" to set the upstream config as you push.\nhint: Disable this message with "git config advice.setUpstreamFailure false"`); setUp(R, r[0] || b, o.u); io.out(`branch '${r[0] || b}' set up to track '${o.u}'.\n`); return }
      if (o.unset) { delete R.cfg[`branch.${b}.remote`]; delete R.cfg[`branch.${b}.merge`]; return }
      if (o.d || o.D) { let st = 0; for (const n of r) { if (o.r) { const k = 'refs/remotes/' + n; if (!R.refs.has(k)) { io.err(`error: remote-tracking branch '${n}' not found.\n`); st = 1; continue } io.out(`Deleted remote-tracking branch ${n} (was ${T7(R.refs.get(k))}).\n`); R.refs.delete(k); continue } const k = 'refs/heads/' + n, id = R.refs.get(k); if (!id) { io.err(`error: branch '${n}' not found\n`); st = 1; continue } if (n === b) { io.err(`error: cannot delete branch '${n}' used by worktree at '${R.work}'\n`); st = 1; continue } const u = upOf(R, n), ref = u && R.refs.has(u.track) ? R.refs.get(u.track) : h; if (!o.D && !o.f && !isAnc(R, id, ref)) { io.err(`error: the branch '${n}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${n}'\n`); st = 1; continue } if (!o.D && !o.f && !isAnc(R, id, h)) io.err(`warning: deleting branch '${n}' that has been merged to\n         '${u.track}', but not yet merged to HEAD\n`); setRef(R, k, null); delete R.cfg[`branch.${n}.remote`]; delete R.cfg[`branch.${n}.merge`]; io.out(`Deleted branch ${n} (was ${T7(id)}).\n`) } return st }
      if (o.m || o.M) { const [f, t] = r.length > 1 ? r : [b, r[0]], k = 'refs/heads/' + f; if (!R.refs.has(k) && f !== b) die(`no branch named '${f}'`); if (R.refs.has('refs/heads/' + t) && !o.M) die(`a branch named '${t}' already exists`); if (R.refs.has(k)) { R.refs.set('refs/heads/' + t, R.refs.get(k)); R.refs.delete(k); R.logs.set('refs/heads/' + t, R.logs.get(k) || []); R.logs.delete(k) } for (const x of ['remote', 'merge']) if (R.cfg[`branch.${f}.${x}`]) { R.cfg[`branch.${t}.${x}`] = R.cfg[`branch.${f}.${x}`]; delete R.cfg[`branch.${f}.${x}`] } if (R.head.ref === k) R.head = { ref: 'refs/heads/' + t }; return }
      if (r.length && !o.l) { const n = r[0]; if (badName(n)) die(`'${n}' is not a valid branch name`); if (R.refs.has('refs/heads/' + n) && !o.f) die(`a branch named '${n}' already exists`); const at = r[1] || 'HEAD'; if (!h && !r[1]) die(`not a valid object name: '${b}'`); const id = crev(R, at, true); if (!id) die(`not a valid object name: '${at}'`); setRef(R, 'refs/heads/' + n, id, 'branch: Created from ' + at); const rf = r[1] && refOf(R, r[1]); if (rf && rf.startsWith('refs/remotes/')) { setUp(R, n, r[1]); io.out(`branch '${n}' set up to track '${r[1]}'.\n`) } return }
      const list = []; if (!R.head.ref && !o.r) list.push(['*', `(HEAD detached at ${R.det || T7(h)})`, h, '32'])
      const mg = x => (o.merged && !isAnc(R, x, o.merged === true ? h : crev(R, o.merged))) || (o.nomerged && isAnc(R, x, o.nomerged === true ? h : crev(R, o.nomerged))) || (o.cont && !isAnc(R, crev(R, o.cont), x))
      for (const k of [...R.refs.keys()].sort(cmp)) { const id = R.refs.get(k); if (k.startsWith('refs/heads/') && !o.r) { if (!mg(id)) list.push([k === R.head.ref ? '*' : ' ', k.slice(11), id, k === R.head.ref ? '32' : null]) } else if (k.startsWith('refs/remotes/') && (o.a || o.r) && !mg(id)) list.push([' ', (o.r ? '' : 'remotes/') + k.slice(13), id, '31', k.endsWith('/HEAD') ? k.slice(13, -4) + b0(R, k) : null]) }
      const w = Math.max(0, ...list.map(x => x[1].length))
      for (const [m, n, id, c, to] of list) { let l = m + ' ' + (c ? sh.col(io, c, n) : n); if (to) l += ' -> ' + to; if (o.v && !to) { const u = upOf(R, n); let t = ''; if (u && m !== undefined && !n.startsWith('remotes/')) { const ti = R.refs.get(u.track), x = ti ? count(R, ti, id) : 0, y = ti ? count(R, id, ti) : 0, s = !ti ? 'gone' : [x && `ahead ${x}`, y && `behind ${y}`].filter(Boolean).join(', '); if (o.v > 1) t = `[${u.name}${s ? ': ' + s : ''}] `; else if (s) t = `[${s}] ` } l += ' '.repeat(w - n.length + 1) + T7(id) + ' ' + t + subj(obj(R, id)) } io.out(l + '\n') }
    }
    const b0 = (R, k) => { const id = R.refs.get(k), x = [...R.refs.keys()].find(z => z !== k && z.startsWith(k.slice(0, -4)) && R.refs.get(z) === id); return x ? x.slice(k.length - 4) : 'main' }
    const mtime = (R, io) => { const s = state(R); const m = new Map(); for (const d of [...s.st, ...s.un]) m.set(d.p, d.x === 'R' ? 'A' : d.x); return [...m].sort((x, y) => cmp(x[0], y[0])).map(([p, x]) => `${x}\t${p}\n`).join('') }
    function goTo(R, io, to, o) { // branch yoki commit’ga o‘tish
      const cur = headId(R), cb = branch(R), id = to.id
      if (R.op && R.op.k === 'merge' && R.um.size) fail(`error: you need to resolve your current index first\n${[...R.um.keys()].map(p => p + ': needs merge').join('\n')}`)
      if (cur && id !== cur || o.force) switchTree(R, cTree(R, id), 'checkout', o.force)
      const fromN = cb || cur, left = !cb && cur && id !== cur ? walk(R, [cur], [...R.refs.values()].map(x => peel(R, x)).concat(id)) : []
      if (to.ref) { R.head = { ref: to.ref }; R.det = null } else { R.head = { id }; R.det = to.name && refOf(R, to.name) && !refOf(R, to.name).startsWith('refs/heads/') ? to.name : T7(id); R.detId = id }
      logRef(R, 'HEAD', cur, id, `checkout: moving from ${fromN} to ${to.ref ? to.ref.slice(11) : to.name || id}`)
      const mv = cur ? mtime(R, io) : ''; if (mv && !o.q) io.out(mv)
      if (left.length) io.err(`Warning: you are leaving ${left.length} commit${left.length > 1 ? 's' : ''} behind, not connected to\nany of your branches:\n\n${left.slice(0, 4).map(h => `  ${T7(h)} ${subj(obj(R, h))}\n`).join('')}${left.length > 4 ? ` ... and ${left.length - 4} more.\n` : ''}\nIf you want to keep ${left.length > 1 ? 'them' : 'it'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${T7(cur)}\n\n`); else if (!cb && cur && cur !== id) io.err(`Previous HEAD position was ${T7(cur)} ${subj(obj(R, cur))}\n`)
      if (to.ref) { if (!o.q) io.err(to.created ? `Switched to a new branch '${to.ref.slice(11)}'\n` : to.ref.slice(11) === cb ? `Already on '${cb}'\n` : `Switched to branch '${to.ref.slice(11)}'\n`); if (!to.created || to.track) { const t = trackMsg(R, to.ref.slice(11)); if (t && !to.created) io.out(t) } } else if (o.det) io.err(`HEAD is now at ${T7(id)} ${subj(obj(R, id))}\n`); else io.err(`Note: switching to '${to.name}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nOr undo this operation with:\n\n  git switch -\n\nTurn off this advice by setting config variable advice.detachedHead to false\n\nHEAD is now at ${T7(id)} ${subj(obj(R, id))}\n`)
    }
    const prevB = R => { const l = (R.logs.get('HEAD') || []).slice().reverse().find(x => /^checkout: moving from/.test(x.msg)); return l ? /from (\S+) to/.exec(l.msg)[1] : null }
    function create(R, io, n, at, force, o) {
      if (badName(n)) die(`'${n}' is not a valid branch name`); if (R.refs.has('refs/heads/' + n) && !force) die(`a branch named '${n}' already exists`)
      if (!headId(R) && !at) { R.head = { ref: 'refs/heads/' + n }; io.err(`Switched to a new branch '${n}'\n`); return }
      const id = crev(R, at || 'HEAD', true); if (!id) die(at && /^[\w./-]+$/.test(at) ? `invalid reference: ${at}` : `not a valid object name: '${at}'`); const rf = at && refOf(R, at)
      if (id !== headId(R)) switchTree(R, cTree(R, id), 'checkout', false); const cur = headId(R), cb = branch(R)
      setRef(R, 'refs/heads/' + n, id, 'branch: Created from ' + (at || 'HEAD')); if (rf && rf.startsWith('refs/remotes/')) { setUp(R, n, at); io.out(`branch '${n}' set up to track '${at}'.\n`) }
      R.head = { ref: 'refs/heads/' + n }; R.det = null; logRef(R, 'HEAD', cur, id, `checkout: moving from ${cb || cur} to ${n}`); const mv = mtime(R, io); if (mv && id !== cur) io.out(mv); io.err(`Switched to a new branch '${n}'\n`); void o
    }
    // origin/x bor, x yo‘q — kuzatuvchi branch yaratish
    const dwim = (R, n) => { const l = [...R.refs.keys()].filter(k => /^refs\/remotes\/[^/]+\//.test(k) && k.replace(/^refs\/remotes\/[^/]+\//, '') === n); return l.length === 1 ? l[0].slice(13) : null }
    cmd.switch = (a, io) => {
      a = a.map(x => (x === '-' ? '@{-1}' : x)); const [o, r] = getopt('git switch', a, 'c:C:dfqm', { create: 'c:', detach: 'd', force: 'f', 'discard-changes': 'f', quiet: 'q', merge: 'm' }, 129), R = need()
      if (o.c || o.C) return create(R, o.q ? { ...io, err() {} } : io, o.c || o.C, r[0], !!o.C)
      let n = r[0]; if (!n) die('missing branch or commit argument'); if (n === '@{-1}') { n = prevB(R); if (!n) die('invalid reference: @{-1}') }
      if (o.d) return goTo(R, io, { id: crev(R, n), name: n }, { det: true, force: o.f })
      const k = 'refs/heads/' + n; if (R.refs.has(k)) return goTo(R, io, { ref: k, id: R.refs.get(k) }, { force: o.f, q: o.q }); if (R.head.ref === k) { io.err(`Already on '${n}'\n`); return }
      const d = dwim(R, n); if (d) return create(R, io, n, d); const x = crev(R, n, true); if (x) die(`a branch is expected, got ${refOf(R, n) ? (refOf(R, n).startsWith('refs/tags') ? 'tag' : 'remote branch') : 'commit'} '${n}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`); die(`invalid reference: ${n}`)
    }
    cmd.checkout = (a, io) => {
      const dd = a.indexOf('--'), tail = dd >= 0 ? a.slice(dd + 1) : null; if (dd >= 0) a = a.slice(0, dd); a = a.map(x => (x === '-' ? '@{-1}' : x))
      const [o, r] = getopt('git checkout', a, 'b:B:fqdt', { ours: 'ours', theirs: 'theirs', force: 'f', detach: 'd', orphan: 'orphan:', quiet: 'q', track: 't' }, 129), R = need()
      if (o.b || o.B) return create(R, o.q ? { ...io, err() {} } : io, o.b || o.B, r[0], !!o.B)
      if (o.orphan) { R.head = { ref: 'refs/heads/' + o.orphan }; io.err(`Switched to a new branch '${o.orphan}'\n`); return }
      let n = r[0]; if (n === '@{-1}') n = prevB(R)
      const paths = tail || (r.length > 1 ? r.slice(1) : null)
      if (o.ours || o.theirs) { const sel = spec(R, tail || r); let c = 0; for (const [p, u] of R.um) if (sel(p)) { const e = u[o.ours ? 2 : 3]; if (e) writeW(R, p, text(R, e.h), e.m); else fail(`error: path '${p}' does not have ${o.ours ? 'our' : 'their'} version`); c++ } io.err(`Updated ${c} path${c === 1 ? '' : 's'} from the index\n`); return }
      if (paths && paths.length) { const rv = tail ? n || null : crev(R, n, true) ? n : null; return checkoutPaths(R, io, rv, rv || tail ? paths : [n, ...paths], !!tail) }
      if (!n) { if (headId(R)) { io.out(mtime(R, io)); io.out(trackMsg(R, branch(R))) } return }
      const k = 'refs/heads/' + n; if (R.refs.has(k)) return goTo(R, io, { ref: k, id: R.refs.get(k) }, { force: o.f, q: o.q })
      const id = crev(R, n, true); if (id) return goTo(R, io, { id, name: n }, { force: o.f }); const d = dwim(R, n); if (d) return create(R, io, n, d)
      if ([...R.ix.keys()].some(spec(R, [n]))) return checkoutPaths(R, io, null, [n]); fail(`error: pathspec '${n}' did not match any file(s) known to git`)
    }
    function checkoutPaths(R, io, rv, ps, dash) { const sel = spec(R, ps), src = rv ? cTree(R, crev(R, rv)) : R.ix; let c = 0; for (const q of sel.list) if (![...src.keys()].some(p => sel.hit(q, p))) { if (R.um.size && [...R.um.keys()].some(p => sel.hit(q, p))) fail(`error: path '${q.x}' is unmerged`); fail(`error: pathspec '${q.x}' did not match any file(s) known to git`) } const W = wt(R); for (const [p, e] of [...src]) if (sel(p)) { const w = W.get(p); if (!w || whash(w) !== e.h || wmode(w) !== e.m || (rv && (R.ix.get(p) || {}).h !== e.h)) c++; writeW(R, p, text(R, e.h), e.m); if (rv) { R.ix.set(p, e); R.um.delete(p) } } if (!dash) io.err(`Updated ${c} path${c === 1 ? '' : 's'} from ${rv ? T7(crev(R, rv)) : 'the index'}\n`) }
    cmd.restore = (a, io) => {
      const [o, r] = getopt('git restore', a, 'SWs:q', { staged: 'S', worktree: 'W', source: 's:', ours: 'ours', theirs: 'theirs' }, 129), R = need(); if (!r.length) die('you must specify path(s) to restore')
      const sel = spec(R, r), h = headId(R), st = o.S && !o.W ? 'i' : o.S && o.W ? 'iw' : 'w', src = o.s ? cTree(R, crev(R, o.s)) : st === 'w' ? R.ix : cTree(R, h), known = new Set([...src.keys(), ...R.ix.keys(), ...R.um.keys()])
      if (o.ours || o.theirs) return cmd.checkout([o.ours ? '--ours' : '--theirs', '--', ...r], { ...io, err() {} })
      for (const q of sel.list) if (![...known].some(p => sel.hit(q, p))) fail(`error: pathspec '${q.x}' did not match any file(s) known to git`)
      for (const p of known) { if (!sel(p)) continue; const e = src.get(p); if (st === 'w' && R.um.has(p) && !o.s) fail(`error: path '${p}' is unmerged`); if (st.includes('i')) { if (e) R.ix.set(p, e); else R.ix.delete(p); R.um.delete(p) } if (st.includes('w')) { if (e) writeW(R, p, text(R, e.h), e.m); else if (st === 'iw' || o.s) rmW(R, p) } }
    }
    cmd.reset = (a, io) => {
      const dd = a.indexOf('--'), tail = dd >= 0 ? a.slice(dd + 1) : null; if (dd >= 0) a = a.slice(0, dd)
      const [o, r] = getopt('git reset', a, 'qp', { soft: 'soft', mixed: 'mixed', hard: 'hard', keep: 'keep', quiet: 'q' }, 129), R = need(); let rv = 'HEAD', ps = tail || []
      if (r.length) { if (crev(R, r[0], true)) { rv = r[0]; ps = ps.concat(r.slice(1)) } else if (!tail && (sh.get(r[0]) || [...R.ix.keys()].some(spec(R, [r[0]])))) ps = r.slice(); else crev(R, r[0]) }
      const h = headId(R)
      const unst = () => { const s = state(R); const l = [...s.un.map(d => [d.p, d.x]), ...s.um.map(p => [p, 'U'])].sort((x, y) => cmp(x[0], y[0])); if (l.length && !o.q) io.out('Unstaged changes after reset:\n' + l.map(([p, x]) => `${x}\t${p}\n`).join('')) }
      if (ps.length) { if (o.hard || o.soft) die(`Cannot do ${o.hard ? 'hard' : 'soft'} reset with paths.`); const t = h ? cTree(R, crev(R, rv)) : new Map(), sel = spec(R, ps); for (const p of new Set([...t.keys(), ...R.ix.keys(), ...R.um.keys()])) if (sel(p)) { if (t.has(p)) R.ix.set(p, t.get(p)); else R.ix.delete(p); R.um.delete(p) } unst(); return }
      if (!h) { R.ix = new Map(); return }
      const id = crev(R, rv), t = cTree(R, id)
      if (o.soft) { if (R.um.size) die('Cannot do a soft reset in the middle of a merge.') } else if (o.hard) switchTree(R, t, 'reset', true); else { R.ix = new Map(t); R.um = new Map() }
      R.orig = h; moveHead(R, id, `reset: moving to ${rv}`); if (!o.soft && R.op && R.op.k !== 'rebase') R.op = null; if (o.hard) { if (!o.q) io.out(`HEAD is now at ${T7(id)} ${subj(obj(R, id))}\n`) } else if (!o.soft) unst()
    }

    /* ---------- merge ---------- */
    const quietB = b => b === 'master' || b === (git.cfg['init.defaultbranch'] || 'master')
    function busy(R, w) { if (R.op && R.op.k === 'merge') die(`You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you ${w}.`) }
    function doMerge(R, io, id, name, o) {
      const h = headId(R); if (R.um.size) { io.err(`error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`); return 128 } busy(R, 'merge')
      if (!h) { switchTree(R, cTree(R, id), 'merge'); moveHead(R, id, `initial pull`); return 0 }
      if (isAnc(R, id, h)) { io.out('Already up to date.\n'); return 0 }
      const base = mbase(R, h, id), ff = base[0] === h
      if (ff && !o.noff && !o.squash) { io.out(`Updating ${T7(h)}..${T7(id)}\n`); const ds0 = renames(R, diffM(cTree(R, h), cTree(R, id))); switchTree(R, cTree(R, id), 'merge'); io.out(`Fast-forward${o.m ? ' (no commit created; -m option ignored)' : ''}\n`); R.orig = h; moveHead(R, id, `${o.log || 'merge ' + name}: Fast-forward`); io.out(stat(R, ds0, io) + modeSum(ds0)); return 0 }
      if (o.ffonly) { io.err('hint: Diverging branches can\'t be fast-forwarded, you need to either:\nhint: \nhint: \tgit merge --no-ff\nhint: \nhint: or:\nhint: \nhint: \tgit rebase\nhint: \nhint: Disable this message with "git config advice.diverging false"\n'); die('Not possible to fast-forward, aborting.') }
      if (!base.length && !o.unrel) die('refusing to merge unrelated histories')
      ident(R)
      const s0 = state(R); if (s0.st.length) fail(`error: Your local changes to the following files would be overwritten by merge:\n  ${s0.st.map(d => d.p).join(' ')}\nMerge with strategy ort failed.`, 2)
      const m = mergeTrees(R, cTree(R, base[0]), cTree(R, h), cTree(R, id), 'HEAD', o.lb || name)
      const before = cTree(R, h); applyMerge(R, m, 'merge'); if (m.msg.length) io.out(m.msg.join('\n') + '\n')
      const b = branch(R), msg = o.m || o.msg || `Merge ${o.what || (refOf(R, name) && refOf(R, name).startsWith('refs/heads/') ? 'branch' : refOf(R, name) && refOf(R, name).startsWith('refs/remotes/') ? 'remote-tracking branch' : refOf(R, name) && refOf(R, name).startsWith('refs/tags/') ? 'tag' : 'commit')} '${name}'${b && !quietB(b) ? ` into ${b}` : ''}`
      if (o.squash) { if (m.um.size) { io.out('Squash commit -- not updating HEAD\nAutomatic merge failed; fix conflicts and then commit the result.\n'); return 1 } if (ff) { const ds = renames(R, diffM(before, cTree(R, id))); io.out(`Updating ${T7(h)}..${T7(id)}\nFast-forward\nSquash commit -- not updating HEAD\n` + stat(R, ds, io) + modeSum(ds)) } else io.out('Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested\n'); R.squash = `Squashed commit of the following:\n`; return 0 }
      if (m.um.size) { R.orig = h; R.op = { k: 'merge', id, msg: msg + '\n\n# Conflicts:\n' + [...m.um.keys()].map(p => '#\t' + p).join('\n'), name }; R.op.raw = R.op.msg; R.op.msg = msg; io.out('Automatic merge failed; fix conflicts and then commit the result.\n'); return 1 }
      if (o.nocommit) { R.op = { k: 'merge', id, msg, name }; io.out('Automatic merge went well; stopped before committing as requested\n'); return 0 }
      const c = mk(R, tree(R, R.ix), [h, id], msg); R.orig = h; moveHead(R, c, `${o.log || 'merge ' + name}: Merge made by the 'ort' strategy.`); const ds = renames(R, diffM(before, cTree(R, c))); io.out("Merge made by the 'ort' strategy.\n" + stat(R, ds, io) + modeSum(ds)); return 0
    }
    cmd.merge = (a, io) => {
      const [o, r] = getopt('git merge', a, 'm:qn', { 'no-ff': 'noff', 'ff-only': 'ffonly', ff: 'ff', squash: 'squash', abort: 'abort', continue: 'cont', 'no-edit': 'ne', edit: 'e', 'no-commit': 'nocommit', 'allow-unrelated-histories': 'unrel', message: 'm:' }, 129), R = need()
      if (o.abort) { if (!R.op || R.op.k !== 'merge') die('There is no merge to abort (MERGE_HEAD missing).'); const h = headId(R); switchTree(R, cTree(R, h), 'reset', true); R.op = null; return }
      if (o.cont) { if (!R.op || R.op.k !== 'merge') die('There is no merge in progress (MERGE_HEAD missing).'); return cmd.commit([], io) }
      if (!r.length) { const u = branch(R) && upOf(R, branch(R)); if (!u) die('No remote for the current branch.'); r.push(u.name) }
      const id = crev(R, r[0], true); if (!id) fail(`merge: ${r[0]} - not something we can merge`); return doMerge(R, io, id, r[0], o)
    }

    /* ---------- cherry-pick, revert, rebase ---------- */
    function pick(R, io, id, o) { // bitta commit’ni HEAD ustiga qo‘yish: 0 — bo‘ldi, 1 — konflikt, 2 — bo‘sh
      const c = obj(R, id), h = headId(R), rv = o.revert, par = c.p[(o.mainline || 1) - 1], lab = `${T7(id)} (${subj(c)})`
      const base = rv ? cTree(R, id) : cTree(R, par), theirs = rv ? cTree(R, par) : cTree(R, id), m = mergeTrees(R, base, cTree(R, h), theirs, 'HEAD', rv ? `parent of ${lab}` : lab)
      const before = cTree(R, h); applyMerge(R, m, o.what || (rv ? 'revert' : 'cherry-pick')); if (m.msg.length && (o.what !== 'rebase' || m.um.size)) io.out(m.msg.join('\n') + '\n')
      if (m.um.size) return 1
      const t = tree(R, R.ix); if (t === obj(R, h).tree && !o.keep) return 2
      if (o.nocommit) return 0
      const msg = o.msg || (rv ? `Revert "${subj(c)}"\n\nThis reverts commit ${id}${c.p.length > 1 ? `, reversing\nchanges made to ${par}` : ''}.` : o.x ? c.msg.trimEnd() + `\n\n(cherry picked from commit ${id})` : c.msg)
      const n = mk(R, t, [h], msg, rv ? {} : { an: c.an, ae: c.ae, at: c.at }); moveHead(R, n, `${o.log || (rv ? 'revert' : 'cherry-pick')}: ${subj(obj(R, n))}`); if (o.show) summary(R, n, before, io, ` Date: ${fdate(rv ? sh.clock : c.at)}\n`); return 0
    }
    const seqCmd = k => (a, io) => {
      const [o, r] = getopt('git ' + k, a, 'nxm:es', { continue: 'cont', abort: 'abort', skip: 'skip', 'no-commit': 'n', 'no-edit': 'ne', mainline: 'm:', quit: 'quit', edit: 'e' }, 129), R = need(), rv = k === 'revert'
      const go = list => {
        while (list.length) {
          const id = list.shift(), c = obj(R, id); if (c.p.length > 1 && !o.m) fail(`error: commit ${id} is a merge but no -m option was given.\nfatal: ${k} failed`, 128); if (c.p.length < 2 && o.m) fail(`error: mainline was specified but commit ${id} is not a merge.\nfatal: ${k} failed`, 128)
          const s0 = state(R); if (s0.st.length && !o.n) fail(`error: your local changes would be overwritten by ${k}.\nhint: commit your changes or stash them to proceed.\nfatal: ${k} failed`, 128)
          const st = pick(R, io, id, { revert: rv, nocommit: o.n, x: o.x, mainline: +o.m || 1, show: true })
          if (st === 1) { R.op = { k, id, todo: list, msg: rv ? `Revert "${subj(c)}"\n\nThis reverts commit ${id}.` : c.msg }; io.err(`error: could not ${rv ? 'revert' : 'apply'} ${T7(id)}... ${subj(c)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${k} --continue".\nhint: You can instead skip this commit with "git ${k} --skip".\nhint: To abort and get back to the state before "git ${k}",\nhint: run "git ${k} --abort".\n`); return 1 }
          if (st === 2) { R.op = { k, id, todo: list, msg: c.msg }; io.out(longStatus(R, io).t); io.err(`The previous ${k} is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git ${k} --skip'\n`); return 1 }
        }
        return 0
      }
      if (o.cont || o.skip || o.abort) { if (!R.op || R.op.k !== k) fail(`error: no cherry-pick or revert in progress\nfatal: ${k} failed`, 128); const op = R.op; if (o.abort) { switchTree(R, cTree(R, op.start || headId(R)), 'reset', true); if (op.start) moveHead(R, op.start, `reset: moving to ${op.start}`); R.op = null; return 0 } if (o.skip) { switchTree(R, cTree(R, headId(R)), 'reset', true); R.op = null; return go(op.todo) } if (R.um.size) { io.err(`error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`); return 128 } const x = cmd.commit([], io); if (x) return x; R.op = null; return go(op.todo) }
      if (R.op) fail(`error: ${R.op.k} is already in progress\nhint: try "git ${R.op.k} (--continue | --abort)"\nfatal: ${k} failed`, 128); if (!r.length) fail(`usage: git ${k} <commit>...`, 129)
      let list = []; for (const x of r) { if (/\.\./.test(x)) { const g = range(R, [x]); list.push(...walk(R, g.inc, g.exc, true)[rv ? 'slice' : 'reverse']()) } else { const id = crev(R, x, true); if (!id) die(`bad revision '${x}'`); list.push(id) } }
      const start = headId(R), st = go(list); if (R.op) R.op.start = start; return st
    }
    cmd['cherry-pick'] = seqCmd('cherry-pick'); cmd.revert = seqCmd('revert')
    function rebaseRun(R, io) {
      const op = R.op
      while (op.todo.length) {
        const t = op.todo.shift(); op.done.push(t); const c = obj(R, t.id), n = op.done.length, N = n + op.todo.length; if (io.tty) io.err(`Rebasing (${n}/${N})\r`)
        if (t.a === 'drop') continue
        const h = headId(R), sq = t.a === 'squash' || t.a === 'fixup'
        if (!sq && c.p[0] === h && t.a === 'pick' && !op.changed) { switchTree(R, cTree(R, t.id), 'rebase'); moveHead(R, t.id, null); continue } op.changed = true
        const prev = sq ? obj(R, h) : null, st = pick(R, io, t.id, { what: 'rebase', log: `rebase (${t.a})`, nocommit: sq })
        if (st === 2) { io.err(`dropping ${t.id} ${subj(c)} -- patch contents already upstream\n`); continue }
        if (st === 1) { op.stop = t; const L = `${T7(t.id)}... ${subj(c)}`; io.err(`error: could not apply ${L}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\nCould not apply ${L}\n`); return 1 }
        if (sq) meld(R, prev, h, t, c)
        if (t.a === 'reword' && t.msg) { const x = obj(R, headId(R)); moveHead(R, mk(R, x.tree, x.p, t.msg, { an: x.an, ae: x.ae, at: x.at }), 'rebase (reword): ' + t.msg.split('\n')[0]) }
        if (t.a === 'edit') { io.err(`Stopped at ${T7(headId(R))}...  ${subj(c)}\nYou can amend the commit now, with\n\n  git commit --amend \n\nOnce you are satisfied with your changes, run\n\n  git rebase --continue\n`); return 0 }
      }
      const h = headId(R); if (op.br) { const k = 'refs/heads/' + op.br, o = R.refs.get(k); R.refs.set(k, h); if (o !== h) logRef(R, k, o, h, `rebase (finish): ${k} onto ${op.onto}`); R.head = { ref: k }; logRef(R, 'HEAD', h, h, `rebase (finish): returning to ${k}`) }
      R.op = null; if (io.tty) io.err(' '.repeat(60) + '\r'); io.err(`Successfully rebased and updated ${op.br ? 'refs/heads/' + op.br : 'detached HEAD'}.\n`); if (op.stash) { R.stashTmp = op.stash; const x = unstash(R, op.stash, { ...io, out() {} }); io.err(x ? 'Applying autostash resulted in conflicts.\n' : 'Applied autostash.\n') } return 0
    }
    function meld(R, prev, h, t, c) { const msg = t.a === 'fixup' ? prev.msg : t.msg || prev.msg.trimEnd() + '\n\n' + c.msg; const n = mk(R, tree(R, R.ix), prev.p, msg, { an: prev.an, ae: prev.ae, at: prev.at }); moveHead(R, n, `rebase (${t.a}): ${msg.split('\n')[0]}`) }
    cmd.rebase = (a, io) => {
      const [o, r] = getopt('git rebase', a, 'ifq', { continue: 'cont', abort: 'abort', skip: 'skip', onto: 'onto:', interactive: 'i', root: 'root', autosquash: 'asq', 'no-autosquash': 'x', autostash: 'ast', 'update-refs': 'ur', 'edit-todo': 'et', force: 'f', 'force-rebase': 'f', 'no-ff': 'f' }, 129), R = need()
      if (o.cont || o.abort || o.skip) {
        const op = R.op; if (!op || op.k !== 'rebase') die('No rebase in progress?')
        if (o.abort) { switchTree(R, cTree(R, op.orig), 'reset', true); if (op.br) R.head = { ref: 'refs/heads/' + op.br }; else R.head = { id: op.orig }; logRef(R, 'HEAD', headId(R), op.orig, `rebase (abort): returning to ${op.br ? 'refs/heads/' + op.br : op.orig}`); R.op = null; return }
        if (o.skip) { switchTree(R, cTree(R, headId(R)), 'reset', true); op.stop = null; return rebaseRun(R, io) }
        if (R.um.size) { io.out([...R.um.keys()].map(p => p + ': needs merge\n').join('')); io.err('You must edit all merge conflicts and then\nmark them as resolved using git add\n'); return 1 }
        if (state(R).un.length) { io.err('error: You have unstaged changes.\nPlease commit or stash them.\n'); return 1 }
        if (op.stop) { const t = op.stop, c = obj(R, t.id), h = headId(R), tr = tree(R, R.ix); op.stop = null; op.changed = true; if (tr !== obj(R, h).tree) { if (t.a === 'squash' || t.a === 'fixup') meld(R, obj(R, h), h, t, c); else { const n = mk(R, tr, [h], c.msg, { an: c.an, ae: c.ae, at: c.at }), bf = cTree(R, h); moveHead(R, n, `rebase (continue): ${subj(c)}`); summary(R, n, bf, io, c.an !== getCfg(R, 'user.name') ? ` Author: ${c.an} <${c.ae}>\n` : '') } } }
        return rebaseRun(R, io)
      }
      if (R.op) die(`It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.  If that is the\ncase, please try\n\tgit rebase (--continue | --abort | --skip)\nIf that is not the case, please\n\trm -fr "${R.work}/.git/rebase-merge"\nand run me again.  I am stopping in case you still have something\nvaluable there.`)
      if (r[1]) { const x = cmd.switch([r[1]], { ...io, out() {}, err() {} }); if (x) return x }
      const s0 = state(R); let as = null; if (s0.un.length || s0.st.length) { if (o.ast || getCfg(R, 'rebase.autostash') === 'true') { as = mkStash(R, 'autostash'); switchTree(R, cTree(R, headId(R)), 'reset', true); io.out(`Created autostash: ${T7(as)}\n`) } else { io.err(`error: cannot rebase: You have ${s0.un.length ? 'unstaged changes' : 'uncommitted changes'}.\n${s0.un.length && s0.st.length ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.\n`); return 1 } }
      const b = branch(R), h = headId(R); let up = r[0]; if (!up && !o.root) { const u = b && upOf(R, b); if (!u) { io.err(`There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=<remote>/<branch> ${b}\n\n`); return 1 } up = u.name }
      const uid = o.root ? null : crev(R, up, true); if (!uid && !o.root) die(`invalid upstream '${up}'`); const onto = o.onto ? crev(R, o.onto) : uid
      let list = walk(R, [h], uid ? [uid] : [], true).reverse().filter(x => obj(R, x).p.length < 2)
      if (!o.i && !o.onto && !o.f) { if (isAnc(R, uid, h) && list.length === count(R, uid, h) && (!list.length || obj(R, list[0]).p[0] === uid)) { io.out(`Current branch ${b || 'HEAD'} is up to date.\n`); return 0 } }
      // yuqori oqimda aynan shu o‘zgarish bo‘lsa — tashlab ketiladi
      const pid = x => { const c = obj(R, x); return diffM(cTree(R, c.p[0]), cTree(R, x)).map(d => d.p + lib.unified(d.a ? text(R, d.a.h) : '', d.b ? text(R, d.b.h) : '', 3).replace(/^@@.*$/gm, '')).join('') }
      if (uid) { const their = new Set(walk(R, [uid], [h]).filter(x => obj(R, x).p.length < 2).map(pid)), sk = list.filter(x => their.has(pid(x))); if (sk.length) { sk.forEach(x => io.err(`warning: skipped previously applied commit ${T7(x)}\n`)); io.err('hint: use --reapply-cherry-picks to include skipped commits\nhint: Disable this message with "git config advice.skippedCherryPicks false"\n'); list = list.filter(x => !sk.includes(x)) } }
      let todo = list.map(id => ({ a: 'pick', id }))
      if (o.asq || getCfg(R, 'rebase.autosquash') === 'true') { const out = []; for (const t of todo) { const m = /^(fixup|squash)! (.*)$/.exec(subj(obj(R, t.id))); const at = m ? out.findIndex(x => subj(obj(R, x.id)) === m[2] || x.id.startsWith(m[2])) : -1; if (at >= 0) { let j = at + 1; while (j < out.length && out[j].a !== 'pick') j++; out.splice(j, 0, { a: m[1], id: t.id }) } else out.push(t) } todo = out }
      const begin = (todo, io) => { const chk = `rebase${o.i ? ' (start)' : ' (start)'}: checkout ${o.onto || up || onto}`; R.orig = h; const cur = cTree(R, onto || (todo[0] && todo[0].id)); switchTree(R, cur, 'checkout'); R.op = { k: 'rebase', onto: onto || h, orig: h, br: b, todo, done: [], i: o.i, stash: as }; R.head = { id: onto }; logRef(R, 'HEAD', h, onto, chk); return rebaseRun(R, io) }
      if (!o.i) return begin(todo, io)
      const file = R.work + '/.git/rebase-merge/git-rebase-todo', txt = todo.map(t => `${t.a} ${T7(t.id)} ${subj(obj(R, t.id))}\n`).join('') + `\n# Rebase ${uid ? T7(uid) : ''}..${T7(h)} onto ${T7(onto)} (${todo.length} command${todo.length === 1 ? '' : 's'})\n#\n# Commands:\n# p, pick <commit> = use commit\n# r, reword <commit> = use commit, but edit the commit message\n# e, edit <commit> = use commit, but stop for amending\n# s, squash <commit> = use commit, but meld into previous commit\n# f, fixup <commit> = like "squash" but keep only the previous commit's message\n# d, drop <commit> = remove commit\n#\n# These lines can be re-ordered; they are executed from top to bottom.\n`
      const parseTodo = s => { const K = { p: 'pick', r: 'reword', e: 'edit', s: 'squash', f: 'fixup', d: 'drop' }, l = []; for (const x of s.split('\n')) { const m = /^\s*(\w+)\s+(?:-\w\s+)?([0-9a-f]{4,40})\b(.*)$/.exec(x); if (!m || x.trim()[0] === '#') continue; const a2 = K[m[1]] || m[1]; if (!Object.values(K).includes(a2)) fail(`error: invalid command '${m[1]}'\nerror: invalid line: ${x}`); const id = crev(R, m[2]); const t = { a: a2, id }; if (a2 === 'reword') { const w = m[3].trim(); if (w && w !== subj(obj(R, id))) t.msg = w } l.push(t) } if (l[0] && (l[0].a === 'squash' || l[0].a === 'fixup')) fail(`error: cannot '${l[0].a}' without a previous commit`); return l }
      const proceed = (s, io) => { const l = parseTodo(s); const d = sh.get(R.work + '/.git'); if (d) d.c.delete('rebase-merge'); if (!l.length) { io.err('error: nothing to do\n'); return 1 } return begin(l, io) }
      sh.put(file, txt); const ed = sh.vars.GIT_SEQUENCE_EDITOR || sh.vars.GIT_EDITOR
      if (ed) { const x = sh.call(['bash', '-c', ed + ' "$1"', 'ed', file], io); if (x) { io.err(`error: there was a problem with the editor '${ed}'.\n`); return 1 } return proceed(sh.get(file).s, io) }
      if (sh.hooks.edit) { sh.hooks.edit(file, 'rebase', s => proceed(s, sh.lastIo || io)); return 0 }
      if (o.asq) return proceed(txt, io); fail('git rebase -i: muharrir yo‘q — GIT_SEQUENCE_EDITOR="sed -i \'2s/^pick/squash/\'" git rebase -i … ko‘rinishida ishlating')
    }

    /* ---------- stash ---------- */
    function mkStash(R, msg, unt) { const h = headId(R), hc = obj(R, h), b = branch(R) || '(no branch)', W = wt(R), base = `${b}: ${T7(h)} ${subj(hc)}`, it = tree(R, R.ix), i = mk(R, it, [h], `index on ${base}`), m = new Map(); for (const [p] of R.ix) { const n = W.get(p); if (n) m.set(p, { h: blob(R, wtext(n)), m: wmode(n) }) } const ps = [h, i]; if (unt) { const u = new Map(state(R).all.map(p => [p, { h: blob(R, wtext(W.get(p))), m: wmode(W.get(p)) }])); if (u.size) ps.push(mk(R, tree(R, u), [], `untracked files on ${base}`)) } return mk(R, tree(R, m), ps, msg ? (msg === 'autostash' ? 'autostash' : `On ${b}: ${msg}`) : `WIP on ${base}`, { nonl: true }) }
    function unstash(R, id, io, o) { const c = obj(R, id), h = headId(R), s0 = state(R), m = mergeTrees(R, cTree(R, c.p[0]), cTree(R, h), cTree(R, id), 'Updated upstream', 'Stashed changes'); const ch = diffM(cTree(R, c.p[0]), cTree(R, id)).map(d => d.p), bad = [...s0.un, ...s0.st].map(d => d.p).filter(p => ch.includes(p)); if (bad.length) fail(`error: Your local changes to the following files would be overwritten by merge:\n${[...new Set(bad)].map(p => '\t' + p + '\n').join('')}Please commit your changes or stash them before you merge.\nAborting`); if (c.p[2]) { const ut = cTree(R, c.p[2]), W = wt(R); for (const p of ut.keys()) if (W.has(p)) fail(`${p} already exists, no checkout\nerror: could not restore untracked files from stash`); for (const [p, e] of ut) writeW(R, p, text(R, e.h), e.m) } const H = cTree(R, h), ix = new Map(R.ix); if (m.msg.length) io.out(m.msg.join('\n') + '\n'); for (const d of diffM(H, m.out)) { if (d.b) writeW(R, d.p, text(R, d.b.h), d.b.m); else rmW(R, d.p); if (d.x === 'A') ix.set(d.p, d.b); if (o && o.index) { const e = cTree(R, c.p[1]).get(d.p); if (e) ix.set(d.p, e); else ix.delete(d.p) } } for (const [p, f] of m.wf) writeW(R, p, f.s, f.m); R.ix = ix; R.um = new Map(m.um); for (const p of m.um.keys()) R.ix.delete(p); return m.um.size ? 1 : 0 }
    cmd.stash = (a, io) => {
      const R = need(), sub = a[0] && a[0][0] !== '-' ? a.shift() : 'push', L = () => R.logs.get('refs/stash') || [], at = x => { const l = L(), k = x === undefined ? 0 : +(/^(?:stash@\{)?(\d+)\}?$/.exec(x) || [0, NaN])[1]; if (!l.length) fail(x === undefined ? 'No stash entries found.' : `error: ${x} is not a valid reference`); if (isNaN(k) || k >= l.length) fail(`error: stash@{${k}} is not a valid reference`); return [k, l[l.length - 1 - k]] }
      const drop = k => { const l = L(), i = l.length - 1 - k, id = l[i].n; l.splice(i, 1); if (l.length) R.refs.set('refs/stash', l[l.length - 1].n); else { R.refs.delete('refs/stash'); R.logs.delete('refs/stash') } return id }
      if (sub === 'push' || sub === 'save') { const [o, r] = getopt('git stash', a, 'm:ukqa', { message: 'm:', 'include-untracked': 'u', 'keep-index': 'k', all: 'a' }, 129); if (sub === 'save' && r.length) { o.m = r.join(' '); r.length = 0 } if (!headId(R)) fail('You do not have the initial commit yet'); const s = state(R); if (!s.st.length && !s.un.length && !((o.u || o.a) && s.all.length)) { io.out('No local changes to save\n'); return } if (R.um.size) fail([...R.um.keys()].map(p => p + ': needs merge').join('\n')); const kx = o.k ? new Map(R.ix) : null, id = mkStash(R, o.m, o.u || o.a), H = cTree(R, headId(R)); if (o.u || o.a) s.all.forEach(p => rmW(R, p)); if (r.length) { const sel = spec(R, r); for (const d of [...s.st, ...s.un]) if (sel(d.p)) { const e = H.get(d.p); if (e) { writeW(R, d.p, text(R, e.h), e.m); R.ix.set(d.p, e) } else { rmW(R, d.p); R.ix.delete(d.p) } } } else switchTree(R, kx || H, 'reset', true); const old = R.refs.get('refs/stash'); R.refs.set('refs/stash', id); logRef(R, 'refs/stash', old, id, obj(R, id).msg.trim()); if (!o.q) io.out(`Saved working directory and index state ${subj(obj(R, id))}\n`); return }
      if (sub === 'list') { L().slice().reverse().forEach((l, i) => io.out(`stash@{${i}}: ${l.msg}\n`)); return }
      if (sub === 'show') { const p = a.includes('-p'), [, l] = at(a.filter(x => x[0] !== '-')[0]), c = obj(R, l.n); io.out(difOut(R, renames(R, diffM(cTree(R, c.p[0]), cTree(R, l.n))), io, p ? {} : { stat: 1 })); return }
      if (sub === 'drop') { const [k] = at(a[0]), id = drop(k); io.out(`Dropped refs/stash@{${k}} (${id})\n`); return }
      if (sub === 'clear') { R.refs.delete('refs/stash'); R.logs.delete('refs/stash'); return }
      if (sub === 'pop' || sub === 'apply') { const o = { index: a.includes('--index') }, [k, l] = at(a.filter(x => x[0] !== '-')[0]), x = unstash(R, l.n, io, o); io.out(longStatus(R, io).t); if (x) { if (sub === 'pop') io.out('The stash entry is kept in case you need it again.\n'); return 1 } if (sub === 'pop') { drop(k); io.out(`Dropped refs/stash@{${k}} (${l.n})\n`) } return }
      if (sub === 'branch') { const [k, l] = at(a[1]); create(R, io, a[0], obj(R, l.n).p[0]); unstash(R, l.n, io); io.out(longStatus(R, io).t); drop(k); io.out(`Dropped refs/stash@{${k}} (${l.n})\n`); return }
      fail(`error: unknown subcommand: \`${sub}'\nusage: git stash list | show | drop | pop | apply | push`, 129)
    }

    /* ---------- tag, blame, bisect, clean, past daraja ---------- */
    cmd.tag = (a, io) => { const [o, r] = getopt('git tag', a, 'am:dlfn', { annotate: 'a', message: 'm:', delete: 'd', list: 'l' }, 129), R = need(); if (o.d) { let st = 0; for (const n of r) { const k = 'refs/tags/' + n; if (!R.refs.has(k)) { io.err(`error: tag '${n}' not found.\n`); st = 1 } else { io.out(`Deleted tag '${n}' (was ${T7(R.refs.get(k))})\n`); R.refs.delete(k) } } return st } if (!r.length || o.l) { [...R.refs.keys()].filter(k => k.startsWith('refs/tags/')).map(k => k.slice(10)).filter(n => !r[0] || globTest(r[0], n)).sort(cmp).forEach(n => io.out(n + '\n')); return } const k = 'refs/tags/' + r[0]; if (R.refs.has(k) && !o.f) die(`tag '${r[0]}' already exists`); if (badName(r[0])) die(`'${r[0]}' is not a valid tag name.`); let id = r[1] ? rev(R, r[1], true) : headId(R); if (!id) die(`Failed to resolve '${r[1] || 'HEAD'}' as a valid ref.`); if (o.a || o.m) { if (!o.m) fail('error: xabarni -m bilan bering: git tag -a v1.0.0 -m "..."'); const i = ident(R), b = `object ${id}\ntype commit\ntag ${r[0]}\ntagger ${sig(i.n, i.e, sh.clock)}\n\n${o.m}\n`; id = store(R, 'tag', utf8(b), { obj: id, tag: r[0], tn: i.n, te: i.e, tt: sh.clock, msg: o.m + '\n', raw: b }) } R.refs.set(k, id) }
    cmd.blame = (a, io) => { const R = need(), r = a.filter(x => x[0] !== '-'), f = r.pop(), p = relTo(R, f); let h = r[0] ? crev(R, r[0]) : headId(R); const e0 = cTree(R, h).get(p); if (!e0) die(`no such path '${p}' in HEAD`); const cur = sp(text(R, e0.h)), own = new Array(cur.length).fill(null); let map = cur.map((_, i) => i), txt = cur; for (;;) { const c = obj(R, h), pe = c.p[0] && cTree(R, c.p[0]).get(p); if (!pe) { map.forEach(i => { if (i != null) own[i] = h }); break } const pt = sp(text(R, pe.h)), s = lib.script(pt, txt), nm = new Array(pt.length).fill(null); let x = 0, y = 0; for (const [t] of s) { if (t === ' ') nm[x++] = map[y++]; else if (t === '-') x++; else { if (map[y] != null) own[map[y]] = h; y++ } } map = nm; txt = pt; h = c.p[0] } const wn = Math.max(...own.map(x => obj(R, x).an.length)), wl = String(cur.length).length; cur.forEach((l, i) => { const c = obj(R, own[i]); io.out(`${c.p.length ? own[i].slice(0, 8) : '^' + own[i].slice(0, 7)} (${c.an.padEnd(wn)} ${iso(c.at)} ${String(i + 1).padStart(wl)}) ${l.endsWith('\n') ? l : l + '\n'}`) }) }
    cmd.bisect = (a, io) => {
      const R = need(), sub = a.shift(), done = () => { const from = R.bis.from; R.bis = null; return from }
      const next = () => { const B = R.bis; if (!B.bad || !B.good.length) { io.out(!B.bad && !B.good.length ? 'status: waiting for both good and bad commits\n' : B.bad ? 'status: waiting for good commit(s), bad commit known\n' : `status: waiting for bad commit, ${B.good.length} good commit known\n`); return } const c = walk(R, [B.bad], B.good), n = c.length; if (n <= 1) { const x = obj(R, B.bad); io.out(`${B.bad} is the first bad commit\n` + commitText(R, B.bad, {}, () => '', io).join('\n') + '\n\n' + commitDiff(R, B.bad, io, { stat: 1, summary: 1 })); void x; B.found = B.bad; return } let best = null; for (const h of c.slice().reverse()) { const w = walk(R, [h], B.good).length, d = Math.min(w, n - w); if (Math.abs(2 * w - n) <= 1) { best = [h, d, w]; break } if (!best || d > best[1]) best = [h, d, w] } goQuiet(best[0]); const nr = n - best[2] - 1, lg = Math.floor(Math.log2(n)), st = n < 3 ? 0 : 2 ** lg < 3 * (n - 2 ** lg) ? lg : lg - 1; io.out(`Bisecting: ${nr} revision${nr === 1 ? '' : 's'} left to test after this (roughly ${st} step${st === 1 ? '' : 's'})\n[${best[0]}] ${subj(obj(R, best[0]))}\n`) }
      const goQuiet = id => { switchTree(R, cTree(R, id), 'checkout'); const o = headId(R), b = branch(R) || o; R.head = { id }; R.det = T7(id); R.detId = id; logRef(R, 'HEAD', o, id, `checkout: moving from ${b} to ${id}`) }
      if (sub === 'start') { R.bis = { from: branch(R) || headId(R), good: [], bad: null, start: headId(R) }; const r = a.filter(x => x !== '--'); if (r[0]) R.bis.bad = crev(R, r[0]); r.slice(1).forEach(x => R.bis.good.push(crev(R, x))); return next() }
      if (sub === 'reset') { if (!R.bis) { io.out('We are not bisecting.\n'); return } const f = done(); return goTo(R, io, R.refs.has('refs/heads/' + f) ? { ref: 'refs/heads/' + f, id: R.refs.get('refs/heads/' + f) } : { id: f, name: f }, {}) }
      if (!R.bis) fail('You need to start by "git bisect start"\n'); const set = (k, id) => (k === 'bad' || k === 'new' ? (R.bis.bad = id) : R.bis.good.push(id))
      if (/^(good|bad|old|new)$/.test(sub)) { set(sub === 'old' ? 'good' : sub, a[0] ? crev(R, a[0]) : headId(R)); return next() }
      if (sub === 'run') { if (!R.bis.bad || !R.bis.good.length) fail('bisect run failed: no good/bad commits'); for (let i = 0; i < 40 && !R.bis.found; i++) { io.out(`running ${a.map(x => `'${x}'`).join(' ')}\n`); const x = sh.call(a.slice(), io); if (x > 127) fail(`bisect run failed: exit code ${x} from ${a.join(' ')} is < 0 or >= 128`); set(x === 0 ? 'good' : 'bad', headId(R)); next() } if (R.bis.found) io.out('bisect found first bad commit\n'); return 0 }
      if (sub === 'log') { io.out('git bisect start\n'); return } fail('usage: git bisect [start|bad|good|run|log|reset]', 129)
    }
    cmd.clean = (a, io) => { const [o, r] = getopt('git clean', a, 'fdnxq', { force: 'f', 'dry-run': 'n' }, 129), R = need(); if (!o.f && !o.n) die('clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean'); const s = state(R), sel = r.length ? spec(R, r) : () => true; for (const p of [...s.nt, ...(o.x ? s.ig : [])]) { if (!sel(p) || (p.endsWith('/') && !o.d)) continue; io.out(`${o.n ? 'Would remove' : 'Removing'} ${disp(R, p)}\n`); if (!o.n) sh.call(['rm', '-rf', R.work + '/' + p.replace(/\/$/, '')], { ...io, err() {} }) } }
    cmd['rev-parse'] = (a, io) => { const R = need(); let sh7 = false, ab = false; for (const x of a) { if (x === '--short') { sh7 = true; continue } if (x === '--abbrev-ref') { ab = true; continue } if (x === '--show-toplevel') { io.out(R.work + '\n'); continue } if (x === '--git-dir') { io.out((sh.cwd === R.work ? '' : R.work + '/') + '.git\n'); continue } if (x === '--is-inside-work-tree') { io.out('true\n'); continue } if (x === '--verify' || x === '-q') continue; const h = rev(R, x, true); if (!h) { io.out(x + '\n'); die(`ambiguous argument '${x}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`) } io.out((ab ? (x === 'HEAD' || x === '@' ? branch(R) || 'HEAD' : /@\{u/.test(x) ? upOf(R, branch(R)).name : x) : sh7 ? T7(h) : h) + '\n') } }
    cmd['rev-list'] = (a, io) => { const R = need(), g = range(R, a.filter(x => x[0] !== '-')), l = walk(R, g.inc.length ? g.inc : a.includes('--all') ? [...R.refs.values()] : [headId(R)], g.exc); io.out(a.includes('--count') ? l.length + '\n' : l.map(x => x + '\n').join('')) }
    cmd['merge-base'] = (a, io) => { const R = need(); if (a[0] === '--is-ancestor') return isAnc(R, crev(R, a[1]), crev(R, a[2])) ? 0 : 1; const b = mbase(R, crev(R, a[0]), crev(R, a[1])); if (!b.length) return 1; io.out(b[0] + '\n') }
    cmd['cat-file'] = (a, io) => { const R = need(), h = /:/.test(a[1]) ? (cTree(R, crev(R, a[1].split(':')[0] || 'HEAD')).get(a[1].split(':')[1]) || die(`Not a valid object name ${a[1]}`)).h : rev(R, a[1], true) || die(`Not a valid object name ${a[1]}`), o = obj(R, h); if (a[0] === '-t') io.out(o.type + '\n'); else if (a[0] === '-s') io.out(o.size + '\n'); else if (a[0] === '-e') return 0; else io.out(o.type === 'blob' ? o.s : o.type === 'tree' ? o.e.map(e => `${e[1].padStart(6, '0')} ${e[1] === '40000' ? 'tree' : 'blob'} ${e[2]}\t${e[0]}\n`).join('') : o.raw) }
    cmd['hash-object'] = (a, io) => { const w = a.includes('-w'), f = a.filter(x => x[0] !== '-'), R = w ? need() : null, s = a.includes('--stdin') ? io.in || '' : sh.readFile('git', f[0]); io.out(blob(R, s, !w) + '\n') }
    cmd['ls-files'] = (a, io) => { const R = need(), s = a.includes('-s') || a.includes('--stage'); if (a.includes('-o') || a.includes('--others')) { state(R).all.forEach(p => io.out(p + '\n')); return } const sel = spec(R, a.filter(x => x[0] !== '-')); for (const p of [...R.ix.keys(), ...R.um.keys()].sort(cmp)) { if (!sel(p)) continue; const u = R.um.get(p); if (u) { for (const k of [1, 2, 3]) if (u[k]) io.out(s ? `${u[k].m} ${u[k].h} ${k}\t${p}\n` : p + '\n') } else { const e = R.ix.get(p); io.out(s ? `${e.m} ${e.h} 0\t${disp(R, p)}\n` : disp(R, p) + '\n') } } }
    cmd['ls-tree'] = (a, io) => { const R = need(), [o, r] = getopt('git ls-tree', a, 'r', { 'name-only': 'n' }, 129), id = crev(R, r[0] || 'HEAD'), t = obj(R, id).type === 'tree' ? id : obj(R, id).tree; if (o.r) { for (const [p, e] of flat(R, t)) io.out(o.n ? p + '\n' : `${e.m} blob ${e.h}\t${p}\n`) } else io.out(obj(R, t).e.map(e => (o.n ? e[0] : `${e[1].padStart(6, '0')} ${e[1] === '40000' ? 'tree' : 'blob'} ${e[2]}\t${e[0]}`) + '\n').join('')) }
    cmd['check-ignore'] = (a, io) => { const R = need(), W = wt(R), ig = ignorer(R, W); let st = 1; for (const f of a.filter(x => x[0] !== '-')) { const p = relTo(R, f), n = sh.get(f), r = ig(p + (n && n.t === 'd' ? '/' : '')); if (r && !R.ix.has(p)) { st = 0; io.out((a.includes('-v') ? `.gitignore:${W.get(r.dir + '.gitignore').s.split('\n').findIndex(l => l.replace(/^!?\/?|\/$/g, '') === r.src.replace(/\/$/, '')) + 1}:${r.src}\t` : '') + f + '\n') } } return st }
    cmd.describe = (a, io) => { const R = need(), h = headId(R), t = [...R.refs].filter(([k]) => k.startsWith('refs/tags/')).map(([k, v]) => [k.slice(10), peel(R, v), obj(R, v).type === 'tag']).filter(x => a.includes('--tags') || x[2]); let best = null; for (const x of t) if (isAnc(R, x[1], h)) { const n = count(R, x[1], h); if (!best || n < best[1]) best = [x[0], n] } if (!best) die('No names found, cannot describe anything.'); io.out(best[0] + (best[1] ? `-${best[1]}-g${T7(h)}` : '') + '\n') }
    cmd.grep = (a, io) => { const R = need(), o = a.filter(x => x[0] === '-'), r = a.filter(x => x[0] !== '-'), f = [...R.ix.keys()].filter(r.length > 1 ? spec(R, r.slice(1)) : () => true).filter(p => sh.get(R.work + '/' + p)).map(p => disp(R, p)); return f.length ? sh.call(['grep', '-H', ...o, r[0], ...f], io) : 1 }
    cmd.gc = cmd.maintenance = () => {}; cmd.version = (a, io) => io.out('git version 2.98.0\n')
    cmd.help = (a, io) => io.out('usage: git [-C <path>] [-c <name>=<value>] <command> [<args>]\n\nEng kerakli buyruqlar:\n  init, clone, add, commit, status, diff, log, show\n  branch, switch, merge, rebase, stash, tag\n  restore, reset, revert, cherry-pick, reflog\n  remote, fetch, pull, push\n')

    /* ================= masofaviy repo’lar ================= */
    const norm = u => u.replace(/^(?:https?:\/\/|ssh:\/\/)?(?:[\w.-]+@)?/, '').replace(':', '/').replace(/\.git$/, '').replace(/\/$/, '')
    const showUrl = u => (!/^(https?:|ssh:|[\w.-]+@)/.test(u) ? u : /^[\w.-]+@/.test(u) ? u.replace(/^[\w.-]+@/, '') : u.replace(/\.git$/, u.startsWith('http') ? '.git' : '.git'))
    const remote = (u) => { const k = norm(u); if (git.remotes[k]) return git.remotes[k]; const n = sh.get(u); if (n && n.t === 'd') { if (n.repo) return n.repo; const g = n.c.get('.git'); if (g && g.repo) return g.repo } return null }
    git.mkRemote = (u, fn) => { const R = new Repo('/'); R.bare = true; git.remotes[norm(u)] = R; if (fn) fn(R); return R }
    // masofaviy repo’da “hamkasb” commit’i: files: {yo‘l: matn|null}
    git.peer = (u, files, msg, o) => { o = o || {}; const R = remote(u) || git.mkRemote(u), k = 'refs/heads/' + (o.branch || 'main'), h = R.refs.get(k) || (o.branch ? R.refs.get('refs/heads/main') : null), m = h ? cTree(R, h) : new Map(); for (const [p, s] of Object.entries(files)) if (s === null) m.delete(p); else m.set(p, { h: blob(R, typeof s === 'function' ? s(m.has(p) ? text(R, m.get(p).h) : '') : s), m: '100644' }); const t = o.at || sh.clock, id = commitObj(R, { tree: tree(R, m), p: h ? [h] : [], an: o.name || 'Malika Yusupova', ae: o.email || 'malika@app.uz', at: t, cn: o.name || 'Malika Yusupova', ce: o.email || 'malika@app.uz', ct: t, msg: msg + '\n' }); R.refs.set(k, id); return id }
    const copy = (A, B, ids) => { const st = ids.filter(Boolean).slice(); while (st.length) { const h = st.pop(); if (B.o.has(h)) continue; const x = A.o.get(h); if (!x) continue; B.o.set(h, x); if (x.type === 'commit') st.push(x.tree, ...x.p); else if (x.type === 'tree') st.push(...x.e.map(e => e[2])); else if (x.type === 'tag') st.push(x.obj) } }
    const urlOf = (R, n) => R.cfg[`remote.${n}.url`]
    cmd.remote = (a, io) => { const R = need(), v = a.includes('-v') || a.includes('--verbose'), r = a.filter(x => x[0] !== '-'), names = [...new Set(Object.keys(R.cfg).map(k => (/^remote\.(.+)\.url$/.exec(k) || [])[1]).filter(Boolean))].sort(cmp); if (!r.length) { names.forEach(n => io.out(v ? `${n}\t${urlOf(R, n)} (fetch)\n${n}\t${urlOf(R, n)} (push)\n` : n + '\n')); return } const [s, n, u] = r; if (s === 'add') { if (!u) fail('usage: git remote add [<options>] <name> <url>', 129); if (urlOf(R, n)) fail(`error: remote ${n} already exists.`, 3); R.cfg[`remote.${n}.url`] = u; R.cfg[`remote.${n}.fetch`] = `+refs/heads/*:refs/remotes/${n}/*`; return } if (!urlOf(R, n)) fail(`error: No such remote '${n}'`, 2); if (s === 'remove' || s === 'rm') { for (const k of Object.keys(R.cfg)) if (k.startsWith(`remote.${n}.`)) delete R.cfg[k]; for (const k of [...R.refs.keys()]) if (k.startsWith(`refs/remotes/${n}/`)) R.refs.delete(k); for (const k of Object.keys(R.cfg)) { const m = /^branch\.(.+)\.remote$/.exec(k); if (m && R.cfg[k] === n) { delete R.cfg[k]; delete R.cfg[`branch.${m[1]}.merge`] } } } else if (s === 'get-url') io.out(urlOf(R, n) + '\n'); else if (s === 'set-url') R.cfg[`remote.${n}.url`] = u; else if (s === 'rename') { for (const k of Object.keys(R.cfg)) if (k.startsWith(`remote.${n}.`)) { R.cfg[k.replace(`remote.${n}.`, `remote.${u}.`)] = R.cfg[k].replace(`refs/remotes/${n}/`, `refs/remotes/${u}/`); delete R.cfg[k] } for (const k of [...R.refs.keys()]) if (k.startsWith(`refs/remotes/${n}/`)) { R.refs.set(k.replace(`remotes/${n}/`, `remotes/${u}/`), R.refs.get(k)); R.refs.delete(k) } } else if (s === 'prune') return cmd.fetch(['--prune', n], io); else if (s === 'show') { const X = remote(urlOf(R, n)); io.out(`* remote ${n}\n  Fetch URL: ${urlOf(R, n)}\n  Push  URL: ${urlOf(R, n)}\n  HEAD branch: main\n  Remote branches:\n${X ? [...X.refs.keys()].filter(k => k.startsWith('refs/heads/')).map(k => '    ' + k.slice(11) + ' tracked\n').join('') : ''}`) } else fail(`error: unknown subcommand: \`${s}'`, 129) }
    const noRemote = (n, u) => die(u ? `repository '${u}' does not exist` : `'${n}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`)
    function fetchR(R, io, n, o) {
      const u = urlOf(R, n); if (!u) noRemote(n); const X = remote(u); if (!X) { io.err(`ERROR: Repository not found.\n`); die('Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.') }
      const rows = [], new_ = []
      if (o.prune) for (const k of [...R.refs.keys()]) if (k.startsWith(`refs/remotes/${n}/`) && !k.endsWith('/HEAD') && !X.refs.has('refs/heads/' + k.slice(14 + n.length))) { R.refs.delete(k); rows.push([' - [deleted]        ', '(none)', k.slice(13)]) }
      for (const k of [...X.refs.keys()].sort(cmp)) { const id = X.refs.get(k); if (k.startsWith('refs/heads/')) { const t = `refs/remotes/${n}/${k.slice(11)}`, old = R.refs.get(t); if (old === id) continue; copy(X, R, [id]); if (!old) rows.push([' * [new branch]     ', k.slice(11), t.slice(13)]); else { const ff = isAnc(R, old, id); rows.push([ff ? `   ${T7(old)}..${T7(id)} ` : ` + ${T7(old)}...${T7(id)}`, k.slice(11), t.slice(13), ff ? '' : '  (forced update)']) } R.refs.set(t, id); logRef(R, t, old, id, old ? 'fetch origin: fast-forward' : 'fetch origin: storing head') } else if (k.startsWith('refs/tags/') && !R.refs.has(k)) { copy(X, R, [id]); R.refs.set(k, id); new_.push([' * [new tag]        ', k.slice(10), k.slice(10)]) } }
      rows.push(...new_); const w = Math.max(10, ...rows.map(r => r[1].length)); if (rows.length && !o.q) io.err(`From ${showUrl(u).replace(/\.git$/, '')}\n` + rows.map(r => `${r[0]} ${r[1].padEnd(w)} -> ${r[2]}${r[3] || ''}\n`).join('')); return X
    }
    cmd.fetch = (a, io) => { const [o, r] = getopt('git fetch', a, 'pqt', { prune: 'p', all: 'all', tags: 't', quiet: 'q' }, 129), R = need(), b = branch(R), u = b && upOf(R, b), n = r[0] || (u ? u.remote : 'origin'); fetchR(R, io, n, { prune: o.p || getCfg(R, 'fetch.prune') === 'true', q: o.q }) }
    cmd.pull = (a, io) => {
      const [o, r] = getopt('git pull', a, 'rqp', { rebase: 'r?', 'no-rebase': 'nr', 'ff-only': 'ffonly', ff: 'ff', 'no-ff': 'noff', autostash: 'ast', prune: 'p', 'no-edit': 'ne', 'allow-unrelated-histories': 'unrel' }, 129), R = need(), b = branch(R)
      if (R.op && R.op.k === 'merge') { if (R.um.size) { io.err(`error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`); return 128 } die('You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.') }
      const u = b && upOf(R, b), n = r[0] || (u ? u.remote : 'origin'); let br = r[1] || (u ? u.ref.slice(11) : null); fetchR(R, io, n, { prune: o.p })
      if (!br) { io.err(`There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${n}/<branch> ${b}\n\n`); return 1 }
      const id = R.refs.get(`refs/remotes/${n}/${br}`), h = headId(R); if (!id) { if (!r[1]) { io.err(`Your configuration specifies to merge with the ref 'refs/heads/${br}'\nfrom the remote, but no such ref was fetched.\n`); return 1 } die(`couldn't find remote ref ${br}`) } R.fetchHead = id
      const rb = o.r ? o.r !== 'false' : o.nr ? false : getCfg(R, 'pull.rebase') !== undefined ? getCfg(R, 'pull.rebase') !== 'false' : null, ffo = o.ffonly || (getCfg(R, 'pull.ff') === 'only' && !o.r && !o.nr)
      if (h && !isAnc(R, id, h) && !isAnc(R, h, id) && rb === null && !ffo && !o.noff && getCfg(R, 'pull.ff') === undefined) { io.err('hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint: \nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint: \nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\n'); die('Need to specify how to reconcile divergent branches.') }
      if (rb) return h && isAnc(R, h, id) && !o.f ? doMerge(R, io, id, `${n}/${br}`, { log: 'pull --rebase' }) : cmd.rebase([...(o.ast ? ['--autostash'] : []), `${n}/${br}`], io)
      const url = showUrl(urlOf(R, n)).replace(/\.git$/, ''); return doMerge(R, io, id, `${n}/${br}`, { log: 'pull', ffonly: ffo, noff: o.noff, unrel: o.unrel, lb: id, msg: `Merge branch '${br}' of ${url}${!quietB(b) && b !== br ? ` into ${b}` : ''}` })
    }
    cmd.push = (a, io) => {
      const [o, r] = getopt('git push', a, 'ufdqn', { 'set-upstream': 'u', force: 'f', 'force-with-lease': 'lease?', 'force-if-includes': 'x', delete: 'd', tags: 'tags', all: 'all', 'follow-tags': 'ft', 'dry-run': 'n' }, 129), R = need(), b = branch(R), up = b && upOf(R, b), n = r[0] || (up ? up.remote : Object.keys(R.cfg).some(k => k === 'remote.origin.url') ? 'origin' : null)
      if (!n) die('No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n')
      const u = urlOf(R, n); if (!u) noRemote(n); const X = remote(u); if (!X) { io.err('ERROR: Repository not found.\n'); die('Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.') }
      let sp2 = r.slice(1)
      if (!sp2.length && !o.tags) { if (!b) die('You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push ' + n + ' HEAD:<name-of-remote-branch>\n'); if (!up && !o.u && getCfg(R, 'push.autosetupremote') !== 'true') die(`The current branch ${b} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${n} ${b}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`); sp2 = [b]; if (getCfg(R, 'push.autosetupremote') === 'true' && !up) o.u = 1 } if (o.all) sp2 = [...R.refs.keys()].filter(k => k.startsWith('refs/heads/')).map(k => k.slice(11))
      if (hook(R, 'pre-push', io, [n, u])) fail(`error: failed to push some refs to '${u}'`)
      const rows = [], bad = [], ups = []
      const one = (src, dst, f) => {
        const isTag = R.refs.has('refs/tags/' + src) && !R.refs.has('refs/heads/' + src), k = (isTag ? 'refs/tags/' : 'refs/heads/') + dst, old = X.refs.get(k), id = src === '' ? null : isTag ? R.refs.get('refs/tags/' + src) : crev(R, src, true); if (src !== '' && !id) { io.err(`error: src refspec ${src} does not match any\n`); bad.push(1); return } const tr = `refs/remotes/${n}/${dst}`, nm = src === 'HEAD' ? 'HEAD' : src
        if (src === '') { if (!old) { io.err(`error: unable to delete '${dst}': remote ref does not exist\n`); bad.push(1); return } X.refs.delete(k); R.refs.delete(tr); rows.push(` - [deleted]         ${dst}\n`); return }
        if (old === id) { if (o.u) ups.push([src, dst]); R.refs.set(tr, id); return }
        if (X.prot && X.prot.includes(dst) && !isTag) { rows.push(` ! [remote rejected] ${nm} -> ${dst} (protected branch hook declined)\n`); io.err(`remote: error: GH006: Protected branch update failed for refs/heads/${dst}.\nremote: error: Changes must be made through a pull request.\n`); bad.push('p'); return }
        if (old && !isTag) { const known = R.o.has(old), ff = known && isAnc(R, old, id); if (!ff) { if (o.lease && !f && !o.f) { if (R.refs.get(tr) !== old) { rows.push(` ! [rejected]        ${nm} -> ${dst} (stale info)\n`); bad.push('s'); return } } else if (!o.f && !f) { rows.push(` ! [rejected]        ${nm} -> ${dst} (${known ? 'non-fast-forward' : 'fetch first'})\n`); bad.push(known ? 'nff' : 'ff'); return } copy(R, X, [id]); X.refs.set(k, id); R.refs.set(tr, id); rows.push(` + ${T7(old)}...${T7(id)} ${nm} -> ${dst} (forced update)\n`); if (o.u) ups.push([src, dst]); return } } else if (old && isTag && !o.f) { rows.push(` ! [rejected]        ${src} -> ${dst} (already exists)\n`); bad.push('t'); return }
        copy(R, X, [id]); X.refs.set(k, id); if (!isTag) { const po = R.refs.get(tr); R.refs.set(tr, id); logRef(R, tr, po, id, 'update by push') } rows.push(old ? `   ${T7(old)}..${T7(id)}  ${nm} -> ${dst}\n` : ` * [new ${isTag ? 'tag' : 'branch'}]${isTag ? '         ' : '      '}${nm} -> ${dst}\n`); if (o.u && !isTag) ups.push([src === 'HEAD' ? b : src, dst])
      }
      for (let s of sp2) { let f = false; if (s[0] === '+') { f = true; s = s.slice(1) } if (o.d) one('', s); else if (s.includes(':')) { const [x, y] = s.split(':'); one(x, y.replace(/^refs\/heads\//, ''), f) } else one(s, s === 'HEAD' ? b : s, f) }
      if (o.tags || o.ft) for (const k of [...R.refs.keys()]) if (k.startsWith('refs/tags/')) one(k.slice(10), k.slice(10))
      if (rows.length && (!o.q || bad.length)) io.err(`To ${showUrl(u)}\n` + rows.join('')); else if (!bad.length && !o.q) io.err('Everything up-to-date\n'); for (const [s, d] of ups) { setUp(R, s, `${n}/${d}`); if (!o.q) io.out(`branch '${s}' set up to track '${n}/${d}'.\n`) }
      if (bad.length) { const h = bad.includes('ff') ? 'hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.\n' : bad.includes('nff') ? 'hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.\n' : bad.includes('t') ? 'hint: Updates were rejected because the tag already exists in the remote.\n' : ''; io.err(`error: failed to push some refs to '${u}'\n${h}`); return 1 }
    }
    cmd.clone = (a, io) => {
      const [o, r] = getopt('git clone', a, 'b:q', { branch: 'b:', depth: 'depth:', bare: 'bare', 'single-branch': 'sb' }, 129), u = r[0]; if (!u) die('You must specify a repository to clone.', 129); const d = r[1] || sh.base(u.replace(/\.git$/, '').replace(':', '/')), ex = sh.get(d); if (ex && ex.t === 'd' && ex.c.size) die(`destination path '${d}' already exists and is not an empty directory.`); const X = remote(u), loc = X && !/^(https?:|ssh:|[\w.-]+@)/.test(u) && !git.remotes[norm(u)], U1 = loc ? sh.abs(u) : u, dn = !o.q && loc ? 'done.\n' : ''; if (!o.q) io.err(`Cloning into '${d}'...\n${X && X.refs.size ? dn : ''}`); if (!X) { io.err('ERROR: Repository not found.\n'); die('Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.') }
      sh.mkdirp(d); cmd.init([d], { ...io, out() {} }); const R = sh.get(d + '/.git').repo; R.cfg['remote.origin.url'] = U1; R.cfg['remote.origin.fetch'] = '+refs/heads/*:refs/remotes/origin/*'; fetchR(R, { ...io, err() {} }, 'origin', { q: true }); const b = o.b || X.head.ref.slice(11), id = R.refs.get('refs/remotes/origin/' + b)
      if (!id) { if (!X.refs.size) { io.err('warning: You appear to have cloned an empty repository.\n' + dn); R.cfg[`branch.${b}.remote`] = 'origin'; R.cfg[`branch.${b}.merge`] = 'refs/heads/' + b } else die(`Remote branch ${b} not found in upstream origin`); R.head = { ref: 'refs/heads/' + b }; return } R.refs.set('refs/remotes/origin/HEAD', id); R.head = { ref: 'refs/heads/' + b }; R.refs.set('refs/heads/' + b, id); logRef(R, 'HEAD', null, id, 'clone: from ' + u); logRef(R, 'refs/heads/' + b, null, id, 'clone: from ' + u); setUp(R, b, 'origin/' + b); const w = R.work; for (const [p, e] of cTree(R, id)) writeW(R, p, text(R, e.h), e.m); R.ix = new Map(cTree(R, id)); void w; sync(R)
    }

    /* ---------- .git ichini fayl sifatida ko‘rsatish ---------- */
    function sync(R) {
      const g = sh.get(R.work + '/.git'); if (!g || g.repo !== R) return
      const set = (p, s) => { const parts = p.split('/'); let n = g; for (let i = 0; i < parts.length - 1; i++) { let k = n.c.get(parts[i]); if (!k || k.t !== 'd') { k = sh.mkD(); n.c.set(parts[i], k) } n = k } const nm = parts[parts.length - 1], o = n.c.get(nm); if (o && o.t === 'f') { if (o.s !== s) { o.s = s; o.mt = sh.clock } } else n.c.set(nm, sh.mkF(s)) }
      for (const k of ['refs', 'logs', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'MERGE_MSG', 'ORIG_HEAD']) g.c.delete(k)
      for (const d of ['refs/heads', 'refs/tags', 'objects/info', 'objects/pack', 'info']) { let n = g; for (const x of d.split('/')) { let k = n.c.get(x); if (!k) { k = sh.mkD(); n.c.set(x, k) } n = k } }
      set('HEAD', R.head.ref ? `ref: ${R.head.ref}\n` : R.head.id + '\n'); set('config', ini(R.cfg)); set('description', "Unnamed repository; edit this file 'description' to name the repository.\n"); if (R.ix.size) set('index', '(binar fayl: ' + R.ix.size + ' ta yozuv — `git ls-files -s` bilan ko‘ring)\n')
      for (const [k, v] of R.refs) set(k, v + '\n'); for (const [k, l] of R.logs) if (l.length) set('logs/' + k, l.map(x => `${x.o} ${x.n} ${x.an} <${x.ae}> ${x.t} +0500\t${x.msg}\n`).join(''))
      const od = g.c.get('objects'); for (const h of R.o.keys()) { const a = h.slice(0, 2), b = h.slice(2); let n = od.c.get(a); if (!n) { n = sh.mkD(); od.c.set(a, n) } if (!n.c.has(b)) n.c.set(b, sh.mkF(`(zlib bilan siqilgan ${R.o.get(h).type} — \`git cat-file -p ${h.slice(0, 7)}\` bilan oching)\n`, 0o444)) }
      if (R.op && R.op.k === 'merge') { set('MERGE_HEAD', R.op.id + '\n'); set('MERGE_MSG', R.op.msg + '\n') } if (R.op && R.op.k === 'cherry-pick') set('CHERRY_PICK_HEAD', R.op.id + '\n'); if (R.orig) set('ORIG_HEAD', R.orig + '\n')
      g.repo = R
    }

    /* ================= kirish nuqtasi ================= */
    sh.cmds.git = (a, io) => {
      a = a.slice(); sh.clock += 60; over = {}; const cwd = sh.cwd; sh.lastIo = null
      try {
        for (;;) { if (a[0] === '-C') { a.shift(); const d = a.shift(), n = sh.get(d); if (!n || n.t !== 'd') die(`cannot change to '${d}': No such file or directory`); sh.cwd = sh.abs(d) } else if (a[0] === '-c') { a.shift(); const x = a.shift(), i = x.indexOf('='); over[lc(x.slice(0, i))] = x.slice(i + 1) } else if (a[0] === '--no-pager' || a[0] === '-P') a.shift(); else break }
        let c = a.shift(); if (c === undefined || c === '-h' || c === '--help') { cmd.help([], io); return c ? 0 : 1 } if (c === '--version' || c === '-v') return cmd.version([], io)
        if (!cmd[c]) { const al = getCfg(find(), 'alias.' + c); if (al) { if (al[0] === '!') return sh.call(['bash', '-c', al.slice(1) + ' "$@"', 'git', ...a], io); const w = S.parse(al).items[0].ws.map(z => z.map(q => q.s ?? '').join('')); c = w.shift(); a = [...w, ...a] } }
        if (!cmd[c]) { const l = Object.keys(cmd), d = l.map(x => [lev(x, c), x]).sort((x, y) => x[0] - y[0]).filter(x => x[0] <= 2); throw new ShErr(`git: '${c}' is not a git command. See 'git --help'.${d.length ? `\n\nThe most similar command${d.length > 1 && d[1][0] === d[0][0] ? 's are' : ' is'}\n${d.filter(x => x[0] === d[0][0]).map(x => '\t' + x[1]).join('\n')}` : ''}`, 1) }
        if (/^(status|add|commit|restore|rm|mv|stash|merge|rebase|pull|switch|checkout|revert|cherry-pick|clean)$/.test(c)) { const B = find(); if (B && B.bare) die('this operation must be run in a work tree') }
        const r = cmd[c](a, io); return r == null ? 0 : r
      } catch (e) { if (e instanceof ShErr && /^git (\S+): (unrecognized|invalid|option)/.test(e.message)) { const m = /^git (\S+): (.*)$/.exec(e.message); e.message = `error: ${m[2].replace("unrecognized option '--", "unknown option `").replace(/^invalid option -- '(.)'$/, "unknown switch `$1'")}\nusage: git ${m[1]} [<options>]`; e.code = 129 } throw e } finally { const R = find(); if (R) sync(R); sh.cwd = cwd }
    }
    const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length] }
    git.resume = fn => { try { const r = fn(); const R = find(); if (R) sync(R); return r } catch (e) { const R = find(); if (R) sync(R); throw e } }
    git.complete = (sub, w) => { if (!sub) return Object.keys(cmd).filter(k => k.startsWith(w)).sort().map(k => k + ' '); const R = find(); if (!R) return null; if (/^(switch|checkout|merge|rebase|branch|log|cherry-pick|reset|push|show|diff)$/.test(sub) && !w.includes('/') || /^origin\//.test(w)) { const l = [...R.refs.keys()].filter(k => /^refs\/(heads|tags|remotes)\//.test(k)).map(k => k.replace(/^refs\/(heads|tags|remotes)\//, '')).filter(k => k.startsWith(w)); if (l.length) return l.map(k => k + ' ') } return null }

    /* ---------- vidjet va testlar uchun surat ---------- */
    git.snap = function (p) {
      const R = p instanceof Repo ? p : find(p); if (!R) return null
      const ids = R.bare ? [...R.refs.values()].map(x => peel(R, x)) : [...[...R.refs].filter(([k]) => k !== 'refs/stash').map(([, v]) => peel(R, v)), headId(R), ...(R.op && R.op.orig ? [R.op.orig] : []), ...(R.op && R.op.k === 'merge' ? [R.op.id] : [])].filter(Boolean)
      const live = new Set(walk(R, ids, []))
      const lost = R.bare ? [] : [...new Set((R.logs.get('HEAD') || []).map(l => l.n))].filter(h => !live.has(h) && obj(R, h)), all = walk(R, [...ids, ...lost], [], true)
      const s = R.bare ? null : state(R)
      return {
        head: R.bare ? null : headId(R), branch: R.bare ? null : branch(R), work: R.work,
        commits: all.map(h => { const c = obj(R, h); return { id: h, s: T7(h), msg: subj(c), body: c.msg, p: c.p, an: c.an, t: c.ct, lost: !live.has(h) } }),
        branches: Object.fromEntries([...R.refs].filter(([k]) => k.startsWith('refs/heads/')).map(([k, v]) => [k.slice(11), v])),
        remotes: Object.fromEntries([...R.refs].filter(([k]) => k.startsWith('refs/remotes/') && !k.endsWith('/HEAD')).map(([k, v]) => [k.slice(13), v])),
        tags: Object.fromEntries([...R.refs].filter(([k]) => k.startsWith('refs/tags/')).map(([k, v]) => [k.slice(10), peel(R, v)])),
        op: R.op ? R.op.k : null, stash: (R.logs.get('refs/stash') || []).length, bisect: !!R.bis,
        staged: s ? s.st.map(d => ({ p: d.p, x: d.x, from: d.from })) : [], unstaged: s ? s.un.map(d => ({ p: d.p, x: d.x })) : [], untracked: s ? s.nt : [], conflicts: s ? s.um : [], tracked: [...R.ix.keys()].sort(cmp), up: branch(R) && upOf(R, branch(R)) ? upOf(R, branch(R)).name : null,
      }
    }
    git.files = (rv, p) => { const R = find(p), id = R && crev(R, rv || 'HEAD', true); return id ? Object.fromEntries([...cTree(R, id)].map(([k, e]) => [k, text(R, e.h)])) : null }
    git.Repo = Repo
    for (const [u, f] of Object.entries(o0.remotes || {})) { git.mkRemote(u); if (f) f.forEach(c => git.peer(u, c.files, c.msg, c)) }
    if (o0.identity !== false) sh.put(sh.vars.HOME + '/.gitconfig', ini(git.cfg))
  }
})(typeof globalThis !== 'undefined' ? globalThis : window)
