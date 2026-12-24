/* Mashq spetsifikatsiyalari (testlar, savollar, yechimlar): har tom o‘z faylida, tom ochilganda yuklanadi. */
import { shallowReactive, reactive } from 'vue'

export const SPECS = shallowReactive({})
export const specState = reactive({}) // tom → loading | ready | error
const jobs = {}
export function loadSpecs(n) {
  if (!jobs[n]) {
    specState[n] = 'loading'
    jobs[n] = fetch(`specs-t${n}.json`)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json() })
      .then(d => { Object.assign(SPECS, d); specState[n] = 'ready' })
      .catch(() => { jobs[n] = null; specState[n] = 'error' })
  }
  return jobs[n]
}
