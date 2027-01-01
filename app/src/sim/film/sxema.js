/* Sxema: kim kimga nima yubordi. Ustunlar — qatnashchilar, qatorlar — qadamlar. Qator bosilsa, sahna o‘sha lahzaga o‘tadi. */
import { clamp, s5, ss } from './sahna.js'
const IC = { noutbuk: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/>', server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.500h.01M7 16.500h.01M11 7.500h6M11 16.500h6"/>', baza: '<path d="M5 6c0-1.700 3.100-3 7-3s7 1.300 7 3-3.100 3-7 3-7-1.300-7-3zM5 6v12c0 1.700 3.100 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3.100 3 7 3s7-1.300 7-3"/>' }
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
export class Sxema {
  constructor(host, film, go) { this.h = host; this.f = film; this.go = go; host.onclick = e => { const r = e.target.closest('[data-t]'); if (r) go(+r.dataset.t) } }
  build() {
    const F = this.F = this.f.story.flow, N = F.nodes, n = N.length, ix = id => N.findIndex(q => q.id === id), pc = i => (i + .5) / n * 100; this.mode = this.f.mode
    this.h.style.setProperty('--n', n); this.h.style.setProperty('--r', F.steps.length)
    this.h.innerHTML = `<div class="sx-h">${N.map(q => `<div><svg viewBox="0 0 24 24">${IC[q.k]}</svg><b>${esc(q.n)}</b><span>${esc(q.d)}</span></div>`).join('')}</div><div class="sx-b">${N.map((q, i) => `<i class="sx-l" style="left:${pc(i)}%"><u></u></i>`).join('')}${F.steps.map((s, k) => { const to = s.to !== undefined, a = ix(to ? s.from : s.at), b = to ? ix(s.to) : a, l = pc(Math.min(a, b)), w = Math.abs(pc(b) - pc(a)); return `<button type="button" class="sx-s c-${s.c} ${to ? (b > a ? 'go' : 'back') : 'at'}" data-t="${s.t}" style="--l:${l}%;--w:${w}%;--i:${k}"><em>${k + 1}</em>${to ? `<span class="sx-a"><i></i><s></s></span><span class="sx-t"><b>${esc(s.n)}</b>${s.p.map(v => `<code>${esc(v)}</code>`).join('')}</span>` : `<span class="sx-c"><b>${esc(s.n)}</b>${s.l ? `<span class="sx-k">${s.l.map(([v, t, ok]) => `<span data-k="${t}" class="${ok === 0 ? 'no' : ''}">${esc(v)}</span>`).join('')}</span>` : s.d ? `<small>${esc(s.d)}</small>` : ''}</span>`}</button>` }).join('')}</div>`
    this.rows = [...this.h.querySelectorAll('.sx-s')]; this.ar = this.rows.map(r => r.querySelector('.sx-a')); this.ks = [...this.h.querySelectorAll('[data-k]')]; this.ln = [...this.h.querySelectorAll('.sx-l u')]; this.cur = -2
  }
  draw() {
    const f = this.f, t = f.t; if (this.mode !== f.mode || !this.rows) this.build(); const S = this.F.steps; let c = -1; S.forEach((s, i) => { if (t >= s.t) c = i })
    if (c !== this.cur) { this.cur = c; this.rows.forEach((r, i) => { r.classList.toggle('done', i < c || (i === c && t > S[i].e)); r.classList.toggle('on', i === c) }) }
    S.forEach((s, i) => { const a = this.ar[i]; if (a) a.style.setProperty('--u', s5(s.t, s.e, t).toFixed(4)); if (i === c) this.rows[i].classList.toggle('run', t < s.e) }); for (const k of this.ks) k.classList.toggle('ok', t >= +k.dataset.k); const u = clamp((c + (c >= 0 ? ss(S[c].t, S[c].e, t) : 0)) / S.length); for (const l of this.ln) l.style.transform = `scaleY(${u.toFixed(4)})`
  }
}
