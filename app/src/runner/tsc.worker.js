/* TypeScript kompilyatori alohida oqimda: yozish paytida sahifa qotmaydi. */
import ts from 'typescript'
import libs from 'virtual:ts-libs'
import { createChecker } from './tsc.core.js'

let checker = null
self.onmessage = e => {
  const { id, o } = e.data
  try {
    checker ||= createChecker(ts, libs)
    self.postMessage({ id, ok: true, data: checker.check(o) })
  } catch (x) {
    self.postMessage({ id, ok: false, error: x.message || String(x) })
  }
}
