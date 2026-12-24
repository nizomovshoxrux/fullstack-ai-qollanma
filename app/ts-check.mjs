// Tip mashqlari: yechim kompilyatordan xatosiz o‘tsin, boshlang‘ich kod esa o‘tmasin. node app/ts-check.mjs
import ts from 'typescript'
import { readSpecs } from './specs-read.mjs'
import { tsLibs } from './tslibs.mjs'
import { createChecker, typeTests } from './src/runner/tsc.core.js'

const SPECS = readSpecs()
const c = createChecker(ts, tsLibs()), errs = []
let n = 0, k = 0
for (const s of Object.values(SPECS).filter(s => s.types)) {
  n++
  const types = typeTests(s.types)
  k += types.length
  if (!types.length || types.some(t => !t.code)) errs.push(`${s.id}: tip testi bo‘sh`)
  const sol = c.check({ code: s.solution, prelude: s.dts, types }), st = c.check({ code: s.starter, prelude: s.dts, types })
  for (const e of sol.errors) errs.push(`${s.id}: yechimda xato (${e.line}-qator) TS${e.code} ${e.message}`)
  for (const t of sol.types) if (!t.ok) errs.push(`${s.id}: yechim “${t.name}” dan o‘tmadi: ${t.message}`)
  // faqat tip testlari bor mashqda boshlang‘ich kodning o‘zi o‘tib ketmasin
  if (!s.tests && !st.errors.length && st.types.every(t => t.ok)) errs.push(`${s.id}: boshlang‘ich kod o‘tib ketdi`)
  if (process.argv[2] === '-v') console.log(s.id, 'boshida:', st.errors.length, 'xato,', st.types.filter(t => !t.ok).length + '/' + types.length, 'tip testi yiqiladi')
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log(`${n} tip mashqi, ${k} tip testi — hammasi joyida`)
