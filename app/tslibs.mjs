/* TypeScript tekshiruvi uchun tip fayllari: standart kutubxona, DOM, Vue va Zod.
   Brauzerga izohsiz (siqilgan) ko‘rinishda beriladi. vite.config.js va ts-check.mjs ishlatadi. */
import ts from 'typescript'
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const nm = path.join(path.dirname(fileURLToPath(import.meta.url)), 'node_modules')
const printer = ts.createPrinter({ removeComments: true })

function strip(name, text) {
  const refs = [...text.matchAll(/^\/\/\/ <reference (?:lib|path|types)=.*$/gm)].map(m => m[0])
  const sf = ts.createSourceFile(name, text, ts.ScriptTarget.ESNext, false, ts.ScriptKind.TS)
  sf.libReferenceDirectives = sf.referencedFiles = sf.typeReferenceDirectives = []
  return (refs.length ? refs.join('\n') + '\n' : '') + printer.printFile(sf).replace(/^ +/gm, '')
}

export function tsLibs() {
  const version = JSON.parse(readFileSync(path.join(nm, 'typescript/package.json'), 'utf8')).version
  const vers = ['zod', '@vue/runtime-core'].map(p => JSON.parse(readFileSync(path.join(nm, p, 'package.json'), 'utf8')).version)
  const key = createHash('sha256').update([version, ...vers, readFileSync(fileURLToPath(import.meta.url), 'utf8')].join('|')).digest('hex').slice(0, 16)
  const cacheDir = path.join(nm, '.cache'), cached = path.join(cacheDir, `ts-libs-${key}.json`)
  if (existsSync(cached)) return JSON.parse(readFileSync(cached, 'utf8'))
  const out = {}
  // standart kutubxona: esnext + dom va ular tayanadigan hamma fayllar
  const queue = ['lib.esnext.d.ts', 'lib.dom.d.ts']
  while (queue.length) {
    const f = queue.pop()
    if (out['/lib/' + f]) continue
    const text = readFileSync(path.join(nm, 'typescript/lib', f), 'utf8')
    out['/lib/' + f] = strip(f, text)
    for (const m of text.matchAll(/^\/\/\/ <reference lib="([^"]+)"/gm)) queue.push(`lib.${m[1]}.d.ts`)
  }
  const add = (from, to) => { out['/node_modules/' + to] = strip(to, readFileSync(path.join(nm, from), 'utf8')) }
  const pkg = (name, types) => { out[`/node_modules/${name}/package.json`] = JSON.stringify({ name, version: '0.0.0', types }) }
  for (const p of ['shared', 'reactivity', 'runtime-core']) { add(`@vue/${p}/dist/${p}.d.ts`, `@vue/${p}/index.d.ts`); pkg('@vue/' + p, 'index.d.ts') }
  pkg('vue', 'index.d.ts')
  out['/node_modules/vue/index.d.ts'] = "export * from '@vue/runtime-core'\n"
  pkg('zod', 'index.d.ts')
  add('zod/index.d.ts', 'zod/index.d.ts')
  for (const d of ['classic', 'core']) for (const f of readdirSync(path.join(nm, 'zod/v4', d)).filter(f => f.endsWith('.d.ts'))) add(`zod/v4/${d}/${f}`, `zod/v4/${d}/${f}`)
  out['/node_modules/zod/v4/locales/index.d.ts'] = 'export {}\n'
  out['/node_modules/zod/v4/locales/en.d.ts'] = 'declare const _default: () => any\nexport default _default\n'
  try { mkdirSync(cacheDir, { recursive: true }); writeFileSync(cached, JSON.stringify(out)) } catch { /* keshsiz ham bo‘ladi */ }
  return out
}
