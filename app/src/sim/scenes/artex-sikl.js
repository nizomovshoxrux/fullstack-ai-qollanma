// ARTEX kabi AI agentlar tizimi ichkaridan: maqsad → reja → ish → xulosa → yangi reja (umumiy tushuntirish, qo‘llanma emas)
const nodes = {
  o: { label: 'Operator', sub: 'bitta odam', icon: 'hood', x: 6, y: 20, mx: 22, my: 8, c: 'gray' },
  m: { label: 'Bosh agent', sub: 'maqsadni ushlab turadi', icon: 'bot', x: 31, y: 20, mx: 76, my: 20, c: 'violet' },
  r: { label: 'Rejalovchi', sub: 'vazifalarga bo‘ladi', icon: 'list', x: 31, y: 84, mx: 24, my: 44, c: 'blue' },
  g: { label: 'Umumiy xotira', sub: 'topilgan hamma narsa', icon: 'zap', x: 56, y: 52, mx: 76, my: 54, c: 'amber' },
  i: { label: 'Ishchi agentlar', sub: 'o‘nlab, bir vaqtda', icon: 'cog', x: 78, y: 18, mx: 24, my: 74, c: 'coral' },
  n: { label: 'Nishon', sub: 'kompaniya tizimi', icon: 'server', x: 94, y: 78, mx: 76, my: 88, c: 'teal' },
}
const kinds = { q: ['Buyruq', 'blue'], x: ['Harakat', 'coral'], f: ['Topilma', 'amber'], ok: ['To‘siq', 'green'] }
export default {
  title: 'AI hujum tizimi ichkaridan: to‘xtamaydigan sikl', nodes, kinds,
  intro: '**ARTEX** — 2026-yil iyulda ochiq kod qilib chiqarilgan dastur. U kompaniyalar o‘zini tekshirishi uchun yozilgan, lekin avgustdan beri hujumchilar ham ishlatyapti. O‘zining “aqli” yo‘q: tayyor til modeliga ulanadi va ishni bir nechta **agentga** bo‘lib beradi. Bu yerda faqat uning **ishlash tartibi** ko‘rsatiladi: qanday himoyalanishni tushunish uchun.',
  watch: ['Odam necha marta aralashdi?', 'Ishchi yutqazsa, tizim to‘xtadimi?'],
  variants: [
    { id: 'loop', label: 'Sikl qanday aylanadi', steps: [
      { t: 'Maqsad', d: 'Odam bitta gap yozadi: “shu kompaniyaga kirish yo‘lini top”. Qolganini u qilmaydi. Tadqiqotlarga ko‘ra, bitta hujum davomida odam atigi bir necha marta qaror qabul qilgan.', m: [{ f: 'o', t: 'm', k: 'q', l: 'Maqsad' }] },
      { t: 'Reja', d: 'Bosh agent maqsadni rejalovchiga beradi. U kichik vazifalarga bo‘ladi: saytlarni top, versiyasini aniqla, ochiq panellarni tekshir.', m: [{ f: 'm', t: 'r', k: 'q', l: 'Buni bo‘laklab ber' }, { f: 'r', t: 'g', k: 'q', l: '24 ta vazifa' }] },
      { t: 'Ish — bir vaqtda', d: 'Ishchi agentlar vazifalarni **parallel** bajaradi. Ular yangi usul o‘ylab topmaydi: odamlar ishlatadigan o‘sha asboblar. Farqi — tezlik: buyruqlar orasi o‘rtacha **1,4 soniya**, odamda 23,9 soniya.', set: { i: { 'buyruqlar orasi': '1,4 s' } }, m: [{ f: 'g', t: 'i', k: 'q', l: 'Navbatdagi vazifa' }, { f: 'i', t: 'n', k: 'x', l: 'Panel ochiqmi?' }, { f: 'i', t: 'n', k: 'x', l: 'Versiyasi qanday?' }] },
      { t: 'Xulosa xotiraga yoziladi', d: 'Har topilma umumiy xotiraga tushadi: “admin panel bor”, “versiyasi eski”. Endi buni **hamma agent** biladi. Kecha topilgani bugun ham esda.', m: [{ f: 'n', t: 'i', k: 'f', l: 'Panel bor, versiya 4.1' }, { f: 'i', t: 'g', k: 'f', l: 'Topilma yozildi' }] },
      { t: 'Yangi reja', d: 'Rejalovchi yangi ma’lumotni ko‘rib, rejani **o‘zgartiradi**. Mana shu qadam uni oddiy skanerdan ajratadi: u natijaga qarab keyingi qadamni o‘zi tanlaydi.', m: [{ f: 'g', t: 'r', k: 'f', l: 'Nima o‘zgardi?' }, { f: 'r', t: 'g', k: 'q', l: 'Yangi 6 vazifa' }], ask: { q: 'Bu tizimni oddiy zaiflik skaneridan nima farqlaydi?', o: ['U yangi, hech kim bilmaydigan zaifliklarni topadi', 'Natijani tushunib, keyingi qadamni o‘zi o‘zgartiradi va charchamaydi', 'U firewall’ni chetlab o‘tadi'], a: 1, w: 'CISA’ga ko‘ra, bunday tizimlar yangi usul qo‘llamaydi. Ular eski usullarni ko‘proq kompaniyaga, ko‘proq yo‘l bilan va tezroq qo‘llaydi.' } },
    ], end: { t: 'Kuchi — tezlik, xotira va sabr', d: 'Himoyachi uchun xulosa: bu tizim **oddiy xatolarni** topadi — ochiq panel, eski versiya, zaif parol. Ular yopiq bo‘lsa, sikl aylanadi-yu, hech narsa topmaydi.', kv: [['Chiqqan', '2026-iyul, ochiq kod'], ['Yomon maqsadda', '2026-avgustdan'], ['Asl repo olib tashlangan', '2026-oktabr'], ['FBI ogohlantirishi', '2026-11-13 va 12-05']] } },
    { id: 'fail', label: 'Hamma eshik yopiq bo‘lsa', steps: [
      { t: 'O‘sha maqsad', d: 'Operator boshqa kompaniyani ko‘rsatdi. Bu yerda ro‘yxat tuzilgan, panellar VPN ortida, serverlar yangilangan.', m: [{ f: 'o', t: 'm', k: 'q', l: 'Maqsad' }, { f: 'm', t: 'r', k: 'q', l: 'Bo‘laklab ber' }, { f: 'r', t: 'g', k: 'q', l: '24 ta vazifa' }] },
      { t: 'Topilma yo‘q', d: 'Ishchilar birin-ketin qaytdi: port yopiq, panel yo‘q, parol o‘rniga passkey. Xotiraga faqat “ishlamadi” yozilyapti.', mark: { n: 'ok' }, m: [{ f: 'i', t: 'n', k: 'x', l: 'Panel ochiqmi?', x: 'Ko‘rinmaydi' }, { f: 'i', t: 'n', k: 'x', l: 'Eski xato bormi?', x: 'Yangilangan' }] },
      { t: 'Shoshqaloqlik uni fosh qiladi', d: 'Tizim rejani o‘zgartirib, qayta-qayta urinadi. Daqiqasiga yuzlab urinish — **aniq iz**. Himoya uni tezligidan taniydi va manzilni yopadi.', m: [{ f: 'i', t: 'n', k: 'x', l: '300 ta variant', x: 'Tezlik: bot' }, { f: 'n', t: 'i', k: 'ok', l: 'Ulanish yopildi' }] },
    ], end: { t: 'Agentning “yutuqlari” ham ko‘pincha yolg‘on', d: 'Tadqiqotlarga ko‘ra, agentlar “kirdim” degan holatlarning ko‘pi tasdiqlanmagan: ular ham adashadi. Lekin bitta ochiq eshik yetarli bo‘lishi mumkin.' } },
  ],
}
