// Claude Code ruxsat rejimlari: qaysi amal so‘ramay o‘tadi
const M = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypass'], A = ['fayl o‘qish', 'tahrirlash', 'npm test', 'curl … | sh', 'deny’dagi amal']
// 2 — o‘tadi, 1 — so‘raydi, 0 — rad, 3 — klassifikator
const T = [[2, 1, 1, 1, 0], [2, 2, 1, 1, 0], [2, 0, 3, 0, 0], [2, 2, 3, 3, 0], [2, 0, 0, 0, 0], [2, 2, 2, 2, 0]]
const C = { 2: ['green', 1.1, 'o‘tadi', 'ok'], 1: ['amber', .62, 'so‘raydi', 'sm'], 0: ['coral', .2, 'rad', 'bad'], 3: ['violet', .85, 'tekshiradi', 'sm'] }
export default {
  kind: 'blocks', title: 'Olti rejim, besh amal', start: 3, cam: { h: 440, az: -.34, el: .72, floor: .7, pad: { x: 34, t: 24, b: 14 } },
  intro: 'Rejim — agent **so‘ramay** nima qila olishi. Chapdan o‘ngga tezlik oshadi, nazorat kamayadi. Baland yashil — o‘tadi, sariq — sizdan so‘raydi, past qizil — rad.',
  watch: ['Qaysi qator hamma rejimda bir xil?', '`plan` rejimida tahrir bormi?'],
  steps: [
    { t: 'default (Manual)', d: 'O‘qish erkin, qolgani uchun so‘raydi. Notanish repo yoki har qadamni ko‘rmoqchi bo‘lganda.' },
    { t: 'acceptEdits', d: 'Fayl tahrirlari ham o‘tadi, buyruqlar — so‘rov bilan. Diff’ni oxirida bir yo‘la ko‘rasiz.' },
    { t: 'plan', d: 'O‘qiydi, qidiradi, reja yozadi — **tahrir yo‘q**. Katta o‘zgarishdan oldin eng arzon himoya.' },
    { t: 'auto', d: 'Hammasi o‘tadi, lekin fonda **klassifikator** har amalni ko‘radi va xavflisini to‘xtatadi. Interaktiv sessiyalarda endi standart shu.' },
    { t: 'dontAsk', d: 'So‘raydigan odam yo‘q joy uchun: skript, CI. Oldindan ruxsat berilmagan narsa **rad** — osilib qolmaydi. (Rasmda `npm test` ham ro‘yxatga qo‘shilmagan.)' },
    { t: 'bypassPermissions', d: 'Hammasi, tekshiruvsiz. Faqat yo‘qotsa achinmaydigan **konteyner** ichida. O‘z noutbukingizda emas.', ask: { q: 'Oxirgi qator — `deny` dagi amal. Nega u hamma rejimda qizil?', o: ['Xato', '`deny` rejimdan **ustun**: u `bypass` da ham ishlaydi', 'Rejim uni hali o‘qimagan'], a: 1, w: 'Shuning uchun `.env` va `git push --force` kabi chegaralarni rejimga emas, `deny` ga yozing.' } },
  ],
  end: { t: 'Shift+Tab — uzatmalar qutisidek', d: 'O‘rganish — `plan`, odatdagi ish — `auto` yoki `acceptEdits`, CI — `dontAsk`. Bitta rejimda qolib ketmang.' },
  draw(i) {
    const o = [], q = Math.max(0, i)
    M.forEach((m, k) => o.push({ id: 'm' + k, p: [(k - 1.9) * 1.42, 0, -3.35], z: [1.26, .12, .6], c: k === q ? 'blue' : 'body', g: k === q ? .3 : 0, l: m, lc: k === q ? 'on mono' : 'mono sm', la: 1 }))
    A.forEach((a, r) => { const z = (r - 2) * 1.15; o.push({ id: 'a' + r, p: [-4.6, 0, z], z: [2.0, .12, .8], c: 'body', l: a, lc: 'sm', la: 1 }); M.forEach((_, k) => { const [c, h, l, lc] = C[T[k][r]], on = k === q; o.push({ id: `${r}-${k}`, p: [(k - 1.9) * 1.42, 0, z], z: [1.1, on ? h : h * .4 + .06, .86], c: on ? c : 'body2', g: on ? .15 : 0, l: on ? l : null, lc, la: 1, k: 3 }) }) })
    return o
  },
}
