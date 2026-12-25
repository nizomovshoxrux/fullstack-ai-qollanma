// DNS: rekursiv qidirish, kesh va TTL tuzog‘i
const q = (n, note) => [[`Question: ${n}  A  IN`, note]]
export default {
  title: 'DNS: sayt nomi IP manzilga qanday aylanadi',
  intro: 'Brauzer `app.uz` ga ulanishi uchun uning IP manzilini bilishi kerak. Dunyodagi hamma nomlar bitta joyda saqlanmaydi, ular daraxt bo‘lib taqsimlangan:\n**Ildiz serverlar:** `.uz`, `.com` kabi tugashlar kimda ekanini biladi.\n**`.uz` serverlari:** `app.uz` kimda ekanini biladi.\n**`app.uz` serveri:** aniq manzilni biladi.\nShu zanjir bo‘ylab so‘rab chiqadigan dastur **resolver** deyiladi, odatda uni provayder yoki Google (8.8.8.8) yuritadi.',
  facts: [['Kim qidiradi', 'Rekursiv resolver (`8.8.8.8`, `1.1.1.1`, provayder)'], ['Protokol', 'UDP 53, DoH — HTTPS ichida'], ['Kesh muddati', 'TTL — domen egasi belgilaydi']],
  watch: ['Resolver nechta serverdan so‘raydi?', 'Ikkinchi marta so‘ralganda qancha vaqt ketadi?', 'Manzil o‘zgartirilgach, nega hamma darhol yangisini ko‘rmaydi?'],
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
        { t: 'Brauzer so‘raydi', d: 'Brauzer va kompyuteringiz `app.uz` ning manzilini bilmaydi. Resolver’ga bitta savol beradi: “to‘liq javobini topib ber”. Qolgan ishni resolver qiladi.', m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms', i: 'A app.uz, RD=1', p: [['Flags: RD = 1', 'Recursion Desired: “o‘zing oxirigacha topib ber”'], ...q('app.uz.', 'Oxiridagi nuqta — daraxt ildizi')] }] },
        { t: 'Ildiz: “.uz ni bulardan so‘ra”', d: 'Resolver avval ildiz serverdan so‘raydi. U `app.uz` ni bilmaydi, lekin yo‘l ko‘rsatadi: “`.uz` bilan tugaydiganlarni mana bu serverlardan so‘ra”.', m: [{ f: 'r', t: 'root', k: 'q', l: 'uz?', at: '1 ms', i: 'NS uz.' }, { f: 'root', t: 'r', k: 'ref', l: 'NS: .uz', at: '16 ms', i: 'uz. NS ns.uz., …', p: [['uz.  172800  IN  NS  ns.uz.', '.uz zonasi javobgari. TTL 2 kun — bu juda kam o‘zgaradi'], ['ns.uz.  172800  IN  A  …', 'Glue: serverning IP’si ham birga keladi, aks holda yana qidirish kerak bo‘lardi']] }] },
        { t: '.uz: “app.uz ni bulardan so‘ra”', d: '`.uz` serveri ham aniq manzilni bilmaydi. U domen sotib olinganda yozib qo‘yilgan ma’lumotni aytadi: “`app.uz` ning yozuvlari mana shu serverda turadi”.', m: [{ f: 'r', t: 'tld', k: 'q', l: 'app.uz?', at: '17 ms' }, { f: 'tld', t: 'r', k: 'ref', l: 'NS: app.uz', at: '30 ms', i: 'app.uz. NS ns1.dns-provider.net.' }] },
        { t: 'Asl manbadan javob', d: 'Nihoyat domen egasining serveri javob beradi: “manzil — 203.0.113.10”. Bunday yozuv **A yozuvi** deyiladi.\n**TTL:** javob bilan “buni 300 soniya eslab turish mumkin” degan son ham keladi. Resolver javobni saqlab qo‘yadi.', m: [{ f: 'r', t: 'auth', k: 'q', l: 'app.uz A?', at: '31 ms' }, { f: 'auth', t: 'r', k: 'a', l: '203.0.113.10', at: '58 ms', i: 'A 203.0.113.10, TTL 300, AA', p: [['app.uz.  300  IN  A  203.0.113.10', '300 — TTL: resolver buni 5 daqiqa keshlaydi'], ['Flags: AA = 1', 'Authoritative Answer — javob asl manbadan']], set: { r: { 'app.uz': '203.0.113.10 · TTL 300' } } }] },
        { t: 'Javob brauzerga', d: 'Manzil brauzerga yetib keldi, u ham eslab qoladi. Endi serverga ulanish mumkin.', m: [{ f: 'r', t: 'b', k: 'a', l: '203.0.113.10', at: '59 ms', set: { b: { IP: '203.0.113.10' } } }],
          ask: { q: 'Bir soniyadan keyin boshqa odam shu resolver’dan `app.uz` ni so‘radi. Qaysi serverlar ishlaydi?', o: ['Hammasi qaytadan', 'Faqat resolver', 'Resolver va .uz serveri'], a: 1, w: 'Javob resolver’da saqlanib turibdi, u darhol qaytaradi. Boshqa serverlardan so‘rash kerak emas.' } },
      ],
      end: { t: 'Birinchi marta uzoq, keyin deyarli bepul', d: 'Saqlangan javob bo‘lmasa, qidiruv 20–100 ms oladi, bo‘lsa — 0–10 ms. Sahifada shrift, analitika, rasmlar har xil domendan kelsa, har biri uchun alohida qidiriladi va sahifa sekinlashadi.' },
    },
    {
      id: 'warm', label: 'Keshda bor',
      steps: [
        { t: 'Resolver keshida', d: 'Kimdir 2 daqiqa oldin shu saytni ochgan, javob resolver’da saqlanib turibdi. Yana 180 soniya yaroqli.', set: { r: { 'app.uz': '203.0.113.10 · 180 s qoldi' } }, m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms' }, { f: 'r', t: 'b', k: 'a', l: '203.0.113.10', at: '9 ms', i: 'TTL 180 (kamayib boradi)', set: { b: { IP: '203.0.113.10' } } }] },
        { t: 'Ikkinchi so‘rov', d: 'Endi javob brauzeringizda ham bor. Shu saytga keyingi so‘rovlar DNS uchun umuman vaqt sarflamaydi.', hl: ['b'], m: [{ f: 'b', t: 'b', k: 'a', l: 'o‘z keshidan', at: '10 ms', i: 'tarmoqqa chiqilmadi' }] },
      ],
      end: { t: 'Javob bir necha joyda saqlanadi', d: 'Brauzer, operatsion tizim, router va resolver — har biri o‘zida saqlaydi. Yaqinrog‘ida topilsa, uzoqdagisidan so‘ralmaydi.' },
    },
    {
      id: 'move', label: 'Server ko‘chdi', bad: true,
      steps: [
        { t: 'Yangi server', d: 'Saytni yangi serverga ko‘chirdingiz va DNS’da manzilni `198.51.100.7` ga o‘zgartirdingiz. Eski yozuvda TTL bir soat edi.', set: { auth: { 'app.uz': '198.51.100.7' }, r: { 'app.uz': '203.0.113.10 · 50 daq qoldi' } }, hl: ['auth', 'r'] },
        { t: 'Foydalanuvchi eski serverga boradi', d: 'Foydalanuvchi esa hali eski serverga boryapti. Resolver eski manzilni saqlab turibdi va bir soat tugamaguncha qayta so‘ramaydi. “O‘zgartirdim, lekin ishlamayapti” degan holat shu.', m: [{ f: 'b', t: 'r', k: 'q', l: 'app.uz?', at: '0 ms' }, { f: 'r', t: 'b', k: 'old', l: '203.0.113.10 (eski)', at: '9 ms', set: { b: { IP: 'eski server' } } }], mark: { b: 'bad' } },
        { t: '50 daqiqadan keyin', d: '50 daqiqadan keyin muddat tugadi. Resolver qaytadan so‘radi va yangi manzilni oldi.', mark: { b: null }, set: { r: { 'app.uz': null } }, m: [{ f: 'r', t: 'auth', k: 'q', l: 'app.uz?', at: '+50 daq' }, { f: 'auth', t: 'r', k: 'a', l: '198.51.100.7', set: { r: { 'app.uz': '198.51.100.7' } } }, { f: 'r', t: 'b', k: 'a', l: '198.51.100.7', set: { b: { IP: 'yangi server ✓' } } }] },
      ],
      end: { t: 'Ko‘chirishdan oldin TTL’ni kamaytiring', d: 'Bir-ikki kun oldin TTL’ni 3600 dan 60 soniyaga tushiring, keyin manzilni o‘zgartiring. Eski serverni bir muddat o‘chirmay turing. Hammasi joyida bo‘lgach, TTL’ni qaytarib oshiring.' },
    },
  ],
}
