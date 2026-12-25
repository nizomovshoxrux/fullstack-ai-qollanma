// TCP: ulanish, yo‘qolgan paket, yopiq port va UDP bilan farqi
const seg = (n, seq, note) => [[`Seq=${seq}  Len=1460  Ack=5001`, note || 'Seq — bo‘lakning birinchi bayti tartib raqami'], ['Flags: PSH, ACK', 'Ma’lumot bor, avvalgilarni ham tasdiqlayman']]
export default {
  title: 'TCP: ma’lumot yetib borishi qanday kafolatlanadi',
  intro: 'Internetda ma’lumot kichik bo‘laklar — **paketlar** bo‘lib yuriladi. Yo‘lda paket yo‘qolishi, ikki marta kelishi yoki tartibi almashishi mumkin.\n**TCP nima:** ikki kompyuter orasida ishonchli ulanish o‘rnatadigan qoidalar to‘plami. U har bo‘lakka raqam beradi, “oldim” degan javobni kutadi va yo‘qolganini qayta yuboradi.\n**Misolda:** brauzer va server gaplashyapti, paket bir tomonga 20 ms da yetadi.',
  facts: [['Ulanish', '3 xabar — bitta borib-kelish (1 RTT)'], ['Bo‘lak hajmi', 'odatda 1460 bayt'], ['Kim ishlatadi', 'HTTP/1.1, HTTP/2, PostgreSQL, SSH']],
  watch: ['Haqiqiy ma’lumot nechanchi xabarda ketadi?', 'Yo‘qolgan bo‘lak haqida server qanday biladi?', '“Refused” va “timeout” xatolari nimani bildiradi?'],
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
        { t: 'SYN: “Gaplashsak bo‘ladimi?”', d: 'Brauzer serverga **SYN** (synchronize) degan birinchi xabarni yuboradi: “ulanmoqchiman, mening bo‘laklarim 1000 dan raqamlanadi”.\n**Foydali ma’lumot hali yo‘q:** bu faqat tanishuv.', m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'SYN seq=1000', at: '0 ms', p: [['Flags: SYN', 'Ulanish boshlash so‘rovi'], ['Seq=1000', 'Mijozning boshlang‘ich raqami — har safar tasodifiy, taxmin qilib bo‘lmasin'], ['MSS=1460', 'Bitta bo‘lakka sig‘adigan hajmim'], ['Window=64240', 'Tasdiqsiz shuncha bayt qabul qila olaman']], set: { c: { holat: 'SYN-SENT' } } }] },
        { t: 'SYN-ACK: “Bo‘ladi, men ham tayyorman”', d: 'Server ikki narsani birga aytadi. **ACK:** “xabaringni oldim, endi 1001-raqamlisini kutyapman”. **SYN:** “mening raqamlarim esa 5000 dan boshlanadi”.', m: [{ f: 's', t: 'c', via: ['n'], k: 'hs', l: 'SYN-ACK', at: '40 ms', i: 'seq=5000, ack=1001', set: { s: { holat: 'SYN-RCVD' }, c: { holat: 'ESTABLISHED' } } }],
          ask: { q: 'Nega ikki xabar yetmaydi, uchinchisi ham kerak?', o: ['Shifrlash kalitini yuborish uchun', 'Server ham o‘z javobi yetib borganini bilishi uchun', 'Port raqamini kelishish uchun'], a: 1, w: 'Server javob berdi, lekin javobi yetib borganini hali bilmaydi. Uchinchi xabar kelgach, ikkala tomon ham bir-birini eshitayotganiga ishonch hosil qiladi.' } },
        { t: 'ACK va birinchi so‘rov', d: 'Brauzer “sizning xabaringizni ham oldim” deydi va **shu bilan birga** so‘rovni ham yuboradi.\n**Narxi:** so‘rov ketishidan oldin bitta borib-kelish sarflandi — bu misolda 40 ms. Shu uch xabar **qo‘l siqish** (handshake) deyiladi.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 5001', at: '40 ms', set: { s: { holat: 'ESTABLISHED' } } }, { f: 'c', t: 's', via: ['n'], k: 'data', l: 'seq=1001, 517 B', at: '41 ms', i: 'TLS yoki HTTP so‘rovi', set: { s: { 'oldim': '1517 gacha' } } }] },
        { t: 'Javob bo‘laklarda', d: 'Javob katta, shuning uchun server uni 1460 baytli bo‘laklarga bo‘lib yuboradi.\n**Slow start:** server tarmoq qancha ko‘tarishini bilmaydi. Boshida 10 ta bo‘lak yuboradi, tasdiq kelgan sari miqdorni ikki baravar oshiradi.', m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=5001', at: '61 ms', sz: '1460 B', p: seg(1, 5001) }, { f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=6461', at: '61 ms', sz: '1460 B' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: 'seq=7921', at: '61 ms', sz: '1460 B', set: { c: { 'oldim': '9380 gacha' } } }] },
        { t: 'Bitta tasdiq hammasiga', d: 'Brauzer har bo‘lakka alohida javob bermaydi. `ack=9381` — “9380-baytgacha hammasi yetib keldi” degani.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 9381', at: '81 ms' }] },
        { t: 'FIN: xayrlashish', d: 'Ish tugadi. Har tomon “boshqa yuboradiganim yo‘q” deb **FIN** yuboradi va ulanish yopiladi.\n**TIME_WAIT:** avval yopgan tomon yana biroz kutib turadi, kechikib kelgan eski paket yangi ulanishga aralashmasin.', m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'FIN', at: '5 s' }, { f: 's', t: 'c', via: ['n'], k: 'hs', l: 'FIN, ACK', at: '5.04 s', set: { c: { holat: 'TIME_WAIT' }, s: { holat: 'CLOSED' } } }] },
      ],
      end: { t: 'Har yangi ulanish vaqt oladi', d: 'Paketning borib-kelish vaqti **RTT** deyiladi. Toshkent bilan Frankfurt orasida u taxminan 90 ms, ya’ni har yangi ulanish shuncha kechikish qo‘shadi. Shuning uchun dasturlar ulanishni yopmay, **qayta ishlatadi**.', kv: [['TCP qo‘l siqish', '40 ms'], ['Foydali ma’lumot', '41 ms dan boshlab']] },
    },
    {
      id: 'loss', label: 'Paket yo‘qoldi', bad: true,
      steps: [
        { t: 'Beshta bo‘lak yo‘lga chiqdi', d: 'Ulanish ochiq. Server javobni 5 bo‘lakda yubordi, lekin ikkinchisi yo‘lda yo‘qoldi: oradagi router ulgurmay, uni tashlab yubordi.', set: { c: { holat: 'ESTABLISHED' }, s: { holat: 'ESTABLISHED' } }, m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: '1-bo‘lak', at: '0 ms', set: { c: { bufer: '1' } } }, { f: 's', t: 'n', k: 'lost', l: '2-bo‘lak ✗', at: '0 ms', i: 'Router tashlab yubordi, hech kimga aytmaydi', mark: { n: 'bad' } }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '3-bo‘lak', at: '0 ms', mark: { n: null }, set: { c: { bufer: '1 _ 3' } } }] },
        { t: 'Takror tasdiqlar', d: '3, 4 va 5-bo‘laklar yetib keldi. Brauzer har safar bir xil javob beradi: “men hali ham **2-bo‘lakni** kutyapman”.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (1)', at: '20 ms' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '4-bo‘lak', at: '21 ms' }, { f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (2)', at: '41 ms' }, { f: 's', t: 'c', via: ['n'], k: 'data', l: '5-bo‘lak', at: '42 ms', set: { c: { bufer: '1 _ 3 4 5' } } }, { f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 2 (3)', at: '62 ms', set: { s: { 'takror ACK': '3 ta' } } }],
          ask: { q: '3, 4 va 5-bo‘laklar kelib bo‘lgan. Dastur ularni hozir o‘qiy oladimi?', o: ['Ha, darhol', 'Yo‘q, 2-si kelguncha kutadi', 'Faqat oxirgisini'], a: 1, w: 'TCP ma’lumotni **qat’iy tartibda** beradi. 2-bo‘lak kelmaguncha qolganlari kutib turadi. Bu holat head-of-line blocking deyiladi. HTTP/3 shu muammoni hal qilish uchun UDP’ga o‘tgan.' } },
        { t: 'Tez qayta yuborish', d: 'Uch marta bir xil javob kelgani — server uchun “2-bo‘lak yo‘qolgan” degan belgi. U kutib o‘tirmay, 2-bo‘lakni qayta yuboradi.\n**Tezlikni ham pasaytiradi:** bo‘lak yo‘qolgani tarmoq band ekanini bildirishi mumkin.', m: [{ f: 's', t: 'c', via: ['n'], k: 'data', l: '2-bo‘lak (qayta)', at: '82 ms', set: { c: { bufer: '1 2 3 4 5 ✓' }, s: { tezlik: '÷ 2', 'takror ACK': null } } }] },
        { t: 'Hammasi birdan ochildi', d: '2-bo‘lak keldi. Endi dastur beshala bo‘lakni birdan oladi. Hamma kutish — taxminan bitta borib-kelish vaqti.', m: [{ f: 'c', t: 's', via: ['n'], k: 'ack', l: 'ACK 6', at: '122 ms' }], mark: { c: 'ok' } },
      ],
      end: { t: 'Ma’lumot yo‘qolmadi, lekin kechikdi', d: 'Mobil internetda paketlarning 1–2 % i yo‘qolishi odatiy. Shuning uchun sahifani yengil va so‘rovlar sonini kam qilish “tez internet” bo‘lganda ham foyda beradi.' },
    },
    {
      id: 'closed', label: 'Refused yoki timeout', bad: true,
      steps: [
        { t: 'Port yopiq: darhol rad', d: 'Server yoqilgan, lekin 5432-portda hech qanday dastur ishlamayapti. Serverning operatsion tizimi **darhol** rad javobini qaytaradi.\n**Dasturda ko‘rinishi:** `ECONNREFUSED` xatosi, bir zumda chiqadi.', set: { s: { ':5432': 'hech kim yo‘q' } }, m: [{ f: 'c', t: 's', via: ['n'], k: 'hs', l: 'SYN → :5432', at: '0 ms' }, { f: 's', t: 'c', via: ['n'], k: 'rst', l: 'RST', at: '40 ms', i: 'Bu portda dastur yo‘q', set: { c: { xato: 'ECONNREFUSED' } }, mark: { c: 'bad' } }] },
        { t: 'Endi firewall', d: 'Boshqa holat: portni **firewall** himoya qiladi — ruxsat berilmagan ulanishlarni to‘sadigan dastur. U paketni javobsiz tashlab yuboradi, brauzer hech qanday javob olmaydi.', mark: { c: null }, set: { c: { xato: null }, s: { ':5432': 'firewall: DROP' } }, m: [{ f: 'c', t: 'n', k: 'lost', l: 'SYN ✗', at: '0 s', i: 'Firewall tashladi, javob yo‘q' }] },
        { t: 'Qayta va qayta', d: 'Brauzer “paket yo‘lda yo‘qolgandir” deb o‘ylaydi va 1, 3, 7, 15 soniyadan keyin qayta-qayta urinadi. Oxirida `ETIMEDOUT` xatosi chiqadi.', m: [{ f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (2)', at: '1 s' }, { f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (3)', at: '3 s' }, { f: 'c', t: 'n', k: 'lost', l: 'SYN ✗ (4)', at: '7 s', set: { c: { xato: 'ETIMEDOUT' } }, mark: { c: 'bad' } }],
          ask: { q: 'Ilova bazaga ulanmayapti va xato **bir zumda** chiqyapti: `ECONNREFUSED`. Nimani tekshirasiz?', o: ['Firewall qoidalarini', 'Baza ishlayaptimi va port to‘g‘rimi', 'DNS yozuvini'], a: 1, w: 'Rad javobi darhol keldi — demak, paket serverga yetib borgan, faqat u yerda baza kutib turmagan. Baza ishlamayapti, boshqa portda yoki faqat `127.0.0.1` ni tinglayapti. Firewall to‘sganida uzoq kutib, `ETIMEDOUT` olardingiz.' } },
      ],
      end: { t: 'Xato tezligi sababni ko‘rsatadi', d: 'Xato darhol chiqdimi — server bor, dastur yo‘q. Uzoq kutib chiqdimi — paket yo‘lda to‘silgan yoki manzil noto‘g‘ri.', kv: [['ECONNREFUSED', 'server bor, dastur yo‘q'], ['ETIMEDOUT', 'paket yo‘qolyapti: firewall, noto‘g‘ri IP']] },
    },
    {
      id: 'udp', label: 'UDP: kelishuvsiz',
      steps: [
        { t: 'Ulanish yo‘q', d: '**UDP** — ulanish ochmaydigan, oddiy usul. Tanishuv ham, raqam ham, “oldim” degan javob ham yo‘q. Birinchi paketdayoq ma’lumot ketadi.', m: [{ f: 'c', t: 's', via: ['n'], k: 'udp', l: '1-kadr', at: '0 ms', p: [['Source port: 52431', ''], ['Destination port: 443', ''], ['Length, Checksum', 'Shu bilan sarlavha tugadi — bor-yo‘g‘i 8 bayt']], set: { s: { kadrlar: '1' } } }] },
        { t: 'Bittasi yo‘qoldi', d: 'Bitta paket yo‘qoldi va buni hech kim sezmadi, qayta ham yuborilmaydi.\n**Bu ba’zan yaxshi:** video qo‘ng‘iroqda yarim soniya oldingi kadr endi kerak emas, uni kutish suhbatni to‘xtatib qo‘yardi.', m: [{ f: 'c', t: 'n', k: 'lost', l: '2-kadr ✗', at: '20 ms' }, { f: 'c', t: 's', via: ['n'], k: 'udp', l: '3-kadr', at: '40 ms', set: { s: { kadrlar: '1 _ 3' } } }] },
        { t: 'Ustiga nima qursangiz — shu', d: 'Ishonchlilik kerak bo‘lsa, dastur uni o‘zi qo‘shadi. **QUIC** (HTTP/3 shuning ustida ishlaydi) UDP bilan yuboradi, lekin tasdiq, qayta yuborish va shifrlashni o‘zi bajaradi.', m: [{ f: 'c', t: 's', via: ['n'], k: 'udp', l: 'QUIC paketi', at: '60 ms', i: 'UDP ichida: shifrlangan, raqamlangan, oqimlarga ajratilgan' }] },
      ],
      end: { t: 'Qaysi birini qachon', d: 'Hamma bayt yetib borishi shart bo‘lsa — TCP: sayt, baza, fayl. Tezlik muhimroq bo‘lsa — UDP: video qo‘ng‘iroq, onlayn o‘yin, DNS.' },
    },
  ],
}
