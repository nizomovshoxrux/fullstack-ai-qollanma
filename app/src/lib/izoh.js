// “Bu kod nima qiladi” ro‘yxati: qatorga borilsa (yoki bosilsa), yuqoridagi kodning o‘sha joyi bo‘yaladi.
// DOM o‘zgarmaydi — CSS Custom Highlight API ishlatiladi; brauzer uni bilmasa, ro‘yxat oddiy matn bo‘lib qoladi.
const can = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'
let pinned = null, quiet = 0

function rangesIn(code, keys) {
  const w = document.createTreeWalker(code, NodeFilter.SHOW_TEXT), nodes = []; let text = ''
  while (w.nextNode()) { nodes.push([w.currentNode, text.length]); text += w.currentNode.data }
  const at = p => { let i = nodes.length - 1; while (i > 0 && nodes[i][1] > p) i--; return [nodes[i][0], Math.min(p - nodes[i][1], nodes[i][0].data.length)] }
  const word = c => c && /[\p{L}\p{N}_$]/u.test(c), out = []
  for (const k of keys) {
    const [a, rest] = [k.split('…')[0].trim(), k.includes('…')]; if (!a) continue
    let i = -1, n = 0, any = []
    while (n < 12 && (i = text.indexOf(a, i + 1)) >= 0) {
      const e = rest ? (text.indexOf('\n', i) < 0 ? text.length : text.indexOf('\n', i)) : i + a.length
      const clean = !(word(a[0]) && word(text[i - 1])) && (rest || !(word(a[a.length - 1]) && word(text[e])))
      any.push([i, e, clean]); n++
    }
    const pick = any.some(x => x[2]) ? any.filter(x => x[2]) : any
    for (const [s, e] of pick) { const r = document.createRange(); r.setStart(...at(s)); r.setEnd(...at(e)); out.push(r) }
  }
  return out
}
function codesOf(row) {
  let p = row.closest('.izoh').previousElementSibling
  while (p && !p.matches('.code') && !p.querySelector('.code')) p = p.previousElementSibling && p.matches('.izoh, script') ? p.previousElementSibling : null
  return p ? (p.matches('.code') ? [p] : [...p.querySelectorAll('.code')]) : []
}
function paint(row) {
  if (!can) return
  CSS.highlights.delete('izoh')
  if (!row) return
  const r = codesOf(row).flatMap(c => rangesIn(c.querySelector('code'), row.dataset.t.split('\n')))
  if (r.length) CSS.highlights.set('izoh', new Highlight(...r))
  return r
}
export function bindIzoh(host) {
  const row = e => e.target.closest && e.target.closest('.izoh [data-t]')
  const pin = r => { if (pinned) pinned.classList.remove('on'); pinned = r; if (r) r.classList.add('on') }
  const over = e => { if (e.pointerType === 'touch' || Date.now() < quiet) return; const r = row(e); if (r) paint(r); else if (can && CSS.highlights.has('izoh')) paint(pinned) }
  const click = e => {
    const r = row(e); if (!r || e.target.closest('a,.glt')) return
    if (String(getSelection())) return
    pin(pinned === r ? null : r); const rs = paint(pinned)
    if (!rs || !rs.length) return
    quiet = Date.now() + 1200 // surilganda sichqoncha ostiga boshqa qator kelib qolsa, bo‘yoq almashib ketmasin
    // kod qatori ekranda va blok ichida ko‘rinsin
    const pre = rs[0].startContainer.parentElement.closest('pre'), b = rs[0].getBoundingClientRect(), q = pre.getBoundingClientRect()
    if (b.left < q.left || b.right > q.right) pre.scrollBy({ left: b.left - q.left - 24, behavior: 'smooth' })
    if (b.top < 70) scrollBy({ top: b.top - 110, behavior: 'smooth' })
  }
  const key = e => { if ((e.key === 'Enter' || e.key === ' ') && row(e) === e.target) { e.preventDefault(); e.target.click() } }
  host.addEventListener('pointerover', over); host.addEventListener('click', click); host.addEventListener('keydown', key)
  return () => { pin(null); if (can) CSS.highlights.delete('izoh'); host.removeEventListener('pointerover', over); host.removeEventListener('click', click); host.removeEventListener('keydown', key) }
}
