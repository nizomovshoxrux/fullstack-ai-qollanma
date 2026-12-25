// Atamalar: bob matnida birinchi uchragan notanish so‘z belgilanadi, bosilsa — izohi shu yerning o‘zida chiqadi
import { shallowRef } from 'vue'
import { chHash } from './router.js'
import { stationsOf } from './store.js'

export const GLOSSARY = shallowRef([])
let loading
export const loadGlossary = () => (loading ||= import('./glossary.json').then(m => (GLOSSARY.value = m.default)))

// shu tomdagi izoh bo‘lsa — o‘sha, bo‘lmasa eng yaqin oldingi tomniki, u ham bo‘lmasa birinchisi
export function refFor(g, vol) {
  const same = g.r.find(r => r[0] === vol); if (same) return same
  const before = g.r.filter(r => r[0] < vol); return before.length ? before[before.length - 1] : g.r[0]
}
export const refHash = r => chHash(r[0], r[1][0])
export const whereOf = r => { const s = stationsOf(r[0]).find(x => x.num === r[1][0]); return `${r[0]}-tom, ${r[1][0]}-bob${s ? ' · ' + s.short : ''}` }
export const defHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const low = s => s.toLowerCase().replace(/\s+/g, ' ')
// o‘zbekcha qo‘shimchalar: “indeksni”, “token’lar”, “sharding’dan”
const SUF = '(?:’?(?:lar|ning|ni|ga|ka|qa|dan|dagi|da|gacha|si|i|li|siz|lik|cha|mi|dek|imiz|ingiz|im|ing|lash)){0,3}'
const SKIP = 'a,code,pre,button,h1,h2,h3,h4,h5,th,summary,svg,.api-h,.fig,.glt'

export function markTerms(roots, vol, ch) {
  const by = new Map()
  GLOSSARY.value.forEach((g, i) => {
    if (!g.k || (g.l && !g.r.some(r => r[0] === vol))) return
    if (g.r.some(r => r[0] === vol && r[1].includes(ch))) return // shu bobning o‘zi tushuntiradi
    for (const k of g.k) if (!by.has(low(k))) by.set(low(k), { i, cs: k === k.toUpperCase() && k.length <= 6, k })
  })
  if (!by.size) return 0
  const keys = [...by.keys()].sort((a, b) => b.length - a.length)
  const re = new RegExp(`(?<![\\p{L}\\p{N}_‘’\\-/.])(${keys.map(esc).join('|')})(${SUF})(?![\\p{L}\\p{N}_‘\\-])`, 'giu')
  const seen = new Set(); let n = 0
  for (const root of roots) for (const el of root.querySelectorAll('p, li, td')) {
    if (el.closest('.exc, .sim, .qb')) continue
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: t => (t.parentElement.closest(SKIP) || t.parentElement.closest('p, li, td') !== el || t.data.length < 3 ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) })
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode)
    let here = 0
    for (let node of nodes) {
      re.lastIndex = 0; let m
      while (here < 2 && (m = re.exec(node.data))) {
        const t = by.get(low(m[1]))
        if (!t || seen.has(t.i) || (t.cs && m[1] !== t.k) || (m[1].toLowerCase() === 'trace' && /stack\s$/i.test(node.data.slice(0, m.index)))) continue
        seen.add(t.i); here++; n++
        const rest = node.splitText(m.index), tail = rest.splitText(m[1].length), b = document.createElement('button')
        b.type = 'button'; b.className = 'glt'; b.dataset.g = t.i; b.textContent = m[1]; b.setAttribute('aria-haspopup', 'dialog')
        rest.replaceWith(b); node = tail; re.lastIndex = 0
      }
    }
  }
  return n
}

// simulyatsiya matni (HTML satr) uchun: har atama birinchi uchragan joyida belgilanadi, `<code>` ichiga tegilmaydi
const RX = new Map()
function rxFor(vol) {
  if (RX.has(vol)) return RX.get(vol)
  const by = new Map()
  GLOSSARY.value.forEach((g, i) => { if (g.k && !(g.l && !g.r.some(r => r[0] === vol))) for (const k of g.k) if (!by.has(low(k))) by.set(low(k), { i, cs: k === k.toUpperCase() && k.length <= 6, k }) })
  const keys = [...by.keys()].sort((a, b) => b.length - a.length)
  const v = { by, re: keys.length ? new RegExp(`(?<![\\p{L}\\p{N}_‘’\\-/.&])(${keys.map(k => esc(k.replace(/&/g, '&amp;'))).join('|')})(${SUF})(?![\\p{L}\\p{N}_‘\\-;])`, 'giu') : null }
  if (GLOSSARY.value.length) RX.set(vol, v)
  return v
}
export function markHtml(html, vol, seen = new Set()) {
  const { by, re } = rxFor(vol); if (!re) return html
  let code = 0
  return html.split(/(<[^>]+>)/).map(p => {
    if (p[0] === '<') { if (/^<(code|a|button)\b/.test(p)) code++; else if (/^<\/(code|a|button)>/.test(p)) code--; return p }
    if (code || p.length < 3) return p
    return p.replace(re, (m, w, suf) => {
      const t = by.get(low(w.replace(/&amp;/g, '&')))
      if (!t || seen.has(t.i) || (t.cs && w !== t.k)) return m
      seen.add(t.i); return `<button type="button" class="glt" data-g="${t.i}" aria-haspopup="dialog">${w}</button>${suf}`
    })
  }).join('')
}
