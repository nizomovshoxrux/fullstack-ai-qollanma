// Kod yozilishidan serverga chiqguncha xavfsizlik tekshiruvlari
const nodes = {
  d: { label: 'Dasturchi', sub: 'kod yozadi', icon: 'browser', x: 6, y: 24, mx: 24, my: 9, c: 'blue' },
  s: { label: 'Sir tekshiruvi', sub: 'push paytida', icon: 'key', x: 30, y: 24, mx: 74, my: 24, c: 'amber' },
  k: { label: 'Kod tahlili', sub: 'SAST', icon: 'search', x: 56, y: 24, mx: 26, my: 42, c: 'violet' },
  p: { label: 'Paketlar', sub: 'SCA', icon: 'box', x: 92, y: 24, mx: 74, my: 56, c: 'cyan' },
  t: { label: 'Sinov sayti', sub: 'DAST va testlar', icon: 'flask', x: 70, y: 90, mx: 26, my: 76, c: 'green' },
  w: { label: 'Haqiqiy sayt', sub: 'kuzatuv ostida', icon: 'server', x: 26, y: 90, mx: 74, my: 92, c: 'teal' },
}
const kinds = { q: ['Kod', 'blue'], x: ['Xato topildi', 'coral'], ok: ['O‘tdi', 'green'] }
export default {
  title: 'Xato qayerda ushlansa arzon: besh tekshiruv', nodes, kinds,
  intro: 'Uy poydevoridagi xatoni g‘isht terilmasidan oldin tuzatish oson, tom yopilgach — qimmat. Kodda ham shunday. Xavfsizlik oxirida “bir tekshirib chiqish” emas, **har qadamda** kichik avtomatik tekshiruv.',
  watch: ['Qaysi xato kompyuterdan chiqmay turib ushlandi?', 'Avtomatik tekshiruv qaysi xatoni topa olmaydi?'],
  steps: [
    { t: 'Push paytida', d: 'Dasturchi kodni yubordi. Birinchi tekshiruv bitta narsaga qaraydi: **kalit yoki parol bormi?** Bor ekan — push rad etildi, hech qayerga chiqmadi.', mark: { s: 'ok' }, m: [{ f: 'd', t: 's', k: 'x', l: 'DB_PASSWORD=…', x: 'Kalit bor' }, { f: 'd', t: 's', k: 'q', l: 'Tuzatilgan kod' }] },
    { t: 'Kodni o‘qib chiqish', d: '**SAST** kodni ishga tushirmasdan o‘qiydi va xavfli joylarni topadi: SQL’ga matn qo‘shish, `v-html`, `eval`. Bitta injeksiya topildi, qator raqami bilan.', mark: { k: 'ok' }, m: [{ f: 's', t: 'k', k: 'q', l: 'PR #214' }, { f: 'k', t: 'd', via: ['s'], k: 'x', l: 'tasks.repo.ts:48', i: 'SQL injeksiya' }] },
    { t: 'Begona kod', d: 'Loyihangizning 90 foizi — begona paketlar. **SCA** ularni ma’lum zaifliklar ro‘yxati bilan solishtiradi. Yangi chiqqan versiya esa 7 kun kutadi: zararli bo‘lsa, shu orada fosh bo‘ladi.', mark: { p: 'ok' }, m: [{ f: 'k', t: 'p', k: 'q', l: 'package-lock.json' }, { f: 'p', t: 'd', via: ['k', 's'], k: 'x', l: 'img-resize 2.1: zaiflik', i: '2.1.4 da tuzatilgan' }] },
    { t: 'Ishlab turgan saytda', d: '**DAST** sinov saytiga haqiqiy hujumchidek so‘rov yuboradi. Yonida o‘zingiz yozgan testlar: “begona faktura — 404”. Mana bu xatoni hech qaysi tayyor dastur topmaydi: u **sizning qoidangiz**ni bilmaydi.', mark: { t: 'ok' }, m: [{ f: 'p', t: 't', k: 'q', l: 'Yig‘ilgan versiya' }, { f: 't', t: 't', k: 'ok', l: '412 ta test' }], ask: { q: 'IDOR’ni (begona raqamni ochish) kim topadi?', o: ['SAST', 'SCA', 'Siz yozgan ruxsat testi yoki odam'], a: 2, w: 'Kod “to‘g‘ri” ishlayapti, faqat kimga tegishliligini so‘ramayapti. Qoidani faqat siz bilasiz.' } },
    { t: 'Chiqqandan keyin ham', d: 'Sayt 5 % odamga ochildi, xatolar kuzatilyapti. Ertaga ishlatayotgan paketingizda yangi zaiflik chiqsa, tizim **o‘zi** PR ochadi.', mark: { w: 'ok' }, m: [{ f: 't', t: 'w', k: 'ok', l: 'Hammasi o‘tdi' }] },
  ],
  end: { t: 'Beshtasi ham bepul boshlanadi', d: 'GitHub’da sir tekshiruvi va Dependabot bir tugma bilan yoqiladi, kod tahlili — bitta fayl. Eng qimmatlisi esa o‘zingiz yozgan ruxsat testlari.' },
}
