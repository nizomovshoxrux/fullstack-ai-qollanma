/* O‘quv terminali: virtual fayl tizimi + bash sintaksisi + coreutils buyruqlari.
   Haqiqiy tizimga tegmaydi — hammasi xotirada. Git — git-emu.js da.
   Klassik skript: sandbox’ga ?raw bilan qo‘yiladi, ilovada esa oddiy import. API: globalThis.__shell.create(opts) */
;(function (G) {
  'use strict'

  /* ================= baytlar va xeshlar ================= */
  const te = new TextEncoder(), td = new TextDecoder()
  const utf8 = s => te.encode(s)
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('')
  const blen = s => utf8(s).length
  function pad512(b) {
    const l = b.length, n = (((l + 8) >> 6) + 1) * 64, m = new Uint8Array(n)
    m.set(b); m[l] = 0x80
    const dv = new DataView(m.buffer)
    dv.setUint32(n - 8, Math.floor(l / 0x20000000)); dv.setUint32(n - 4, (l << 3) >>> 0)
    return [dv, n]
  }
  function words(h) { const o = new Uint8Array(h.length * 4), dv = new DataView(o.buffer); h.forEach((x, i) => dv.setUint32(i * 4, x >>> 0)); return o }
  function sha1(b) {
    const [dv, n] = pad512(b), h = [0x67452301, 0xEFCDAB89, 0x98BADCFE, 0x10325476, 0xC3D2E1F0], w = new Uint32Array(80)
    for (let i = 0; i < n; i += 64) {
      for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4)
      for (let t = 16; t < 80; t++) { const x = w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16]; w[t] = (x << 1) | (x >>> 31) }
      let [a, c, d, e, f] = h
      for (let t = 0; t < 80; t++) {
        const [g, k] = t < 20 ? [(c & d) | (~c & e), 0x5A827999] : t < 40 ? [c ^ d ^ e, 0x6ED9EBA1] : t < 60 ? [(c & d) | (c & e) | (d & e), 0x8F1BBCDC] : [c ^ d ^ e, 0xCA62C1D6]
        const x = (((a << 5) | (a >>> 27)) + g + f + k + w[t]) >>> 0
        f = e; e = d; d = (c << 30) | (c >>> 2); c = a; a = x
      }
      h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + c) >>> 0; h[2] = (h[2] + d) >>> 0; h[3] = (h[3] + e) >>> 0; h[4] = (h[4] + f) >>> 0
    }
    return words(h)
  }
  let K256 = null
  function sha256(b) {
    if (!K256) {
      const pr = []; for (let i = 2; pr.length < 64; i++) if (pr.every(p => i % p)) pr.push(i)
      const fr = x => ((x - Math.floor(x)) * 4294967296) >>> 0
      K256 = { k: pr.map(p => fr(Math.cbrt(p))), h: pr.slice(0, 8).map(p => fr(Math.sqrt(p))) }
    }
    const [dv, n] = pad512(b), h = K256.h.slice(), w = new Uint32Array(64), rr = (x, s) => (x >>> s) | (x << (32 - s))
    for (let i = 0; i < n; i += 64) {
      for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4)
      for (let t = 16; t < 64; t++) { const a = w[t - 15], c = w[t - 2]; w[t] = (w[t - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[t - 7] + (rr(c, 17) ^ rr(c, 19) ^ (c >>> 10))) >>> 0 }
      const v = h.slice()
      for (let t = 0; t < 64; t++) {
        const e = v[4], a = v[0]
        const x = (v[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & v[5]) ^ (~e & v[6])) + K256.k[t] + w[t]) >>> 0
        const y = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & v[1]) ^ (a & v[2]) ^ (v[1] & v[2]))) >>> 0
        v.pop(); v[3] = (v[3] + x) >>> 0; v.unshift((x + y) >>> 0)
      }
      for (let j = 0; j < 8; j++) h[j] = (h[j] + v[j]) >>> 0
    }
    return words(h)
  }

  /* ================= xatolar va signallar ================= */
  class ShErr extends Error { constructor(m, code) { super(m); this.code = code == null ? 1 : code } }
  class Incomplete extends Error {}
  class Exit { constructor(c) { this.c = c } }
  class Loop { constructor(k, n) { this.k = k; this.n = n } }
  class Return { constructor(c) { this.c = c } }

  /* ================= parser ================= */
  const META = ' \t\n;&|<>()'
  // tirnoq/qavs juftini o‘tkazib yuborish: i — ochuvchi belgi o‘rni, qaytadi — yopuvchidan keyingi o‘rin
  function skipQ(s, i) {
    const c = s[i]
    if (c === "'") { const e = s.indexOf("'", i + 1); if (e < 0) throw new Incomplete("'"); return e + 1 }
    if (c === '"') { let j = i + 1; while (j < s.length && s[j] !== '"') { if (s[j] === '\\') j += 2; else if (s[j] === '$' || s[j] === '`') j = skipD(s, j); else j++ } if (j >= s.length) throw new Incomplete('"'); return j + 1 }
    return i + 1
  }
  function skipP(s, i, o, c) { // balanslangan qavs
    let d = 0, j = i
    for (; j < s.length; j++) {
      const x = s[j]
      if (x === '\\') { j++; continue }
      if (x === "'" || x === '"') { j = skipQ(s, j) - 1; continue }
      if (x === o) d++
      else if (x === c && --d === 0) return j + 1
    }
    throw new Incomplete(c)
  }
  function skipD(s, i) {
    if (s[i] === '`') { let j = i + 1; while (j < s.length && s[j] !== '`') j += s[j] === '\\' ? 2 : 1; if (j >= s.length) throw new Incomplete('`'); return j + 1 }
    if (s.startsWith('$((', i)) return skipP(s, i + 1, '(', ')')
    if (s[i + 1] === '(') return skipP(s, i + 1, '(', ')')
    if (s[i + 1] === '{') return skipP(s, i + 1, '{', '}')
    const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!-])/.exec(s.slice(i))
    return i + (m ? m[0].length : 1)
  }
  class Parser {
    constructor(src) { this.s = src; this.i = 0; this.here = [] }
    get c() { return this.s[this.i] }
    line() { let k = this.lk || 0, n = this.ln || 1; for (; k < this.i; k++) if (this.s[k] === '\n') n++; this.lk = k; this.ln = n; return n }
    ws() {
      for (;;) {
        if (this.c === ' ' || this.c === '\t') this.i++
        else if (this.c === '\\' && this.s[this.i + 1] === '\n') this.i += 2
        else if (this.c === '#') { while (this.i < this.s.length && this.c !== '\n') this.i++ }
        else break
      }
    }
    nl() { if (this.c === '\n') { this.i++; if (this.here.length) this.readHere(); return true } return false }
    wsnl() { do { this.ws() } while (this.nl()) }
    readHere() {
      for (const h of this.here) {
        const ls = []
        for (;;) {
          if (this.i >= this.s.length) throw new Incomplete('heredoc')
          let e = this.s.indexOf('\n', this.i); if (e < 0) e = this.s.length
          let l = this.s.slice(this.i, e); this.i = Math.min(this.s.length, e + 1)
          if (h.strip) l = l.replace(/^\t+/, '')
          if (l === h.end) break
          ls.push(l)
          if (e === this.s.length) throw new Incomplete('heredoc')
        }
        h.r.body = ls.length ? ls.join('\n') + '\n' : ''
      }
      this.here = []
    }
    get ps() { return this.c === '<' && this.s[this.i + 1] === '(' } // <(buyruq)
    raw() { // bitta xom so‘z
      const b = this.i
      if (this.ps) { this.i = skipP(this.s, this.i + 1, '(', ')'); return this.s.slice(b, this.i) }
      while (this.i < this.s.length) {
        const c = this.c
        if (META.includes(c)) break
        if (c === '\\') { if (this.i + 1 >= this.s.length) throw new Incomplete('\\'); this.i += 2 }
        else if (c === "'" || c === '"') this.i = skipQ(this.s, this.i)
        else if (c === '`' || (c === '$' && /[({]/.test(this.s[this.i + 1] || ''))) this.i = skipD(this.s, this.i)
        else this.i++
      }
      return this.s.slice(b, this.i)
    }
    peekWord() { this.ws(); const b = this.i; let w = ''; try { w = this.raw() } finally { this.i = b } return w }
    expect(w) { this.wsnl(); if (this.i >= this.s.length) throw new Incomplete(w); const b = this.i, x = w.length === 1 && META.includes(w) ? this.s[this.i++] : this.raw(); if (x !== w) { this.i = b; throw new ShErr(`syntax error near unexpected token \`${x || this.c || 'newline'}'`, 2) } }
    program() { const l = this.list([]); this.wsnl(); if (this.i < this.s.length) throw new ShErr(`syntax error near unexpected token \`${this.raw() || this.c}'`, 2); if (this.here.length) throw new Incomplete('heredoc'); return l }
    list(stop) {
      const items = []
      for (;;) {
        this.wsnl()
        if (this.i >= this.s.length) { if (stop.length) throw new Incomplete(stop[0]); break }
        if (stop.length && stop.some(w => META.includes(w[0]) ? this.s.startsWith(w, this.i) : this.peekWord() === w)) break
        if (this.c === ')') { if (stop.length) break; throw new ShErr("syntax error near unexpected token `)'", 2) }
        const b = this.i
        const n = this.andOr()
        n.src = this.s.slice(b, this.i).trim()
        this.ws()
        if (this.c === '&' && this.s[this.i + 1] !== '&') { n.bg = true; this.i++ }
        else if (this.c === ';' && this.s[this.i + 1] !== ';') this.i++
        else if (this.c === ';') { items.push(n); break }
        else if (this.c && this.c !== '\n' && this.c !== ')') throw new ShErr(`syntax error near unexpected token \`${this.s.startsWith('&&', this.i) || this.s.startsWith('||', this.i) ? this.s.slice(this.i, this.i + 2) : this.c}'`, 2)
        items.push(n)
      }
      return { t: 'list', items }
    }
    andOr() {
      let l = this.pipe()
      for (;;) {
        this.ws()
        const op = this.s.slice(this.i, this.i + 2)
        if (op !== '&&' && op !== '||') return l
        this.i += 2; this.wsnl()
        if (this.i >= this.s.length) throw new Incomplete(op)
        l = { t: op, l, r: this.pipe() }
      }
    }
    pipe() {
      this.ws()
      let neg = false
      if (this.peekWord() === '!') { this.raw(); neg = true; this.ws() }
      const cmds = [this.command()]
      for (;;) {
        this.ws()
        if (this.c === '|' && this.s[this.i + 1] !== '|') {
          this.i++; let both = false; if (this.c === '&') { this.i++; both = true }
          cmds[cmds.length - 1].both = both
          this.wsnl(); if (this.i >= this.s.length) throw new Incomplete('|'); cmds.push(this.command())
        } else break
      }
      return cmds.length === 1 && !neg ? cmds[0] : { t: 'pipe', cmds, neg }
    }
    redirs(n) { let r; while ((r = this.redir())) (n.rd ||= []).push(r) }
    redir() {
      this.ws()
      const m = /^(\d*)(<<<|<<-?|<|>>|>\||>&|>|&>>|&>)/.exec(this.s.slice(this.i, this.i + 8))
      if (!m) return null
      if (m[2] === '<' && this.s[this.i + m[0].length] === '(') return null
      this.i += m[0].length; this.ws()
      const r = { fd: m[1] === '' ? (m[2][0] === '<' ? 0 : 1) : Number(m[1]), op: m[2] }
      const w = this.raw()
      if (!w) throw new ShErr(`syntax error near unexpected token \`${this.c === '\n' || this.c == null ? 'newline' : this.c}'`, 2)
      if (r.op.startsWith('<<') && r.op !== '<<<') { r.q = /['"\\]/.test(w); this.here.push({ r, end: w.replace(/['"\\]/g, ''), strip: r.op === '<<-' }) } else r.w = parseWord(w)
      return r
    }
    command() {
      this.ws()
      const c = this.c
      if (c == null) throw new Incomplete('cmd')
      if (c === '(') {
        if (this.s[this.i + 1] === '(') { const b = this.i; this.i = skipP(this.s, this.i, '(', ')'); return this.tail({ t: 'arith', x: this.s.slice(b + 2, this.i - 2) }) }
        this.i++; const body = this.list([')']); this.expect(')'); return this.tail({ t: 'sub', body })
      }
      if (';&|)\n'.includes(c)) throw new ShErr(`syntax error near unexpected token \`${c === '\n' ? 'newline' : c}'`, 2)
      const w = this.peekWord()
      if (w === '{') { this.raw(); const body = this.list(['}']); this.expect('}'); return this.tail({ t: 'grp', body }) }
      if (w === 'if') return this.tail(this.ifc())
      if (w === 'while' || w === 'until') { this.raw(); const cond = this.list(['do']); this.expect('do'); const body = this.list(['done']); this.expect('done'); return this.tail({ t: 'while', cond, body, neg: w === 'until' }) }
      if (w === 'for') {
        this.raw(); this.ws()
        if (this.s.startsWith('((', this.i)) {
          const b = this.i; this.i = skipP(this.s, this.i, '(', ')')
          const p = this.s.slice(b + 2, this.i - 2).split(';'); this.ws(); if (this.c === ';') this.i++
          this.expect('do'); const body = this.list(['done']); this.expect('done')
          return this.tail({ t: 'forc', p, body })
        }
        const v = this.raw(); let words = null; this.ws()
        if (this.peekWord() === 'in') { this.raw(); words = []; for (;;) { this.ws(); if (this.c == null) throw new Incomplete('do'); if (';\n'.includes(this.c)) break; words.push(...this.words()) } }
        this.ws(); if (this.c === ';') this.i++
        this.expect('do'); const body = this.list(['done']); this.expect('done')
        return this.tail({ t: 'for', v, words, body })
      }
      if (w === 'case') {
        this.raw(); this.ws(); const x = parseWord(this.raw()); this.expect('in'); const arms = []
        for (;;) {
          this.wsnl(); if (this.i >= this.s.length) throw new Incomplete('esac')
          if (this.peekWord() === 'esac') break
          if (this.c === '(') this.i++
          const pats = []; for (;;) { this.ws(); pats.push(parseWord(this.raw())); this.ws(); if (this.c === '|') { this.i++; continue } break }
          this.expect(')'); const body = this.list([';;', 'esac']); arms.push({ pats, body }); this.wsnl(); if (this.s.startsWith(';;', this.i)) this.i += 2
        }
        this.expect('esac'); return this.tail({ t: 'case', x, arms })
      }
      if (w === 'function') { this.raw(); this.ws(); const name = this.raw(); this.ws(); if (this.c === '(') { this.i++; this.expect(')') } this.wsnl(); return { t: 'fn', name, body: this.command() } }
      if (w === '[[') { this.raw(); const p = []; for (;;) { this.wsnl(); if (this.i >= this.s.length) throw new Incomplete(']]'); if (this.s.startsWith('&&', this.i) || this.s.startsWith('||', this.i)) { p.push(this.s.slice(this.i, this.i + 2)); this.i += 2; continue } if ('()<>!'.includes(this.c)) { p.push(this.c); this.i++; continue } const r = this.raw(); if (r === ']]') break; if (r === '=~') { p.push('=~'); this.ws(); const b = this.i; while (this.i < this.s.length && !/\s/.test(this.c)) { if (this.c === '"' || this.c === "'") this.i = skipQ(this.s, this.i); else this.i++ } p.push(parseWord(this.s.slice(b, this.i))); continue } p.push(parseWord(r)) } return this.tail({ t: 'cond', p }) }
      const fm = /^([A-Za-z_][\w-]*)[ \t]*\([ \t]*\)/.exec(this.s.slice(this.i))
      if (fm) { this.i += fm[0].length; this.wsnl(); return { t: 'fn', name: fm[1], body: this.command() } }
      const n = { t: 'cmd', as: [], ws: [], ln: this.line() }
      for (;;) {
        this.redirs(n); this.ws()
        if (this.c == null || (META.includes(this.c) && !this.ps)) break
        const am = !n.ws.length && /^([A-Za-z_]\w*)(\+?=)/.exec(this.s.slice(this.i))
        if (am) { this.i += am[0].length; if (this.c === '(') { this.i++; const arr = []; for (;;) { this.wsnl(); if (this.c === ')') { this.i++; break } if (this.c == null) throw new Incomplete(')'); arr.push(...this.words()) } n.as.push({ k: am[1], arr, add: am[2] === '+=' }) } else n.as.push({ k: am[1], v: parseWord(this.raw()), add: am[2] === '+=' }) }
        else n.ws.push(...this.words())
      }
      if (!n.ws.length && !n.as.length && !n.rd) throw new ShErr(`syntax error near unexpected token \`${this.c}'`, 2)
      return n
    }
    words() { const r = this.raw(); return r.startsWith('<(') ? [parseWord(r)] : braces(r).map(parseWord) }
    tail(n) { this.redirs(n); return n }
    ifc() {
      this.raw(); const cond = this.list(['then']); this.expect('then')
      const body = this.list(['elif', 'else', 'fi']); this.wsnl()
      const w = this.peekWord()
      if (w === 'elif') return { t: 'if', cond, body, els: { t: 'list', items: [this.ifc()] } }
      let els = null
      if (w === 'else') { this.raw(); els = this.list(['fi']) }
      this.expect('fi')
      return { t: 'if', cond, body, els }
    }
  }
  // {a,b} va {1..5} — xom so‘z ustida
  function braces(w) {
    for (let i = 0; i < w.length; i++) {
      const c = w[i]
      if (c === '\\') { i++; continue }
      if (c === "'" || c === '"') { i = skipQ(w, i) - 1; continue }
      if (c === '$' || c === '`') { i = Math.max(i, skipD(w, i) - 1); continue }
      if (c !== '{') continue
      let d = 0, j = i; const cuts = [i]
      for (; j < w.length; j++) { const x = w[j]; if (x === '\\') { j++; continue } if (x === "'" || x === '"') { j = skipQ(w, j) - 1; continue } if (x === '{') d++; else if (x === '}' && --d === 0) break; else if (x === ',' && d === 1) cuts.push(j) }
      if (j >= w.length) continue
      const a = w.slice(0, i), z = w.slice(j + 1)
      let parts = null
      if (cuts.length > 1) { cuts.push(j); parts = cuts.slice(1).map((e, k) => w.slice(cuts[k] + 1, e)) } else {
        const m = /^(-?\d+|[a-zA-Z])\.\.(-?\d+|[a-zA-Z])(?:\.\.(-?\d+))?$/.exec(w.slice(i + 1, j))
        if (m) {
          const num = /\d/.test(m[1]) && /\d/.test(m[2]), f = num ? Number(m[1]) : m[1].charCodeAt(0), t = num ? Number(m[2]) : m[2].charCodeAt(0), st = Math.max(1, Math.abs(Number(m[3] || 1))), wd = num && /^-?0\d/.test(m[1]) ? m[1].length : 0
          parts = []; for (let k = f; f <= t ? k <= t : k >= t; k += f <= t ? st : -st) { parts.push(num ? String(k).padStart(wd, '0') : String.fromCharCode(k)); if (parts.length > 5000) break }
        }
      }
      if (!parts) continue
      return parts.flatMap(p => braces(p)).flatMap(p => braces(z).map(t => a + p + t))
    }
    return [w]
  }
  // so‘z bo‘laklari: {s,q} literal · {v} o‘zgaruvchi · {c} buyruq · {a} arifmetika
  function parseWord(w, inQ) {
    if (!inQ && w.startsWith('<(') && w.endsWith(')')) return [{ ps: w.slice(2, -1), q: true }]
    const out = []; let lit = ''
    const push = (p) => { if (lit) { out.push({ s: lit, q: !!inQ }); lit = '' } if (p) out.push(p) }
    for (let i = 0; i < w.length;) {
      const c = w[i]
      if (!inQ && c === "'") { const e = w.indexOf("'", i + 1); push(); out.push({ s: w.slice(i + 1, e), q: true }); i = e + 1; continue }
      if (!inQ && c === '"') { const e = skipQ(w, i); push(); const inner = parseWord(w.slice(i + 1, e - 1), true); out.push(...(inner.length ? inner : [{ s: '', q: true }])); i = e; continue }
      if (!inQ && c === '$' && w[i + 1] === "'") { let j = i + 2; while (j < w.length && w[j] !== "'") j += w[j] === '\\' ? 2 : 1; push(); out.push({ s: esc(w.slice(i + 2, j)), q: true }); i = j + 1; continue }
      if (c === '\\') {
        const n = w[i + 1]
        if (n === '\n') { i += 2; continue }
        if (inQ) { if (n && '$`"\\'.includes(n)) { lit += n; i += 2 } else { lit += c; i++ } } else { push(); out.push({ s: n || '\\', q: true }); i += 2 }
        continue
      }
      if (c === '`') { const e = skipD(w, i); push({ c: w.slice(i + 1, e - 1).replace(/\\([`\\$])/g, '$1'), q: !!inQ }); i = e; continue }
      if (c === '$') {
        const e = skipD(w, i), x = w.slice(i, e)
        if (x === '$') { lit += '$'; i++; continue }
        if (x.startsWith('$((') && x.endsWith('))')) push({ a: x.slice(3, -2), q: !!inQ })
        else if (x.startsWith('$(')) push({ c: x.slice(2, -1), q: !!inQ })
        else if (x.startsWith('${')) push({ ...param(x.slice(2, -1)), q: !!inQ })
        else push({ v: x.slice(1), q: !!inQ })
        i = e; continue
      }
      lit += c; i++
    }
    push()
    return out
  }
  function param(x) {
    let m
    if ((m = /^#([A-Za-z_]\w*|[@*]|\d+)(\[[@*]\])?$/.exec(x))) return { v: m[1], op: 'len', arr: !!m[2] }
    if ((m = /^([A-Za-z_]\w*|[0-9@*#?$!]+)(?:\[([^\]]+)\])?([\s\S]*)$/.exec(x))) {
      const [, v, ix, r] = m
      if (!r) return { v, ix }
      const o = /^(:-|:=|:\+|:\?|-|=|\+|\?|%%|%|##|#|\/\/|\/|\^\^|,,|\^|,|:)([\s\S]*)$/.exec(r)
      if (o) return { v, ix, op: o[1], x: o[2] }
    }
    throw new ShErr('${' + x + '}: bad substitution')
  }
  const ESC = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', e: '\x1b', E: '\x1b', f: '\f', v: '\v', '\\': '\\', "'": "'", '"': '"' }
  function esc(s) { return s.replace(/\\(x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{4}|0[0-7]{0,3}|[1-7][0-7]{0,2}|[\s\S])/g, (a, x) => x[0] === 'x' && x.length > 1 ? String.fromCharCode(parseInt(x.slice(1), 16)) : x[0] === 'u' && x.length > 1 ? String.fromCharCode(parseInt(x.slice(1), 16)) : /^[0-7]/.test(x) ? String.fromCharCode(parseInt(x, 8)) : x in ESC ? ESC[x] : a) }

  /* ================= naqsh va regex ================= */
  const CLS = { alpha: 'A-Za-z', digit: '0-9', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', blank: ' \\t', punct: '!-\\/:-@\\[-`{-~', xdigit: 'A-Fa-f0-9' }
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')
  function glob2re(g, path) {
    let r = ''
    for (let i = 0; i < g.length; i++) {
      const c = g[i]
      if (c === '\\') { r += reEsc(g[++i] || '\\'); continue }
      if (c === '*') { if (path && g[i + 1] === '*') { i++; if (g[i + 1] === '/') { i++; r += '(?:.*\\/)?' } else r += '.*' } else r += path ? '[^/]*' : '[\\s\\S]*'; continue }
      if (c === '?') { r += path ? '[^/]' : '[\\s\\S]'; continue }
      if (c === '[') { const e = g.indexOf(']', i + 2); if (e > 0) { let b = g.slice(i + 1, e); if (g[i + 1] === '[' && g[i + 2] === ':') { const e2 = g.indexOf(']]', i); if (e2 > 0) { b = g.slice(i + 1, e2 + 1); r += '[' + b.replace(/^!/, '^').replace(/\[:(\w+):\]/g, (a, k) => CLS[k] || a) + ']'; i = e2 + 1; continue } } r += '[' + b.replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'; i = e; continue } }
      r += reEsc(c)
    }
    return r
  }
  const globTest = (g, s) => new RegExp('^' + glob2re(g) + '$').test(s)
  function posix(p, ere) { // BRE/ERE → JS
    let r = ''
    for (let i = 0; i < p.length; i++) {
      const c = p[i], n = p[i + 1]
      if (c === '[') {
        let j = i + 1; if (p[j] === '^') j++; if (p[j] === ']') j++
        while (j < p.length && p[j] !== ']') { if (p[j] === '[' && p[j + 1] === ':') j = p.indexOf(':]', j) + 1; j++ }
        r += '[' + p.slice(i + 1, j).replace(/\\/g, '\\\\').replace(/\[:(\w+):\]/g, (a, k) => CLS[k] || a).replace(/^(\^?)\]/, '$1\\]').replace(/\[/g, '\\[') + ']'; i = j; continue
      }
      if (c === '\\') {
        i++
        if (n == null) { r += '\\\\'; continue }
        if (n === '<' || n === '>') { r += '\\b'; continue }
        if (!ere && '(){}|+?'.includes(n)) { r += n; continue }
        r += /[\wbBsSdDn]/.test(n) ? '\\' + n : reEsc(n); continue
      }
      if (!ere && '(){}|+?'.includes(c)) { r += '\\' + c; continue }
      if (!ere && c === '*' && (r === '' || r === '^')) { r += '\\*'; continue }
      if (!ere && c === '^' && i > 0 && !/(\\\(|\\\|)$/.test(p.slice(0, i))) { r += '\\^'; continue }
      if (!ere && c === '$' && i < p.length - 1 && !/^\\[)|]/.test(p.slice(i + 1))) { r += '\\$'; continue }
      if (ere && c === '{' && !/^\{\d*,?\d*\}/.test(p.slice(i))) { r += '\\{'; continue }
      r += c === '/' ? '\\/' : c
    }
    return r
  }
  function mkRe(p, ere, fl, who) { try { return new RegExp(posix(p, ere), fl || '') } catch (e) { throw new ShErr(`${who || 'grep'}: noto‘g‘ri ifoda: ${p}`, 2) } }

  const lines = s => { if (s === '') return []; const a = s.split('\n'); if (a[a.length - 1] === '') a.pop(); return a }
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
  // POSIX qatorlar: UTF-16 emas, kod nuqtalari bo‘yicha (bizga yetarli)
  const human = n => { if (n < 1024) return String(n); let u = -1; do { n /= 1024; u++ } while (n >= 1024 && u < 4); return (n < 10 ? Math.ceil(n * 10) / 10 : Math.ceil(n)).toFixed(n < 10 ? 1 : 0) + 'KMGTP'[u] }
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAY = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')

  function getopt(who, a, short, long, code) {
    const o = {}, r = []
    for (let i = 0; i < a.length; i++) {
      const x = a[i]
      if (x === '--') { r.push(...a.slice(i + 1)); break }
      if (x.startsWith('--') && x.length > 2) {
        const e = x.indexOf('='), k = e < 0 ? x.slice(2) : x.slice(2, e), L = long || {}
        const hit = L[k] || (Object.keys(L).filter(z => z.startsWith(k)).length === 1 ? L[Object.keys(L).find(z => z.startsWith(k))] : null)
        if (!hit) throw new ShErr(`${who}: unrecognized option '${x}'`, code || 1)
        if (hit.endsWith(':')) { const kk = hit.slice(0, -1), v = e < 0 ? a[++i] : x.slice(e + 1); if (v === undefined) throw new ShErr(`${who}: option '--${k}' requires an argument`, code || 1); (o[kk + '$'] ||= []).push(v); o[kk] = v } else o[hit.replace('?', '')] = e < 0 ? true : x.slice(e + 1)
      } else if (x[0] === '-' && x.length > 1) {
        for (let j = 1; j < x.length; j++) {
          const c = x[j], at = short.indexOf(c)
          if (at < 0 || c === ':') throw new ShErr(`${who}: invalid option -- '${c}'`, code || 1)
          if (short[at + 1] === ':') { const v = x.slice(j + 1) || a[++i]; if (v === undefined) throw new ShErr(`${who}: option requires an argument -- '${c}'`, code || 1); (o[c + '$'] ||= []).push(v); o[c] = v; break }
          o[c] = (o[c] || 0) + 1
        }
      } else r.push(x)
    }
    return [o, r]
  }

  /* ================= shell ================= */
  function create(cfg) {
    cfg = cfg || {}
    const sh = {
      user: cfg.user || 'aziz', host: cfg.host || 'dev', cwd: '', cols: cfg.cols || 80, color: !!cfg.color,
      vars: {}, exp: new Set(['HOME', 'USER', 'PATH', 'SHELL', 'PWD', 'LANG', 'TERM']), fns: {}, alias: {}, args: [], name: 'bash',
      set: { e: false, u: false, x: false, pipefail: false }, st: 0, clock: cfg.clock || Date.UTC(2026, 11, 24, 4, 0, 0) / 1000, tz: 5,
      opts: cfg, hist: [], jobs: [], bang: 0, pid: 4210, steps: 0, seen: [], hooks: {}, root: null, cmds: {}, bi: {},
    }
    let ino = 100
    const node = (t, x) => Object.assign({ t, u: sh.su ? 'root' : sh.user, mt: sh.clock, i: ino++ }, x)
    const mkD = (m) => node('d', { c: new Map(), m: m == null ? 0o755 : m })
    const mkF = (s, m) => node('f', { s: s || '', m: m == null ? 0o644 : m })
    sh.root = mkD(); sh.root.u = 'root'

    /* ---------- yo‘llar ---------- */
    const abs = (p, base) => {
      const out = p.startsWith('/') ? [] : (base || sh.cwd).split('/').filter(Boolean)
      for (const x of p.split('/')) { if (!x || x === '.') continue; if (x === '..') out.pop(); else out.push(x) }
      return '/' + out.join('/')
    }
    const can = (n, bit) => sh.su || (((n.u === sh.user ? n.m >> 6 : n.m) & bit) === bit)
    // yo‘l bo‘ylab yurish; er: {code} qaytaradi
    function walk(p, follow, depth) {
      if ((depth || 0) > 20) return { er: 'Too many levels of symbolic links' }
      const seg = abs(p).split('/').filter(Boolean); let n = sh.root, par = null, cur = ''
      for (let i = 0; i < seg.length; i++) {
        if (n.t !== 'd') return { er: 'Not a directory' }
        if (!can(n, 1)) return { er: 'Permission denied' }
        const k = n.c.get(seg[i]); par = n
        if (!k) return { er: 'No such file or directory', par: i === seg.length - 1 ? n : null, name: seg[i] }
        cur += '/' + seg[i]; n = k
        if (n.t === 'l' && (i < seg.length - 1 || follow !== false)) { const r = walk(abs(n.to, cur.slice(0, cur.lastIndexOf('/')) || '/'), true, (depth || 0) + 1); if (!r.n) return { er: r.er, name: seg[i], par: null }; n = r.n }
      }
      if (/\/$/.test(p) && n.t !== 'd') return { er: 'Not a directory' }
      return { n, par, name: seg[seg.length - 1] || '/' }
    }
    const get = (p, follow) => walk(p, follow).n || null
    const need = (who, p, pre) => { const r = walk(p); if (!r.n) throw new ShErr(`${who}: ${pre || ''}${p}: ${r.er}`); return r.n }
    function readFile(who, p) {
      const n = need(who, p)
      if (n.t === 'd') throw new ShErr(`${who}: ${p}: Is a directory`)
      if (!can(n, 4)) throw new ShErr(`${who}: ${p}: Permission denied`)
      return n.dev === 'null' ? '' : n.s
    }
    function writeFile(p, s, add) { // xatoda matn qaytaradi
      const r = walk(p)
      if (r.n) {
        if (r.n.t === 'd') return 'Is a directory'
        if (!can(r.n, 2)) return 'Permission denied'
        if (r.n.dev) return null
        r.n.s = add ? r.n.s + s : s; r.n.mt = sh.clock; r.n.gitm = null; return null
      }
      if (!r.par || /\/$/.test(p)) return r.er === 'No such file or directory' && /\/$/.test(p) ? 'Is a directory' : r.er
      if (!can(r.par, 2)) return 'Permission denied'
      r.par.c.set(r.name, mkF(s)); r.par.mt = sh.clock; return null
    }
    function mkdirp(p, m) { let n = sh.root; for (const x of abs(p).split('/').filter(Boolean)) { let k = n.c.get(x); if (k && k.t === 'l') k = get(k.to); if (!k) { k = mkD(m); n.c.set(x, k); n.mt = sh.clock } else if (k.t !== 'd') return x; n = k } return null }
    const put = (p, s, m, u) => { const d = p.slice(0, p.lastIndexOf('/')) || '/'; mkdirp(d); const f = mkF(s, m); if (u) f.u = u; get(d).c.set(p.slice(p.lastIndexOf('/') + 1), f); return f }
    const dirname = p => { const a = abs(p); return a.slice(0, a.lastIndexOf('/')) || '/' }
    const base = p => p.replace(/\/+$/, '').split('/').pop() || '/'
    const sorted = d => [...d.c.keys()].sort(cmp)
    const size = n => (n.t === 'd' ? 4096 : n.t === 'l' ? n.to.length : blen(n.s))
    Object.assign(sh, { abs, walk, get, put, mkdirp, writeFile, dirname, base, mkF, mkD, can, need, readFile })

    /* ---------- ranglar ---------- */
    const col = (io, c, s) => (sh.color && io.tty ? `\x1b[${c}m${s}\x1b[0m` : s)
    sh.col = col

    /* ---------- o‘zgaruvchilar ---------- */
    sh.vars = { HOME: '/home/' + sh.user, USER: sh.user, PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/bin/bash', LANG: 'uz_UZ.UTF-8', TERM: 'xterm-256color', PWD: '/home/' + sh.user }
    const V = k => {
      if (k === '?') return String(sh.st)
      if (k === '$') return '4210'
      if (k === '!') return sh.bang ? String(sh.bang) : ''
      if (k === '#') return String(sh.args.length)
      if (k === '0') return sh.name
      if (k === '-') return 'himBH'
      if (/^\d+$/.test(k)) return sh.args[k - 1]
      if (k === 'RANDOM') return String((sh.rnd = ((sh.rnd || 7) * 1103515245 + 12345) & 0x7fffffff) % 32768)
      if (k === 'SECONDS') return String(sh.clock - 1798084800)
      const v = sh.vars[k]
      return Array.isArray(v) ? v[0] : v
    }
    const setV = (k, v) => { if (sh.ro && sh.ro.has(k)) throw new ShErr(`bash: ${k}: readonly variable`); sh.vars[k] = v }

    /* ---------- kengaytirish ---------- */
    function pval(p, io) { // {v,op,x} → satr yoki massiv
      const isAll = p.v === '@' || p.v === '*'
      let val = isAll ? sh.args.slice() : p.ix != null ? (Array.isArray(sh.vars[p.v]) ? (p.ix === '@' || p.ix === '*' ? sh.vars[p.v].slice() : sh.vars[p.v][arith(p.ix)]) : p.ix === '0' || p.ix === '@' ? V(p.v) : undefined) : V(p.v)
      const x = () => wstr(parseWord(p.x || '', true), io)
      if (p.op === 'len') { if (isAll) return String(sh.args.length); if (p.arr) return String(Array.isArray(sh.vars[p.v]) ? sh.vars[p.v].length : val == null ? 0 : 1); return String([...(val || '')].length) }
      if (p.op && /^:?[-=+?]$/.test(p.op)) {
        const empty = val === undefined || (Array.isArray(val) && !val.length) || (p.op[0] === ':' && val === ''), k = p.op.slice(-1)
        if (k === '+') return empty ? '' : x()
        if (!empty) return val
        if (k === '-') return x()
        if (k === '=') { const v = x(); setV(p.v, v); return v }
        const e = new ShErr(`bash: ${p.v}: ${x() || 'parameter null or not set'}`, 1); e.fatal = sh.depth > 0; throw e
      }
      if (val === undefined) { if (sh.set.u && !isAll) { const e = new ShErr(`bash: ${p.v}: unbound variable`, 1); e.fatal = true; throw e } val = p.ix === '@' ? [] : '' }
      if (!p.op) return val
      const f = s => {
        s = String(s)
        if (p.op === ':') { const [a, b] = splitTop(p.x).map(t => (t === undefined || t === '' ? undefined : arith(t))); const st = a < 0 ? Math.max(0, s.length + a) : a || 0; return b === undefined ? s.slice(st) : b < 0 ? s.slice(st, s.length + b) : s.slice(st, st + b) }
        if (p.op === '^^') return s.toUpperCase()
        if (p.op === ',,') return s.toLowerCase()
        if (p.op === '^') return s.slice(0, 1).toUpperCase() + s.slice(1)
        if (p.op === ',') return s.slice(0, 1).toLowerCase() + s.slice(1)
        if (p.op[0] === '/') { const i = cutSlash(p.x), pat = wpat(parseWord(i < 0 ? p.x : p.x.slice(0, i)), io), rep = i < 0 ? '' : wstr(parseWord(p.x.slice(i + 1), false), io); return pat === '' ? s : s.replace(new RegExp(glob2re(pat).replace(/\[\\s\\S\]\*/g, '[\\s\\S]*'), p.op === '//' ? 'g' : ''), () => rep) }
        const pat = wpat(parseWord(p.x), io), long = p.op.length === 2
        if (p.op[0] === '#') { for (let i = long ? s.length : 0; long ? i >= 0 : i <= s.length; i += long ? -1 : 1) if (globTest(pat, s.slice(0, i))) return s.slice(i) } else for (let i = long ? 0 : s.length; long ? i <= s.length : i >= 0; i += long ? 1 : -1) if (globTest(pat, s.slice(i))) return s.slice(0, i)
        return s
      }
      return Array.isArray(val) ? val.map(f) : f(val)
    }
    const splitTop = s => { const i = s.indexOf(':', s[0] === ' ' ? 1 : 0); return i < 0 ? [s] : [s.slice(0, i), s.slice(i + 1)] }
    const cutSlash = s => { for (let i = 0; i < s.length; i++) { if (s[i] === '\\') { i++; continue } if (s[i] === "'" || s[i] === '"') { i = skipQ(s, i) - 1; continue } if (s[i] === '$') { i = Math.max(i, skipD(s, i) - 1); continue } if (s[i] === '/') return i } return -1 }
    // <(buyruq): natija vaqtinchalik /dev/fd/N faylida, nomi — argument
    function psub(src, io) { const st = sh.st, sb = sh.subst, t = capture(src, io, true), f = '/dev/fd/' + (63 - (sh.fdn = ((sh.fdn || 0) + 1) % 40)); sh.st = st; sh.subst = sb; mkdirp('/dev/fd'); put(f, t, 0o600); return f }
    function capture(src, io, keep) {
      let out = ''
      const sv = saveEnv(); let code = 0
      try { code = runList(new Parser(src).program(), { in: io.in, out: s => (out += s), err: io.err, tty: false }) } catch (e) { if (e instanceof Exit) code = e.c; else if (e instanceof Incomplete) throw new ShErr('bash: syntax error: unexpected end of file', 2); else throw e } finally { restoreEnv(sv) }
      sh.st = code; sh.subst = true
      return keep ? out : out.replace(/\n+$/, '')
    }
    const saveEnv = () => ({ vars: { ...sh.vars }, cwd: sh.cwd, args: sh.args, exp: new Set(sh.exp), set: { ...sh.set }, fns: { ...sh.fns } })
    const restoreEnv = s => { sh.vars = s.vars; sh.cwd = s.cwd; sh.args = s.args; sh.exp = s.exp; sh.set = s.set; sh.fns = s.fns }
    const pv = (p, io) => (p.s !== undefined ? p.s : p.ps !== undefined ? psub(p.ps, io) : p.c !== undefined ? capture(p.c, io) : p.a !== undefined ? String(arith(p.a, io)) : pval(p, io))
    const wstr = (ps, io) => ps.map((p, i) => { let v = pv(p, io); if (Array.isArray(v)) v = v.join(' '); if (i === 0 && !p.q && p.s !== undefined) v = tilde(v); return v }).join('')
    const wpat = (ps, io) => ps.map(p => { let v = pv(p, io); if (Array.isArray(v)) v = v.join(' '); return p.q ? v.replace(/[*?[\]\\]/g, '\\$&') : v }).join('')
    const tilde = s => (/^~(\/|$)/.test(s) ? sh.vars.HOME + s.slice(1) : s)
    // so‘z → bir nechta maydon (bo‘shliq bo‘yicha bo‘lish, glob)
    function fields(ps, io) {
      const out = []; let cur = null
      const add = (s, q) => { if (!cur) cur = { r: '', p: '', g: false, q: false }; cur.r += s; cur.p += q ? s.replace(/[*?[\]\\]/g, '\\$&') : s; if (!q && /[*?[]/.test(s)) cur.g = true; if (q) cur.q = true }
      const flush = () => { if (cur) { out.push(cur); cur = null } }
      ps.forEach((p, i) => {
        let v = pv(p, io)
        if (p.s !== undefined) { add(i === 0 && !p.q ? tilde(v) : v, p.q); return }
        if (Array.isArray(v)) {
          if (p.q && (p.v === '*' || p.ix === '*')) { add(v.join(' '), true); return }
          if (p.q) { v.forEach((x, j) => { if (j) flush(); add(x, true) }); return }
          v = v.join(' ')
        }
        if (p.q) { add(v, true); return }
        const ifs = sh.vars.IFS === undefined ? ' \t\n' : sh.vars.IFS
        if (ifs === '') { add(v, false); return }
        const re = new RegExp('[' + reEsc(ifs) + ']+'), bits = v.split(re)
        bits.forEach((b, j) => { if (j) flush(); if (b !== '') add(b, false) })
      })
      flush()
      return out.flatMap(f => { if (!f.g) return [f.r]; const m = globs(f.p); return m.length ? m : [f.r] })
    }
    function globs(p) {
      const ab = p[0] === '/', seg = p.split('/').filter((x, i) => x !== '' || i === 0 && !ab ? x !== '' : false)
      const dirOnly = p.endsWith('/')
      let cur = [ab ? '/' : '']
      seg.forEach((s, i) => {
        const nx = []
        for (const d of cur) {
          if (!/(^|[^\\])[*?[]/.test(s)) { const q = d + (d && !d.endsWith('/') ? '/' : '') + s.replace(/\\(.)/g, '$1'); if (get(q)) nx.push(q); continue }
          const dn = get(d || '.'); if (!dn || dn.t !== 'd' || !can(dn, 4)) continue
          if (s === '**') { nx.push(d); const rec = (pp, n) => { for (const k of sorted(n)) { const c = n.c.get(k); if (k[0] !== '.' && c.t === 'd') { const q = pp + (pp && !pp.endsWith('/') ? '/' : '') + k; nx.push(q); rec(q, c) } } }; if (sh.set.globstar) rec(d, dn); continue }
          const re = new RegExp('^' + glob2re(s) + '$')
          for (const k of sorted(dn)) if ((k[0] !== '.' || s[0] === '.') && re.test(k)) { const q = d + (d && !d.endsWith('/') ? '/' : '') + k; if (i < seg.length - 1 || dirOnly) { const c = get(q); if (!c || c.t !== 'd') continue } nx.push(q) }
        }
        cur = nx
      })
      return cur.filter(Boolean).map(x => (dirOnly ? x + '/' : x)).sort(cmp)
    }

    /* ---------- arifmetika ---------- */
    function arith(src, io) {
      if (io) src = wstr(parseWord(src, true), io); else if (/\$/.test(src)) src = wstr(parseWord(src, true), { in: '', out() {}, err() {} })
      const tk = src.match(/\d+|[A-Za-z_]\w*|\*\*|<=|>=|==|!=|&&|\|\||\+\+|--|[-+*/%]=|<<|>>|[-+*/%<>!()=?:,&|^~]/g) || []
      let i = 0
      const er = () => new ShErr(`bash: ${src}: syntax error: invalid arithmetic operator`, 1)
      const num = k => { const v = V(k); if (v === undefined || v === '') return 0; if (/^-?\d+$/.test(v)) return Number(v); return /^[A-Za-z_]\w*$/.test(v) && v !== k ? num(v) : (() => { throw new ShErr(`bash: ${v}: syntax error: invalid arithmetic operator`) })() }
      const prim = () => {
        const t = tk[i++]
        if (t === undefined) throw er()
        if (t === '(') { const v = com(); if (tk[i++] !== ')') throw er(); return v }
        if (t === '-') return -prim(); if (t === '+') return prim(); if (t === '!') return prim() ? 0 : 1; if (t === '~') return ~prim()
        if (t === '++' || t === '--') { const k = tk[i++], v = num(k) + (t === '++' ? 1 : -1); setV(k, String(v)); return v }
        if (/^\d/.test(t)) return /^0\d/.test(t) ? parseInt(t, 8) : Number(t)
        if (/^[A-Za-z_]/.test(t)) {
          const n = tk[i]
          if (n === '++' || n === '--') { i++; const v = num(t); setV(t, String(v + (n === '++' ? 1 : -1))); return v }
          if (n === '=' || /^[-+*/%]=$/.test(n || '')) { i++; const r = tern(); const v = n === '=' ? r : bin(n[0], num(t), r); setV(t, String(v)); return v }
          return num(t)
        }
        throw er()
      }
      const bin = (o, a, b) => { if ((o === '/' || o === '%') && b === 0) throw new ShErr(`bash: ${src}: division by 0 (error token is "${b}")`); return o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === '/' ? Math.trunc(a / b) : o === '%' ? a % b : o === '**' ? a ** b : o === '<' ? +(a < b) : o === '>' ? +(a > b) : o === '<=' ? +(a <= b) : o === '>=' ? +(a >= b) : o === '==' ? +(a === b) : o === '!=' ? +(a !== b) : o === '&&' ? +(!!a && !!b) : o === '||' ? +(!!a || !!b) : o === '&' ? a & b : o === '|' ? a | b : o === '^' ? a ^ b : o === '<<' ? a << b : a >> b }
      const PR = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10, '**': 11 }
      const expr = p => { let l = prim(); while (PR[tk[i]] >= p) { const o = tk[i++]; l = bin(o, l, expr(o === '**' ? PR[o] : PR[o] + 1)) } return l }
      const tern = () => { const c = expr(1); if (tk[i] === '?') { i++; const a = tern(); if (tk[i++] !== ':') throw er(); const b = tern(); return c ? a : b } return c }
      const com = () => { let v = tern(); while (tk[i] === ',') { i++; v = tern() } return v }
      if (!tk.length) return 0
      const v = com(); if (i < tk.length) throw er()
      return v
    }

    /* ---------- bajarish ---------- */
    const step = () => { if (++sh.steps > 60000) { const e = new ShErr('^C (cheksiz sikl — terminal to‘xtatdi)', 130); e.fatal = true; throw e } }
    function runList(l, io, top) {
      let st = 0
      for (const n of l.items) {
        if (top) top(n)
        st = n.bg ? bg(n, io) : exec(n, io)
        sh.st = st
        if (st && sh.set.e && !io.noE && n.t !== '&&' && n.t !== '||' && !(n.t === 'pipe' && n.neg)) throw new Exit(st)
      }
      return st
    }
    function bg(n, io) {
      const pid = sh.pid += 7, src = n.src.replace(/\s*&$/, '')
      const long = /^(sleep|npm|node|pnpm|python3?|tail -f|ping|while|\.\/)/.test(src)
      const j = { id: (sh.jobs.at(-1)?.id || 0) + 1, pid, src, run: long }
      if (long) { sh.jobs.push(j); sh.procs.push({ pid, u: sh.user, cmd: src, tty: 'pts/0', port: /(npm (run|start)|node .*server|vite)/.test(src) ? 3000 : null }) }
      sh.bang = pid; io.err(`[${j.id}] ${pid}\n`)
      if (!long) { exec(n, { ...io, in: '' }); io.err(`[${j.id}]+  Done                    ${src}\n`) }
      return 0
    }
    function redirect(rd, io, fn) {
      if (!rd || !rd.length) return fn(io)
      const x = { ...io }
      const sink = (path, add) => { const er = writeFile(path, '', add); if (er) throw new ShErr(`bash: ${path}: ${er}`); return s => { writeFile(path, s, true) } }
      try {
        for (const r of rd) {
          if (r.op === '<') { const f = target(r, io); const w = walk(f); if (!w.n) throw new ShErr(`bash: ${f}: ${w.er}`); if (w.n.t === 'd') { x.in = ''; x.inDir = f } else { if (!can(w.n, 4)) throw new ShErr(`bash: ${f}: Permission denied`); x.in = w.n.dev ? '' : w.n.s; x.inDir = null; x.inFile = true } } else if (r.op === '<<<') x.in = wstr(r.w, io) + '\n'
          else if (r.op.startsWith('<<')) x.in = r.q ? r.body : wstr(parseWord(r.body, true), io)
          else if (r.op === '>&') { const t = wstr(r.w, io); if (t === '1') { if (r.fd === 2) { x.err = x.out; x.ett = x.tty } } else if (t === '2') { if (r.fd === 1) { x.out = x.err; x.tty = false } } else if (t !== '-') throw new ShErr(`bash: ${t}: Bad file descriptor`); else if (r.fd === 2) x.err = () => {}; else x.out = () => {} } else if (r.op === '&>' || r.op === '&>>') { const s = sink(target(r, io), r.op === '&>>'); x.out = x.err = s; x.tty = false } else { const s = sink(target(r, io), r.op === '>>'); if (r.fd === 2) x.err = s; else { x.out = s; x.tty = false } }
          if (r.fd === 0) x.rdr = { s: x.in || '' }
        }
      } catch (e) { if (e instanceof ShErr && !e.fatal) { io.err(pfx(e.message) + '\n'); return e.code } throw e }
      return fn(x)
    }
    const target = (r, io) => { const f = fields(r.w, io); if (f.length !== 1) throw new ShErr('bash: ambiguous redirect'); return f[0] }
    function exec(n, io) {
      step()
      switch (n.t) {
        case '&&': case '||': { const a = exec(n.l, { ...io, noE: true }); sh.st = a; if ((n.t === '&&') !== (a === 0)) return a; const b = exec(n.r, io); if (b && sh.set.e && !io.noE) throw new Exit(b); return b }
        case 'pipe': {
          let st = 0, worst = 0
          if (n.cmds.length === 1) st = worst = exec(n.cmds[0], { ...io, noE: true })
          else {
            let inp = io.in
            n.cmds.forEach((c, i) => {
              const last = i === n.cmds.length - 1; let buf = ''
              const x = last ? { ...io, in: inp } : { in: inp, inDir: null, out: s => (buf += s), err: c.both ? s => (buf += s) : io.err, tty: false }
              x.piped = i > 0; x.noE = true; if (i) x.inFile = false; if (i) x.rdr = { s: inp || '' }
              const sv = saveEnv()
              try { st = exec(c, x) } catch (e) { if (e instanceof Exit) st = e.c; else throw e } finally { restoreEnv(sv) }
              if (st) worst = st
              inp = buf
            })
            if (sh.set.pipefail) st = worst
          }
          sh.st = st
          return n.neg ? (st ? 0 : 1) : st
        }
        case 'list': return runList(n, io)
        case 'grp': return redirect(n.rd, io, x => runList(n.body, x))
        case 'sub': return redirect(n.rd, io, x => { const sv = saveEnv(); try { return runList(n.body, x) } catch (e) { if (e instanceof Exit) return e.c; throw e } finally { restoreEnv(sv) } })
        case 'if': return redirect(n.rd, io, x => { const c = runList(n.cond, { ...x, noE: true }); return c === 0 ? runList(n.body, x) : n.els ? runList(n.els, x) : 0 })
        case 'while': return redirect(n.rd, io, x => {
          let st = 0; const inp = { ...x, noE: true, rdr: x.rdr || (x.rdr = { s: x.in || '' }) }
          for (;;) { step(); const c = runList(n.cond, inp); if ((c === 0) === !!n.neg) break; const r = loopBody(n.body, { ...x, rdr: inp.rdr }); if (r.brk) break; st = r.st }
          return st
        })
        case 'for': return redirect(n.rd, io, x => {
          let st = 0
          for (const w of n.words ? n.words.flatMap(p => fields(p, x)) : sh.args.slice()) { step(); setV(n.v, w); const r = loopBody(n.body, x); if (r.brk) break; st = r.st }
          return st
        })
        case 'forc': return redirect(n.rd, io, x => { let st = 0; if (n.p[0].trim()) arith(n.p[0], x); while (!n.p[1].trim() || arith(n.p[1], x)) { step(); const r = loopBody(n.body, x); if (r.brk) break; st = r.st; if (n.p[2].trim()) arith(n.p[2], x) } return st })
        case 'case': return redirect(n.rd, io, x => { const v = wstr(n.x, x); for (const a of n.arms) if (a.pats.some(p => globTest(wpat(p, x), v))) return runList(a.body, x); return 0 })
        case 'arith': return redirect(n.rd, io, x => (arith(n.x, x) ? 0 : 1))
        case 'cond': return redirect(n.rd, io, x => (cond(n.p, x) ? 0 : 1))
        case 'fn': sh.fns[n.name] = n.body; return 0
        case 'cmd': return simple(n, io)
      }
      return 0
    }
    function loopBody(b, io) { try { return { st: runList(b, io) } } catch (e) { if (e instanceof Loop) { if (e.n > 1) throw new Loop(e.k, e.n - 1); return { st: 0, brk: e.k === 'break' } } throw e } }
    // skript ichida bash xatosi “fayl: line N:” bilan chiqadi
    const pfx = m => (sh.depth && m.startsWith('bash: ') ? `${sh.name}: line ${sh.ln || 1}: ${m.slice(6)}` : m)
    function simple(n, io) {
      let av; if (n.ln) sh.ln = n.ln
      sh.subst = false
      try { av = n.ws.flatMap(w => fields(w, io)) } catch (e) { if (e instanceof ShErr) { io.err(pfx(e.message) + '\n'); if (e.fatal) throw new Exit(e.code); return e.code } throw e }
      if (av.length && sh.alias[av[0]] && !n.noAl) { const al = new Parser(sh.alias[av[0]]).program().items[0]; if (al && al.t === 'cmd') { const pre = al.ws.flatMap(w => fields(w, io)); av = [...pre, ...av.slice(1)] } }
      const doAs = () => { for (const a of n.as) { if (a.arr) { const v = a.arr.flatMap(w => fields(w, io)); setV(a.k, a.add ? [].concat(sh.vars[a.k] || [], v) : v) } else { const v = wstr(a.v, io); setV(a.k, a.add ? (V(a.k) || '') + v : v) } } }
      if (sh.set.x && av.length) io.err('+ ' + av.map(x => (/^[\w@%+=:,./-]+$/.test(x) ? x : `'${x}'`)).join(' ') + '\n')
      if (!av.length) return redirect(n.rd, io, () => { const b = sh.st; sh.st = 0; try { doAs() } catch (e) { if (e instanceof ShErr) { io.err(e.message + '\n'); return e.code } throw e } return sh.subst ? sh.st : (sh.st = b, 0) })
      return redirect(n.rd, io, x => {
        if (!n.as.length) return call(av, x)
        const old = {}, oe = new Set(sh.exp)
        for (const a of n.as) old[a.k] = sh.vars[a.k]
        doAs(); for (const a of n.as) sh.exp.add(a.k)
        try { return call(av, x) } finally { for (const k in old) if (old[k] === undefined) delete sh.vars[k]; else sh.vars[k] = old[k]; sh.exp = oe }
      })
    }
    function call(av, io) {
      const name = av[0], a = av.slice(1)
      sh.seen.push(av)
      if (sh.fns[name]) { const sa = sh.args, sl = sh.loc; sh.args = a; sh.loc = {}; if ((sh.fd = (sh.fd || 0) + 1) > 200) { sh.fd = 0; const e = new ShErr('bash: juda chuqur rekursiya', 1); e.fatal = true; throw e } try { return exec(sh.fns[name], io) } catch (e) { if (e instanceof Return) return e.c; throw e } finally { for (const k in sh.loc) if (sh.loc[k] === undefined) delete sh.vars[k]; else sh.vars[k] = sh.loc[k]; sh.args = sa; sh.loc = sl; sh.fd-- } }
      let f = sh.cmds[name]
      const inPath = f && (sh.bi[name] || V('PATH'))
      if (name.includes('/')) {
        const b = name.replace(/^(\/usr)?(\/local)?\/s?bin\//, '')
        if (sh.cmds[b] && b !== name) f = sh.cmds[b]
        else return script(name, a, io)
      } else if (!f || !inPath) {
        for (const d of (V('PATH') || '').split(':')) { const p = (d || '.') + '/' + name, nd = get(p); if (nd && nd.t === 'f' && nd.m & 0o111) return script(p, a, io) }
        io.err(pfx(`bash: ${name}: command not found`) + '\n'); return 127
      }
      try { const r = f(a, io, name); return r == null ? 0 : r } catch (e) {
        if (e instanceof ShErr && /^(ls|rm|cp|mv|mkdir|rmdir|touch|chmod|chown|ln|cut|tr|head|tail|sort|uniq|wc|cat|tee|du|comm|join|paste): (missing|invalid option|invalid mode|unrecognized option|option requires|you must)/.test(e.message)) e.message += `\nTry '${name} --help' for more information.`
        if (e instanceof ShErr) { io.err(pfx(e.message) + '\n'); if (e.fatal) throw new Exit(e.code); return e.code }
        throw e
      }
    }
    function script(p, a, io) {
      const r = walk(p)
      if (!r.n) { io.err(pfx(`bash: ${p}: ${r.er}`) + '\n'); return 127 }
      if (r.n.t === 'd') { io.err(`bash: ${p}: Is a directory\n`); return 126 }
      if (!(r.n.m & 0o111) || !can(r.n, 4)) { io.err(pfx(`bash: ${p}: Permission denied`) + '\n'); return 126 }
      const sb = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(r.n.s), itp = sb ? (/env$/.test(sb[1]) ? sb[2] : base(sb[1])) : 'bash'
      if (!/^(ba|da|z|k)?sh$/.test(itp)) { io.err(`${itp}: bu o‘quv terminalida faqat bash skriptlari ishlaydi\n`); return 126 }
      return runScript(r.n.s, p, a, io)
    }
    function runScript(src, name, a, io) { // alohida jarayon: faqat eksport qilinganlar o‘tadi
      if ((sh.depth = (sh.depth || 0) + 1) > 30) { sh.depth = 0; const e = new ShErr('bash: juda chuqur rekursiya', 1); e.fatal = true; throw e }
      const sv = saveEnv(), nm = sh.name, al = sh.alias
      sh.vars = Object.fromEntries(Object.entries(sh.vars).filter(([k]) => sh.exp.has(k))); sh.args = a; sh.name = name; sh.fns = {}; sh.alias = {}; sh.set = { e: false, u: false, x: false, pipefail: false }
      try { return runList(parse(src, name), { ...io, noE: false }) } catch (e) { if (e instanceof Exit) return e.c; if (e instanceof ShErr) { io.err(`${name}: ${e.message}\n`); return e.code } throw e } finally { restoreEnv(sv); sh.name = nm; sh.alias = al; sh.depth-- }
    }
    function parse(src, name) { try { return new Parser(src.replace(/\r\n/g, '\n')).program() } catch (e) { if (e instanceof Incomplete) throw new ShErr(`${name ? '' : 'bash: '}syntax error: unexpected end of file`, 2); throw e } }

    /* ---------- test / [[ ]] ---------- */
    function unary(o, v) {
      if (o === '-z') return v === ''; if (o === '-n') return v !== ''
      if (o === '-v') return V(v) !== undefined
      const n = get(v, o === '-L' || o === '-h' ? false : true)
      if (!n) return false
      return o === '-e' || o === '-a' ? true : o === '-f' ? n.t === 'f' : o === '-d' ? n.t === 'd' : o === '-L' || o === '-h' ? n.t === 'l' : o === '-s' ? size(n) > 0 : o === '-r' ? can(n, 4) : o === '-w' ? can(n, 2) : o === '-x' ? (n.m & 0o111) > 0 : false
    }
    const isN = (x, who) => { if (!/^\s*-?\d+\s*$/.test(x)) throw new ShErr(`bash: ${who}: ${x}: integer expression expected`, 2); return Number(x) }
    function binary(a, o, b, who) {
      if (o === '=' || o === '==') return a === b; if (o === '!=') return a !== b; if (o === '<') return a < b; if (o === '>') return a > b
      if (/^-(eq|ne|lt|le|gt|ge)$/.test(o)) { const x = isN(a, who), y = isN(b, who); return { '-eq': x === y, '-ne': x !== y, '-lt': x < y, '-le': x <= y, '-gt': x > y, '-ge': x >= y }[o] }
      if (o === '-nt' || o === '-ot') { const x = get(a), y = get(b); return o === '-nt' ? !!x && (!y || x.mt > y.mt) : !!y && (!x || x.mt < y.mt) }
      throw new ShErr(`bash: ${who}: ${o}: binary operator expected`, 2)
    }
    const UN = /^-[zneafdLhsrwxv]$/, BI = /^(=|==|!=|<|>|-(eq|ne|lt|le|gt|ge|nt|ot))$/
    function testArgs(a, who) {
      let i = 0
      const or = () => { let v = and(); while (a[i] === '-o') { i++; const r = and(); v = v || r } return v }
      const and = () => { let v = not(); while (a[i] === '-a') { i++; const r = not(); v = v && r } return v }
      const not = () => { if (a[i] === '!' && a.length - i > 1) { i++; return !not() } return prim() }
      const prim = () => {
        if (a[i] === '(' && a.length > 1) { i++; const v = or(); if (a[i++] !== ')') throw new ShErr(`bash: ${who}: \`)' expected`, 2); return v }
        if (i + 2 < a.length + 0 && BI.test(a[i + 1])) { const v = binary(a[i], a[i + 1], a[i + 2], who); i += 3; return v }
        if (UN.test(a[i]) && i + 1 < a.length) { const v = unary(a[i], a[i + 1]); i += 2; return v }
        return a[i++] !== ''
      }
      if (!a.length) return false
      const v = or()
      if (i < a.length) throw new ShErr(`bash: ${who}: too many arguments`, 2)
      return v
    }
    function cond(p, io) {
      let i = 0
      const S = x => (typeof x === 'string' ? x : wstr(x, io))
      const op = x => (typeof x === 'string' ? x : x && x.length === 1 && x[0].s !== undefined && !x[0].q ? x[0].s : null)
      const or = () => { let v = and(); while (p[i] === '||') { i++; const r = and(); v = v || r } return v }
      const and = () => { let v = not(); while (p[i] === '&&') { i++; const r = not(); v = v && r } return v }
      const not = () => { if (op(p[i]) === '!') { i++; return !not() } return prim() }
      const prim = () => {
        if (p[i] === '(') { i++; const v = or(); i++; return v }
        const u = op(p[i])
        if (u && UN.test(u) && p[i + 1] !== undefined && !BI.test(op(p[i + 1]) || '')) { const v = unary(u, S(p[i + 1])); i += 2; return v }
        const o = op(p[i + 1])
        if (o === '=~') { const m = mkRe(S(p[i + 2]), true, '', 'bash').exec(S(p[i])); if (m) sh.vars.BASH_REMATCH = m.map(x => x || ''); i += 3; return !!m }
        if (o === '==' || o === '=' || o === '!=') { const r = globTest(wpat(p[i + 2], io), S(p[i])); i += 3; return o === '!=' ? !r : r }
        if (o && BI.test(o)) { let a = S(p[i]), b = S(p[i + 2]); if (/^-(eq|ne|lt|le|gt|ge)$/.test(o)) { a = String(arith(a)); b = String(arith(b)) } const v = binary(a, o, b, '[['); i += 3; return v }
        return S(p[i++]) !== ''
      }
      return or()
    }

    /* ================= buyruqlar ================= */
    const C = sh.cmds
    const files = (who, r, io, f) => { // stdin yoki fayllar; har birida f(matn, nom)
      let st = 0
      if (!r.length) r = ['-']
      for (const p of r) {
        if (p === '-') { if (io.inDir) { io.err(`${who}: -: Is a directory\n`); st = 1; continue } if (io.in == null && !io.piped) { io.err(`${who}: klaviaturadan kutilyapti — bu terminalda fayl nomini bering yoki | orqali uzating\n`); return 1 } f(io.in || '', '-'); continue }
        try { f(readFile(who, p), p) } catch (e) { if (!(e instanceof ShErr)) throw e; io.err(e.message + '\n'); st = 1 }
      }
      return st
    }
    const bi = (names, f) => names.split(' ').forEach(k => { C[k] = f; sh.bi[k] = true })
    const df = (names, f) => names.split(' ').forEach(k => { C[k] = f })

    bi('pwd', (a, io) => io.out(sh.cwd + '\n'))
    bi('cd', (a, io) => {
      a = a.filter(x => x !== '--')
      if (a.length > 1) throw new ShErr('bash: cd: too many arguments')
      let p = a[0] === undefined ? sh.vars.HOME : a[0]
      if (p === '-') { if (!sh.vars.OLDPWD) throw new ShErr('bash: cd: OLDPWD not set'); p = sh.vars.OLDPWD; io.out(p + '\n') }
      const r = walk(p)
      if (!r.n) throw new ShErr(`bash: cd: ${p}: ${r.er}`)
      if (r.n.t !== 'd') throw new ShErr(`bash: cd: ${p}: Not a directory`)
      if (!can(r.n, 1)) throw new ShErr(`bash: cd: ${p}: Permission denied`)
      sh.vars.OLDPWD = sh.cwd; sh.cwd = abs(p); sh.vars.PWD = sh.cwd
    })
    const mode = n => (n.t === 'd' ? 'd' : n.t === 'l' ? 'l' : '-') + [6, 3, 0].map(s => { const b = ((n.t === 'l' ? 0o777 : n.m) >> s) & 7; return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-') }).join('')
    const loc = t => new Date((t + sh.tz * 3600) * 1000)
    const lsDate = t => { const d = loc(t); return `${MON[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}` }
    const nameCol = (io, k, n) => (n.t === 'd' ? col(io, '1;34', k) : n.t === 'l' ? col(io, '1;36', k) : n.m & 0o111 ? col(io, '1;32', k) : k)
    function columns(io, items) { // [ko‘rinish, uzunlik]
      if (!io.tty) return items.map(x => x[0] + '\n').join('')
      const n = items.length; if (!n) return ''
      for (let c = Math.min(n, 12); c >= 1; c--) {
        const rows = Math.ceil(n / c), w = []
        for (let i = 0; i < c; i++) w.push(Math.max(0, ...items.slice(i * rows, i * rows + rows).map(x => x[1])))
        if (c > 1 && w.reduce((s, x) => s + x + 2, -2) > sh.cols) continue
        if (c > 1 && (c - 1) * rows >= n) continue
        let o = ''
        for (let r = 0; r < rows; r++) { const ln = []; for (let i = 0; i < c; i++) { const x = items[i * rows + r]; if (x) ln.push(i * rows + r + rows < n ? x[0] + ' '.repeat(w[i] - x[1] + 2) : x[0]) } o += ln.join('') + '\n' }
        return o
      }
    }
    df('ls', (a, io) => {
      const [o, r] = getopt('ls', a, 'laA1hRtrSdFis', { all: 'a', 'almost-all': 'A', recursive: 'R', 'human-readable': 'h', color: 'color?', reverse: 'r', directory: 'd' }, 2)
      let st = 0; const list = r.length ? r : ['.'], fl = [], ds = []
      for (const p of list) { const w = walk(p, o.l || o.d ? false : true); let n = w.n; if (!n) { io.err(`ls: cannot access '${p}': ${w.er}\n`); st = 2; continue } if (n.t === 'l' && !o.d && /\/$/.test(p)) n = get(p); (n.t === 'd' && !o.d ? ds : fl).push([p, n]) }
      const order = e => { e.sort((x, y) => (o.t ? y[1].mt - x[1].mt : o.S ? size(y[1]) - size(x[1]) : 0) || cmp(x[0], y[0])); return o.r ? e.reverse() : e }
      const show = (es, total) => {
        const suf = n => (o.F ? (n.t === 'd' ? '/' : n.t === 'l' ? '@' : n.m & 0o111 ? '*' : '') : '')
        if (!o.l) { io.out(o['1'] ? es.map(([k, n]) => nameCol(io, k, n) + suf(n) + '\n').join('') : columns(io, es.map(([k, n]) => [nameCol(io, k, n) + suf(n), [...k].length + suf(n).length]))); return }
        const sz = n => (o.h ? human(size(n)) : String(size(n)))
        const w = Math.max(1, ...es.map(e => sz(e[1]).length)), wu = Math.max(...es.map(e => e[1].u.length), 1), wl = Math.max(1, ...es.map(e => String(nl(e[1])).length))
        if (total) { const b = es.reduce((s, e) => s + (e[1].t === 'l' ? 0 : e[1].t === 'd' ? 4 : Math.ceil(size(e[1]) / 4096) * 4), 0); io.out(`total ${o.h ? (b ? human(b * 1024) : 0) : b}\n`) }
        for (const [k, n] of es) io.out(`${mode(n)} ${String(nl(n)).padStart(wl)} ${n.u.padEnd(wu)} ${n.u.padEnd(wu)} ${sz(n).padStart(w)} ${lsDate(n.mt)} ${nameCol(io, k, n)}${n.t === 'l' ? ' -> ' + n.to : suf(n)}\n`)
      }
      const nl = n => (n.t === 'd' ? 2 + [...n.c.values()].filter(x => x.t === 'd').length : 1)
      if (fl.length) show(order(fl), false)
      const many = ds.length + fl.length > 1 || o.R; let first = !fl.length
      const dir = (p, n) => {
        if (many) { io.out((first ? '' : '\n') + p + ':\n') } first = false
        if (!can(n, 4)) { io.err(`ls: cannot open directory '${p}': Permission denied\n`); st = 2; return }
        let es = [...n.c.entries()].filter(([k]) => o.a || o.A || k[0] !== '.')
        if (o.a) es.push(['.', n], ['..', n === sh.root ? n : get(p + '/..') || n])
        es = order(es); show(es, true)
        if (o.R) for (const [k, c] of es) if (c.t === 'd' && k !== '.' && k !== '..') dir((p === '/' ? '' : p.replace(/\/$/, '')) + '/' + k, c)
      }
      for (const [p, n] of order(ds)) dir(p, n)
      return st
    })
    df('tree', (a, io) => {
      const [o, r] = getopt('tree', a, 'adL:I:')
      let nd = 0, nf = 0; const ig = o.I ? o.I.split('|') : []
      const rec = (n, pre, lv) => { let ks = sorted(n).filter(k => (o.a || k[0] !== '.') && !ig.some(g => globTest(g, k)) && (!o.d || n.c.get(k).t === 'd')); ks.forEach((k, i) => { const c = n.c.get(k), z = i === ks.length - 1; io.out(pre + (z ? '└── ' : '├── ') + nameCol(io, k, c) + (c.t === 'l' ? ' -> ' + c.to : '') + '\n'); if (c.t === 'd') { nd++; if (!o.L || lv < Number(o.L)) rec(c, pre + (z ? '    ' : '│   '), lv + 1) } else nf++ }) }
      for (const p of r.length ? r : ['.']) { const n = need('tree', p); io.out(col(io, '1;34', p) + '\n'); if (n.t === 'd') rec(n, '', 1) }
      io.out(`\n${nd} director${nd === 1 ? 'y' : 'ies'}${o.d ? '' : `, ${nf} file${nf === 1 ? '' : 's'}`}\n`)
    })
    df('cat', (a, io) => { const [o, r] = getopt('cat', a, 'nbsA', { number: 'n' }); let i = 0; return files('cat', r, io, s => { if (!o.n && !o.b) { io.out(s); return } const ls = lines(s); io.out(ls.map(l => (o.b && l === '' ? l : String(++i).padStart(6) + '\t' + l)).join('\n') + (s.endsWith('\n') ? '\n' : '')) }) })
    df('tac', (a, io) => files('tac', a, io, s => io.out(lines(s).reverse().map(l => l + '\n').join(''))))
    df('less more', (a, io, w) => files(w, a.filter(x => x[0] !== '-'), io, s => io.out(s)))
    df('touch', (a, io) => { const [o, r] = getopt('touch', a, 'cam'); if (!r.length) throw new ShErr('touch: missing file operand'); let st = 0; for (const p of r) { const w = walk(p); if (w.n) { w.n.mt = sh.clock; continue } if (o.c) continue; const e = writeFile(p, ''); if (e) { io.err(`touch: ${e === 'Permission denied' || !w.par ? 'cannot touch' : 'cannot touch'} '${p}': ${e}\n`); st = 1 } } return st })
    df('mkdir', (a, io) => {
      const [o, r] = getopt('mkdir', a, 'pvm:', { parents: 'p', verbose: 'v' }); if (!r.length) throw new ShErr('mkdir: missing operand')
      let st = 0
      for (const p of r) {
        const w = walk(p), bad = e => { io.err(`mkdir: cannot create directory ‘${p}’: ${e}\n`); st = 1 }
        if (o.p) { let q = p.startsWith('/') ? '' : null, er = null; for (const x of p.split('/').filter(Boolean)) { q = q === null ? x : q + '/' + x; const z = walk(q); if (z.n) { if (z.n.t !== 'd') { er = q === p ? 'File exists' : 'Not a directory'; break } continue } if (!z.par || !can(z.par, 2)) { er = z.par ? 'Permission denied' : z.er; break } z.par.c.set(z.name, mkD()); z.par.mt = sh.clock; if (o.v) io.out(`mkdir: created directory '${q}'\n`) } if (er) { io.err(`mkdir: cannot create directory ‘${er === 'File exists' ? p : q}’: ${er}\n`); st = 1 } continue }
        if (w.n) { bad('File exists'); continue }
        if (!w.par) { bad(w.er); continue }
        if (!can(w.par, 2)) { bad('Permission denied'); continue }
        w.par.c.set(w.name, mkD(o.m ? parseInt(o.m, 8) : undefined)); w.par.mt = sh.clock; if (o.v) io.out(`mkdir: created directory '${p}'\n`)
      }
      return st
    })
    df('rmdir', (a, io) => { let st = 0; for (const p of a.filter(x => x[0] !== '-')) { const w = walk(p); const e = !w.n ? w.er : w.n.t !== 'd' ? 'Not a directory' : w.n.c.size ? 'Directory not empty' : null; if (e) { io.err(`rmdir: failed to remove '${p}': ${e}\n`); st = 1 } else { w.par.c.delete(w.name) } } return st })
    df('rm', (a, io) => {
      const [o, r] = getopt('rm', a, 'rRfvid', { recursive: 'r', force: 'f', verbose: 'v', 'no-preserve-root': 'np' })
      const rec = o.r || o.R; if (!r.length) { if (o.f) return 0; throw new ShErr('rm: missing operand') }
      let st = 0
      for (const p of r) {
        const w = walk(p, false), full = abs(p), bad = (e, t) => { io.err(`rm: ${t || `cannot remove '${p}'`}: ${e}\n`); st = 1 }
        if (!w.n) { if (!o.f) bad(w.er); continue }
        if (w.n.t === 'd' && !rec) { bad('Is a directory'); continue }
        if (full === '/' ) { io.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n"); st = 1; continue }
        if (/^\.{1,2}$/.test(base(p))) { io.err(`rm: refusing to remove '.' or '..' directory: skipping '${p}'\n`); st = 1; continue }
        if (!can(w.par, 2)) { bad('Permission denied'); continue }
        if (o.v) { const vv = (q, n) => { if (n.t === 'd') { for (const k of sorted(n)) vv(q + '/' + k, n.c.get(k)); io.out(`removed directory '${q}'\n`) } else io.out(`removed '${q}'\n`) }; vv(p.replace(/\/$/, ''), w.n) }
        w.par.c.delete(w.name); w.par.mt = sh.clock
      }
      return st
    })
    const clone = n => { const x = { ...n, i: ino++, mt: sh.clock, u: sh.su ? 'root' : sh.user }; if (n.t === 'd') { x.c = new Map([...n.c].map(([k, v]) => [k, clone(v)])); if (n.repo) x.repo = n.repo.clone ? n.repo.clone() : n.repo } return x }
    function cpmv(who, a, io) {
      const [o, r] = getopt(who, a, who === 'cp' ? 'rRavfinpu' : 'vfinu', { recursive: 'r', verbose: 'v', force: 'f' })
      const rec = o.r || o.R || o.a
      if (!r.length) throw new ShErr(`${who}: missing file operand`)
      if (r.length === 1) throw new ShErr(`${who}: missing destination file operand after '${r[0]}'`)
      const dst = r[r.length - 1], src = r.slice(0, -1), dn = get(dst); let st = 0
      const bad = m => { io.err(`${who}: ${m}\n`); st = 1 }
      if (src.length > 1 && (!dn || dn.t !== 'd')) throw new ShErr(dn ? `${who}: target '${dst}': Not a directory` : `${who}: target '${dst}': No such file or directory`)
      for (const s of src) {
        const w = walk(s, who === 'cp')
        if (!w.n) { bad(`cannot stat '${s}': ${w.er}`); continue }
        if (w.n.t === 'd' && who === 'cp' && !rec) { bad(`-r not specified; omitting directory '${s}'`); continue }
        const to = dn && dn.t === 'd' ? dst.replace(/\/$/, '') + '/' + base(s) : dst, tw = walk(to, false)
        if (tw.n && tw.n === w.n) { bad(`'${s}' and '${to}' are the same file`); continue }
        if (!tw.n && !tw.par) { bad(`cannot ${who === 'cp' ? `create ${w.n.t === 'd' ? 'directory' : 'regular file'}` : `move '${s}' to`} '${to}': ${tw.er}`); continue }
        if (w.n.t === 'd' && (abs(to) + '/').startsWith(abs(s) + '/')) { bad(who === 'cp' ? `cannot copy a directory, '${s}', into itself, '${to}'` : `cannot move '${s}' to a subdirectory of itself, '${to}'`); continue }
        if (tw.n && o.n) continue
        const par = tw.par || get(dirname(to)); if (!can(par, 2) || (who === 'mv' && !can(w.par, 2))) { bad(who === 'cp' ? `cannot create regular file '${to}': Permission denied` : `cannot move '${s}' to '${to}': Permission denied`); continue }
        if (who === 'cp' && w.n.t === 'f' && !can(w.n, 4)) { bad(`cannot open '${s}' for reading: Permission denied`); continue }
        if (tw.n && tw.n.t === 'd' && w.n.t !== 'd') { bad(`cannot overwrite directory '${to}' with non-directory`); continue }
        if (who === 'mv') { w.par.c.delete(w.name); par.c.set(tw.name || base(to), w.n); par.mt = w.par.mt = sh.clock } else if (tw.n && tw.n.t === 'f' && w.n.t === 'f') { tw.n.s = w.n.s; tw.n.mt = sh.clock } else if (tw.n && tw.n.t === 'd' && w.n.t === 'd') { const mg = (x, y) => { for (const [k, v] of x.c) { const e = y.c.get(k); if (e && e.t === 'd' && v.t === 'd') mg(v, e); else y.c.set(k, clone(v)) } }; mg(w.n, tw.n) } else { par.c.set(tw.name || base(to), clone(w.n)); par.mt = sh.clock }
        if (o.v) io.out(`${who === 'mv' ? 'renamed ' : ''}'${s}' -> '${to}'\n`)
      }
      return st
    }
    df('cp', (a, io) => cpmv('cp', a, io)); df('mv', (a, io) => cpmv('mv', a, io))
    df('ln', (a, io) => { const [o, r] = getopt('ln', a, 'sfn', { symbolic: 's', force: 'f' }); const [t, d] = [r[0], r[1] || base(r[0])]; const dn = get(d), q = dn && dn.t === 'd' ? d + '/' + base(t) : d, w = walk(q, false); if (w.n && !o.f) throw new ShErr(`ln: failed to create ${o.s ? 'symbolic ' : 'hard '}link '${q}': File exists`); if (!w.n && !w.par) throw new ShErr(`ln: failed to create symbolic link '${q}': ${w.er}`); if (o.s) (w.par).c.set(w.name, node('l', { to: t, m: 0o777 })); else { const n = walk(t).n; if (!n) throw new ShErr(`ln: failed to access '${t}': No such file or directory`); w.par.c.set(w.name, n) } })
    df('readlink realpath', (a, io, w) => { const r = a.filter(x => x[0] !== '-'); for (const p of r) { const n = get(p, false); if (w === 'readlink' && !a.includes('-f')) { if (!n || n.t !== 'l') return 1; io.out(n.to + '\n') } else io.out((n && n.t === 'l' ? abs(n.to, dirname(p)) : abs(p)) + '\n') } })
    df('basename', (a, io) => { let b = base(a[0]); if (a[1] && b.endsWith(a[1]) && b !== a[1]) b = b.slice(0, -a[1].length); io.out(b + '\n') })
    df('dirname', (a, io) => { const p = a[0].replace(/\/+$/, ''); const i = p.lastIndexOf('/'); io.out((i < 0 ? '.' : i === 0 ? '/' : p.slice(0, i)) + '\n') })
    df('stat', (a, io) => { const r = a.filter(x => x[0] !== '-'); if (a[0] === '-c') { const n = need('stat', r[1] || r[0]); io.out(r[0].replace(/%a/g, (n.m & 0o777).toString(8)).replace(/%s/g, size(n)).replace(/%n/g, r[1]).replace(/%A/g, mode(n)).replace(/%U/g, n.u) + '\n'); return } for (const p of r) { const n = get(p, false); if (!n) throw new ShErr(`stat: cannot statx '${p}': No such file or directory`); io.out(`  File: ${p}\n  Size: ${size(n)}\t${n.t === 'd' ? 'directory' : n.t === 'l' ? 'symbolic link' : size(n) ? 'regular file' : 'regular empty file'}\nAccess: (${(n.m & 0o777).toString(8).padStart(4, '0')}/${mode(n)})  Uid: ( ${n.u === 'root' ? 0 : 1000}/ ${n.u})\n`) } })
    df('file', (a, io) => { for (const p of a) { const n = get(p); io.out(`${p}: ${!n ? `cannot open \`${p}' (No such file or directory)` : n.t === 'd' ? 'directory' : !n.s ? 'empty' : /^#!/.test(n.s) ? 'Bourne-Again shell script, ASCII text executable' : /^\s*[{[]/.test(n.s) ? 'JSON text data' : /[^\x00-\x7f]/.test(n.s) ? 'Unicode text, UTF-8 text' : 'ASCII text'}\n`) } })
    const du = n => (n.t === 'd' ? 4 + [...n.c.values()].reduce((s, x) => s + du(x), 0) : n.t === 'l' ? 0 : Math.ceil(size(n) / 4096) * 4)
    df('du', (a, io) => { const [o, r] = getopt('du', a, 'shacd:', { 'max-depth': 'd:' }); const f = k => (o.h ? human(k * 1024) : k); for (const p of r.length ? r : ['.']) { const n = get(p); if (!n) throw new ShErr(`du: cannot access '${p}': No such file or directory`); const rec = (q, x, lv) => { if (x.t === 'd') for (const k of x.c.keys()) rec(q + '/' + k, x.c.get(k), lv + 1); if ((x.t === 'd' || o.a || lv === 0) && (!o.s || lv === 0) && (o.d === undefined || lv <= Number(o.d))) io.out(`${f(du(x))}\t${q}\n`) }; rec(p.replace(/(.)\/$/, '$1'), n, 0) } })
    df('df', (a, io) => io.out(a.some(x => /h/.test(x)) ? 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        50G   21G   27G  44% /\ntmpfs           2.0G  1.2M  2.0G   1% /run\n' : 'Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/sda1       52428800 22020096  28311552  44% /\ntmpfs            2097152     1228   2095924   1% /run\n'))

    /* ---------- matn ---------- */
    bi('echo', (a, io) => { let n = false, e = false; while (a.length && /^-[neE]+$/.test(a[0])) { const x = a.shift(); if (x.includes('n')) n = true; if (x.includes('e')) e = true } const s = a.join(' '); io.out((e ? esc(s) : s) + (n ? '' : '\n')) })
    bi('printf', (a, io) => {
      if (a[0] === '--') a.shift(); if (!a.length) throw new ShErr('bash: printf: usage: printf [-v var] format [arguments]', 2)
      let st = 0; const f = esc(a[0]), r = a.slice(1); let first = true, used = 1
      while (first || (r.length && used)) {
        first = false; used = 0
        io.out(f.replace(/%(-?0?\d*)(?:\.(\d+))?([sdifxXoqcb%])/g, (m, w, pr, c) => {
          if (c === '%') return '%'
          used++; let v = r.length ? r.shift() : ''
          if ('di'.includes(c)) { if (v !== '' && !/^-?\d+$/.test(v)) { io.err(`bash: printf: ${v}: invalid number\n`); st = 1; v = String(parseInt(v) || 0) } v = String(Number(v || 0)) } else if (c === 'f') v = Number(v || 0).toFixed(pr === undefined ? 6 : Number(pr)); else if (c === 'x') v = Number(v || 0).toString(16); else if (c === 'X') v = Number(v || 0).toString(16).toUpperCase(); else if (c === 'o') v = Number(v || 0).toString(8); else if (c === 'b') v = esc(v); else if (c === 'c') v = v[0] || ''; else if (pr !== undefined) v = v.slice(0, Number(pr))
          const l = w[0] === '-', z = !l && w[0] === '0', k = Math.abs(parseInt(w) || 0)
          return l ? v.padEnd(k) : z && c !== 's' ? (v[0] === '-' ? '-' + v.slice(1).padStart(k - 1, '0') : v.padStart(k, '0')) : v.padStart(k)
        }))
      }
      return st
    })
    const headTail = who => (a, io) => {
      a = a.flatMap((x, i) => (/^-\d+$/.test(x) && !/^-[nc]$/.test(a[i - 1] || '') ? ['-n', x.slice(1)] : [x]))
      const [o, r] = getopt(who, a, 'n:c:fqF', { lines: 'n:', bytes: 'c:', follow: 'f' }); const n = o.n === undefined ? '10' : o.n; let i = 0
      if (!/^[-+]?\d+$/.test(n)) throw new ShErr(`${who}: invalid number of lines: ‘${n}’`)
      const st = files(who, r, io, (s, p) => {
        if (r.length > 1 && !o.q) io.out((i++ ? '\n' : '') + `==> ${p === '-' ? 'standard input' : p} <==\n`)
        if (o.c) { const k = Number(o.c); io.out(who === 'head' ? td.decode(utf8(s).slice(0, k)) : td.decode(utf8(s).slice(-k))); return }
        const ls = s.split(/(?<=\n)/); if (s === '') return
        const k = Math.abs(Number(n)); io.out((who === 'head' ? (n[0] === '-' ? ls.slice(0, Math.max(0, ls.length - k)) : ls.slice(0, k)) : n[0] === '+' ? ls.slice(Math.max(0, k - 1)) : k ? ls.slice(-k) : []).join(''))
      })
      if (o.f) io.err('tail: -f kuzatuv rejimi: yangi qatorlar kelishi bilan chiqadi. Chiqish — Ctrl+C\n')
      return st
    }
    df('head', headTail('head')); df('tail', headTail('tail'))
    df('wc', (a, io) => {
      const [o, r] = getopt('wc', a, 'lwcmL', { lines: 'l', words: 'w', bytes: 'c', chars: 'm' }), any = o.l || o.w || o.c || o.m, rows = []
      const st = files('wc', r, io, (s, p) => rows.push([(s.match(/\n/g) || []).length, (s.match(/\S+/g) || []).length, [...s].length, blen(s), p]))
      if (r.length > 1) rows.push([0, 1, 2, 3].map(i => rows.reduce((t, x) => t + x[i], 0)).concat('total'))
      const pick = x => [(!any || o.l) && x[0], (!any || o.w) && x[1], o.m && x[2], (!any || o.c) && x[3]].filter(v => v !== false && v !== undefined)
      const one = rows.length === 1 && pick(rows[0]).length === 1, w = one ? 1 : !r.length && !io.inFile ? 7 : String(Math.max(...rows.map(x => x[3]))).length
      for (const x of rows) io.out(pick(x).map(v => String(v).padStart(w)).join(' ') + (r.length && x[4] !== '-' ? ' ' + x[4] : '') + '\n')
      return st
    })
    df('grep egrep fgrep', (a, io, who) => {
      const [o, r] = getopt('grep', a, 'ivncrRlLEFGPowxqshHe:m:A:B:C:', { 'ignore-case': 'i', 'invert-match': 'v', 'line-number': 'n', count: 'c', recursive: 'r', include: 'inc:', exclude: 'exc:', 'exclude-dir': 'exd:', color: 'color?', colour: 'color?', 'extended-regexp': 'E', 'fixed-strings': 'F', 'only-matching': 'o', 'files-with-matches': 'l', quiet: 'q', 'word-regexp': 'w' }, 2)
      const pats = o.e$ ? o.e$ : [r.shift()]; if (pats[0] === undefined) throw new ShErr('Usage: grep [OPTION]... PATTERNS [FILE]...\nTry \'grep --help\' for more information.', 2)
      const src = pats.flatMap(p => p.split('\n')).map(p => { let x = o.F || who === 'fgrep' ? reEsc(p) : o.P ? p : posix(p, o.E || who === 'egrep'); if (o.w) x = `(?<!\\w)(?:${x})(?!\\w)`; if (o.x) x = `^(?:${x})$`; return `(?:${x})` }).join('|')
      let re; try { re = new RegExp(src, 'g' + (o.i ? 'i' : '')) } catch { throw new ShErr(`grep: noto‘g‘ri ifoda: ${pats[0]}`, 2) }
      let list = [], st = 1, er = false; const rec = o.r || o.R
      if (rec) {
        const go = (p, n) => { if (n.t === 'd') { if (o.exd$ && o.exd$.some(g => globTest(g, base(p)))) return; for (const k of sorted(n)) { const c = n.c.get(k); if (n.repo) continue; go(p === '/' ? '/' + k : p.replace(/\/$/, '') + '/' + k, c) } } else if (n.t === 'f') { const b = base(p); if (o.inc$ && !o.inc$.some(g => globTest(g, b))) return; if (o.exc$ && o.exc$.some(g => globTest(g, b))) return; list.push(p) } }
        for (const p of r.length ? r : ['.']) { const n = get(p); if (!n) { io.err(`grep: ${p}: No such file or directory\n`); er = true } else if (!r.length) for (const k of sorted(n)) go(k, n.c.get(k)); else go(p, n) }
      } else list = r.length ? r : ['-']
      const multi = o.H || (!o.h && (list.length > 1 || rec)), A = Number(o.A || o.C || 0), B = Number(o.B || o.C || 0)
      const s2 = files('grep', list, io, (s, p) => {
        const nm = p === '-' ? '(standard input)' : p, pre = (i, sep) => (multi ? col(io, '35', nm) + col(io, '36', sep) : '') + (o.n ? col(io, '32', i + 1) + col(io, '36', sep) : '')
        const ls = lines(s); let cnt = 0, lastP = -1
        const hit = ls.map(l => { re.lastIndex = 0; return re.test(l) !== !!o.v })
        for (let i = 0; i < ls.length; i++) {
          if (!hit[i]) continue
          if (o.m && cnt >= Number(o.m)) break
          cnt++; st = 0
          if (o.q || o.l || o.L || o.c) continue
          if (o.o) { re.lastIndex = 0; if (!o.v) for (const m of ls[i].matchAll(re)) if (m[0]) io.out(pre(i, ':') + col(io, '1;31', m[0]) + '\n'); continue }
          if (A || B) { const f = Math.max(lastP + 1, i - B); if (lastP >= 0 && f > lastP + 1) io.out(col(io, '36', '--') + '\n'); for (let j = f; j < i; j++) io.out(pre(j, '-') + ls[j] + '\n') }
          io.out(pre(i, ':') + (o.v ? ls[i] : ls[i].replace(re, m => (m ? col(io, '1;31', m) : m))) + '\n'); lastP = i
          for (let j = i + 1; j <= i + A && j < ls.length && !hit[j]; j++) { io.out(pre(j, '-') + ls[j] + '\n'); lastP = j }
        }
        if (o.c) io.out((multi ? nm + ':' : '') + cnt + '\n'); else if (o.l && cnt) io.out(nm + '\n'); else if (o.L && !cnt) io.out(nm + '\n')
      })
      return er || s2 ? (st === 0 && o.q ? 0 : 2) : st
    })
    df('sort', (a, io) => {
      const [o, r] = getopt('sort', a, 'nrufhVbsk:t:o:', { reverse: 'r', 'numeric-sort': 'n', unique: 'u', key: 'k:', 'field-separator': 't:' }, 2)
      let all = []; const st = files('sort', r, io, s => all.push(...lines(s)))
      const keys = (o.k$ || []).map(k => { const m = /^(\d+)(?:\.(\d+))?([bfnrh]*)(?:,(\d+)(?:\.(\d+))?([bfnrh]*))?$/.exec(k); if (!m) throw new ShErr(`sort: invalid number at field start: invalid count at start of ‘${k}’`, 2); return { f: +m[1], t: m[4] ? +m[4] : 0, m: (m[3] || '') + (m[6] || '') } })
      const fl = l => (o.t ? l.split(o.t) : l.match(/\s*\S+/g) || [''])
      const nv = s => { const m = /^\s*(-?\d*\.?\d+)/.exec(s); return m ? parseFloat(m[1]) : 0 }
      const hv = s => { const m = /^\s*(-?\d*\.?\d+)\s*([KMGT]?)/i.exec(s); return m ? parseFloat(m[1]) * 1024 ** ' KMGT'.indexOf((m[2] || ' ').toUpperCase()) : 0 }
      const c1 = (x, y, m) => { if (m.includes('n')) return nv(x) - nv(y); if (m.includes('h')) return hv(x) - hv(y); if (m.includes('f')) { x = x.toUpperCase(); y = y.toUpperCase() } return cmp(x, y) }
      const G1 = (o.n ? 'n' : '') + (o.h ? 'h' : '') + (o.f ? 'f' : '') + (o.V ? 'n' : '')
      const by = (x, y) => { for (const k of keys) { const g = l => { const f = fl(l); return f.slice(k.f - 1, k.t || undefined).join(o.t || '') }; const m = k.m.replace(/[rb]/g, '') || G1, d = c1(g(x), g(y), m); if (d) return (k.m ? k.m.includes('r') : o.r) ? -d : d } if (!keys.length) { const d = c1(x, y, G1); if (d) return o.r ? -d : d } return 0 }
      all = all.map((l, i) => [l, i]).sort((x, y) => by(x[0], y[0]) || (o.s || o.u ? x[1] - y[1] : (o.r ? -1 : 1) * cmp(x[0], y[0]))).map(x => x[0])
      if (o.u) all = all.filter((l, i) => !i || by(all[i - 1], l) !== 0)
      const out = all.map(l => l + '\n').join('')
      if (o.o) { const e = writeFile(o.o, out); if (e) throw new ShErr(`sort: open failed: ${o.o}: ${e}`, 2) } else io.out(out)
      return st ? 2 : 0
    })
    df('uniq', (a, io) => { const [o, r] = getopt('uniq', a, 'cdui', { count: 'c', repeated: 'd' }); return files('uniq', r.slice(0, 1), io, s => { const g = []; for (const l of lines(s)) { const p = g[g.length - 1]; if (p && (o.i ? p[0].toLowerCase() === l.toLowerCase() : p[0] === l)) p[1]++; else g.push([l, 1]) } io.out(g.filter(x => (!o.d || x[1] > 1) && (!o.u || x[1] === 1)).map(x => (o.c ? String(x[1]).padStart(7) + ' ' : '') + x[0] + '\n').join('')) }) })
    df('cut', (a, io) => {
      const [o, r] = getopt('cut', a, 'd:f:c:b:s', { delimiter: 'd:', fields: 'f:', characters: 'c:' }); const spec = o.f || o.c || o.b; if (!spec) throw new ShErr('cut: you must specify a list of bytes, characters, or fields')
      const rg = spec.split(',').map(x => { const m = /^(\d*)(-?)(\d*)$/.exec(x); if (!m || (!m[1] && !m[3])) throw new ShErr('cut: invalid field value ‘' + x + '’'); return m[2] ? [+(m[1] || 1), +(m[3] || Infinity)] : [+m[1], +m[1]] })
      const inR = i => rg.some(([x, y]) => i >= x && i <= y), d = o.d === undefined ? '\t' : o.d
      return files('cut', r, io, s => io.out(lines(s).flatMap(l => { if (!o.f) return [[...l].filter((_, i) => inR(i + 1)).join('')]; if (!l.includes(d)) return o.s ? [] : [l]; return [l.split(d).filter((_, i) => inR(i + 1)).join(d)] }).map(l => l + '\n').join('')))
    })
    df('tr', (a, io) => {
      const [o, r] = getopt('tr', a, 'dsc', { delete: 'd', 'squeeze-repeats': 's', complement: 'c' })
      const set = s => [...esc(s.replace(/\[:(\w+):\]/g, (m, k) => ({ upper: 'A-Z', lower: 'a-z', digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', space: ' \\t\\n\\r', punct: '!-/:-@[-`{-~' }[k] || m)))].reduce((x, c, i, z) => { if (c === '-' && i > 0 && i < z.length - 1) { for (let k = z[i - 1].charCodeAt(0) + 1; k < z[i + 1].charCodeAt(0); k++) x.push(String.fromCharCode(k)); return x } x.push(c); return x }, [])
      if (!r.length) throw new ShErr('tr: missing operand'); const s1 = set(r[0]), s2 = r[1] !== undefined ? set(r[1]) : null
      const has = o.c ? c => !s1.includes(c) : c => s1.includes(c); let out = ''
      if (io.in == null && !io.piped) throw new ShErr('tr: kirish yo‘q — `… | tr a b` ko‘rinishida ishlating')
      for (const c of io.in || '') { if (o.d) { if (!has(c)) out += c; continue } let x = c, h = has(c); if (h && s2) x = o.c ? s2[s2.length - 1] : s2[Math.min(s1.lastIndexOf(c), s2.length - 1)]; if (o.s && (s2 ? s2.includes(x) && h : h) && out.endsWith(x)) continue; out += x }
      io.out(out)
    })
    df('rev', (a, io) => files('rev', a, io, s => io.out(lines(s).map(l => [...l].reverse().join('') + '\n').join(''))))
    df('nl', (a, io) => { let i = 0; return files('nl', a.filter(x => x[0] !== '-'), io, s => io.out(lines(s).map(l => (l ? String(++i).padStart(6) + '\t' + l : '       ' + l) + '\n').join(''))) })
    df('paste', (a, io) => { const [o, r] = getopt('paste', a, 'sd:'); const cs = []; const st = files('paste', r, io, s => cs.push(lines(s))); const d = o.d === undefined ? '\t' : esc(o.d); if (o.s) cs.forEach(c => io.out(c.join(d) + '\n')); else for (let i = 0; i < Math.max(0, ...cs.map(c => c.length)); i++) io.out(cs.map(c => c[i] ?? '').join(d) + '\n'); return st })
    df('column', (a, io) => files('column', a.filter(x => x[0] !== '-'), io, s => { const r = lines(s).map(l => l.trim().split(/\s+/)), w = []; r.forEach(x => x.forEach((c, i) => (w[i] = Math.max(w[i] || 0, c.length)))); io.out(r.map(x => x.map((c, i) => (i < x.length - 1 ? c.padEnd(w[i] + 2) : c)).join('') + '\n').join('')) }))
    df('tee', (a, io) => { const [o, r] = getopt('tee', a, 'a', { append: 'a' }); io.out(io.in || ''); let st = 0; for (const p of r) { const e = writeFile(p, io.in || '', o.a); if (e) { io.err(`tee: ${p}: ${e}\n`); st = 1 } } return st })
    df('seq', (a, io) => { const n = a.map(Number), [f, s, t] = n.length === 1 ? [1, 1, n[0]] : n.length === 2 ? [n[0], 1, n[1]] : n; let o = '', k = 0; for (let i = f; s > 0 ? i <= t : i >= t; i += s) { o += i + '\n'; if (++k > 20000) break } io.out(o) })
    df('yes', (a, io) => io.out(((a.join(' ') || 'y') + '\n').repeat(2000)))
    df('md5sum sha1sum sha256sum', (a, io, w) => files(w, a, io, (s, p) => { if (w === 'md5sum') throw new ShErr('md5sum: eskirgan — sha256sum ishlating'); io.out(hex((w === 'sha1sum' ? sha1 : sha256)(utf8(s))) + '  ' + p + '\n') }))
    df('base64', (a, io) => { const [o, r] = getopt('base64', a, 'dw:', { decode: 'd' }); return files('base64', r, io, s => { if (o.d) { try { io.out(td.decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)))) } catch { throw new ShErr('base64: invalid input') } } else io.out(btoa(String.fromCharCode(...utf8(s))).replace(/.{76}(?=.)/g, '$&\n') + '\n') }) })
    df('xxd hexdump', (a, io, w) => files(w, a.filter(x => x[0] !== '-'), io, s => { const b = utf8(s); for (let i = 0; i < b.length; i += 16) { const r = b.slice(i, i + 16), h = hex(r).replace(/(.{4})/g, '$1 ').padEnd(40); io.out(`${i.toString(16).padStart(8, '0')}: ${h} ${Array.from(r, c => (c > 31 && c < 127 ? String.fromCharCode(c) : '.')).join('')}\n`) } }))

    /* ---------- sed ---------- */
    df('sed', (a, io) => {
      a = a.map(x => (/^-i.+/.test(x) && !/^-i[nEr]/.test(x) ? '--in-place=' + x.slice(2) : x))
      const [o, r] = getopt('sed', a, 'nEre:is', { quiet: 'n', expression: 'e:', 'in-place': 'i?', 'regexp-extended': 'E' })
      const src = (o.e$ || [r.shift()]).join('\n'); if (src === 'undefined' || src === '') throw new ShErr('Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...')
      const ere = o.E || o.r; let i = 0; const cmds = []
      const er = m => new ShErr(`sed: -e expression #1, char ${i}: ${m}`)
      const addr = () => { if (/\d/.test(src[i])) { const m = /^\d+/.exec(src.slice(i)); i += m[0].length; if (src[i] === '~') { const s = /^~(\d+)/.exec(src.slice(i)); i += s[0].length; return { n: +m[0], st: +s[1] } } return { n: +m[0] } } if (src[i] === '$') { i++; return { last: true } } if (src[i] === '/') { const p = delim('/'); return { re: mkRe(p, ere, '', 'sed') } } return null }
      const delim = d => { let j = i + 1, s = '', cls = false; while (j < src.length && (src[j] !== d || cls)) { if (src[j] === '\\') { if (src[j + 1] === d) { s += d === '/' || /\w/.test(d) ? d : '\\' + d; j += 2; if (d !== '/') s = s.replace(/\\(.)$/, (m, c) => (reEsc(c) === c ? c : m)); continue } s += src[j] + (src[j + 1] || ''); j += 2; continue } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; s += src[j++] } if (j >= src.length) { const k = src[i - 1]; i = src.length; throw er(k === 'y' ? "unterminated `y' command" : /[sgpi]/.test(k || 's') || true ? "unterminated `s' command" : 'unterminated address regex') } i = j; return (i++, s) }
      const parseBlock = end => {
        const list = []
        for (;;) {
          while (i < src.length && /[\s;]/.test(src[i])) i++
          if (i >= src.length) { if (end) throw er("unmatched `{'"); return list }
          if (src[i] === '}') { if (!end) throw er("unexpected `}'"); i++; return list }
          const c = { a: addr() }; if (c.a && src[i] === ',') { i++; while (src[i] === ' ') i++; if (src[i] === '+') { const m = /^\+(\d+)/.exec(src.slice(i)); i += m[0].length; c.b = { plus: +m[1] } } else c.b = addr() }
          while (src[i] === ' ') i++; if (src[i] === '!') { c.neg = true; i++ } while (src[i] === ' ') i++
          c.k = src[i++]
          if (c.k === '{') c.body = parseBlock(true)
          else if (c.k === 's') { const d = src[i]; const p = delim(d); i--; const rp = delim(d); const f = /^[gpiI\d]*/.exec(src.slice(i))[0]; i += f.length; if (i < src.length && !/[\s;}]/.test(src[i])) throw er("unknown option to `s'"); c.re = mkRe(p, ere, 'g' + (/[iI]/.test(f) ? 'i' : ''), 'sed'); c.rp = rp; c.g = f.includes('g'); c.p = f.includes('p'); c.nth = +(/\d+/.exec(f) || [0])[0] } else if (c.k === 'y') { const d = src[i], x = [...delim(d)]; i--; const y = [...delim(d)]; c.x = x; c.y = y } else if ('aic'.includes(c.k)) { const m = /^\\?\n?\s*([^\n]*)/.exec(src.slice(i)); c.txt = m[1]; i += m[0].length } else if (c.k === undefined || !'dpqDPnNGhHgx='.includes(c.k)) throw er(c.k ? `unknown command: \`${c.k}'` : 'missing command')
          list.push(c)
        }
      }
      cmds.push(...parseBlock(false))
      const sub = (c, m) => { let up = ''; return c.rp.replace(/\\(\d)|\\([ULElun\\&/])|\\([\s\S])|&|[^\\&]+/g, (t, d, sp, ot) => { let v = d !== undefined ? m[+d] || '' : t === '&' ? m[0] : sp === 'n' ? '\n' : sp && 'ULElu'.includes(sp) ? (up = sp === 'E' ? '' : sp, '') : sp !== undefined ? sp : ot !== undefined ? (ot === 't' ? '\t' : ot) : t; if (up && v) { v = up === 'U' ? v.toUpperCase() : up === 'L' ? v.toLowerCase() : up === 'u' ? (up = '', v[0].toUpperCase() + v.slice(1)) : (up = '', v[0].toLowerCase() + v.slice(1)) } return v }) }
      const runOne = s => {
        const ls = lines(s), noNl = s !== '' && !s.endsWith('\n'); let out = '', hold = ''; const on = new Map(); let quit = false
        for (let n = 1; n <= ls.length && !quit; n++) {
          let ps = ls[n - 1], del = false, after = ''
          const nl = () => (n === ls.length && noNl ? '' : '\n')
          const mt = (x) => (x.last ? n === ls.length : x.st !== undefined ? n >= x.n && (n - x.n) % x.st === 0 : x.n !== undefined ? n === x.n : x.re.test(ps))
          const sel = c => { let y; if (!c.a) y = true; else if (!c.b) y = mt(c.a); else { const st = on.get(c); if (st) { y = true; if (c.b.plus !== undefined ? n >= st + c.b.plus : c.b.n !== undefined ? n >= c.b.n : mt(c.b)) on.delete(c) } else if (mt(c.a)) { y = true; if (!(c.b.n !== undefined && c.b.n <= n) && !(c.b.last && n === ls.length)) on.set(c, n) } else y = false } return y !== !!c.neg }
          const go = L => {
            for (const c of L) {
              if (!sel(c)) continue
              if (c.k === '{') { if (go(c.body)) return true } else if (c.k === 's') { let k = 0, did = false; ps = ps.replace(c.re, (...m) => { const gi = typeof m[m.length - 1] === 'object' ? m.slice(0, -3) : m.slice(0, -2); k++; if (c.nth ? (c.g ? k < c.nth : k !== c.nth) : !c.g && k > 1) return m[0]; did = true; return sub(c, gi) }); if (did && c.p) out += ps + nl() } else if (c.k === 'd') { del = true; return true } else if (c.k === 'p') out += ps + '\n'; else if (c.k === 'q') { quit = true; return true } else if (c.k === '=') out += n + '\n'; else if (c.k === 'y') ps = [...ps].map(x => (c.x.includes(x) ? c.y[c.x.indexOf(x)] : x)).join(''); else if (c.k === 'a') after += c.txt + '\n'; else if (c.k === 'i') out += c.txt + '\n'; else if (c.k === 'c') { out += c.txt + '\n'; del = true; return true } else if (c.k === 'h') hold = ps; else if (c.k === 'H') hold += '\n' + ps; else if (c.k === 'g') ps = hold; else if (c.k === 'G') ps += '\n' + hold; else if (c.k === 'x') [ps, hold] = [hold, ps]; else if (c.k === 'N') { if (n < ls.length) ps += '\n' + ls[n++]; } else if (c.k === 'n') { if (!o.n) out += ps + '\n'; if (n < ls.length) ps = ls[n++]; else { del = true; return true } }
            }
            return false
          }
          go(cmds); if (!del && !o.n) out += ps + nl(); out += after
        }
        return out
      }
      if (!o.i) { let all = ''; const st = files('sed', r, io, s => (all += s && !s.endsWith('\n') && r.length > 1 ? s + '\n' : s)); io.out(runOne(all)); return st }
      if (!r.length) throw new ShErr('sed: no input files'); let st = 0
      for (const p of r) { try { const s = readFile('sed', p).toString(); if (typeof o.i === 'string') writeFile(p + o.i, s); writeFile(p, runOne(s)) } catch (e) { if (!(e instanceof ShErr)) throw e; io.err(e.message.replace(/^sed: (.*): No such file/, "sed: can't read $1: No such file") + '\n'); st = 2 } }
      return st
    })

    /* ---------- awk (o‘quv qismi: maydonlar, shartlar, massivlar, printf) ---------- */
    df('awk gawk mawk', (a, io) => {
      const [o, r] = getopt('awk', a, 'F:v:'); const src = r.shift(); if (src === undefined) throw new ShErr('usage: awk [-F fs][-v var=value][prog | -f progfile][file ...]', 2)
      const T = []; const RX = /\s*(?:(#[^\n]*)|("(?:\\.|[^"\\])*")|(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_]\w*)|(\+\+|--|\+=|-=|\*=|\/=|%=|==|!=|<=|>=|&&|\|\||!~|[-+*\/%^!<>=~?:,;(){}\[\]$\n])|(.))/gy
      let m, prev = ''
      for (RX.lastIndex = 0; RX.lastIndex < src.length;) {
        const at = RX.lastIndex, sk = /^[ \t\r]*/.exec(src.slice(at))[0].length
        if (src[at + sk] === '/' && !/^([\w)\]$]|num|str)$/.test(prev) ) { let j = at + sk + 1, cl = false; while (j < src.length && (src[j] !== '/' || cl)) { if (src[j] === '\\') j++; else if (src[j] === '[') cl = true; else if (src[j] === ']') cl = false; j++ } T.push({ t: 're', v: src.slice(at + sk + 1, j) }); RX.lastIndex = j + 1; prev = 'str'; continue }
        if (src[at + sk] === '\n') { T.push({ t: 'op', v: '\n' }); RX.lastIndex = at + sk + 1; prev = '\n'; continue }
        m = RX.exec(src); if (!m) break
        if (m[1]) continue
        if (m[2]) { T.push({ t: 'str', v: esc(m[2].slice(1, -1)) }); prev = 'str' } else if (m[3]) { T.push({ t: 'num', v: parseFloat(m[3]) }); prev = 'num' } else if (m[4]) { T.push({ t: 'id', v: m[4], sp: src[RX.lastIndex] === '(' }); prev = /^(print|return|in)$/.test(m[4]) ? '' : 'x' } else if (m[5]) { T.push({ t: 'op', v: m[5] }); prev = m[5] } else if (m[6] && m[6].trim()) throw new ShErr(`awk: syntax error near ${m[6]}`, 2)
      }
      let i = 0; const pk = v => T[i] && T[i].t === 'op' && T[i].v === v, eat = v => { if (!pk(v)) throw new ShErr(`awk: syntax error: \`${v}' kutilgan edi`, 2); i++ }, kw = v => T[i] && T[i].t === 'id' && T[i].v === v, nls = () => { while (pk('\n') || pk(';')) i++ }
      const E = {
        tern() { let c = E.or(); if (pk('?')) { i++; const x = E.tern(); eat(':'); const y = E.tern(); return ['?', c, x, y] } return c },
        asg() { const l = E.tern(); if (T[i] && T[i].t === 'op' && /^([-+*/%]?=)$/.test(T[i].v)) { const op = T[i++].v; return ['=', op, l, E.asg()] } return l },
        or() { let l = E.and(); while (pk('||')) { i++; l = ['||', l, E.and()] } return l },
        and() { let l = E.isin(); while (pk('&&')) { i++; l = ['&&', l, E.isin()] } return l },
        isin() { let l = E.mt(); while (kw('in')) { i++; l = ['in', l, T[i++].v] } return l },
        mt() { let l = E.rel(); while (pk('~') || pk('!~')) { const op = T[i++].v; l = [op, l, E.rel()] } return l },
        rel() { const l = E.cat(); if (T[i] && T[i].t === 'op' && /^(<|<=|==|!=|>|>=)$/.test(T[i].v) && !(E.np && T[i].v === '>')) { const op = T[i++].v; return ['r', op, l, E.cat()] } return l },
        cat() { let l = E.add(); while (T[i] && (T[i].t === 'str' || T[i].t === 'num' || (T[i].t === 'id' && T[i].v !== 'in') || pk('$') || pk('(') || pk('!') && false)) l = ['cat', l, E.add()]; return l },
        add() { let l = E.mul(); while (pk('+') || pk('-')) { const op = T[i++].v; l = [op, l, E.mul()] } return l },
        mul() { let l = E.un(); while (pk('*') || pk('/') || pk('%')) { const op = T[i++].v; l = [op, l, E.un()] } return l },
        un() { if (pk('!')) { i++; return ['!', E.un()] } if (pk('-')) { i++; return ['neg', E.un()] } if (pk('+')) { i++; return E.un() } return E.pow() },
        pow() { const l = E.post(); if (pk('^')) { i++; return ['^', l, E.un()] } return l },
        post() { if (pk('++') || pk('--')) { const op = T[i++].v; return ['pre', op, E.post()] } const l = E.prim(); if (pk('++') || pk('--')) return ['post', T[i++].v, l]; return l },
        prim() {
          const t = T[i++]; if (!t) throw new ShErr('awk: syntax error: kutilmagan tugash', 2)
          if (t.t === 'num' || t.t === 'str') return ['lit', t.v]; if (t.t === 're') return ['re', new RegExp(posix(t.v, true))]
          if (t.t === 'op' && t.v === '$') return ['$', pk('++') || pk('--') ? E.post() : E.prim()]
          if (t.t === 'op' && t.v === '(') { const sv = E.np; E.np = false; const e = E.asg(); E.np = sv; if (pk(',')) { const l = [e]; while (pk(',')) { i++; l.push(E.asg()) } eat(')'); return ['grp', l] } eat(')'); return e }
          if (t.t === 'id') { if (pk('(') && t.sp) { i++; const l = []; while (!pk(')')) { l.push(E.asg()); if (pk(',')) i++ } i++; return ['call', t.v, l] } if (pk('[')) { i++; const l = [E.asg()]; while (pk(',')) { i++; l.push(E.asg()) } eat(']'); return ['ix', t.v, l] } if (t.v === 'length') return ['call', 'length', []]; return ['id', t.v] }
          throw new ShErr(`awk: syntax error near \`${t.v}'`, 2)
        },
      }
      const block = () => { eat('{'); const l = []; for (;;) { nls(); if (pk('}')) { i++; return ['blk', l] } if (i >= T.length) throw new ShErr("awk: syntax error: `}' yopilmagan", 2); l.push(stmt()) } }
      const stmt = () => {
        nls(); if (pk('{')) return block()
        if (kw('if')) { i++; eat('('); const c = E.asg(); eat(')'); const x = stmt(); const sv = i; nls(); if (kw('else')) { i++; return ['if', c, x, stmt()] } i = sv; return ['if', c, x] }
        if (kw('while')) { i++; eat('('); const c = E.asg(); eat(')'); return ['while', c, stmt()] }
        if (kw('for')) { i++; eat('('); if (T[i].t === 'id' && T[i + 1] && T[i + 1].v === 'in' && T[i + 3] && T[i + 3].v === ')') { const v = T[i].v, ar = T[i + 2].v; i += 4; return ['forin', v, ar, stmt()] } const x = pk(';') ? null : E.asg(); eat(';'); const c = pk(';') ? null : E.asg(); eat(';'); const u = pk(')') ? null : E.asg(); eat(')'); return ['for', x, c, u, stmt()] }
        if (kw('print') || kw('printf')) { const k = T[i++].v, l = []; E.np = true; if (!pk('\n') && !pk(';') && !pk('}') && !pk('>') && i < T.length) { l.push(E.asg()); while (pk(',')) { i++; l.push(E.asg()) } } E.np = false; let to = null; if (pk('>')) { i++; to = E.prim() } return [k, l.length === 1 && l[0][0] === 'grp' ? l[0][1] : l, to] }
        if (kw('next')) { i++; return ['next'] } if (kw('exit')) { i++; return ['exit'] }
        if (kw('delete')) { i++; const n = T[i++].v; if (pk('[')) { i++; const e = E.asg(); eat(']'); return ['del', n, e] } return ['del', n] }
        return ['e', E.asg()]
      }
      const rules = []
      for (;;) { nls(); if (i >= T.length) break; let pat = null; if (kw('BEGIN') || kw('END')) pat = T[i++].v; else if (!pk('{')) { pat = E.asg(); if (pk(',')) { i++; pat = ['rng', pat, E.asg(), { on: false }] } } rules.push([pat, pk('{') ? block() : ['print', [], null]]) }
      const vars = { FS: ' ', OFS: ' ', ORS: '\n', NR: 0, NF: 0, FILENAME: '', SUBSEP: '\x1c' }, arr = {}
      if (o.F !== undefined) vars.FS = esc(o.F); for (const v of o.v$ || []) { const e = v.indexOf('='); vars[v.slice(0, e)] = strn(v.slice(e + 1)) }
      function strn(s) { return /^\s*[-+]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i.test(s) ? Object.assign(new String(s), { n: parseFloat(s) }) : s }
      const N = v => (typeof v === 'number' ? v : v == null ? 0 : v.n !== undefined ? v.n : parseFloat(v) || 0), S = v => (typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toPrecision(6))) : v == null ? '' : String(v)), B = v => (typeof v === 'number' ? v !== 0 : v == null ? false : v.n !== undefined ? v.n !== 0 : v !== '')
      let F = ['']
      const split = l => { const fs = S(vars.FS); if (l === '') F = ['']; else F = [l, ...(fs === ' ' ? l.trim() === '' ? [] : l.trim().split(/\s+/) : fs.length === 1 && fs !== '\\' ? l.split(fs) : l.split(new RegExp(posix(fs, true))))]; vars.NF = F.length - 1 }
      const fset = (k, v) => { if (k === 0) { split(S(v)); return } while (F.length <= k) F.push(''); F[k] = S(v); vars.NF = F.length - 1; F[0] = F.slice(1).join(S(vars.OFS)) }
      const key = l => l.map(e => S(ev(e))).join('\x1c')
      const set = (l, v) => { if (l[0] === 'id') { vars[l[1]] = v; if (l[1] === 'NF') { F.length = N(v) + 1; F[0] = F.slice(1).map(x => x ?? '').join(S(vars.OFS)) } } else if (l[0] === 'ix') (arr[l[1]] ||= new Map()).set(key(l[2]), v); else if (l[0] === '$') fset(N(ev(l[1])), v); else throw new ShErr('awk: qiymat berib bo‘lmaydi', 2); return v }
      const fmtv = l => { const f = S(ev(l[0])), v = l.slice(1).map(ev); return f.replace(/%(-?\d*)(?:\.(\d+))?([sdifgcxo%])/g, (t, w, p, c) => { if (c === '%') return '%'; let x = v.shift(); x = c === 'd' || c === 'i' ? String(Math.trunc(N(x))) : c === 'f' ? N(x).toFixed(p === undefined ? 6 : +p) : c === 'g' ? String(+N(x).toPrecision(p === undefined ? 6 : +p)) : c === 'x' ? N(x).toString(16) : c === 'c' ? S(x)[0] || '' : p !== undefined ? S(x).slice(0, +p) : S(x); const k = Math.abs(+w || 0); return w[0] === '-' ? x.padEnd(k) : w[0] === '0' ? x.padStart(k, '0') : x.padStart(k) }) }
      const ev = e => {
        switch (e[0]) {
          case 'lit': return e[1]
          case 're': return e[1].test(F[0]) ? 1 : 0
          case 'id': return vars[e[1]] === undefined ? '' : vars[e[1]]
          case 'ix': { const mp = arr[e[1]] ||= new Map(), k = key(e[2]); if (!mp.has(k)) mp.set(k, ''); return mp.get(k) }
          case '$': { const k = N(ev(e[1])); return k < F.length ? strn(F[k] ?? '') : '' }
          case '=': { const r = ev(e[3]); return set(e[2], e[1] === '=' ? r : ar(e[1][0], N(ev(e[2])), N(r))) }
          case '?': return B(ev(e[1])) ? ev(e[2]) : ev(e[3])
          case '||': return B(ev(e[1])) || B(ev(e[2])) ? 1 : 0
          case '&&': return B(ev(e[1])) && B(ev(e[2])) ? 1 : 0
          case '!': return B(ev(e[1])) ? 0 : 1
          case 'neg': return -N(ev(e[1]))
          case 'in': return arr[e[2]] && arr[e[2]].has(e[1][0] === 'grp' ? key(e[1][1]) : S(ev(e[1]))) ? 1 : 0
          case '~': case '!~': { const re = e[2][0] === 're' ? e[2][1] : new RegExp(posix(S(ev(e[2])), true)); return re.test(S(ev(e[1]))) === (e[0] === '~') ? 1 : 0 }
          case 'r': { const x = ev(e[2]), y = ev(e[3]), num = z => typeof z === 'number' || (z && z.n !== undefined) || z === ''; const [p, q] = num(x) && num(y) ? [N(x), N(y)] : [S(x), S(y)]; return ({ '<': p < q, '<=': p <= q, '==': p === q, '!=': p !== q, '>': p > q, '>=': p >= q })[e[1]] ? 1 : 0 }
          case 'cat': return S(ev(e[1])) + S(ev(e[2]))
          case '+': case '-': case '*': case '/': case '%': case '^': return ar(e[0], N(ev(e[1])), N(ev(e[2])))
          case 'pre': return set(e[2], N(ev(e[2])) + (e[1] === '++' ? 1 : -1))
          case 'post': { const v = N(ev(e[2])); set(e[2], v + (e[1] === '++' ? 1 : -1)); return v }
          case 'call': return fn(e[1], e[2])
        }
        throw new ShErr('awk: ifoda qo‘llab-quvvatlanmaydi', 2)
      }
      const ar = (op, x, y) => { if ((op === '/' || op === '%') && y === 0) throw new ShErr('awk: division by zero', 2); return op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : op === '%' ? x % y : x ** y }
      const fn = (n, l) => {
        const s = k => S(ev(l[k])), rx = k => (l[k][0] === 're' ? l[k][1] : new RegExp(posix(s(k), true)))
        if (n === 'length') { if (l[0] && l[0][0] === 'id' && arr[l[0][1]]) return arr[l[0][1]].size; return [...(l.length ? s(0) : F[0])].length }
        if (n === 'substr') { const x = s(0), b = Math.round(N(ev(l[1]))); return l[2] ? x.slice(Math.max(0, b - 1), Math.max(0, b - 1 + Math.round(N(ev(l[2]))))) : x.slice(Math.max(0, b - 1)) }
        if (n === 'tolower') return s(0).toLowerCase(); if (n === 'toupper') return s(0).toUpperCase(); if (n === 'index') return s(0).indexOf(s(1)) + 1; if (n === 'int') return Math.trunc(N(ev(l[0]))); if (n === 'sprintf') return fmtv(l); if (n === 'sqrt') return Math.sqrt(N(ev(l[0])))
        if (n === 'split') { const p = s(0) === '' ? [] : s(0).split(l[2] ? (l[2][0] === 're' ? rx(2) : s(2) === ' ' ? /\s+/ : s(2)) : S(vars.FS) === ' ' ? /\s+/ : S(vars.FS)); arr[l[1][1]] = new Map(p.map((x, k) => [String(k + 1), strn(x)])); return p.length }
        if (n === 'sub' || n === 'gsub') { const t = l[2] || ['$', ['lit', 0]], r0 = rx(0), re = new RegExp(r0.source, n === 'gsub' ? 'g' : ''); let k = 0; const rp = s(1); const v = S(ev(t)).replace(re, m0 => { k++; return rp.replace(/\\\\&|\\&|&/g, z => (z === '&' ? m0 : '&')) }); if (k) set(t, v); return k }
        if (n === 'match') { const x = rx(1).exec(s(0)); vars.RSTART = x ? x.index + 1 : 0; vars.RLENGTH = x ? x[0].length : -1; return vars.RSTART }
        throw new ShErr(`awk: ${n}() bu yerda yo‘q`, 2)
      }
      const NEXT = {}, EXIT = {}; let tick = 0
      const ex = s => {
        if (++tick > 400000) { const e = new ShErr('awk: cheksiz sikl', 2); throw e }
        switch (s[0]) {
          case 'blk': s[1].forEach(ex); break
          case 'e': ev(s[1]); break
          case 'print': { const t = (s[1].length ? s[1].map(e => S(ev(e))).join(S(vars.OFS)) : F[0]) + S(vars.ORS); if (s[2]) writeFile(S(ev(s[2])), t, true); else io.out(t); break }
          case 'printf': { const t = fmtv(s[1]); if (s[2]) writeFile(S(ev(s[2])), t, true); else io.out(t); break }
          case 'if': if (B(ev(s[1]))) ex(s[2]); else if (s[3]) ex(s[3]); break
          case 'while': while (B(ev(s[1]))) ex(s[2]); break
          case 'for': if (s[1]) ev(s[1]); while (!s[2] || B(ev(s[2]))) { ex(s[4]); if (s[3]) ev(s[3]) } break
          case 'forin': for (const k of [...(arr[s[2]] || new Map()).keys()]) { vars[s[1]] = strn(k); ex(s[3]) } break
          case 'del': if (arr[s[1]]) { if (s[2]) arr[s[1]].delete(S(ev(s[2]))); else arr[s[1]].clear() } break
          case 'next': throw NEXT
          case 'exit': throw EXIT
        }
      }
      let st = 0
      const special = k => rules.filter(x => x[0] === k).forEach(x => ex(x[1]))
      try {
        special('BEGIN')
        const main = rules.filter(x => x[0] !== 'BEGIN' && x[0] !== 'END')
        if (main.length || rules.some(x => x[0] === 'END')) st = files('awk', r, io, (s, p) => { vars.FILENAME = p; for (const l of lines(s)) { vars.NR++; split(l); try { for (const [pt, b] of main) { let y = !pt; if (pt && pt[0] === 'rng') { const z = pt[3]; if (z.on) { y = true; if (B(ev(pt[2]))) z.on = false } else if (B(ev(pt[1]))) { y = true; z.on = !B(ev(pt[2])) } } else if (pt) y = B(ev(pt)); if (y) ex(b) } } catch (e) { if (e !== NEXT) throw e } } })
      } catch (e) { if (e !== EXIT) throw e }
      try { special('END') } catch (e) { if (e !== EXIT) throw e }
      return st
    })

    /* ---------- qidirish ---------- */
    df('find', (a, io) => {
      const roots = []; while (a.length && !/^[-!(]/.test(a[0])) roots.push(a.shift()); if (!roots.length) roots.push('.')
      let maxd = Infinity, mind = 0, act = false; const ors = [[]], late = []; let neg = false
      const add = f => { const g = neg ? (...x) => !f(...x) : f; neg = false; ors[ors.length - 1].push(g) }
      for (let i = 0; i < a.length; i++) {
        const x = a[i], v = () => { const z = a[++i]; if (z === undefined) throw new ShErr(`find: missing argument to \`${x}'`); return z }
        if (x === '-not' || x === '!') neg = true
        else if (x === '-o' || x === '-or') ors.push([]); else if (x === '-a' || x === '-and') continue
        else if (x === '-maxdepth') maxd = +v(); else if (x === '-mindepth') mind = +v()
        else if (x === '-name') { const g = v(); add((p, n, b) => globTest(g, b)) } else if (x === '-iname') { const g = v().toLowerCase(); add((p, n, b) => globTest(g, b.toLowerCase())) } else if (x === '-path' || x === '-wholename') { const g = v(); add(p => globTest(g, p)) } else if (x === '-type') { const t = v(); add((p, n) => n.t === t) } else if (x === '-empty') add((p, n) => (n.t === 'd' ? !n.c.size : n.t === 'f' && !n.s))
        else if (x === '-size') { const m = /^([-+]?)(\d+)([ckMGb]?)$/.exec(v()); const u = { c: 1, k: 1024, M: 1048576, G: 1073741824, b: 512, '': 512 }[m[3]]; add((p, n) => { const k = Math.ceil(size(n) / u); return m[1] === '+' ? k > +m[2] : m[1] === '-' ? k < +m[2] : k === +m[2] }) } else if (x === '-mtime' || x === '-mmin') { const m = /^([-+]?)(\d+)$/.exec(v()), u = x === '-mtime' ? 86400 : 60; add((p, n) => { const k = Math.floor((sh.clock - n.mt) / u); return m[1] === '+' ? k > +m[2] : m[1] === '-' ? k < +m[2] : k === +m[2] }) } else if (x === '-newer') { const n0 = need('find', v()); add((p, n) => n.mt > n0.mt) } else if (x === '-perm') { const m = v(); add((p, n) => (m[0] === '-' ? (n.m & parseInt(m.slice(1), 8)) === parseInt(m.slice(1), 8) : (n.m & 0o777) === parseInt(m, 8))) } else if (x === '-user') { const u = v(); add((p, n) => n.u === u) } else if (x === '-prune') { add((p, n) => { n.__pr = true; return true }) } else if (x === '-print') { act = true; add(p => (io.out(p + '\n'), true)) } else if (x === '-print0') { act = true; add(p => (io.out(p + '\0'), true)) } else if (x === '-delete') { act = true; add((p, n) => { late.push(() => { const w = walk(p, false); if (w.n) { if (w.n.t === 'd' && w.n.c.size) io.err(`find: cannot delete ‘${p}’: Directory not empty\n`); else w.par.c.delete(w.name) } }); return true }) } else if (x === '-exec' || x === '-ok') { act = true; const c = []; while (++i < a.length && a[i] !== ';' && a[i] !== '+') c.push(a[i]); if (i >= a.length) throw new ShErr("find: missing argument to `-exec'"); if (a[i] === '+') { const g = []; add(p => (g.push(p), true)); late.push(() => { if (g.length) call(c.flatMap(z => (z === '{}' ? g : [z])), { ...io, tty: false }) }) } else add(p => call(c.map(z => z.split('{}').join(p)), { ...io, tty: false }) === 0) } else throw new ShErr(`find: unknown predicate \`${x}'`)
      }
      let st = 0
      const rec = (p, n, d) => {
        n.__pr = false
        if (d >= mind) { const ok = ors.some(g => g.every(f => f(p, n, base(p)))); if (ok && !act) io.out(p + '\n') }
        if (n.t === 'd' && d < maxd && !n.__pr) { if (!can(n, 4)) { io.err(`find: ‘${p}’: Permission denied\n`); st = 1; return } for (const k of sorted(n)) rec((p === '/' ? '' : p.replace(/\/$/, '')) + '/' + k, n.c.get(k), d + 1) }
      }
      for (const p of roots) { const n = get(p, false); if (!n) { io.err(`find: ‘${p}’: No such file or directory\n`); st = 1 } else rec(p, n, 0) }
      late.reverse().forEach(f => f())
      return st
    })
    df('xargs', (a, io) => {
      const o = {}; while (a.length && a[0][0] === '-') { const x = a.shift(); if (x === '-n' || x === '-P') o[x[1]] = +a.shift(); else if (/^-n\d/.test(x)) o.n = +x.slice(2); else if (x === '-I') { o.I = a.shift() } else if (/^-I./.test(x)) o.I = x.slice(2); else if (x === '-0') o.z = true; else if (x === '-r') o.r = true; else throw new ShErr(`xargs: invalid option -- '${x[1]}'`) }
      const s = io.in || '', cmd = a.length ? a : ['echo']; let st = 0
      const it = o.z ? s.split('\0').filter(Boolean) : o.I ? lines(s).map(l => l.trim()).filter(Boolean) : (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(x => x.replace(/^(["'])(.*)\1$/, '$2'))
      const run = av => { const r = call(av, { ...io, in: '', piped: true }); if (r) st = 123 }
      if (o.I) { it.forEach(x => run(cmd.map(c => c.split(o.I).join(x)))); return st }
      if (!it.length) { if (!o.r) run(cmd); return st }
      for (let i = 0; i < it.length; i += o.n || it.length) run([...cmd, ...it.slice(i, i + (o.n || it.length))])
      return st
    })
    df('diff', (a, io) => { const [o, r] = getopt('diff', a, 'uqrN', { unified: 'u', brief: 'q' }); if (r.length < 2) throw new ShErr(`diff: missing operand after '${r[0] || 'diff'}'`, 2); const rd = p => { const n = get(p); if (!n) throw new ShErr(`diff: ${p}: No such file or directory`, 2); return n.s }; const x = rd(r[0]), y = rd(r[1]); if (x === y) return 0; if (o.q) { io.out(`Files ${r[0]} and ${r[1]} differ\n`); return 1 } io.out(o.u ? `--- ${r[0]}\n+++ ${r[1]}\n` + lib.unified(x, y, 3, io, col) : lib.normalDiff(x, y)); return 1 })

    /* ---------- ruxsatlar, foydalanuvchi ---------- */
    df('chmod', (a, io) => {
      const rec = a[0] === '-R' ? (a.shift(), true) : false, [md, ...r] = a; if (!md) throw new ShErr('chmod: missing operand'); if (!r.length) throw new ShErr(`chmod: missing operand after ‘${md}’`)
      let st = 0
      const ap = n => {
        if (/^[0-7]{3,4}$/.test(md)) { n.m = parseInt(md, 8); return }
        for (const p of md.split(',')) { const m = /^([ugoa]*)([-+=])([rwxX]*)$/.exec(p); if (!m) throw new ShErr(`chmod: invalid mode: ‘${md}’`); let bits = 0; for (const c of m[3]) bits |= c === 'r' ? 4 : c === 'w' ? 2 : c === 'x' ? 1 : n.t === 'd' || n.m & 0o111 ? 1 : 0; const who = m[1] === '' || m[1].includes('a') ? 'ugo' : m[1]; for (const w of who) { const s = { u: 6, g: 3, o: 0 }[w]; let b = bits; if (m[1] === '' && s !== 6 && m[2] === '+') b &= 5; if (m[2] === '+') n.m |= b << s; else if (m[2] === '-') n.m &= ~(b << s); else n.m = (n.m & ~(7 << s)) | (b << s) } }
      }
      for (const p of r) { const n = get(p); if (!n) { io.err(`chmod: cannot access '${p}': No such file or directory\n`); st = 1; continue } if (n.u !== sh.user && !sh.su) { io.err(`chmod: changing permissions of '${p}': Operation not permitted\n`); st = 1; continue } const go = x => { ap(x); if (rec && x.t === 'd') x.c.forEach(go) }; go(n) }
      return st
    })
    df('chown', (a, io) => { const rec = a[0] === '-R' ? (a.shift(), true) : false, [u, ...r] = a; let st = 0; for (const p of r) { const n = need('chown', p, 'cannot access '); if (!sh.su) { io.err(`chown: changing ownership of '${p}': Operation not permitted\n`); st = 1; continue } const go = x => { x.u = u.split(':')[0] || x.u; if (rec && x.t === 'd') x.c.forEach(go) }; go(n) } return st })
    bi('umask', (a, io) => io.out('0022\n'))
    df('sudo', (a, io) => { while (a[0] === '-u' ) a.splice(0, 2); if (!a.length) throw new ShErr('usage: sudo command'); if (a[0] === '-i' || a[0] === 'su') { io.err('Bu terminalda root qobig‘i yo‘q: `sudo buyruq` ko‘rinishida ishlating\n'); return 1 } sh.su = true; const u = sh.vars.USER; sh.vars.USER = 'root'; try { return call(a, io) } finally { sh.su = false; sh.vars.USER = u } })
    df('whoami', (a, io) => io.out((sh.su ? 'root' : sh.user) + '\n'))
    df('id', (a, io) => io.out(sh.su ? 'uid=0(root) gid=0(root) groups=0(root)\n' : `uid=1000(${sh.user}) gid=1000(${sh.user}) groups=1000(${sh.user}),27(sudo)\n`))
    df('groups', (a, io) => io.out(sh.user + ' sudo\n'))
    df('hostname', (a, io) => io.out(sh.host + '\n')); df('uname', (a, io) => io.out(a.includes('-a') ? `Linux ${sh.host} 6.8.0-generic #1 SMP x86_64 GNU/Linux\n` : a.includes('-r') ? '6.8.0-generic\n' : 'Linux\n'))
    df('uptime', (a, io) => io.out(' 09:00:00 up 12 days,  3:41,  1 user,  load average: 0.18, 0.22, 0.20\n'))
    df('free', (a, io) => io.out('               total        used        free      shared  buff/cache   available\nMem:           7.7Gi       2.9Gi       1.1Gi        88Mi       3.7Gi       4.5Gi\nSwap:          2.0Gi          0B       2.0Gi\n'))

    /* ---------- muhit va shell ---------- */
    const envStr = () => [...sh.exp].filter(k => sh.vars[k] !== undefined).map(k => `${k}=${V(k)}\n`)
    df('env', (a, io) => { const as = []; while (a.length && /^[A-Za-z_]\w*=/.test(a[0])) as.push(a.shift()); if (!a.length) { io.out(envStr().join('') + as.map(x => x + '\n').join('')); return } const sv = { ...sh.vars }, se = new Set(sh.exp); as.forEach(x => { const e = x.indexOf('='); sh.vars[x.slice(0, e)] = x.slice(e + 1); sh.exp.add(x.slice(0, e)) }); try { return call(a, io) } finally { sh.vars = sv; sh.exp = se } })
    df('printenv', (a, io) => { if (!a.length) { io.out(envStr().join('')); return } let st = 0; for (const k of a) if (sh.exp.has(k) && V(k) !== undefined) io.out(V(k) + '\n'); else st = 1; return st })
    bi('export', (a, io) => { if (!a.length || a[0] === '-p') { io.out(envStr().map(l => 'declare -x ' + l.replace(/=(.*)\n/, '="$1"\n')).join('')); return } for (const x of a) { if (x === '-n') continue; const e = x.indexOf('='), k = e < 0 ? x : x.slice(0, e); if (!/^[A-Za-z_]\w*$/.test(k)) throw new ShErr(`bash: export: \`${x}': not a valid identifier`); if (e >= 0) setV(k, x.slice(e + 1)); sh.exp.add(k) } })
    bi('unset', a => { for (const k of a) { if (k === '-f' || k === '-v') continue; delete sh.vars[k]; delete sh.fns[k]; sh.exp.delete(k) } })
    bi('local declare typeset readonly', (a, io, w) => { if (w === 'local' && !sh.loc) throw new ShErr('bash: local: can only be used in a function'); for (const x of a) { if (x[0] === '-') continue; const e = x.indexOf('='), k = e < 0 ? x : x.slice(0, e); if (sh.loc && w !== 'readonly' && !(k in sh.loc)) { sh.loc[k] = sh.vars[k]; if (e < 0) delete sh.vars[k] } if (e >= 0) setV(k, x.slice(e + 1)); else if (w !== 'readonly' && sh.vars[k] === undefined) sh.vars[k] = ''; if (w === 'readonly') (sh.ro ||= new Set()).add(k); if (a[0] === '-x') sh.exp.add(k) } })
    bi('set', (a, io) => { if (!a.length) { io.out(Object.keys(sh.vars).sort().map(k => `${k}=${V(k)}\n`).join('')); return } for (let i = 0; i < a.length; i++) { const x = a[i], on = x[0] === '-'; if (x === '--') { sh.args = a.slice(i + 1); break } if (!/^[-+]/.test(x)) { sh.args = a.slice(i); break } for (const c of x.slice(1)) { if (c === 'o') { const k = a[++i]; if (k === 'pipefail') sh.set.pipefail = on; else if (k === 'errexit') sh.set.e = on; else if (k === 'nounset') sh.set.u = on; else if (k === 'xtrace') sh.set.x = on } else if ('eux'.includes(c)) sh.set[c] = on } } })
    bi('shopt', a => { if (a[0] === '-s' && a[1] === 'globstar') sh.set.globstar = true })
    bi('shift', a => { sh.args = sh.args.slice(a[0] ? +a[0] : 1) })
    bi('read', (a, io) => { const [o, r] = getopt('read', a, 'rp:sn:t:d:'); if (o.p) io.err(o.p); const src = io.rdr || { s: io.in || '' }; if (!src.s) { r.forEach(k => setV(k, '')); return 1 } const e = src.s.indexOf('\n'); let l = e < 0 ? src.s : src.s.slice(0, e); src.s = e < 0 ? '' : src.s.slice(e + 1); const ifs = sh.vars.IFS; if (!r.length) { setV('REPLY', l); return e < 0 ? 1 : 0 } if (ifs === undefined || /\s/.test(ifs)) l = l.trim(); if (r.length === 1) setV(r[0], l); else { const sp = ifs === undefined || /^\s*$/.test(ifs) ? /\s+/ : new RegExp('[' + reEsc(ifs) + ']'); let rest = l; r.forEach((k, i) => { if (i === r.length - 1) setV(k, rest); else { const m = sp.exec(rest); if (m && rest) { setV(k, rest.slice(0, m.index)); rest = rest.slice(m.index + m[0].length) } else { setV(k, rest); rest = '' } } }) } return e < 0 && !l ? 1 : 0 })
    bi('test [', (a, io, w) => { if (w === '[') { if (a[a.length - 1] !== ']') throw new ShErr("bash: [: missing `]'", 2); a = a.slice(0, -1) } return testArgs(a, w) ? 0 : 1 })
    bi('true :', () => 0); bi('false', () => 1)
    bi('exit logout', a => { throw new Exit(a[0] === undefined ? sh.st : Number(a[0]) & 255) })
    bi('return', a => { throw new Return(a[0] === undefined ? sh.st : Number(a[0])) })
    bi('break continue', (a, io, w) => { throw new Loop(w, Number(a[0] || 1)) })
    bi('eval', (a, io) => runList(parse(a.join(' ')), io))
    bi('let', a => { let v = 0; for (const x of a) v = arith(x); return v ? 0 : 1 })
    df('expr', (a, io) => { const r = a.length === 3 && a[1] === ':' ? (new RegExp('^' + posix(a[2])).exec(a[0]) || [''])[0].length : a.length === 1 ? a[0] : arith(a.join(' ').replace(/\\\*/g, '*')); io.out(r + '\n'); return r === 0 ? 1 : 0 })
    bi('source .', (a, io) => { const s = readFile('bash', a[0]); return runList(parse(s, a[0]), io) })
    df('bash sh zsh dash', (a, io) => { const fl = []; while (a.length && /^-[a-z]+$/.test(a[0]) && a[0] !== '-c') fl.push(a.shift()); if (a[0] === '-c') return runScript(a[1] || '', a[2] || 'bash', a.slice(3), io); if (!a.length) { if (io.in) return runScript(io.in, 'bash', [], io); return 0 } const w = walk(a[0]); if (!w.n) { io.err(`bash: ${a[0]}: ${w.er}\n`); return 127 } if (w.n.t === 'd') { io.err(`${a[0]}: ${a[0]}: Is a directory\n`); return 126 } const s = readFile('bash', a[0]); return runScript((fl.includes('-x') ? 'set -x\n' : '') + s, a[0], a.slice(1), io) })
    bi('alias', (a, io) => { if (!a.length) { io.out(Object.keys(sh.alias).sort().map(k => `alias ${k}='${sh.alias[k]}'\n`).join('')); return } for (const x of a) { const e = x.indexOf('='); if (e < 0) { if (!sh.alias[x]) throw new ShErr(`bash: alias: ${x}: not found`); io.out(`alias ${x}='${sh.alias[x]}'\n`) } else sh.alias[x.slice(0, e)] = x.slice(e + 1) } })
    bi('unalias', a => { a.forEach(k => delete sh.alias[k]) })
    bi('type', (a, io) => { let st = 0; for (const k of a) io.out(sh.alias[k] ? `${k} is aliased to \`${sh.alias[k]}'\n` : sh.fns[k] ? `${k} is a function\n` : sh.bi[k] ? `${k} is a shell builtin\n` : sh.cmds[k] ? `${k} is /usr/bin/${k}\n` : (st = 1, '')) || (st && io.err(`bash: type: ${k}: not found\n`)); return st })
    bi('command', (a, io) => { if (a[0] === '-v') { const k = a[1]; if (!sh.cmds[k] && !sh.fns[k]) return 1; io.out((sh.bi[k] || sh.fns[k] ? k : '/usr/bin/' + k) + '\n'); return 0 } return a.length ? call(a, io) : 0 })
    df('which', (a, io) => { let st = 0; for (const k of a) if (sh.cmds[k] && !(sh.bi[k] && !/^(echo|pwd|test|printf|true|false|\[)$/.test(k))) io.out(`/usr/bin/${k}\n`); else st = 1; return st })
    bi('history', (a, io) => { if (a[0] === '-c') { sh.hist.length = 0; return } const h = sh.hist, n = a[0] ? +a[0] : h.length; h.slice(-n).forEach((l, i) => io.out(`${String(h.length - Math.min(n, h.length) + i + 1).padStart(5)}  ${l}\n`)) })
    df('clear', (a, io) => io.out('\x1b[2J')); df('sleep', a => { sh.clock += Number(a[0]) || 0 }); bi('wait', () => 0); bi('trap', () => 0)
    df('date', (a, io) => { const t = a.includes('-u') ? [new Date(sh.clock * 1000), 'UTC'] : [loc(sh.clock), '+05'], d = t[0], p = x => String(x).padStart(2, '0'); const f = (a.find(x => x[0] === '+') || '+%a %b %e %H:%M:%S %Z %Y').slice(1); io.out(f.replace(/%F/g, '%Y-%m-%d').replace(/%T/g, '%H:%M:%S').replace(/%([aAbYmdeHMSsZzjyuNI])/g, (m, c) => ({ a: DAY[d.getUTCDay()], A: DAY[d.getUTCDay()], b: MON[d.getUTCMonth()], Y: d.getUTCFullYear(), m: p(d.getUTCMonth() + 1), d: p(d.getUTCDate()), e: String(d.getUTCDate()).padStart(2), H: p(d.getUTCHours()), M: p(d.getUTCMinutes()), S: p(d.getUTCSeconds()), s: sh.clock, Z: t[1], z: t[1] === 'UTC' ? '+0000' : '+0500', y: p(d.getUTCFullYear() % 100), u: d.getUTCDay() || 7, N: '000000000', j: '358', I: '09' })[c]) + '\n') })
    df('man help', (a, io, w) => { const t = sh.hooks.man && sh.hooks.man(a[0]); if (t) io.out(t + '\n'); else if (!a.length) io.out(w === 'man' ? 'What manual page do you want?\nmasalan: man ls\n' : 'Buyruqlar: ' + Object.keys(sh.cmds).filter(k => /^\w/.test(k)).sort().join(' ') + '\n'); else { io.err(`No manual entry for ${a[0]}\n`); return 16 } })
    df('nano vim vi code', (a, io, w) => { if (sh.hooks.edit && a[0] && a[0] !== '.') { sh.hooks.edit(a[0], w); return 0 } io.err(`${w}: bu yerda interaktiv muharrir yo‘q. Matnni \`echo\`, \`cat > fayl <<'EOF'\` yoki \`sed -i\` bilan yozing\n`); return 1 })

    /* ---------- jarayonlar ---------- */
    sh.procs = cfg.procs || [{ pid: 1, u: 'root', cmd: '/sbin/init', cpu: 0, mem: 0.1 }, { pid: 612, u: 'root', cmd: 'sshd: /usr/sbin/sshd -D', cpu: 0, mem: 0.1, port: 22 }, { pid: 988, u: 'postgres', cmd: '/usr/lib/postgresql/19/bin/postgres', cpu: 0.3, mem: 2.1, port: 5432 }, { pid: 4210, u: sh.user, cmd: '-bash', tty: 'pts/0', cpu: 0, mem: 0.1 }]
    df('ps', (a, io) => { const f = a.join(''); if (/aux|a|e|f/.test(f)) { if (/e/.test(f) && !/u/.test(f)) { io.out('UID          PID    PPID  C STIME TTY          TIME CMD\n'); sh.procs.forEach(p => io.out(`${p.u.padEnd(8)} ${String(p.pid).padStart(7)} ${String(p.pid === 1 ? 0 : p.tty ? 4210 : 1).padStart(7)}  0 08:12 ${(p.tty || '?').padEnd(8)} 00:00:00 ${p.cmd}\n`)); return } io.out('USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n'); sh.procs.forEach(p => io.out(`${p.u.padEnd(8)} ${String(p.pid).padStart(7)} ${(p.cpu || 0).toFixed(1).padStart(4)} ${(p.mem || 0.1).toFixed(1).padStart(4)}  21332  5120 ${(p.tty || '?').padEnd(8)} Ss   08:12   0:00 ${p.cmd}\n`)); return } io.out('    PID TTY          TIME CMD\n'); sh.procs.filter(p => p.tty).forEach(p => io.out(`${String(p.pid).padStart(7)} pts/0    00:00:00 ${p.cmd.replace(/^-/, '').split(' ')[0].split('/').pop()}\n`)); io.out(`${String(sh.pid + 3).padStart(7)} pts/0    00:00:00 ps\n`) })
    const kill = (io, p) => { if (p.u !== sh.user && !sh.su) { io.err(`bash: kill: (${p.pid}) - Operation not permitted\n`); return 1 } sh.procs = sh.procs.filter(x => x !== p); const j = sh.jobs.find(x => x.pid === p.pid); if (j) { sh.jobs = sh.jobs.filter(x => x !== j); io.err(`[${j.id}]+  Terminated              ${j.src}\n`) } return 0 }
    bi('kill', (a, io) => { const r = a.filter(x => !/^-/.test(x)); if (a.includes('-l')) { io.out(' 1) SIGHUP  2) SIGINT  9) SIGKILL  15) SIGTERM\n'); return } if (!r.length) throw new ShErr('kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]', 2); let st = 0; for (const x of r) { const pid = x[0] === '%' ? (sh.jobs.find(j => j.id === +x.slice(1)) || {}).pid : +x, p = sh.procs.find(q => q.pid === pid); if (!p) { io.err(`bash: kill: (${x}) - No such process\n`); st = 1 } else st = kill(io, p) || st } return st })
    df('comm', (a, io) => { const [o, r] = getopt('comm', a, '123'), L = f => { const t = f === '-' ? io.in || '' : readFile('comm', f), l = t.split('\n'); if (l[l.length - 1] === '') l.pop(); return l }, A = L(r[0]), B = L(r[1]); let i = 0, j = 0; const t2 = o[1] ? '' : '\t', t3 = t2 + (o[2] ? '' : '\t'); while (i < A.length || j < B.length) { if (j >= B.length || (i < A.length && A[i] < B[j])) { if (!o[1]) io.out(A[i] + '\n'); i++ } else if (i >= A.length || B[j] < A[i]) { if (!o[2]) io.out(t2 + B[j] + '\n'); j++ } else { if (!o[3]) io.out(t3 + A[i] + '\n'); i++; j++ } } })
    df('pkill killall', (a, io) => { const r = a.filter(x => x[0] !== '-' ), l = sh.procs.filter(p => p.cmd.includes(r[0]) && (p.u === sh.user || sh.su) && p.pid !== 4210); l.forEach(p => kill(io, p)); return l.length ? 0 : 1 })
    df('pgrep', (a, io) => { const l = sh.procs.filter(p => p.cmd.includes(a[a.length - 1])); l.forEach(p => io.out((a.includes('-a') || a.includes('-fa') ? `${p.pid} ${p.cmd}` : p.pid) + '\n')); return l.length ? 0 : 1 })
    bi('jobs', (a, io) => sh.jobs.forEach((j, i) => io.out(`[${j.id}]${i === sh.jobs.length - 1 ? '+' : '-'}  Running                 ${j.src} &\n`)))
    bi('fg bg', (a, io) => { const j = sh.jobs.at(-1); if (!j) throw new ShErr('bash: fg: current: no such job'); io.out(j.src + '\n'); io.err('^C — jarayon to‘xtatildi\n'); sh.procs = sh.procs.filter(p => p.pid !== j.pid); sh.jobs.pop() })
    df('top htop', (a, io) => { io.out('top - 09:00:00 up 12 days,  load average: 0.18, 0.22, 0.20\n\n    PID USER      %CPU  %MEM COMMAND\n'); sh.procs.slice().sort((x, y) => (y.cpu || 0) - (x.cpu || 0)).forEach(p => io.out(`${String(p.pid).padStart(7)} ${p.u.padEnd(8)} ${(p.cpu || 0).toFixed(1).padStart(5)} ${(p.mem || 0.1).toFixed(1).padStart(5)} ${p.cmd.split(' ')[0].split('/').pop()}\n`)) })
    df('lsof', (a, io) => { const m = a.join(' ').match(/:(\d+)/), l = sh.procs.filter(p => p.port && (!m || p.port === +m[1])); if (!l.length) return 1; if (a.some(x => /^-\w*t/.test(x))) { io.out(l.map(p => p.pid + '\n').join('')); return } io.out('COMMAND   PID     USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\n'); l.forEach(p => io.out(`${p.cmd.split(' ')[0].split('/').pop().slice(0, 9).padEnd(7)} ${String(p.pid).padStart(5)} ${p.u.padStart(8)}   21u  IPv6  54821      0t0  TCP *:${p.port} (LISTEN)\n`)) })
    df('ss netstat', (a, io) => { io.out('State    Recv-Q   Send-Q     Local Address:Port     Peer Address:Port  Process\n'); sh.procs.filter(p => p.port).sort((x, y) => x.port - y.port).forEach(p => io.out(`LISTEN   0        511          ${(p.addr || (p.port === 5432 ? '127.0.0.1' : '0.0.0.0')).padStart(12)}:${String(p.port).padEnd(6)}      0.0.0.0:*      users:(("${p.cmd.split(' ')[0].split('/').pop()}",pid=${p.pid},fd=21))\n`)) })

    /* ---------- tarmoq (soxta) ---------- */
    sh.dns = Object.assign({ 'app.uz': ['A', '203.0.113.10'], 'www.app.uz': ['CNAME', 'app.uz'], 'api.app.uz': ['A', '203.0.113.20'], 'github.com': ['A', '198.51.100.4'], 'example.com': ['A', '192.0.2.44'], localhost: ['A', '127.0.0.1'] }, cfg.dns)
    const ip = h => { let k = h, i = 0; while (sh.dns[k] && sh.dns[k][0] === 'CNAME' && i++ < 5) k = sh.dns[k][1]; return sh.dns[k] ? sh.dns[k][1] : /^\d+(\.\d+){3}$/.test(h) ? h : null }
    df('dig nslookup host', (a, io, w) => { const sho = a.includes('+short'), r = a.filter(x => !/^[+@-]/.test(x)), tp = r.find(x => /^(A|AAAA|MX|TXT|NS|CNAME)$/i.test(x)), h = r.find(x => x !== tp); if (!h) throw new ShErr(`usage: ${w} nom`); const out = []; let k = h, i = 0; while (sh.dns[k] && i++ < 5) { out.push([k, ...sh.dns[k]]); if (sh.dns[k][0] !== 'CNAME') break; k = sh.dns[k][1] } if (w !== 'dig') { if (!out.length) { io.out(`** server can't find ${h}: NXDOMAIN\n`); return 1 } io.out(`Server:\t\t1.1.1.1\nAddress:\t1.1.1.1#53\n\nNon-authoritative answer:\n${out.map(x => (x[1] === 'CNAME' ? `${x[0]}\tcanonical name = ${x[2]}.` : `Name:\t${x[0]}\nAddress: ${x[2]}`)).join('\n')}\n`); return } if (sho) { io.out(out.map(x => x[2] + (x[1] === 'CNAME' ? '.' : '') + '\n').join('')); return } io.out(`; <<>> DiG 9.18 <<>> ${h}\n;; ->>HEADER<<- opcode: QUERY, status: ${out.length ? 'NOERROR' : 'NXDOMAIN'}, id: 41922\n\n;; QUESTION SECTION:\n;${h}.\t\t\tIN\tA\n${out.length ? `\n;; ANSWER SECTION:\n${out.map(x => `${x[0]}.\t\t300\tIN\t${x[1]}\t${x[2]}${x[1] === 'CNAME' ? '.' : ''}`).join('\n')}\n` : ''}\n;; Query time: 14 msec\n;; SERVER: 1.1.1.1#53(1.1.1.1) (UDP)\n`) })
    df('ping', (a, io) => { const h = a.filter(x => !/^-/.test(x)).pop(), c = a.includes('-c') ? Math.min(10, +a[a.indexOf('-c') + 1] || 4) : 4, adr = ip(h || ''); if (!adr) throw new ShErr(`ping: ${h}: Name or service not known`, 2); io.out(`PING ${h} (${adr}) 56(84) bytes of data.\n`); const t = [12.4, 11.8, 12.1, 13.0, 11.9, 12.2, 12.0, 12.6, 11.7, 12.3].slice(0, c); t.forEach((x, i) => io.out(`64 bytes from ${adr}: icmp_seq=${i + 1} ttl=55 time=${x.toFixed(1)} ms\n`)); io.out(`\n--- ${h} ping statistics ---\n${c} packets transmitted, ${c} received, 0% packet loss, time ${(c - 1) * 1001}ms\nrtt min/avg/max/mdev = ${Math.min(...t).toFixed(3)}/${(t.reduce((s, x) => s + x, 0) / c).toFixed(3)}/${Math.max(...t).toFixed(3)}/0.412 ms\n`) })
    sh.http = cfg.http || (r => { const T1 = [{ id: 1, title: 'Terminalni o‘rganish', done: true }, { id: 2, title: 'Git’ni o‘rganish', done: false }], J = { 'content-type': 'application/json; charset=utf-8' }; if (r.host === 'localhost' && !sh.procs.some(p => p.port === +(r.port || 80))) return null; if (r.host === 'api.app.uz' || r.host === 'localhost') { if (r.path === '/health') return [200, J, '{"status":"ok"}']; if (r.path === '/tasks' && r.method === 'GET') return [200, J, JSON.stringify(T1)]; if (r.path === '/tasks' && r.method === 'POST') { let b; try { b = JSON.parse(r.body) } catch { return [400, J, '{"message":"JSON noto‘g‘ri"}'] } return b.title ? [201, J, JSON.stringify({ id: 3, done: false, ...b })] : [422, J, '{"message":"title majburiy"}'] } if (r.path === '/me') return r.headers.authorization ? [200, J, '{"id":7,"name":"Aziz"}'] : [401, { ...J, 'www-authenticate': 'Bearer' }, '{"message":"Token kerak"}']; return [404, J, '{"message":"Topilmadi"}'] } if (r.host === 'www.app.uz' || (r.host === 'app.uz' && r.scheme === 'http')) return [301, { location: 'https://app.uz' + r.path, 'content-type': 'text/html' }, '']; if (ip(r.host)) return [200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'max-age=60' }, `<!doctype html>\n<title>${r.host}</title>\n<h1>Salom, ${r.host}!</h1>\n`]; return undefined })
    const REASON = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 422: 'Unprocessable Content', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway' }
    df('curl', (a, io) => {
      const [o, r] = getopt('curl', a, 'sSiIvLfkX:d:H:o:w:u:A:m:O', { request: 'X:', data: 'd:', json: 'json:', header: 'H:', output: 'o:', silent: 's', include: 'i', head: 'I', location: 'L', fail: 'f', verbose: 'v', 'write-out': 'w:', 'max-time': 'm:', user: 'u:', 'show-error': 'S' }, 2); let url = r[0]; if (!url) throw new ShErr("curl: try 'curl --help' or 'curl --manual' for more information", 2)
      let hops = 0, st = 0
      for (;;) {
        const m = /^(?:(https?):\/\/)?([^/:?#]+)(?::(\d+))?([^#]*)/.exec(url), h = {}; for (const x of o.H$ || []) { const e = x.indexOf(':'); h[x.slice(0, e).trim().toLowerCase()] = x.slice(e + 1).trim() }
        if (o.json) Object.assign(h, { 'content-type': 'application/json' }); if (o.u) h.authorization = 'Basic ' + btoa(o.u)
        const body = o.json || (o.d$ ? o.d$.map(x => (x[0] === '@' ? readFile('curl', x.slice(1)) : x)).join('&') : undefined), q = { scheme: m[1] || 'http', host: m[2], port: m[3], path: (m[4] || '/').split('?')[0] || '/', query: (m[4] || '').split('?')[1] || '', method: o.X || (o.I ? 'HEAD' : body !== undefined ? 'POST' : 'GET'), headers: h, body }
        const res = sh.http({ ...q, method: q.method === 'HEAD' ? 'GET' : q.method })
        if (res === undefined) throw new ShErr(`curl: (6) Could not resolve host: ${q.host}`, 6)
        if (res === null) throw new ShErr(`curl: (7) Failed to connect to ${q.host} port ${q.port || 80} after 0 ms: Couldn't connect to server`, 7)
        const [code, hd, b] = res, v = q.scheme === 'https' ? 'HTTP/2 ' + code : `HTTP/1.1 ${code} ${REASON[code] || ''}`, H = v + '\r\n' + Object.entries(hd).map(([k, x]) => `${k}: ${x}\r\n`).join('') + (b ? `content-length: ${blen(b)}\r\n` : '') + '\r\n'
        if (o.v) io.err(`* Connected to ${q.host} (${ip(q.host) || '127.0.0.1'}) port ${q.port || (q.scheme === 'https' ? 443 : 80)}\n> ${q.method} ${q.path} ${q.scheme === 'https' ? 'HTTP/2' : 'HTTP/1.1'}\n> Host: ${q.host}\n> User-Agent: curl/8.11\n> Accept: */*\n${Object.entries(h).map(([k, x]) => `> ${k}: ${x}\n`).join('')}>\n${H.replace(/\r/g, '').split('\n').slice(0, -1).map(x => '< ' + x + '\n').join('')}`)
        if (o.i || o.I) io.out(H.replace(/\r/g, ''))
        if (o.L && hd.location && hops++ < 10) { url = hd.location; continue }
        if (o.f && code >= 400) { io.err(`curl: (22) The requested URL returned error: ${code}\n`); st = 22 } else if (!o.I) { if (o.o) { if (o.o !== '/dev/null') writeFile(o.o, b) } else if (o.O) writeFile(base(q.path), b); else io.out(b) }
        if (o.w) io.out(esc(o.w).replace(/%\{(\w+)\}/g, (z, k) => ({ http_code: code, time_total: '0.084231', url_effective: url })[k] ?? z)); return st
      }
    })
    df('ssh-keygen', (a, io) => { const [o] = getopt('ssh-keygen', a, 't:C:f:N:b:q'); const t = o.t || 'ed25519', f = o.f || sh.vars.HOME + '/.ssh/id_' + t; mkdirp(dirname(f)); get(dirname(f)).m = 0o700; const id = btoa(String.fromCharCode(...sha256(utf8(f + (o.C || ''))))); put(abs(f), '-----BEGIN OPENSSH PRIVATE KEY-----\n(o‘quv terminali: bu haqiqiy kalit emas)\n-----END OPENSSH PRIVATE KEY-----\n', 0o600); put(abs(f) + '.pub', `ssh-${t} AAAAC3NzaC1lZDI1NTE5AAAAI${id.slice(0, 40)} ${o.C || sh.user + '@' + sh.host}\n`); io.out(`Generating public/private ${t} key pair.\nYour identification has been saved in ${f}\nYour public key has been saved in ${f}.pub\nThe key fingerprint is:\nSHA256:${id.replace(/=+$/, '')} ${o.C || sh.user + '@' + sh.host}\n`) })
    df('ssh scp', (a, io, w) => { const r = a.filter(x => x[0] !== '-'); if (/git@github\.com/.test(r.join(' '))) { if (get(sh.vars.HOME + '/.ssh/id_ed25519')) { io.out(`Hi ${sh.user}! You've successfully authenticated, but GitHub does not provide shell access.\n`); return 1 } io.err('git@github.com: Permission denied (publickey).\n'); return 255 } io.err(`${w}: o‘quv terminalidan boshqa kompyuterga ulanib bo‘lmaydi\n`); return 255 })
    df('node npm pnpm npx python3 docker psql', (a, io, w) => { const v = { node: 'v26.4.0', npm: '12.1.0', pnpm: '12.0.1', npx: '12.1.0', python3: 'Python 3.14.2', docker: 'Docker version 29.1.2', psql: 'psql (PostgreSQL) 19.1' }; if (/^(-v|--version|-V)$/.test(a[0])) { io.out(v[w] + '\n'); return } if (w === 'npm' && a[0] === 'init') { const nm = base(sh.cwd), j = { name: nm, version: '1.0.0', main: 'index.js', scripts: { test: 'echo "Error: no test specified" && exit 1' }, license: 'ISC' }; writeFile('package.json', JSON.stringify(j, null, 2) + '\n'); io.out(`Wrote to ${sh.cwd}/package.json\n`); return } if (w === 'npm' && (a[0] === 'install' || a[0] === 'i')) { mkdirp('node_modules'); put(abs('node_modules/.package-lock.json'), '{}\n'); io.out('\nadded 42 packages in 3s\n'); return } io.err(`${w}: o‘quv terminali buni bajarmaydi — faqat fayllar, matn va git buyruqlari ishlaydi\n`); return 1 })

    /* ---------- boshlang‘ich fayllar ---------- */
    const HOME = sh.vars.HOME
    ;['/tmp', '/var/log', '/usr/bin', '/bin', '/etc', '/root', HOME].forEach(p => mkdirp(p))
    ;['/', '/tmp', '/var', '/var/log', '/usr', '/usr/bin', '/bin', '/etc', '/root', '/home'].forEach(p => { const n = get(p); n.u = 'root' }); get('/tmp').m = 0o777; get('/root').m = 0o700
    put('/etc/hosts', '127.0.0.1 localhost\n', 0o644, 'root'); put('/etc/hostname', sh.host + '\n', 0o644, 'root'); put('/etc/os-release', 'NAME="Ubuntu"\nVERSION="26.04 LTS"\n', 0o644, 'root'); put('/etc/shadow', 'root:*:20000:0:99999:7:::\n', 0o600, 'root'); put('/etc/passwd', `root:x:0:0:root:/root:/bin/bash\npostgres:x:114:120::/var/lib/postgresql:/bin/bash\n${sh.user}:x:1000:1000:${sh.user}:${HOME}:/bin/bash\n`, 0o644, 'root')
    mkdirp('/dev'); const nul = put('/dev/null', '', 0o666, 'root'); nul.dev = 'null'
    sh.cwd = HOME
    for (const [p, s] of Object.entries(cfg.files || {})) { const q = p.replace(/^~/, HOME), full = q[0] === '/' ? q : HOME + '/' + q; if (s === null || /\/$/.test(p)) mkdirp(full); else { const x = typeof s === 'object' ? s : { s }; put(full, x.s, x.m, x.u) } }
    if (cfg.cwd) { sh.cwd = abs(cfg.cwd.replace(/^~/, HOME)); mkdirp(sh.cwd) } sh.vars.PWD = sh.cwd

    /* ---------- tashqi API ---------- */
    const lib = G.__shell.lib
    sh.call = call
    // bitta satr yoki butun skript: {chunks, out, err, code, need}
    sh.run = function (src, o2) {
      o2 = o2 || {}
      const chunks = [], io = { in: o2.in == null ? null : o2.in, tty: o2.tty !== false, out: s => { s = String(s); if (s) chunks.push([1, s]) }, err: s => { if (s) chunks.push([2, String(s)]) } }
      sh.steps = 0; sh.depth = 0
      let code = 0, exited = false
      let ast
      try { ast = new Parser(src.replace(/\r\n/g, '\n')).program() } catch (e) {
        if (e instanceof Incomplete) { if (o2.partial) return { need: true, chunks, out: '', err: '', code: 0 }; e = new ShErr('syntax error: unexpected end of file', 2) }
        if (!(e instanceof ShErr)) throw e
        io.err(`bash: ${e.message}\n`); sh.st = e.code; return fin(e.code)
      }
      try { code = runList(ast, io, o2.each ? n => o2.each(n.src + (n.bg ? ' &' : ''), chunks) : null) } catch (e) {
        if (e instanceof Exit) { code = e.c; exited = true } else if (e instanceof ShErr) { io.err(e.message + '\n'); code = e.code } else if (e instanceof Loop || e instanceof Return) code = 0
        else throw e
      }
      sh.st = code
      return fin(code)
      function fin(c) { return { chunks, code: c, exited, out: chunks.filter(x => x[0] === 1).map(x => x[1]).join(''), err: chunks.filter(x => x[0] === 2).map(x => x[1]).join('') } }
    }
    sh.prompt = () => { const p = sh.cwd === HOME ? '~' : sh.cwd.startsWith(HOME + '/') ? '~' + sh.cwd.slice(HOME.length) : sh.cwd; return { u: `${sh.user}@${sh.host}`, p, b: sh.git && sh.git.promptBranch() } }
    sh.complete = function (line) { // {head, list}
      const m = /(?:^|[\s|;&(])((?:\\.|[^\s|;&()])*)$/.exec(line), w = m ? m[1] : '', pre = line.slice(0, line.length - w.length), first = /(^|[|;&(]\s*)$/.test(pre.replace(/\b(sudo|xargs)\s+$/, ''))
      if (first && !w.includes('/')) return { pre, w, list: Object.keys(sh.cmds).concat(Object.keys(sh.alias)).filter(k => k.startsWith(w) && /^\w/.test(k)).sort().map(k => k + ' ') }
      const gm = /\bgit\s+(?:(\S+)\s+)?(?:\S+\s+)*$/.exec(pre)
      if (gm && sh.git) { const l = sh.git.complete(gm[1], w); if (l) return { pre, w, list: l } }
      const i = w.lastIndexOf('/'), d = i < 0 ? '' : w.slice(0, i + 1), b = w.slice(i + 1), n = get(tilde(d) || '.')
      if (!n || n.t !== 'd') return { pre, w, list: [] }
      return { pre, w, list: sorted(n).filter(k => k.startsWith(b) && (b[0] === '.' || k[0] !== '.')).map(k => d + k.replace(/ /g, '\\ ') + (n.c.get(k).t === 'd' ? '/' : ' ')) }
    }
    sh.files = function (p) { const o = {}, rec = (q, n) => { if (n.t === 'f') o[q] = n.s; else if (n.t === 'd' && !n.repo) n.c.forEach((c, k) => rec((q ? q + '/' : '') + k, c)) }; const n = get(p || '.'); if (n) rec('', n); return o }
    if (G.__shell.git) G.__shell.git(sh, G.__shell.lib)
    if (cfg.setup) { const r = sh.run(cfg.setup, { tty: false }); if (cfg.strict && (r.err || r.code)) throw new Error('setup: ' + (r.err || r.code) ); sh.seen = [] }
    return sh
  }

  /* ================= diff ================= */
  const lib = { sha1, sha256, hex, utf8, blen, lines, cmp, reEsc, glob2re, globTest, getopt, ShErr, posix, MON, DAY }
  const split = s => (s === '' ? [] : s.split(/(?<=\n)/))
  // Myers: [[' '|'-'|'+', satr]]
  lib.script = function (a, b) {
    const n = a.length, m = b.length, max = n + m, v = new Map([[1, 0]]), tr = []
    let p = 0; while (p < n && p < m && a[p] === b[p]) p++
    let s = 0; while (s < n - p && s < m - p && a[n - 1 - s] === b[m - 1 - s]) s++
    const A = a.slice(p, n - s), B = b.slice(p, m - s), N = A.length, M = B.length
    const out = []
    if (N && M) {
      v.clear(); v.set(1, 0); let D = -1
      outer: for (let d = 0; d <= max; d++) {
        tr.push(new Map(v))
        for (let k = -d; k <= d; k += 2) {
          let x = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1)) ? v.get(k + 1) ?? 0 : (v.get(k - 1) ?? 0) + 1, y = x - k
          while (x < N && y < M && A[x] === B[y]) { x++; y++ }
          v.set(k, x); if (x >= N && y >= M) { D = d; break outer }
        }
      }
      let x = N, y = M
      for (let d = D; d >= 0; d--) {
        const V = tr[d], k = x - y, pk = k === -d || (k !== d && (V.get(k - 1) ?? -1) < (V.get(k + 1) ?? -1)) ? k + 1 : k - 1, px = V.get(pk) ?? 0, py = px - pk
        while (x > px && y > py && x > 0 && y > 0) { out.push([' ', A[x - 1]]); x--; y-- }
        if (d > 0) { if (x === px) { out.push(['+', B[y - 1]]); y-- } else { out.push(['-', A[x - 1]]); x-- } }
      }
      out.reverse()
    } else { A.forEach(l => out.push(['-', l])); B.forEach(l => out.push(['+', l])) }
    // git kabi: har o‘zgarish blokida avval o‘chirilgan, keyin qo‘shilgan
    const all = [...a.slice(0, p).map(l => [' ', l]), ...out, ...a.slice(n - s).map(l => [' ', l])], r = []
    for (let i = 0; i < all.length;) { if (all[i][0] === ' ') { r.push(all[i++]); continue } const d = [], q = []; while (i < all.length && all[i][0] !== ' ') { (all[i][0] === '-' ? d : q).push(all[i]); i++ } r.push(...d, ...q) }
    return slide(r)
  }
  // blokni pastga surish (git xdl_change_compact’ning sodda ko‘rinishi)
  function slide(r) {
    for (let i = 0; i < r.length; i++) {
      if (r[i][0] === ' ') continue
      let e = i; while (e < r.length && r[e][0] === r[i][0]) e++
      if ((e < r.length && r[e][0] !== ' ') || (i > 0 && r[i - 1][0] !== ' ')) { while (e < r.length && r[e][0] !== ' ') e++; i = e - 1; continue }
      const t = r[i][0]
      while (e < r.length && r[e][0] === ' ' && r[e][1] === r[i][1]) { r[i][0] = ' '; r[e][0] = t; r[i] = [' ', r[i][1]]; r[e] = [t, r[e][1]]; i++; e++ }
      i = e - 1
    }
    return r
  }
  lib.hunks = function (x, y, ctx) {
    const s = lib.script(split(x), split(y)), hs = []; let la = 0, lb = 0, cur = null
    const pos = s.map(e => { const p = [la, lb]; if (e[0] !== '+') la++; if (e[0] !== '-') lb++; return p })
    for (let i = 0; i < s.length; i++) { if (s[i][0] === ' ') continue; const f = Math.max(0, i - ctx), t = Math.min(s.length, i + ctx + 1); if (cur && f <= cur.t) cur.t = t; else hs.push(cur = { f, t }) }
    return hs.map(h => { const ls = s.slice(h.f, h.t), a = ls.filter(e => e[0] !== '+').length, b = ls.filter(e => e[0] !== '-').length; return { a: pos[h.f][0] + (a ? 1 : 0), an: a, b: pos[h.f][1] + (b ? 1 : 0), bn: b, ls, pre: s.slice(0, h.f) } })
  }
  const NONL = '\\ No newline at end of file\n'
  const fl = (c, l) => c + (l.endsWith('\n') ? l : l + '\n' + NONL)
  lib.unified = function (x, y, ctx, io, col, fn) {
    const c = col ? (k, s) => col(io, k, s.replace(/\n$/, '')) + '\n' : (k, s) => s
    return lib.hunks(x, y, ctx).map(h => {
      const r = (p, n) => (n === 1 ? p : `${p},${n}`); let ctxL = ''
      if (fn) for (let i = h.pre.length - 1; i >= 0; i--) if (h.pre[i][0] !== '+' && /^[A-Za-z_$]/.test(h.pre[i][1])) { ctxL = ' ' + h.pre[i][1].trimEnd().slice(0, 80); break }
      return (col ? col(io, '36', `@@ -${r(h.a, h.an)} +${r(h.b, h.bn)} @@`) + ctxL + '\n' : `@@ -${r(h.a, h.an)} +${r(h.b, h.bn)} @@${ctxL}\n`) + h.ls.map(([t, l]) => (t === ' ' ? fl(' ', l) : c(t === '-' ? '31' : '32', fl(t, l)))).join('')
    }).join('')
  }
  lib.normalDiff = function (x, y) {
    return lib.hunks(x, y, 0).map(h => { const d = h.ls.filter(e => e[0] === '-'), a = h.ls.filter(e => e[0] === '+'), r = (p, n) => (n <= 1 ? `${p}` : `${p},${p + n - 1}`); return `${r(h.a, h.an)}${d.length && a.length ? 'c' : d.length ? 'd' : 'a'}${r(h.b, h.bn)}\n` + d.map(e => fl('< ', e[1])).join('') + (d.length && a.length ? '---\n' : '') + a.map(e => fl('> ', e[1])).join('') }).join('')
  }
  // uch tomonlama birlashtirish: {text, conflicts}
  lib.merge3 = function (o, a, b, la, lb) {
    const O = split(o), chg = X => { const s = lib.script(O, X), r = []; let i = 0, cur = null; for (const [t, l] of s) { if (t === ' ') { i++; cur = null; continue } if (!cur) r.push(cur = { f: i, t: i, ls: [] }); if (t === '-') { i++; cur.t = i } else cur.ls.push(l) } return r }
    const A = chg(split(a)), B = chg(split(b)), out = []; let i = 0, ia = 0, ib = 0, cf = 0
    const app = (cs, f, t) => { const r = []; let p = f; for (const c of cs) { r.push(...O.slice(p, c.f), ...c.ls); p = c.t } r.push(...O.slice(p, t)); return r }
    while (ia < A.length || ib < B.length) {
      const x = A[ia], y = B[ib]; let f = Math.min(x ? x.f : Infinity, y ? y.f : Infinity), t = f; const ca = [], cb = []
      for (;;) { const p = A[ia], q = B[ib]; if (p && (p.f < t || p.f === f || (p.f === t && cb.length))) { if (p.f <= t || !ca.length && !cb.length) { ca.push(p); t = Math.max(t, p.t); ia++; continue } } if (q && (q.f < t || q.f === f || (q.f === t && ca.length))) { if (q.f <= t) { cb.push(q); t = Math.max(t, q.t); ib++; continue } } break }
      out.push(...O.slice(i, f)); i = t
      const ra = app(ca, f, t), rb = app(cb, f, t)
      if (!cb.length || ra.join('') === rb.join('')) out.push(...ra); else if (!ca.length) out.push(...rb)
      else {
        let s = 0; while (s < ra.length && s < rb.length && ra[s] === rb[s]) s++
        let e = 0; while (e < ra.length - s && e < rb.length - s && ra[ra.length - 1 - e] === rb[rb.length - 1 - e]) e++
        const nl = l => (l.endsWith('\n') ? l : l + '\n')
        cf++; out.push(...ra.slice(0, s), `<<<<<<< ${la}\n`, ...ra.slice(s, ra.length - e).map(nl), '=======\n', ...rb.slice(s, rb.length - e).map(nl), `>>>>>>> ${lb}\n`, ...ra.slice(ra.length - e))
      }
    }
    out.push(...O.slice(i))
    return { text: out.join(''), conflicts: cf }
  }

  G.__shell = Object.assign(G.__shell || {}, { create, lib, parse: src => new Parser(src).program(), Incomplete })
})(typeof globalThis !== 'undefined' ? globalThis : window)
