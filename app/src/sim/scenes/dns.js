// DNS: rekursiv qidirish, kesh va TTL tuzog‘i
const q = (n, note) => [[`Question: ${n}  A  IN`, note]]
export default {
  title: 'DNS: nom qanday manzilga aylanadi',
  intro: 'Internetda hamma domenlar bitta joyda saqlanmaydi. Ular **daraxt** bo‘lib taqsimlangan: ildiz serverlar faqat `.uz`, `.com` kimda ekanini biladi, `.uz` serverlari esa `app.uz` kimda ekanini. Resolver shu daraxt bo‘ylab yurib, javobni sizga olib keladi.',
  facts: [['Kim qidiradi', 'Rekursiv resolver (`8.8.8.8`, `1.1.1.1`, provayder)'], ['Protokol', 'UDP 53, DoH — HTTPS ichida'], ['Kesh muddati', 'TTL — domen egasi belgilaydi']],
  watch: ['Resolver nechta serverdan so‘raydi?', 'Ikkinchi safar qancha vaqt ketadi?', 'Manzilni o‘zgartirgach nega hamma darhol ko‘rmaydi?'],
  nodes: {
    b: { label: 'Brauzer / OS', sub: 'stub resolver', icon: 'browser', x: 11, y: 50, mx: 15, my: 46, c: 'blue' },
    r: { label: 'Resolver', sub: '8.8.8.8', icon: 'search', x: 42, y: 50, mx: 50, my: 46, c: 'violet' },
    root: { label: 'Root server', sub: 'a.root-servers.net', icon: 'globe', x: 84, y: 15, mx: 82, my: 12, c: 'gray' },
    tld: { label: '.uz serveri', sub: 'TLD', icon: 'server', x: 88, y: 48, mx: 86, my: 44, c: 'teal' },
    auth: { label: 'app.uz NS', sub: 'asl manba', icon: 'database', x: 82, y: 82, mx: 80, my: 80, c: 'amber' },
  },
  kinds: { q: ['So‘rov', 'amber'], ref: ['Yo‘llanma (NS)', 'cyan'], a: ['Javob', 'green'], old: ['Eskirgan javob', 'coral'] },
  variants: [
    {
      id: 'cold', label: 'Kesh bo‘sh',
      steps: [
        { t: 'Brauzer so‘raydi', d: 'Brauzer va OS keshida `app.uz` yo‘q. Bitta savol resolver’ga beriladi: “to‘liq javobini topib ber”. Qolgan ish — resolver’niki.', m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms', i: 'A app.uz, RD=1', p: [['Flags: RD = 1', 'Recursion Desired: “o‘zing oxirigacha topib ber”'], ...q('app.uz.', 'Oxiridagi nuqta — daraxt ildizi')] }] },
        { t: 'Ildiz: “.uz ni bulardan so‘ra”', d: 'Root server `app.uz` ni bilmaydi — faqat `.uz` qaysi serverlarda ekanini aytadi. Zamonaviy resolver ildizga hatto to‘liq nomni ham aytmaydi, faqat `uz` ni so‘raydi (QNAME minimization).', m: [{ f: 'r', t: 'root', k: 'q', l: 'uz?', at: '1 ms', i: 'NS uz.' }, { f: 'root', t: 'r', k: 'ref', l: 'NS: .uz', at: '16 ms', i: 'uz. NS ns.uz., …', p: [['uz.  172800  IN  NS  ns.uz.', '.uz zonasi javobgari. TTL 2 kun — bu juda kam o‘zgaradi'], ['ns.uz.  172800  IN  A  …', 'Glue: serverning IP’si ham birga keladi, aks holda yana qidirish kerak bo‘lardi']] }] },
        { t: '.uz: “app.uz ni bulardan so‘ra”', d: '`.uz` serveri ham manzilni bilmaydi — domen qaysi nameserver’larda ekanini aytadi. Bu ma’lumot domenni ro‘yxatdan o‘tkazganingizda yozilgan.', m: [{ f: 'r', t: 'tld', k: 'q', l: 'app.uz?', at: '17 ms' }, { f: 'tld', t: 'r', k: 'ref', l: 'NS: app.uz', at: '30 ms', i: 'app.uz. NS ns1.dns-provider.net.' }] },
        { t: 'Asl manbadan javob', d: 'Nihoyat domen egasining serveri: `A` yozuvini va **TTL** ni beradi. Resolver javobni keshlaydi — keyingi million foydalanuvchi shu keshdan oladi.', m: [{ f: 'r', t: 'auth', k: 'q', l: 'app.uz A?', at: '31 ms' }, { f: 'auth', t: 'r', k: 'a', l: '203.0.113.10', at: '58 ms', i: 'A 203.0.113.10, TTL 300, AA', p: [['app.uz.  300  IN  A  203.0.113.10', '300 — TTL: resolver buni 5 daqiqa keshlaydi'], ['Flags: AA = 1', 'Authoritative Answer — javob asl manbadan']], set: { r: { 'app.uz': '203.0.113.10 · TTL 300' } } }] },
        { t: 'Javob brauzerga', d: 'Brauzer va OS ham keshlaydi. Endi TCP ulanish ochish mumkin.', m: [{ f: 'r', t: 'b', k: 'a', l: '203.0.113.10', at: '59 ms', set: { b: { IP: '203.0.113.10' } } }],
          ask: { q: 'Bir soniyadan keyin boshqa odam (shu resolver bilan) `app.uz` ni so‘rasa, qaysi serverlar ishlaydi?', o: ['Hammasi qaytadan', 'Faqat resolver', 'Resolver va .uz serveri'], a: 1, w: 'Javob resolver keshida turibdi (TTL 300 s) — u darhol javob beradi. Daraxtga umuman chiqilmaydi.' } },
      ],
      end: { t: 'Bitta savol — uch marta “borib kelish”', d: 'Ildiz → TLD → asl server. Kesh bo‘lmasa DNS 20–100 ms oladi; keshda — 0–10 ms. Shuning uchun bir sahifada ko‘p turli domen ishlatish (shrift, analitika, CDN) sahifani sekinlashtiradi.' },
    },
    {
      id: 'warm', label: 'Keshda bor',
      steps: [
        { t: 'Resolver keshida', d: 'Kimdir 2 daqiqa oldin shu domenni so‘ragan. Resolver’da javob bor, qolgan TTL — 180 s.', set: { r: { 'app.uz': '203.0.113.10 · 180 s qoldi' } }, m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms' }, { f: 'r', t: 'b', k: 'a', l: '203.0.113.10', at: '9 ms', i: 'TTL 180 (kamayib boradi)', set: { b: { IP: '203.0.113.10' } } }] },
        { t: 'Ikkinchi so‘rov', d: 'Endi brauzerning o‘zida ham bor. Xuddi shu saytdagi keyingi so‘rovlar DNS uchun **0 ms** sarflaydi.', hl: ['b'], m: [{ f: 'b', t: 'b', k: 'a', l: 'o‘z keshidan', at: '10 ms', i: 'tarmoqqa chiqilmadi' }] },
      ],
      end: { t: 'Kesh har qatlamda', d: 'Brauzer → OS → router → resolver → asl server. Yuqori qatlamda topilsa, pastdagisi umuman ishlamaydi.' },
    },
    {
      id: 'move', label: 'Server ko‘chdi', bad: true,
      steps: [
        { t: 'Yangi server', d: 'Saytni yangi serverga (`198.51.100.7`) ko‘chirdingiz va DNS’da yozuvni o‘zgartirdingiz. Eski yozuvda TTL 1 soat edi.', set: { auth: { 'app.uz': '198.51.100.7' }, r: { 'app.uz': '203.0.113.10 · 50 daq qoldi' } }, hl: ['auth', 'r'] },
        { t: 'Foydalanuvchi eski serverga boradi', d: 'Resolver keshida hali eski manzil: TTL tugaguncha u asl serverdan qayta so‘ramaydi. “O‘zgartirdim, lekin ishlamayapti” degan taniqli holat.', m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms' }, { f: 'r', t: 'b', k: 'old', l: '203.0.113.10 (eski)', at: '9 ms', set: { b: { IP: 'eski server' } } }], mark: { b: 'bad' } },
        { t: '50 daqiqadan keyin', d: 'TTL tugadi — resolver asl manbadan qayta so‘raydi va yangi manzilni oladi.', mark: { b: null }, set: { r: { 'app.uz': null } }, m: [{ f: 'r', t: 'auth', k: 'q', l: 'app.uz?', at: '+50 daq' }, { f: 'auth', t: 'r', k: 'a', l: '198.51.100.7', set: { r: { 'app.uz': '198.51.100.7' } } }, { f: 'r', t: 'b', k: 'a', l: '198.51.100.7', set: { b: { IP: 'yangi server ✓' } } }] },
      ],
      end: { t: 'Ko‘chirishdan oldin TTL’ni pasaytiring', d: 'Amaliy retsept: ko‘chirishdan 1–2 kun oldin TTL’ni 3600 dan 60 ga tushiring, keyin yozuvni o‘zgartiring va eski serverni bir muddat ishlatib turing. Hammasi joyida bo‘lgach TTL’ni qaytarib ko‘taring.' },
    },
  ],
}
