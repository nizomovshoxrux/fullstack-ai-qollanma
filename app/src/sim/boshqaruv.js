/* Sahna boshqaruvi. Hamma 3D va 2D sahna shu kodni ishlatadi, shuning uchun harakat hamma joyda bir xil:
     sudrash            — tanlangan asbob: aylantirish yoki surish
     o‘ng tugma, Shift  — ikkinchi asbob (tanlovni almashtirmasdan)
     ikki marta bosish  — bosilgan joy yaqinlashadi, yana ikki marta — umumiy ko‘rinish qaytadi
     g‘ildirak          — kursor turgan joy yaqinlashadi: ⌘/Ctrl bilan va to‘liq ekranda doim, odatda — sahna bir marta sudralgandan keyin
     ikki barmoq        — yaqinlashtirish va surish
   Sahna sahifani ushlab qolmaydi: sudralmagan sahna ustida g‘ildirak sahifani aylantiradi, umumiy ko‘rinishda pastga aylantirish ham sahifaga o‘tadi. */
import { ref, computed } from 'vue'

/** tanlangan asbob. Sichqonchada hamma sahna uchun esda qoladi; telefonda har sahnada alohida: aks holda sahifani barmoq bilan aylantirib bo‘lmay qoladi */
const umumiy = ref('turn'), sichqon = () => typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches
export function useAsbob() { const own = ref('turn'), fine = sichqon(); return { tool: computed(() => (fine ? umumiy.value : own.value)), setTool: v => { (fine ? umumiy : own).value = v }, tark: () => { own.value = 'turn' } } }

/**
 * el — ishora ushlanadigan element.
 * o.cam() → kamera yoki null: turn(dx, dy), pan(dx, dy), zoom(k, nx, ny), home(), zm() — hozirgi kattalik. nx, ny — kursor joyi: −1…1, y tepaga.
 * o.tool() — 'turn' | 'pan'; o.flat() — 2D, faqat surish; o.big() — to‘liq ekran; o.only — bosh sahifa: faqat aylantirish.
 * o.skip(e) — bu element o‘zi ishlaydi (tugma); o.tap(p, e) — bosildi; o.done() — hamma barmoq ko‘tarildi; o.dbl(p, e) → true: ikki marta bosish yaqinlashtiradi; o.hover(p, e); o.leave(); o.wake().
 */
export function boshqar(el, o) {
  const P = new Map(), yes = (f, ...a) => !!(f && f(...a)), at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }, nrm = ([x, y]) => [x / el.clientWidth * 2 - 1, 1 - y / el.clientHeight * 2]
  const mid = () => { const [a, b] = [...P.values()]; return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: Math.hypot(a[0] - b[0], a[1] - b[1]) } }
  let drag = null, two = null, tap0 = null, qurol = false, last = 0, jim = 0
  const how = d => (o.only ? 'turn' : yes(o.flat) ? 'pan' : d.alt ? (o.tool() === 'pan' ? 'turn' : 'pan') : o.tool())
  const dn = e => {
    if (yes(o.skip, e)) return; P.set(e.pointerId, at(e)); o.wake && o.wake()
    if (P.size === 2) { two = mid(); drag = tap0 = null; return } if (P.size > 2) return
    const p = at(e); drag = { id: e.pointerId, p, q: p, m: false, b: e.button, alt: e.button > 0 || e.shiftKey, touch: e.pointerType === 'touch' }
  }
  const mv = e => {
    if (!P.has(e.pointerId)) { if (o.hover && e.pointerType === 'mouse') o.hover(at(e), e); return }
    P.set(e.pointerId, at(e)); const c = o.cam(); if (!c) return
    if (two && P.size > 1) { const m = mid(); if (!o.only) c.pan(m.p[0] - two.p[0], m.p[1] - two.p[1]); c.zoom(m.d / Math.max(24, two.d), ...nrm(m.p)); two = m; qurol = true; return }
    if (!drag || drag.id !== e.pointerId) return; const p = at(e)
    if (drag.touch && yes(o.flat) && !yes(o.big) && c.zm() < 1.03) return // yaqinlashtirilmagan 2D’da barmoq sahifani yuritadi
    if (!drag.m) { if (Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]) < 6) return; drag.m = true; el.classList.add('ushl'); try { el.setPointerCapture(e.pointerId) } catch { /* barmoq ketib bo‘lgan */ } }
    /* bir barmoq yuqoriga-pastga yursa, sahifa aylanadi; surish tanlansa yoki to‘liq ekranda — sahna */
    const h = how(drag), dx = p[0] - drag.q[0], dy = drag.touch && h !== 'pan' && !yes(o.big) ? 0 : p[1] - drag.q[1]; c[h](dx, dy); drag.q = p; qurol = true
  }
  const ikki = p => { const c = o.cam(); if (!c) return; qurol = true; jim = performance.now(); c.zm() > 1.7 ? c.home() : c.zoom(2.5 / Math.max(.5, c.zm()), ...nrm(p)) }
  const up = e => {
    const had = P.delete(e.pointerId), d = drag; if (!P.size) { el.classList.remove('ushl'); had && o.done && o.done() } if (P.size < 2) two = null; if (d && d.id === e.pointerId) drag = null; if (!had || !d || d.id !== e.pointerId) return
    if (d.m) { jim = performance.now(); return } if (e.type !== 'pointerup' || d.b) return
    const p = at(e), t = e.timeStamp; if (tap0 && t - tap0.t < 360 && Math.hypot(p[0] - tap0.p[0], p[1] - tap0.p[1]) < 30) { tap0 = null; if (!o.only && yes(o.dbl, p, e)) return ikki(p) } else tap0 = { t, p }
    o.tap && o.tap(p, e)
  }
  const wh = e => {
    const c = o.cam(); if (!c || o.only) return; const key = e.ctrlKey || e.metaKey, t = performance.now(), z = c.zm()
    if (!key && !yes(o.big)) { if (!qurol) return; if (e.deltaY > 0 && z <= 1.001 && t - last > 200) return }
    e.preventDefault(); last = t; o.wake && o.wake(); const y = Math.max(-140, Math.min(140, e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 320 : 1)))
    let k = Math.exp(-y * (e.ctrlKey ? .01 : .0022)); if (!key && !yes(o.big)) k = Math.max(k, Math.min(1, 1 / z)); c.zoom(k, ...nrm(at(e)))
  }
  const lv = e => { if (e.pointerType === 'mouse' && !P.size) qurol = false; o.leave && o.leave() }, cm = e => { if (!yes(o.skip, e)) e.preventDefault() }, md = e => { if (e.button === 1 && !yes(o.skip, e)) e.preventDefault() }
  /* ikki barmoq sahnaniki: sahifa yurib ketmasin */
  const tm = e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }
  const E = [['pointerdown', dn], ['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['pointerleave', lv], ['wheel', wh], ['contextmenu', cm], ['mousedown', md], ['touchmove', tm]], F = ['wheel', 'contextmenu', 'mousedown', 'touchmove']; for (const [n, f] of E) el.addEventListener(n, f, { passive: !F.includes(n) })
  return { jim: () => performance.now() - jim < 260, arm: () => (qurol = true), dispose: () => { for (const [n, f] of E) el.removeEventListener(n, f) } }
}
