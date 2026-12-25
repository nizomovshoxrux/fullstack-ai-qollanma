// Uyum (min-heap): qo‘shish va eng kichigini olish
const AT = [[0, 2.7, -1.6], [-2.3, 1.75, -.2], [2.3, 1.75, -.2], [-3.4, .8, 1.2], [-1.2, .8, 1.2], [1.2, .8, 1.2], [3.4, .8, 1.2]]
// har qadamdagi massiv: [qiymat, id]
const H = { push: [['2a', '5b', '7c', '9d', '6e', '12f'], ['2a', '5b', '7c', '9d', '6e', '12f', '3g'], ['2a', '5b', '3g', '9d', '6e', '12f', '7c'], ['2a', '5b', '3g', '9d', '6e', '12f', '7c']], pop: [['2a', '5b', '3g', '9d', '6e', '12f', '7c'], ['7c', '5b', '3g', '9d', '6e', '12f'], ['3g', '5b', '7c', '9d', '6e', '12f'], ['3g', '5b', '7c', '9d', '6e', '12f']] }
const HOT = { push: [[], ['3g'], ['3g', '7c'], []], pop: [['2a'], ['7c'], ['3g', '7c'], []] }
export default {
  kind: 'blocks', title: 'Uyum: eng muhimi doim tepada', cam: { h: 420, az: -.3, el: .4, pad: { x: 20, t: 30, b: 12 } },
  intro: 'Ustuvor navbat: istalgan payt **eng kichigini** O(1) da ko‘rasiz, qo‘shish va olish — O(log n). To‘liq saralanmagan: faqat “ota boladan katta emas” qoidasi bor.',
  watch: ['Qo‘shilgan son nechta joy almashdi?', 'Pastdagi massiv daraxtni qanday saqlaydi?'],
  variants: [
    { id: 'push', label: '3 ni qo‘shish', steps: [
      { t: 'Boshlang‘ich uyum', d: 'Tepada 2. Lekin 5 va 7 orasida tartib yo‘q — kerak ham emas.' },
      { t: 'Oxiriga qo‘yamiz', d: 'Yangi son massivning **oxiriga** tushadi: daraxtda — eng pastki qavatning birinchi bo‘sh joyi. Qoida buzildi: otasi 7 undan katta.' },
      { t: 'Otasi bilan almashdi', d: '3 < 7 — o‘rin almashdi. Yana otasiga qaraymiz: 2 < 3, to‘xtadik. Eng ko‘pi bilan daraxt balandligicha qadam.' },
      { t: 'Qoida tiklandi', d: 'Bitta almashish yetdi. Million elementda ham 20 tadan oshmaydi: log₂(1 000 000) ≈ 20.' },
    ], end: { t: 'O(log n)', d: 'Saralangan massivga qo‘shish uchun o‘rtacha yarmini surish kerak bo‘lardi — O(n).' } },
    { id: 'pop', label: 'Eng kichigini olish', steps: [
      { t: 'Tepadagisi — javob', d: 'Eng kichik element doim 0-o‘rinda. Olamiz, tepa bo‘sh qoldi.' },
      { t: 'Oxirgisi tepaga', d: 'Teshik qolmasligi uchun **oxirgi** element (7) tepaga chiqadi. Qoida yana buzildi.' },
      { t: 'Pastga cho‘kadi', d: 'Bolalarining **kichigi** (3) bilan almashadi. Kattasi bilan almashsa, 5 dan katta son uning otasi bo‘lib qolardi.', ask: { q: 'Nega aynan kichik bola bilan?', o: ['Tezroq ishlaydi', 'Aks holda ikkinchi bola otasidan kichik bo‘lib qoladi', 'Farqi yo‘q'], a: 1, w: '5 bilan almashsa, tepada 5, yonida 3 turardi: “ota boladan katta emas” qoidasi buziladi.' } },
      { t: 'Yangi eng kichigi tayyor', d: 'Keyingi `pop` 3 ni beradi. Ketma-ket olsangiz — saralangan qator chiqadi (heapsort).' },
    ], end: { t: 'Qayerda uchraydi', d: 'Muddatli vazifalar navbati, million yozuvdan eng katta 10 tasi, Dijkstra. JavaScript’da tayyori yo‘q — kutubxona yoki BullMQ’dagi `priority`.' } },
  ],
  draw(i, v) {
    const k = Math.max(0, i), a = H[v][k], hot = HOT[v][k], o = []
    a.forEach((s, q) => { const [x, y, z] = AT[q], n = parseInt(s), h = hot.includes(s); o.push({ id: s, s: 'ball', p: [x, y, z], z: .5, c: q === 0 ? 'green' : h ? 'amber' : 'blue', g: h ? .4 : q === 0 ? .15 : 0, l: n, la: .5, lc: 'inv', k: 2.2, from: s === '3g' ? 2 : 0 }, { id: 'm' + s, p: [(q - 3) * 1.12, 0, 3.3], z: [1.0, .34, .8], c: h ? 'amber' : q === 0 ? 'green' : 'body2', l: n, ls: q, la: .5, lc: h ? 'on' : '', k: 2.2 }); if (q) { const [X, Y, Z] = AT[(q - 1) >> 1]; o.push({ id: 'e' + q, s: 'link', p: [X, Y + .45, Z], b: [x, y + .5, z], z: .045, c: h && hot.includes(a[(q - 1) >> 1]) ? 'amber' : 'gray', sh: false }) } })
    if (v === 'pop' && k >= 1) o.push({ id: '2a', s: 'ball', p: [4.9, .1, -2.4], z: .5, c: 'green', g: .3, l: '2 — olindi', lc: 'ok', la: 1, k: 2 })
    return o
  },
}
