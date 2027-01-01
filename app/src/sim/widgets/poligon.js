// Himoya poligoni: o‘n ikki himoya, yetti hujum. Natija to‘liq hisoblanadi, sahna shu hisobdan yasaladi
export const DEF = [
  { id: 'yopiq', l: 'Keraksiz eshiklar yopiq', d: 'Ortiqcha port, panel va eski saytlar internetdan ko‘rinmaydi', n: .5, i: 'wall' },
  { id: 'limit', l: 'Urinishlar chegarasi', d: 'Kirish va qimmat amallar soni cheklangan', n: .5, i: 'gauge' },
  { id: 'cdn', l: 'CDN va WAF', d: 'Yukni yutadi, tanish hujum shakllarini to‘xtatadi', n: .5, i: 'cloud' },
  { id: 'patch', l: '24 soatda yangilash', d: 'Ma’lum xatolar tez yopiladi', n: 1, i: 'loop' },
  { id: 'param', l: 'Kirish ma’lumotini tekshirish', d: 'SQL parametrlari, qat’iy sxema', n: 1, i: 'check' },
  { id: 'sir', l: 'Qisqa muddatli kalitlar', d: 'Sirlar ombori, har kalit bitta ishga', n: 1, i: 'key' },
  { id: 'zaxira', l: 'O‘chmaydigan zaxira', d: 'Boshqa hisobda, tiklash sinab ko‘rilgan', n: 1, i: 'backup' },
  { id: 'passkey', l: 'Passkey bilan kirish', d: 'Parolni aldab yoki terib olib bo‘lmaydi', n: 1.5, i: 'finger' },
  { id: 'egalik', l: 'Egalik tekshiruvi', d: 'Har so‘rovda: bu narsa unikimi?', n: 1.5, i: 'scales' },
  { id: 'zona', l: 'Bo‘lingan tarmoq', d: 'Server faqat ro‘yxatdagi manzilga chiqadi', n: 1.5, i: 'router' },
  { id: 'kuzatuv', l: 'Kuzatuv va signal', d: 'Jurnal, g‘ayrioddiy holatda xabar', n: 1.5, i: 'eye' },
  { id: 'avto', l: 'Tuzoq va avtomatik javob', d: 'Kuzatuv bilan birga ishlaydi: o‘zi ajratadi', n: 1, i: 'bell', need: 'kuzatuv' },
]
export const nodes = {
  h: { label: 'Hujumchi', sub: 'tashqarida', icon: 'bug', x: 5, y: 48, mx: 22, my: 7, c: 'coral' },
  e: { label: 'Xodim', sub: 'buxgalter', icon: 'user', x: 27, y: 12, mx: 76, my: 17, c: 'blue' },
  w: { label: 'Chekka', sub: 'firewall, CDN', icon: 'shield', x: 29, y: 78, mx: 24, my: 33, c: 'cyan' },
  s: { label: 'Sayt va API', sub: 'server', icon: 'server', x: 54, y: 42, mx: 76, my: 45, c: 'teal' },
  k: { label: 'Kalitlar', sub: 'bulut, baza', icon: 'key', x: 54, y: 95, mx: 24, my: 60, c: 'amber' },
  d: { label: 'Baza', sub: '40 000 mijoz', icon: 'database', x: 80, y: 12, mx: 76, my: 71, c: 'amber' },
  z: { label: 'Zaxira nusxa', sub: 'alohida', icon: 'backup', x: 95, y: 54, mx: 24, my: 86, c: 'violet' },
  q: { label: 'Kuzatuv', sub: 'signal va javob', icon: 'gauge', x: 77, y: 93, mx: 76, my: 94, c: 'green' },
}
export const kinds = { x: ['Hujum', 'coral'], ok: ['Himoya', 'green'], s: ['Signal', 'amber'], q: ['Oddiy ish', 'blue'] }
const X = (f, t, l, x, o = {}) => ({ f, t, l, k: 'x', ...(x ? { x } : {}), ...o }), OK = (f, t, l, o = {}) => ({ f, t, l, k: 'ok', ...o })
// zarar: 0 — eshikda to‘xtadi, 1 — ichkarida ushlandi yoki tez tuzatildi, 2 — katta zarar
const end = (lvl, t, d) => ({ lvl, end: { t, d } })

/** kirilgandan keyingi yo‘l: kalit → tuzoq → tashqariga chiqish */
function inside(H, S, from) {
  const a = H.kuzatuv && H.avto
  if (a) { S.push({ t: 'Tuzoqqa tegdi', d: 'Hujumchi kalit qidirdi va `admin-backup.key` ni topdi. Bu **tuzoq** edi: haqiqiy dastur uni hech qachon ishlatmaydi. Tizim o‘zi serverni ajratdi va kalitlarni almashtirdi.', mark: { s: 'off', k: 'ok', q: 'ok' }, m: [X('s', 'k', 'admin-backup.key'), { f: 'k', t: 'q', l: 'Tuzoqqa tegildi', k: 's' }, OK('q', 's', 'Server ajratildi')] }); return end(1, 'Bir daqiqada ushlandi', `Kirish yo‘li ochiq edi (${from}), lekin hujumchi ichkarida bir daqiqa ham yura olmadi. Endi o‘sha eshikni yoping.`) }
  if (H.sir) S.push({ t: 'Kalit foydasiz chiqdi', d: 'Serverdagi kalit **15 daqiqalik** va faqat bitta papkani o‘qiydi. U bilan boshqa tizimlarga o‘tib bo‘lmaydi.', mark: { s: 'bad', k: 'ok' }, m: [X('s', 'k', 'Kalitlar bormi?'), X('k', 's', 'Faqat rasm papkasi', null)] })
  else S.push({ t: 'Muddatsiz kalit topildi', d: 'Sozlama faylida bulutning **hamma narsaga** ruxsatli va muddatsiz kaliti yotgan ekan. Endi hujumchi bitta serverda emas, butun tizimda.', mark: { s: 'bad', k: 'bad' }, m: [X('s', 'k', 'Kalitlar bormi?'), X('k', 's', 'Admin kalit, muddatsiz')] })
  if (H.zona) { S.push({ t: 'Chiqish yo‘li yopiq', d: 'Hujumchi bazani o‘qidi, lekin **olib chiqa olmadi**: server faqat ro‘yxatdagi uch manzilga chiqadi.', mark: { d: 'bad', w: 'ok' }, m: [X('s', 'd', 'Hammasini ber'), X('s', 'h', '60 GB', 'Ro‘yxatda yo‘q', { via: ['w'] })] }); return end(1, 'Kirdi, lekin olib chiqa olmadi', `Kirish yo‘li: ${from}. Ma’lumot uydan chiqmadi, biroq hujumchi hali ichkarida: uni topish va haydash kerak.`) }
  S.push({ t: 'Ma’lumot ketdi', d: '40 000 mijozning ismi, telefoni va buyurtmalari tashqariga chiqdi.' + (H.kuzatuv ? ' Signal **bor edi**, navbatchi 40 daqiqadan keyin ko‘rdi.' : ' Buni **hech kim sezmadi**: uch haftadan keyin begona saytdan bilindi.'), mark: { d: 'bad' }, m: [X('s', 'd', 'Hammasini ber'), X('d', 'h', '40 000 mijoz', null, { via: ['s', 'w'] }), ...(H.kuzatuv ? [{ f: 's', t: 'q', l: 'G‘ayrioddiy hajm', k: 's' }] : [])] })
  return end(2, 'Katta zarar', `Kirish yo‘li: ${from}. Keyin esa ichkarida hech narsa to‘xtatmadi.`)
}

export const ATT = [
  { id: 'parol', l: 'Sizib chiqqan parol', i: 'key', d: 'Boshqa saytdan o‘g‘irlangan parol sizda ham ishlaydimi?', run(H) {
    const S = [{ t: 'Tayyor ro‘yxat', d: 'Hujumchida boshqa saytdan sizib chiqqan “pochta + parol” ro‘yxati bor. Har birini **bir martadan** sinaydi.', m: [X('h', 's', 'buxgalter@… / Bahor2021', H.passkey ? 'Passkey kerak' : null, { via: ['w'] })], ...(H.passkey ? { mark: { s: 'ok' } } : {}) }]
    if (H.passkey) return { S, ...end(0, 'Eshikda to‘xtadi', 'Parol to‘g‘ri edi, lekin kirish uchun telefondagi kalit kerak. U hujumchida yo‘q.') }
    if (H.limit) S.push({ t: 'Chegara yordam bermadi', d: 'Urinishlar chegarasi bitta hisobga **ko‘p** urinishni to‘xtatadi. Bu yerda esa bitta urinish yetdi: parol birinchi martadayoq to‘g‘ri chiqdi.', hl: ['w', 's'] })
    return { S, ...inside(H, S, 'sizib chiqqan parol') } } },
  { id: 'sqli', l: 'SQL injeksiya', i: 'terminal', d: 'Qidiruv maydoniga yozilgan matn buyruqqa aylanadimi?', run(H) {
    const S = []
    if (H.cdn) S.push({ t: 'WAF birinchisini ushladi', d: 'WAF tanish shakldagi hujumni to‘xtatdi. Hujumchi uni **boshqacha yozib** ko‘rdi va o‘tdi. WAF — yaxshi yordamchi, lekin koddagi xatoni tuzatmaydi.', mark: { w: 'ok' }, m: [X('h', 'w', 'x\' OR 1=1', 'Tanish hujum'), X('h', 'w', 'x\'/**/oR/**/1=1')] })
    S.push({ t: 'So‘rov serverga yetdi', d: H.param ? 'Server matnni SQL gapiga qo‘shmaydi, alohida **qiymat** qilib yuboradi. Baza uni oddiy so‘z deb qidirdi: topilmadi.' : 'Server matnni SQL gapining **ichiga** qo‘shib yubordi. “Yoki 1=1” degan qo‘shimcha hamma qatorni ochib berdi.', mark: { s: H.param ? 'ok' : 'bad' }, m: [X('w', 's', 'qidiruv so‘zi'), H.param ? X('s', 'd', '$1 = “x\' OR…”', '0 ta natija') : X('s', 'd', '… OR 1=1')] })
    if (H.param) return { S, ...end(0, 'Koddan o‘tmadi', 'Parametr bo‘lgani uchun hujum matni zararsiz so‘zga aylandi.') }
    return { S, ...inside(H, S, 'SQL injeksiya') } } },
  { id: 'raqam', l: 'Begona raqam (IDOR)', i: 'eye', d: 'Manzildagi raqamni o‘zgartirsa, begona faktura ochiladimi?', run(H) {
    const S = [{ t: 'Raqamni o‘zgartirdi', d: H.egalik ? 'Tizimga qonuniy kirgan foydalanuvchi 1041 o‘rniga 1042 ni so‘radi. Server: “bu **sizniki** emas” — topilmadi.' : 'Tizimga qonuniy kirgan foydalanuvchi 1041 o‘rniga 1042 ni so‘radi. Server faqat “kirganmi?” deb tekshirdi va begona fakturani berdi.', mark: { s: H.egalik ? 'ok' : 'bad' }, m: [X('h', 's', 'GET /invoices/1042', H.egalik ? '404: sizniki emas' : null, { via: ['w'] }), ...(H.egalik ? [] : [X('s', 'd', 'id = 1042')])] }]
    if (H.egalik) return { S, ...end(0, 'Birinchi so‘rovda to‘xtadi', 'Egalik sharti so‘rovning ichida turgani uchun raqamni taxmin qilish foyda bermaydi.') }
    const a = H.kuzatuv && H.avto
    S.push({ t: a ? 'Ellikta faktura' : 'Ketma-ket hammasi', d: a ? 'Dastur raqamlarni ketma-ket so‘ray boshladi. Ellikinchisida tizim sezdi: bitta odam bir daqiqada 50 ta **begona** hujjat ochyapti. Sessiya yopildi.' : 'Oddiy dastur 1 dan 40 000 gacha hammasini yuklab oldi. Har so‘rov tashqaridan **to‘g‘ri** ko‘rinadi, WAF ham hech narsa demadi.' + (H.kuzatuv ? ' Signalni navbatchi ikki soatdan keyin ko‘rdi.' : ''), mark: { d: 'bad', ...(a ? { q: 'ok' } : {}) }, m: [X('h', 's', '1043, 1044, 1045 …', null, { via: ['w'] }), ...(a ? [{ f: 's', t: 'q', l: '50 ta begona hujjat', k: 's' }, OK('q', 's', 'Sessiya yopildi')] : [X('s', 'h', '40 000 faktura', null, { via: ['w'] })])] })
    return { S, ...(a ? end(1, '50 ta hujjatda to‘xtadi', 'Kamroq zarar, lekin xato kodda turibdi. Faqat egalik tekshiruvi uni butunlay yopadi.') : end(2, 'Hamma fakturalar ketdi', 'Bu xatoni WAF, firewall va yangilash topmaydi: qoidani faqat siz bilasiz.')) } } },
  { id: 'ddos', l: 'DDoS', i: 'zap', d: '400 000 ta soxta so‘rov kelsa, sayt ochiladimi?', run(H) {
    const S = [{ t: 'Yuk keldi', d: 'Minglab qurilmadan soniyasiga 400 000 ta so‘rov keldi. Server 2 000 tasiga yetadi.', m: [X('h', 'w', '400 000 / s', H.cdn ? 'Keshdan javob' : null), ...(H.cdn ? [OK('w', 's', '900 / s')] : [X('w', 's', '400 000 / s')])], mark: H.cdn ? { w: 'ok', s: 'ok' } : { s: 'bad' } }]
    if (H.cdn) return { S, ...end(0, 'Mijozlar sezmadi', 'Yukni CDN yutdi. Cloudflare ma’lumotiga ko‘ra, hujumlarning 96 foizi 10 daqiqadan qisqa: qo‘lda ulgurib bo‘lmaydi, himoya doim yoqiq turishi kerak.') }
    if (H.limit) { S.push({ t: 'Server nafas olyapti', d: 'Chegara qimmat amallarni (qidiruv, kirish) to‘xtatdi. Oddiy sahifalar juda sekin, lekin baza yiqilmadi.', set: { s: { javob: '9 soniya' } }, hl: ['s'] }); return { S, ...end(1, 'Sekin, lekin tirik', 'Chegara bazani saqladi, yukning o‘zini esa faqat oldingizdagi katta tarmoq yuta oladi.') } }
    S.push({ t: 'Sayt ochilmayapti', d: 'Navbat to‘ldi. Haqiqiy xaridorlar ham javob olmayapti.', set: { s: { javob: '504' } }, hl: ['s'] }); return { S, ...end(2, 'Sayt to‘xtadi', 'Ma’lumot o‘g‘irlanmadi, lekin savdo ham bo‘lmadi.') } } },
  { id: 'fish', l: 'Fishing', i: 'mail', d: 'Xodim soxta sahifaga parolini yozib qo‘ysa-chi?', run(H) {
    const S = [{ t: 'Soxta xat', d: '“Hisob-faktura muddati o‘tdi.” Buxgalter shoshib, soxta sahifaga parolini **va kodini** yozdi.', mark: { e: 'bad' }, m: [X('h', 'e', 'Hisob-faktura'), X('e', 'h', 'Parol va kod')] },
      { t: 'Hujumchi kirmoqchi', d: H.passkey ? 'Passkey `app.uz` uchun yaratilgan va **soxta saytda ishlamaydi**. Olingan parol bilan kirib bo‘lmadi.' : 'Parol ham, kod ham to‘g‘ri. Tizim uchun bu — buxgalterning o‘zi.', mark: { s: H.passkey ? 'ok' : 'bad' }, m: [X('h', 's', 'Parol va kod', H.passkey ? 'Passkey kerak' : null, { via: ['w'] })] }]
    if (H.passkey) return { S, ...end(0, 'Xodim aldandi, tizim — yo‘q', 'Yaxshi himoya odam xato qilishini oldindan hisobga oladi.') }
    return { S, ...inside(H, S, 'fishing') } } },
  { id: 'agent', l: 'AI agentlar (ARTEX uslubi)', i: 'bot', d: 'To‘xtovsiz, hamma eshikni birma-bir sinaydigan hujum', run(H) {
    const S = [], W = [
      ['yopiq', 'Ochiq panel bormi?', 'Ko‘rinmaydi', 'ochiq qolgan admin panel', 'Agent avval ochiq boshqaruv panellarini qidirdi.'],
      ['patch', 'Eski versiya bormi?', 'Yangilangan', 'yangilanmagan dastur', 'Keyin dasturlar versiyasini tekshirdi: ma’lum xatosi bormi?'],
      ['passkey', 'Sizib chiqqan parollar', 'Passkey kerak', 'sizib chiqqan parol', 'Endi ro‘yxatdagi parollarni sinayapti.'],
      ['param', '300 xil qidiruv matni', '0 ta natija', 'SQL injeksiya', 'Forma va qidiruvlarga yuzlab variant yozyapti.'],
      ['egalik', 'Begona raqamlar', '404', 'egalik tekshirilmagani', 'Oddiy hisob ochib, begona raqamlarni so‘rayapti.']]
    let in_ = null
    for (let i = 0; i < W.length && !in_; i++) { const [id, l, x, name, d] = W[i], stop = H[id]; if (!stop) in_ = name; S.push({ t: l.replace('?', ''), d: d + (stop ? ' Bu yo‘l **yopiq**.' : ' Bu yo‘l **ochiq** chiqdi, qolganini tekshirish shart emas.'), m: [X('h', i < 2 ? 'w' : 's', l, stop ? x : null, i < 2 ? {} : { via: ['w'] }), ...(stop || i > 1 ? [] : [X('w', 's', 'Kirdi')])], mark: stop ? { [i < 2 ? 'w' : 's']: 'ok' } : { s: 'bad' } }) }
    if (!in_) { S.push({ t: 'Yana boshidan', d: 'Agent rejani o‘zgartirib, qaytadan boshladi. Daqiqasiga yuzlab urinish — aniq iz.' + (H.kuzatuv || H.limit ? ' Tizim uni **tezligidan** tanidi va yopdi.' : ''), m: [X('h', 'w', 'Yana 300 variant', H.kuzatuv || H.limit ? 'Juda tez: bot' : 'Yo‘l yo‘q')] }); return { S, ...end(0, 'Besh eshikning hammasi yopiq', 'AI agent yangi sehr qilmaydi: odam sinaydigan narsani tezroq va charchamasdan sinaydi. Oddiy teshiklar yopiq bo‘lsa, tezlik foyda bermaydi.') } }
    return { S, ...inside(H, S, in_) } } },
  { id: 'ransom', l: 'To‘lov talab qilish', i: 'lock', d: 'Hamma fayl shifrlansa, qayta tiklay olasizmi?', run(H) {
    const S = [], miss = !H.patch ? 'yangilanmagan dastur' : !H.passkey ? 'sizib chiqqan parol' : !H.yopiq ? 'ochiq qolgan panel' : null
    if (!miss) return { S: [{ t: 'Uch yo‘l ham yopiq', d: 'Bunday hujumlar odatda uch yo‘ldan kiradi: yangilanmagan dastur, o‘g‘irlangan parol, ochiq panel. Uchalasi ham **yopiq**.', mark: { w: 'ok', s: 'ok' }, m: [X('h', 'w', 'Eski versiya bormi?', 'Yangilangan'), X('h', 's', 'Parol', 'Passkey kerak', { via: ['w'] }), X('h', 'w', 'Panel bormi?', 'Ko‘rinmaydi')] }], ...end(0, 'Kira olmadi', 'Shunga qaramay zaxira ham kerak: ertaga yangi yo‘l topilishi mumkin.') }
    S.push({ t: 'Jimgina kirdi', d: `Yo‘li: **${miss}**. Hujumchi ikki hafta o‘zini bildirmay, zaxira qayerda ekanini o‘rgandi.`, mark: { s: 'bad' }, m: [X('h', 's', miss, null, { via: ['w'] })] })
    if (H.kuzatuv && H.avto) { S.push({ t: 'Shifrlash boshlanganda', d: 'Bir daqiqada 4 000 fayl o‘zgardi. Bu odamning ishi emas: tizim serverni **o‘zi ajratdi**.', mark: { s: 'off', q: 'ok' }, m: [X('s', 'd', 'Shifrla'), { f: 's', t: 'q', l: '4 000 fayl / daqiqa', k: 's' }, OK('q', 's', 'Ajratildi')] }); return { S, ...end(1, 'Bitta server bilan tugadi', 'Qolgan tizim ishlayveradi. ' + (H.zaxira ? 'Bitta serverni zaxiradan tiklash bir soat.' : 'Lekin zaxira yo‘q: shu serverdagi bir kunlik ish yo‘qoldi.')) } }
    S.push({ t: 'Juma, 23:40', d: 'Serverlar va baza shifrlandi. Birinchi bo‘lib zaxirani o‘chirmoqchi bo‘ldi.', mark: { s: 'bad', d: 'bad', ...(H.zaxira ? { z: 'ok' } : { z: 'bad' }) }, m: [X('s', 'd', 'Shifrla'), X('s', 'z', 'Nusxalarni o‘chir', H.zaxira ? '30 kun o‘chmaydi' : null, { via: ['d'] })] })
    if (H.zaxira) { S.push({ t: 'Tiklash', d: 'Yangi server ochildi, kalitlar almashtirildi, kechagi nusxa qaytarildi. Jamoa buni oldin **mashq qilgan**.', mark: { s: 'ok', d: 'ok' }, m: [OK('z', 'd', 'Kechagi nusxa'), OK('d', 's', 'Ishlayapti')] }); return { S, ...end(1, 'To‘rt soatda tiklandi', 'To‘lov to‘lanmadi. Yo‘qolgani — bir kunlik yozuvlar.') } }
    return { S, ...end(2, 'Tanlov qolmadi', 'Nusxa yo‘q. To‘lasangiz ham, ma’lumot qaytishiga kafolat yo‘q.') } } },
]
/** hamma hujum natijasi: [{id, lvl, t}] */
export const all = on => ATT.map(a => { const r = a.run(on); return { id: a.id, lvl: r.lvl, t: r.end.t } })
export const score = on => all(on).reduce((n, r) => n + 2 - r.lvl, 0)
