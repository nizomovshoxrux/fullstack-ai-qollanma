/* Har qatorning qiymati: yuqori darajadagi `ifoda` va izohli `const x = …` natijasi konsolga chiqadi —
   console.log yozilmagan misollarni ham shu yerda sinash mumkin bo‘ladi (DevTools konsoli kabi).
   Kirish — import va tiplardan tozalangan JS; qator raqamlari o‘zgarmaydi. */
import { parse } from 'acorn'

const QUIET = /^(console|test|it|describe|expect|beforeEach|afterEach|vi|alert|setTimeout|setInterval|setImmediate|queueMicrotask|requestAnimationFrame|clearTimeout|clearInterval|process\.nextTick)\b/
// const x = … — qiymatini ko‘rsatishga arziydimi: kodning o‘zidan ko‘rinib turgani (5, 'matn', () => …) — yo‘q
function worth(x, noted, repl) {
  if (/Function|Class/.test(x.type) || x.type === 'Literal') return false
  if (x.type === 'TemplateLiteral') return x.expressions.length > 0 && (noted || repl)
  if (noted) return x.type !== 'UnaryExpression' || x.argument.type !== 'Literal'
  if (!repl) return false
  if (x.type === 'ArrayExpression') return x.elements.some(e => e && e.type === 'SpreadElement')
  if (x.type === 'ObjectExpression') return x.properties.some(e => e.type === 'SpreadElement')
  return !['Identifier', 'MemberExpression', 'UnaryExpression'].includes(x.type)
}

// shu ifodaning o‘zida await bormi (ichki funksiyalarniki hisobga kirmaydi)
function awaits(n) {
  if (!n || typeof n !== 'object') return false
  if (Array.isArray(n)) return n.some(awaits)
  if (n.type === 'AwaitExpression') return true
  if (/Function/.test(n.type || '')) return false
  for (const k in n) if (k !== 'loc' && n[k] && typeof n[k] === 'object' && awaits(n[k])) return true
  return false
}
function names(p, out = []) {
  if (!p) return out
  if (p.type === 'Identifier') out.push(p.name)
  else if (p.type === 'ObjectPattern') p.properties.forEach(x => names(x.type === 'RestElement' ? x.argument : x.value, out))
  else if (p.type === 'ArrayPattern') p.elements.forEach(x => names(x, out))
  else if (p.type === 'AssignmentPattern') names(p.left, out)
  else if (p.type === 'RestElement') names(p.argument, out)
  return out
}
const short = s => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > 110 ? t.slice(0, 108) + '…' : t }

const OPTS = { ecmaVersion: 'latest', allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }
const ok = src => { try { parse(src, OPTS); return true } catch { return false } }
// keyingi qator oldingisining davomimi: .then(…), && …, else, ) kabi boshlansa
const GOES_ON = /^\s*(\.|\?\.|\?(?!\.)|:|&&|\|\||\?\?|[+\-*%,=)\]}|&^<>]|(else|catch|finally|instanceof|in|of)\b|\/\/|\/\*|\*|$)/

/* DevTools konsolidagi kabi: har qator (yoki yopilgan blok) alohida buyruq. Oddiy faylda `[`, `(`, `/` yoki `{` bilan
   boshlangan qator oldingisiga yopishib qoladi — misollarda esa har qator o‘zi mustaqil. Qatorlar soni o‘zgarmaydi. */
export function splitLines(js) {
  const lines = js.split('\n'), out = []
  let from = 0
  for (let i = 0; i < lines.length; i++) {
    if (i + 1 < lines.length && GOES_ON.test(lines[i + 1]) && !/^\s*(\/\/|\/\*|$)/.test(lines[i + 1])) continue
    const chunk = lines.slice(from, i + 1), text = chunk.join('\n')
    if (/^\s*\{/.test(chunk[0]) && !ok(text)) { // { id: 1 } === { id: 1 } — blok emas, ifoda
      const m = /^(.*?)(\s*(?:\/\/.*)?)$/.exec(chunk[0])
      if (chunk.length === 1 && ok(`(${m[1]})`)) { out.push(`;(${m[1]})${m[2]}`); from = i + 1 }
      continue
    }
    if (!ok(text)) continue
    if (/^\s*[[(`/+-]/.test(chunk[0]) && !/^\s*\/[/*]/.test(chunk[0])) chunk[0] = ';' + chunk[0]
    out.push(...chunk)
    from = i + 1
  }
  return [...out, ...lines.slice(from)].join('\n')
}

/** Kodda ishlatilgan, lekin e’lon qilinmagan nomlar (tartib bilan) */
export function freeNames(js) {
  let ast
  try { ast = parse(js, OPTS) } catch { return [] }
  const used = new Set(), made = new Set()
  const walk = (n, parent, key) => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) { n.forEach(x => walk(x, parent, key)); return }
    if (n.type === 'Identifier') {
      if (parent.type === 'MemberExpression' && key === 'property' && !parent.computed) return
      if (['Property', 'MethodDefinition', 'PropertyDefinition'].includes(parent.type) && key === 'key' && !parent.computed && !parent.shorthand) return
      if (parent.type === 'LabeledStatement') return
      used.add(n.name)
      return
    }
    if (n.type === 'VariableDeclarator') names(n.id).forEach(x => made.add(x))
    if (/Function/.test(n.type) || n.type === 'ClassDeclaration' || n.type === 'ClassExpression') { if (n.id) made.add(n.id.name); (n.params || []).forEach(p => names(p).forEach(x => made.add(x))) }
    if (n.type === 'CatchClause') names(n.param).forEach(x => made.add(x))
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end' && k !== 'loc') walk(n[k], n, k)
  }
  walk(ast, {}, '')
  return [...used].filter(x => !made.has(x))
}

/** { code, rows: [{ line, src }] }; repl — har buyruqning xatosi o‘z qatorida qoladi, keyingisi davom etadi. Tahlil qilib bo‘lmasa — kod o‘zgarishsiz qaytadi (xatoni brauzer aytadi) */
export function withValues(js, repl = false) {
  let ast
  const notes = new Set() // izohi bor qatorlar
  try {
    ast = parse(js, { ...OPTS, locations: true, onComment: (_, __, ___, ____, at) => notes.add(at.line) })
  } catch { return { code: js, rows: [] } }
  const cuts = [], rows = []
  for (const n of ast.body) {
    if (n.type === 'ExpressionStatement') {
      const x = n.expression, src = js.slice(x.start, x.end)
      if (n.directive) continue
      if (QUIET.test(src) || x.type === 'AssignmentExpression') { // qiymati ko‘rsatilmaydi, lekin xatosi — ha
        if (repl && !awaits(x) && !/^(test|it|describe|expect|beforeEach|afterEach)\b/.test(src)) cuts.push([x.start, x.end, `__t(${rows.push({ line: n.loc.start.line, src: short(src) }) - 1},()=>(`, '))'])
        continue
      }
      const i = rows.push({ line: n.loc.start.line, src: short(src) }) - 1
      // izohsiz chaqiruv (render(), await sleep(…)) undefined qaytarsa, ko‘rsatilmaydi
      const call = (x.type === 'ChainExpression' ? x.expression : x).type
      const mute = (call === 'CallExpression' || call === 'AwaitExpression') && !notes.has(n.loc.end.line) ? 1 : 0
      cuts.push(awaits(x) ? [x.start, x.end, `__vr(${i},${mute},(`, '))'] : [x.start, x.end, `__v(${i},${mute},()=>(`, '))'])
    } else if (n.type === 'VariableDeclaration' && n.declarations.length === 1) {
      const d = n.declarations[0]
      if (!d.init || !worth(d.init, notes.has(n.loc.end.line), repl)) continue
      const ids = names(d.id)
      if (!ids.length) continue
      const one = d.id.type === 'Identifier'
      const i = rows.push({ line: n.loc.start.line, src: one ? ids[0] : ids.join(', ') }) - 1
      cuts.push([n.end, n.end, `;__v(${i},0,()=>(${one ? ids[0] : `{${ids.join(',')}}`}));`, ''])
    }
  }
  let code = js
  for (const [a, b, open, close] of cuts.reverse()) code = code.slice(0, a) + open + code.slice(a, b) + close + code.slice(b)
  return { code, rows }
}
