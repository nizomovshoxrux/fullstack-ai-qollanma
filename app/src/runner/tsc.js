/* TypeScript tekshiruvi (asosiy oqim tomoni). Kompilyator faqat kerak bo‘lganda yuklanadi (~1,2 MB). */
import { reactive } from 'vue'

export const tsState = reactive({ state: 'idle' }) // idle | loading | ready | error
let worker = null, inline = null, seq = 0, boot = null
const pending = new Map()

function start() {
  worker = new Worker(new URL('./tsc.worker.js', import.meta.url), { type: 'module', name: 'typescript' })
  worker.onmessage = e => {
    const p = pending.get(e.data.id)
    if (!p) return
    pending.delete(e.data.id)
    e.data.ok ? p.res(e.data.data) : p.rej(new Error(e.data.error))
  }
  worker.onerror = e => { e.preventDefault && e.preventDefault(); drop(new Error(e.message || 'worker xatosi')) }
}
function drop(err) {
  if (worker) worker.terminate()
  worker = null
  for (const p of pending.values()) p.rej(err)
  pending.clear()
}
const send = o => {
  if (inline) return Promise.resolve().then(() => inline.check(o))
  return new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); worker.postMessage({ id, o }) })
}

export async function tsCheck(o) {
  const plain = JSON.parse(JSON.stringify(o)) // reaktiv o‘ramlar worker’ga uzatilmaydi
  if (!boot) {
    tsState.state = 'loading'
    boot = (async () => {
      try { start(); await send({ code: '' }) } catch (e) {
        // worker taqiqlangan muhit — kompilyator sahifaning o‘zida ishlaydi
        drop(e)
        const m = await import('./tsc.inline.js')
        inline = m.checker()
      }
      tsState.state = 'ready'
    })().catch(e => { tsState.state = 'error'; boot = null; throw e })
  }
  await boot
  return send(plain)
}
