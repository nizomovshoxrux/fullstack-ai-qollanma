// TCP: ulanish, yo‘qolgan paket, yopiq port va UDP bilan farqi
const seg = (n, seq, note) => [[`Seq=${seq}  Len=1460  Ack=5001`, note || 'Seq — bo‘lakning birinchi bayti tartib raqami'], ['Flags: PSH, ACK', 'Ma’lumot bor, avvalgilarni ham tasdiqlayman']]
export default {
  title: 'TCP: ishonchli ulanish qanday quriladi',
  intro: 'Internet paketlarni **yo‘qotishi, ikkilantirishi va aralashtirib yuborishi** mumkin. TCP shuning ustiga ishonchli quvur quradi: har baytning tartib raqami bor, yetib kelgani tasdiqlanadi, yo‘qolgani qayta yuboriladi.',
  facts: [['Ulanish', '3 xabar — bitta borib-kelish (1 RTT)'], ['Bo‘lak hajmi', 'odatda 1460 bayt'], ['Kim ishlatadi', 'HTTP/1.1, HTTP/2, PostgreSQL, SSH']],
  watch: ['Birinchi foydali bayt qachon ketadi?', 'Yo‘qolgan bo‘lakni server qanday bildiradi?', '“Refused” va “timeout” nimasi bilan farq qiladi?'],
  nodes: {
    c: { label: 'Brauzer', sub: '192.168.1.23 : 52431', icon: 'browser', x: 13, y: 50, mx: 17, my: 12, c: 'blue' },
    n: { label: 'Internet', sub: 'routerlar, 20 ms', icon: 'globe', x: 50, y: 50, mx: 50, my: 46, c: 'gray' },
    s: { label: 'Server', sub: '203.0.113.10 : 443', icon: 'server', x: 87, y: 50, mx: 83, my: 82, c: 'teal' },
  },
  kinds: { hs: ['Ulanish (SYN/ACK)', 'violet'], data: ['Ma’lumot', 'blue'], ack: ['Tasdiq (ACK)', 'green'], lost: ['Yo‘qoldi', 'coral'], rst: ['Rad etish (RST)', 'coral'], udp: ['UDP datagramma', 'amber'] },
  variants: [
    {
      id: 'ok', label: 'Oddiy ulanish',
      steps: [
        { t: 'SYN: “Gaplashsak bo‘ladimi?”', d: 'Mijoz tasodifiy boshlang‘ich raqam tanlaydi va yuboradi. Hali birorta foydali bayt yo‘q.', m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'SYN seq=1000', at: '0 ms', p: [['Flags: SYN', 'Ulanish boshlash so‘rovi'], ['Seq=1000', 'Mijozning boshlang‘ich raqami — har safar tasodifiy, taxmin qilib bo‘lmasin'], ['MSS=1460', 'Bitta bo‘lakka sig‘adigan hajmim'], ['Window=64240', 'Tasdiqsiz shuncha bayt qabul qila olaman']], set: { c: { holat: 'SYN-SENT' } } }] },
        { t: 'SYN-ACK: “Bo‘ladi, men ham tayyorman”', d: 'Server o‘z raqamini beradi va mijoznikini tasdiqlaydi: `ack=1001` — “1000 gacha oldim, 1001 ni kutyapman”.', m: [{ f: 's', t: 'c', via: ['n'], k: 'hs', l: 'SYN-ACK', at: '40 ms', i: 'seq=5000, ack=1001', set: { s: { holat: 'SYN-RCVD' }, c: { holat: 'ESTABLISHED' } } }],
          ask: { q: 'Nega ikki xabar yetmaydi, uchinchisi kerak?', o: ['Shifrlash kalitini yuborish uchun', 'Server ham o‘z javobi yetib borganini bilishi uchun', 'Port raqamini kelishish uchun'], a: 1, w: 'Uchinchi ACK’siz server mijoz uni eshityaptimi — bilmaydi. Soxta manzildan kelgan SYN’lar aynan shu yerda fosh bo‘ladi: ularga uchinchi xabar kelmaydi.' } },
        { t: 'ACK va birinchi so‘rov', d: 'Uchinchi xabar bilan **birga** ma’lumot ketadi. Demak TCP’ning narxi — aynan bitta borib-kelish: 40 ms.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 5001', at: '40 ms', set: { s: { holat: 'ESTABLISHED' } } }, { f: 'c', t: 's', via: ['n'], k: 'data', l: 'seq=1001, 517 B', at: '41 ms', i: 'TLS yoki HTTP so‘rovi', set: { s: { 'oldim': '1517 gacha' } } }] },
        { t: 'Javob bo‘laklarda', d: 'Server javobni 1460 baytli bo‘laklarga bo‘ladi. Boshida ehtiyot bo‘lib 10 ta yuboradi (**slow start**), har tasdiqdan keyin ikki baravar ko‘paytiradi.', m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=5001', at: '61 ms', sz: '1460 B', p: seg(1, 5001) }, { f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=6461', at: '61 ms', sz: '1460 B' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=7921', at: '61 ms', sz: '1460 B', set: { c: { 'oldim': '9380 gacha' } } }] },
        { t: 'Bitta tasdiq hammasiga', d: 'Har bo‘lakka alohida javob shart emas: `ack=9381` “shungacha hammasi yetib keldi” degani.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 9381', at: '81 ms' }] },
        { t: 'FIN: xayrlashish', d: 'Har tomon o‘z yo‘nalishini alohida yopadi. Avval yopgan tomon bir necha o‘n soniya `TIME_WAIT` holatida turadi — kechikkan paketlar yangi ulanishga aralashmasin.', m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'FIN', at: '5 s' }, { f: 's', t: 'c', via: ['n'], k: 'hs', l: 'FIN, ACK', at: '5.04 s', set: { c: { holat: 'TIME_WAIT' }, s: { holat: 'CLOSED' } } }] },
      ],
      end: { t: 'Har yangi ulanish — kamida bitta RTT', d: 'Server uzoqda bo‘lsa (Toshkent — Frankfurt ~90 ms), shu to‘lov seziladi. Shuning uchun ulanishlar **qayta ishlatiladi**: HTTP keep-alive, baza uchun connection pool.', kv: [['TCP qo‘l siqish', '40 ms'], ['Foydali ma’lumot', '41 ms dan boshlab']] },
    },
    {
      id: 'loss', label: 'Paket yo‘qoldi', bad: true,
      steps: [
        { t: 'Beshta bo‘lak yo‘lga chiqdi', d: 'Ulanish bor. Server javobni 5 bo‘lakda yuboradi, ikkinchisi yo‘lda yo‘qoladi: routerning navbati to‘lgan.', set: { c: { holat: 'ESTABLISHED' }, s: { holat: 'ESTABLISHED' } }, m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: '1-bo‘lak', at: '0 ms', set: { c: { bufer: '1' } } }, { f: 's', t: 'n', k: 'lost', l: '2-bo‘lak ✗', at: '0 ms', i: 'Router tashlab yubordi, hech kimga aytmaydi', mark: { n: 'bad' } }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '3-bo‘lak', at: '0 ms', mark: { n: null }, set: { c: { bufer: '1 _ 3' } } }] },
        { t: 'Takror tasdiqlar', d: '3, 4 va 5-bo‘laklar keldi, lekin mijoz har safar bir xil javob beradi: “**hali ham 2-ni kutyapman**”. Ilova 3–5 ni ko‘rmaydi: ular buferda navbat kutadi.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (1)', at: '20 ms' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '4-bo‘lak', at: '21 ms' }, { f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (2)', at: '41 ms' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '5-bo‘lak', at: '42 ms', set: { c: { bufer: '1 _ 3 4 5' } } }, { f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (3)', at: '62 ms', set: { s: { 'takror ACK': '3 ta' } } }],
          ask: { q: '3, 4 va 5-bo‘laklar allaqachon yetib kelgan. Ilova ularni o‘qiy oladimi?', o: ['Ha, darhol', 'Yo‘q, 2-si kelguncha kutadi', 'Faqat oxirgisini'], a: 1, w: 'TCP baytlarni **qat’iy tartibda** beradi. Bitta yo‘qolgan bo‘lak qolganlarini ham ushlab turadi — bu “head-of-line blocking”. HTTP/3 aynan shu muammo uchun UDP’ga o‘tgan.' } },
        { t: 'Tez qayta yuborish', d: 'Uchta takror ACK — server uchun aniq belgi. Taymer tugashini kutmasdan 2-bo‘lakni qayta yuboradi va tezligini ikki baravar kamaytiradi: “tarmoq tiqilib qolgan ko‘rinadi”.', m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: '2-bo‘lak (qayta)', at: '82 ms', set: { c: { bufer: '1 2 3 4 5 ✓' }, s: { tezlik: '÷ 2', 'takror ACK': null } } }] },
        { t: 'Hammasi birdan ochildi', d: 'Endi ilova beshala bo‘lakni bir zumda oladi. Kechikish — taxminan bitta RTT.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 6', at: '122 ms' }], mark: { c: 'ok' } },
      ],
      end: { t: 'Yo‘qotish = kechikish + sekinlashish', d: 'Ma’lumot buzilmadi, lekin foydalanuvchi kutdi. Mobil tarmoqda 1–2 % yo‘qotish odatiy: shuning uchun sahifa hajmi va so‘rovlar soni “tez internet”da ham muhim.' },
    },
    {
      id: 'closed', label: 'Refused yoki timeout', bad: true,
      steps: [
        { t: 'Port yopiq: darhol rad', d: 'Server yoniq, lekin 5432-portda hech qanday dastur tinglamayapti. Operatsion tizim **darhol** RST qaytaradi. Dasturda bu — `ECONNREFUSED`.', set: { s: { ':5432': 'hech kim yo‘q' } }, m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'SYN → :5432', at: '0 ms' }, { f: 's', t: 'c', via: ['n'], k: 'rst', l: 'RST', at: '40 ms', i: 'Bu portda dastur yo‘q', set: { c: { xato: 'ECONNREFUSED' } }, mark: { c: 'bad' } }] },
        { t: 'Endi firewall', d: 'Boshqa holat: port himoyalangan va paketlar **jimgina tashlanadi**. Mijoz hech narsa eshitmaydi.', mark: { c: null }, set: { c: { xato: null }, s: { ':5432': 'firewall: DROP' } }, m: [{ f: 'c', t: 'n', k: 'lost', l: 'SYN ✗', at: '0 s', i: 'Firewall tashladi, javob yo‘q' }] },
        { t: 'Qayta va qayta', d: 'Mijoz paket yo‘qolgan deb o‘ylaydi va kutish vaqtini ikki baravar oshirib, qayta yuboradi: 1 s, 3 s, 7 s, 15 s…', m: [{ f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (2)', at: '1 s' }, { f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (3)', at: '3 s' }, { f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (4)', at: '7 s', set: { c: { xato: 'ETIMEDOUT' } }, mark: { c: 'bad' } }],
          ask: { q: 'Ilova bazaga ulanmayapti va xato **bir zumda** chiqyapti: `ECONNREFUSED`. Nimani tekshirasiz?', o: ['Firewall qoidalarini', 'Baza ishlayaptimi va port to‘g‘rimi', 'DNS yozuvini'], a: 1, w: 'Darhol rad — demak paket serverga yetib borgan. Baza ishlamayapti, boshqa portda yoki faqat `127.0.0.1` ni tinglayapti. Firewall bo‘lsa, uzoq kutib `ETIMEDOUT` olardingiz.' } },
      ],
      end: { t: 'Ikki xato — ikki xil tashxis', d: 'Shu farqni bilish yarim soatlik qidiruvni bir daqiqaga tushiradi.', kv: [['ECONNREFUSED', 'server bor, dastur yo‘q'], ['ETIMEDOUT', 'paket yo‘qolyapti: firewall, noto‘g‘ri IP']] },
    },
    {
      id: 'udp', label: 'UDP: kelishuvsiz',
      steps: [
        { t: 'Ulanish yo‘q', d: 'UDP’da qo‘l siqish ham, tartib raqami ham, tasdiq ham yo‘q. Birinchi paketdayoq ma’lumot ketadi: 8 baytli sarlavha va foydali yuk.', m: [{ f: 'c', t: 's', via: ['n'], k: 'udp', l: '1-kadr', at: '0 ms', p: [['Source port: 52431', ''], ['Destination port: 443', ''], ['Length, Checksum', 'Shu bilan sarlavha tugadi — bor-yo‘g‘i 8 bayt']], set: { s: { kadrlar: '1' } } }] },
        { t: 'Bittasi yo‘qoldi', d: 'Hech kim sezmaydi va qayta yubormaydi. Videoqo‘ng‘iroqda bu **yaxshi**: yarim soniya oldingi kadr endi hech kimga kerak emas.', m: [{ f: 'c', t: 'n', k: 'lost', l: '2-kadr ✗', at: '20 ms' }, { f: 'c', t: 's', via: ['n'], k: 'udp', l: '3-kadr', at: '40 ms', set: { s: { kadrlar: '1 _ 3' } } }] },
        { t: 'Ustiga nima qursangiz — shu', d: 'Ishonchlilik kerak bo‘lsa, ilova o‘zi qo‘shadi. **QUIC** (HTTP/3 asosi) aynan shunday: UDP ustida, lekin tasdiq, qayta yuborish va shifrlash bilan — har oqim uchun alohida.', m: [{ f: 'c', t: 's', via: ['n'], k: 'udp', l: 'QUIC paketi', at: '60 ms', i: 'UDP ichida: shifrlangan, raqamlangan, oqimlarga ajratilgan' }] },
      ],
      end: { t: 'TCP — kafolat, UDP — erkinlik', d: 'DNS, videoqo‘ng‘iroq, o‘yinlar va HTTP/3 UDP’da. Fayl, baza, API — TCP’da (yoki QUIC’da).' },
    },
  ],
}
