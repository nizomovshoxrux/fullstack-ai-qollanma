/* Haqiqiy TypeScript tekshiruvi: kod + tip testlari → xatolar, tip testlari natijasi va kursor ostidagi tip.
   Brauzerda tsc.worker.js, skriptlarda ts-check.mjs ishlatadi. */

const GLOBALS = `
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Expect<T extends true> = T
interface SandboxTask { id: string; title: string; status: 'todo' | 'in_progress' | 'done'; priority: 1 | 2 | 3; estimate: number; assigneeId: string | null; dueDate: string | null; version: number; labels: string[]; [key: string]: unknown }
declare const tasks: SandboxTask[]
declare const users: { id: string; name: string; [key: string]: unknown }[]
declare function call(app: any, req: string, o?: { body?: unknown; headers?: Record<string, string> }): Promise<{ status: number; body: any; headers: Record<string, string> }>
declare function sleep(ms: number): Promise<void>
declare class ApiError extends Error { status: number; constructor(message?: string, status?: number, ...rest: any[]) }
declare function test(name: string, fn: () => unknown): void
declare const it: typeof test
declare function describe(name: string, fn: () => void): void
declare function beforeEach(fn: () => unknown): void
declare function afterEach(fn: () => unknown): void
declare const expect: ((value: unknown) => any) & Record<string, any>
declare const vi: any
declare function mount(component: any, options?: any): any
declare const db: any
`

// eng ko‘p uchraydigan xatolar: rasmiy matn yonida qisqa o‘zbekcha izoh
const HINTS = {
  2304: 'Bu nom e’lon qilinmagan yoki import qilinmagan.',
  2307: 'Bunday modul topilmadi.',
  2322: 'Qiymat tipi kutilgan tipga mos emas.',
  2339: 'Bu tipda bunday maydon yo‘q. Tip union bo‘lsa, avval toraytiring.',
  2344: 'Generic argument shartga (constraint) mos emas.',
  2345: 'Argument tipi parametr tipiga mos emas.',
  2349: 'Bu qiymatni funksiyadek chaqirib bo‘lmaydi.',
  2352: '`as` bilan bunday o‘tib bo‘lmaydi: tiplar bir-biriga umuman o‘xshamaydi.',
  2353: 'Ortiqcha maydon: tipda bunday nom yo‘q.',
  2355: 'Funksiya qiymat qaytarishi kerak, lekin `return` yo‘q.',
  2366: 'Ba’zi yo‘llarda `return` yo‘q: hamma holat ko‘rib chiqilmagan.',
  2367: 'Bu ikki tip hech qachon teng bo‘lmaydi: solishtirish ma’nosiz.',
  2365: 'Bu amalni shunday tiplarga qo‘llab bo‘lmaydi.',
  2411: 'Maydon tipi indeks tipiga mos emas.',
  2448: 'O‘zgaruvchi e’lon qilinishidan oldin ishlatilgan.',
  2451: 'Bu nom allaqachon e’lon qilingan.',
  2454: 'O‘zgaruvchiga hali qiymat berilmagan.',
  2503: 'Bunday nomlar fazosi (namespace) yo‘q.',
  2531: 'Qiymat `null` bo‘lishi mumkin: avval tekshiring.',
  2532: 'Qiymat `undefined` bo‘lishi mumkin: avval tekshiring.',
  2540: 'Bu maydon `readonly`: o‘zgartirib bo‘lmaydi.',
  2551: 'Nomda imlo xatosi bo‘lishi mumkin.',
  2561: 'Ortiqcha maydon yoki imlo xatosi: tipda bunday nom yo‘q.',
  2552: 'Nomda imlo xatosi bo‘lishi mumkin.',
  2554: 'Argumentlar soni mos emas.',
  2578: 'Bu yerda xato bo‘lishi kerak edi, lekin kompilyator hech narsa topmadi.',
  2739: 'Majburiy maydonlar yetishmayapti.',
  2740: 'Majburiy maydonlar yetishmayapti.',
  2741: 'Majburiy maydon yetishmayapti.',
  2769: 'Chaqiruv hech bir variantga (overload) mos kelmadi.',
  2314: 'Generic tipga argument berilmagan.',
  2315: 'Bu tip generic emas.',
  2536: 'Bunday kalit bilan bu tipga murojaat qilib bo‘lmaydi.',
  2538: 'Bu tipni indeks sifatida ishlatib bo‘lmaydi.',
  1360: '`satisfies`: qiymat shu tip shakliga mos emas.',
  4104: '`readonly` massivni oddiy massivga berib bo‘lmaydi.',
  7006: 'Parametr tipi ko‘rsatilmagan: u `any` bo‘lib qoladi.',
  7031: 'Maydon tipi ko‘rsatilmagan: u `any` bo‘lib qoladi.',
  7053: 'Bu kalit bilan murojaat `any` beradi: kalit tipini aniqlashtiring.',
  18046: 'Qiymat tipi `unknown`: avval toraytiring.',
  18047: 'Qiymat `null` bo‘lishi mumkin: avval tekshiring.',
  18048: 'Qiymat `undefined` bo‘lishi mumkin: avval tekshiring.',
  2571: 'Qiymat tipi `unknown`: avval toraytiring.',
}
const UNKNOWN_NAME = new Set([2304, 2307, 2503, 2552, 2583, 2584])

export function createChecker(ts, libs) {
  const vfs = new Map(Object.entries(libs))
  vfs.set('/globals.d.ts', GLOBALS)
  const user = { '/main.ts': { text: '', v: 0 }, '/prelude.d.ts': { text: '', v: 0 } }
  const snaps = new Map()
  const read = f => (user[f] ? user[f].text : vfs.get(f))
  const dirs = new Set()
  for (const f of vfs.keys()) { let d = f; while ((d = d.slice(0, d.lastIndexOf('/')))) dirs.add(d) }
  const options = {
    target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    moduleDetection: ts.ModuleDetectionKind.Force, lib: ['lib.esnext.d.ts', 'lib.dom.d.ts'], types: [],
    strict: true, noEmit: true, skipLibCheck: true, allowUnreachableCode: true, allowUnusedLabels: true, noImplicitOverride: false,
    exactOptionalPropertyTypes: false, noUncheckedSideEffectImports: false,
    experimentalDecorators: true, emitDecoratorMetadata: true, // NestJS uslubidagi dekoratorlar (@Param() ham)
  }
  const host = {
    getCompilationSettings: () => options,
    getScriptFileNames: () => ['/globals.d.ts', '/prelude.d.ts', '/main.ts'],
    getScriptVersion: f => (user[f] ? String(user[f].v) : '1'),
    getScriptSnapshot: f => {
      const t = read(f)
      if (t == null) return undefined
      if (user[f]) return ts.ScriptSnapshot.fromString(t)
      if (!snaps.has(f)) snaps.set(f, ts.ScriptSnapshot.fromString(t))
      return snaps.get(f)
    },
    getCurrentDirectory: () => '/', getDefaultLibFileName: () => '/lib/lib.esnext.d.ts',
    fileExists: f => read(f) != null, readFile: read, directoryExists: d => dirs.has(d.replace(/\/$/, '')),
    getDirectories: d => [...new Set([...dirs].filter(x => x.startsWith(d.replace(/\/$/, '') + '/')).map(x => x.slice(d.replace(/\/$/, '').length + 1).split('/')[0]))],
    useCaseSensitiveFileNames: () => true,
  }
  const service = ts.createLanguageService(host, ts.createDocumentRegistry())
  const set = (f, text) => { if (user[f].text !== text) { user[f].text = text; user[f].v++ } }
  const lineOf = (text, pos) => { let n = 1; for (let i = 0; i < pos && i < text.length; i++) if (text.charCodeAt(i) === 10) n++; return n }

  /**
   * o: { code, prelude (.d.ts matni), types: [{ name, code, hint }], at (kursor o‘rni), aliases (type X = … ochilgan holda) }
   * → { errors: [{ line, col, code, message, hint, unknownName }], types: [{ name, ok, message }], info, aliases: [{ line, name, text }] }
   */
  function check(o) {
    const code = (o.code || '').replace(/\r/g, '')
    let text = code + '\n;', marks = []
    for (const t of o.types || []) {
      const a = text.length
      text += `\n;(async () => {\n${t.code}\n})`
      marks.push({ ...t, a, b: text.length })
    }
    set('/prelude.d.ts', (o.prelude || '') + '\nexport {}')
    // e’lonlar modul ichida: sandbox’dagi global nomlar (tasks, users…) bilan to‘qnashmaydi
    if (o.prelude) set('/prelude.d.ts', o.prelude)
    set('/main.ts', text)
    // tip testlari sintaksisi oldindan tekshirilgan: sintaksis xatosi bo‘lsa, sababi — foydalanuvchi kodi (masalan, yopilmagan qavs)
    const syntax = service.getSyntacticDiagnostics('/main.ts').map(d => ({ code: d.code, messageText: d.messageText, start: Math.min(d.start, code.trimEnd().length) })).slice(0, 1)
    const diags = syntax.length ? syntax : service.getSemanticDiagnostics('/main.ts')
    const errors = [], bad = new Map()
    for (const d of diags) {
      const message = ts.flattenDiagnosticMessageText(d.messageText, '\n')
      if (d.start == null) continue
      if (d.start <= code.length) {
        const line = lineOf(code, d.start)
        errors.push({ line, col: d.start - code.lastIndexOf('\n', d.start - 1), code: d.code, message, hint: HINTS[d.code] || '', unknownName: UNKNOWN_NAME.has(d.code) })
      } else {
        const m = marks.find(m => d.start >= m.a && d.start < m.b)
        if (m && !bad.has(m)) bad.set(m, d.code === 2578 ? HINTS[2578] : message)
      }
    }
    const types = marks.map(m => ({ name: m.name, ok: !syntax.length && !bad.has(m), message: syntax.length ? 'Avval sintaksis xatosini tuzating.' : bad.has(m) ? m.hint || plain(bad.get(m)) : '' }))
    return { errors: errors.sort((x, y) => x.line - y.line), types, info: o.at != null && o.at <= code.length ? quick(o.at) : null, aliases: o.aliases && !syntax.length ? aliasList(code) : [] }
  }
  const plain = m => (/Type 'false' does not satisfy the constraint 'true'/.test(m) ? 'Tip kutilganidek chiqmadi.' : m.split('\n')[0])

  // type Status = Task['status'] → 'todo' | 'in_progress' | 'done': kompilyator hisoblab chiqqan natija
  function aliasList(code) {
    const program = service.getProgram(), sf = program.getSourceFile('/main.ts'), ck = program.getTypeChecker(), F = ts.TypeFormatFlags
    const flags = F.NoTruncation | F.InTypeAlias | F.UseSingleQuotesForStringLiteralType
    const show = t => ck.typeToString(t, undefined, flags)
    const open = t => {
      const own = !t.symbol || !(t.symbol.declarations || []).some(d => program.isSourceFileDefaultLibrary(d.getSourceFile()) && !ts.isMappedTypeNode(d) && !ts.isTypeLiteralNode(d))
      if (!(t.flags & ts.TypeFlags.Object || t.isIntersection()) || !own || ck.isArrayType(t) || ck.isTupleType(t) || t.getCallSignatures().length || t.getConstructSignatures().length) return show(t)
      const ps = ck.getPropertiesOfType(t)
      if (!ps.length || ps.length > 24) return show(t)
      return `{ ${ps.map(p => { const opt = !!(p.flags & ts.SymbolFlags.Optional), text = show(ck.getTypeOfSymbolAtLocation(p, sf)); return `${p.name}${opt ? '?' : ''}: ${opt ? text.replace(/ \| undefined\b/, '') : text}` }).join('; ')} }`
    }
    const out = []
    for (const n of sf.statements) {
      if (n.pos >= code.length || !ts.isTypeAliasDeclaration(n) || n.typeParameters) continue
      const text = open(ck.getTypeAtLocation(n.name)), src = n.type.getText(sf).replace(/\s+/g, ' ')
      if (text.replace(/["\s]/g, '') !== src.replace(/['"\s]/g, m => (m === "'" ? "'" : ''))) out.push({ line: lineOf(code, n.getStart(sf)), name: n.name.text, text })
    }
    return out
  }
  function quick(at) {
    const q = service.getQuickInfoAtPosition('/main.ts', at) || (at > 0 && service.getQuickInfoAtPosition('/main.ts', at - 1))
    if (!q) return null
    const s = (q.displayParts || []).map(p => p.text).join('')
    return s.length > 600 ? s.slice(0, 600) + ' …' : s
  }
  /** Dekoratorli kodni JS’ga o‘girish (NestJS mashqlari): design:paramtypes metadata’si bilan */
  function transpile(code) {
    const r = ts.transpileModule(code, { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, experimentalDecorators: true, emitDecoratorMetadata: true, useDefineForClassFields: false, verbatimModuleSyntax: false } })
    const d = r.diagnostics && r.diagnostics[0]
    if (d) throw new Error(`TypeScript sintaksis xatosi (${lineOf(code, d.start || 0)}-qator): ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`)
    return { js: r.outputText.replace(/^export \{\};?\s*$/m, '') }
  }
  return { check: o => (o.transpile != null ? transpile(o.transpile) : check(o)) }
}

/** `--- types` bo‘limi: `//# nom :: izoh` qatori bilan boshlanadigan bo‘laklar */
export function typeTests(src) {
  return String(src || '').split(/^\/\/# /m).slice(1).map(b => {
    const [head, ...rest] = b.split('\n'), [name, hint = ''] = head.split(' :: ')
    return { name: name.trim(), hint: hint.trim(), code: rest.join('\n').trim() }
  })
}
