// Uyum (min-heap): qo‘shish va eng kichigini olish
const AT = [[0, 2.7, -1.6], [-2.3, 1.75, -.2], [2.3, 1.75, -.2], [-3.4, .8, 1.2], [-1.2, .8, 1.2], [1.2, .8, 1.2], [3.4, .8, 1.2]]
// har qadamdagi massiv: [qiymat, id]
const H = { push: [['2a', '5b', '7c', '9d', '6e', '12f'], ['2a', '5b', '7c', '9d', '6e', '12f', '3g'], ['2a', '5b', '3g', '9d', '6e', '12f', '7c'], ['2a', '5b', '3g', '9d', '6e', '12f', '7c']], pop: [['2a', '5b', '3g', '9d', '6e', '12f', '7c'], ['7c', '5b', '3g', '9d', '6e', '12f'], ['3g', '5b', '7c', '9d', '6e', '12f'], ['3g', '5b', '7c', '9d', '6e', '12f']] }
const HOT = { push: [[], ['3g'], ['3g', '7c'], []], pop: [['2a'], ['7c'], ['3g', '7c'], []] }
export default {
  kind: 'blocks', title: 'Uyum (heap): eng muhimi doim tepada', cam: { h: 420, az: -.3, el: .4, pad: { x: 20, t: 30, b: 12 } },
  intro: 'Kasalxona navbatini oling: kim birinchi kelgani emas, kimning ahvoli og‘irroq bo‘lsa, o‘sha kiradi. **Uyum** shunday navbat: eng kichik (yoki eng muhim) element doim tepada turadi.\n**Qoidasi bitta:** ota element bolalaridan katta bo‘lmaydi. Qolganlari orasida tartib shart emas, shuning uchun to‘liq saralashdan tezroq.\n**Rasmda:** tepada — daraxt, pastda — shu daraxtning massivda saqlanishi.',
  watch: ['Qo‘shilgan son necha marta joy almashadi?', 'Pastdagi massiv daraxtni qanday saqlaydi?'],
  variants: [
    { id: 'push', label: '3 ni qo‘shish', steps: [
      { t: 'Boshlang‘ich uyum', d: 'Tepada 2 — eng kichigi. 5 va 7 yonma-yon turibdi, ularning tartibi muhim emas.' },
      { t: 'Oxiriga qo‘yamiz', d: 'Yangi son 3 massivning **oxiriga** qo‘yiladi. Daraxtda bu — eng pastki qatorning birinchi bo‘sh joyi.\n**Qoida buzildi:** otasi 7, u 3 dan katta.' },
      { t: 'Otasi bilan almashdi', d: '3 otasidan kichik, shuning uchun o‘rin almashdi. Endi yangi otasi — 2. U 3 dan kichik, demak to‘xtaymiz.' },
      { t: 'Qoida tiklandi', d: 'Bitta almashish bilan qoida tiklandi. Element million ta bo‘lganda ham ko‘pi bilan 20 ta almashish kerak bo‘ladi, chunki daraxt atigi 20 qavat.' },
    ], end: { t: 'Qo‘shish — O(log n)', d: 'Saralangan massivga qo‘shsak, o‘rtacha yarmini surish kerak bo‘lardi — O(n). Uyumda esa faqat bitta yo‘l bo‘ylab yuqoriga chiqiladi.' } },
    { id: 'pop', label: 'Eng kichigini olish', steps: [
      { t: 'Tepadagisi — javob', d: 'Eng kichik element doim tepada, uni qidirish kerak emas. Olamiz — tepa bo‘sh qoldi.' },
      { t: 'Oxirgisi tepaga', d: 'Bo‘sh joyga massivdagi **oxirgi** element (7) qo‘yiladi, shunda o‘rtada teshik qolmaydi. Lekin 7 katta — qoida buzildi.' },
      { t: 'Pastga cho‘kadi', d: '7 bolalaridan **kichigi** (3) bilan o‘rin almashadi va pastga tushadi. O‘z joyini topguncha shu takrorlanadi.', ask: { q: 'Nega aynan kichik bolasi bilan almashadi?', o: ['Tezroq ishlaydi', 'Aks holda ikkinchi bola otasidan kichik bo‘lib qoladi', 'Farqi yo‘q'], a: 1, w: '5 bilan almashsa, tepada 5, uning ostida 3 turib qolardi. Bu “ota boladan katta bo‘lmaydi” degan qoidani buzadi.' } },
      { t: 'Yangi eng kichigi tayyor', d: 'Tepada endi 3 — keyingi eng kichigi tayyor. Shunday ketma-ket olaversangiz, sonlar saralangan tartibda chiqadi.' },
    ], end: { t: 'Qayerda uchraydi', d: 'Belgilangan vaqtda bajariladigan vazifalar navbati, million yozuvdan eng katta 10 tasini topish, eng arzon yo‘lni qidirish. JavaScript’da tayyor uyum yo‘q: kutubxona yoki BullMQ’dagi `priority` ishlatiladi.' } },
  ],
  draw(i, v) {
    const k = Math.max(0, i), a = H[v][k], hot = HOT[v][k], o = []
    a.forEach((s, q) => { const [x, y, z] = AT[q], n = parseInt(s), h = hot.includes(s); o.push({ id: s, s: 'ball', p: [x, y, z], z: .5, c: q === 0 ? 'green' : h ? 'amber' : 'blue', g: h ? .4 : q === 0 ? .15 : 0, l: n, la: .5, lc: 'inv', k: 2.2, from: s === '3g' ? 2 : 0 }, { id: 'm' + s, p: [(q - 3) * 1.12, 0, 3.3], z: [1.0, .34, .8], c: h ? 'amber' : q === 0 ? 'green' : 'body2', l: n, ls: q, la: .5, lc: h ? 'on' : '', k: 2.2 }); if (q) { const [X, Y, Z] = AT[(q - 1) >> 1]; o.push({ id: 'e' + q, s: 'link', p: [X, Y + .45, Z], b: [x, y + .5, z], z: .045, c: h && hot.includes(a[(q - 1) >> 1]) ? 'amber' : 'gray', sh: false }) } })
    if (v === 'pop' && k >= 1) o.push({ id: '2a', s: 'ball', p: [4.9, .1, -2.4], z: .5, c: 'green', g: .3, l: '2 — olindi', lc: 'ok', la: 0, k: 2 })
    return o
  },
}
