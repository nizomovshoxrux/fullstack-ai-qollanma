// To‘rt qatlam: har biri o‘z qobig‘ini qo‘shadi
const layers = [
  { id: 'app', l: 'Ilova · HTTP, DNS', s: 'GET /tasks', c: 'blue', m: 'browser', d: 'Nima deymiz? So‘rov matni, header’lar, JSON.' },
  { id: 'tr', l: 'Transport · TCP, UDP', s: 'port 52431 → 443', c: 'teal', m: 'pipe', d: 'Qaysi dasturga va to‘liq yetdimi? Portlar, tartib raqami, qayta yuborish.' },
  { id: 'ip', l: 'Internet · IP', s: '192.168.1.23 → 203.0.113.10', c: 'violet', m: 'globe', d: 'Qaysi kompyuterga? Manzillar va yo‘l tanlash.' },
  { id: 'eth', l: 'Kanal · Wi-Fi, Ethernet', s: 'MAC manzillar', c: 'amber', m: 'router', d: 'Eng yaqin qurilmaga qanday yetkazamiz? Signal, kabel, MAC.' },
]
export default {
  kind: 'stack', title: 'So‘rov qatlamlardan qanday o‘tadi', layers,
  intro: 'Murakkab ish bo‘lib olingan: har qatlam **bitta savolga** javob beradi va pastdagisining tafsilotini bilmaydi.',
  variants: [
    { id: 'down', label: 'Yuborish', steps: [
      { t: 'Ilova: nima deymiz', on: 'app', d: 'Brauzer matn yozdi: `GET /tasks HTTP/1.1`. U bu matn kabel orqali ketadimi yoki Wi-Fi’danmi — bilmaydi.', go: [['top', 'app', 'blue', 'HTTP']], s2: { app: 'GET /tasks' } },
      { t: 'Transport: port va tartib', on: 'tr', d: 'TCP matnni bo‘laklarga bo‘ladi, har biriga raqam va **portlar**ni yozadi. Yo‘qolsa — o‘zi qayta yuboradi.', go: [['app', 'tr', 'teal', 'TCP [ HTTP ]']] },
      { t: 'Internet: manzil', on: 'ip', d: 'IP ustiga **manzillar**ni yozadi. Router’lar faqat shu qobiqni o‘qiydi, ichidagisini emas.', go: [['tr', 'ip', 'violet', 'IP [ TCP [ HTTP ] ]']] },
      { t: 'Kanal: eng yaqin qo‘shni', on: 'eth', d: 'Paket avval router’ga yetishi kerak: MAC manzil qo‘shiladi va signalga aylanadi. Bu qobiq **har router’da** almashadi.', go: [['ip', 'eth', 'amber', 'Wi-Fi [ IP [ TCP […] ] ]'], ['eth', 'wire', 'amber', '101101…']] },
    ], end: { t: 'Konvert ichida konvert', d: 'Har qatlam o‘z yozuvini tashqariga qo‘shadi, ichkarisini ochmaydi. Server tomonda qobiqlar teskari tartibda yechiladi.' } },
    { id: 'diag', label: 'Tashxis', steps: [
      { t: '1. Tarmoq bormi', on: 'eth', d: '`ip a` yoki Wi-Fi belgisi. Manzil olinmagan bo‘lsa, yuqorini tekshirish befoyda.', x: { eth: 'ok' } },
      { t: '2. Manzilgacha yo‘l bormi', on: 'ip', d: '`dig app.uz +short` — nom manzilga aylanyaptimi, `ping` — yetib boradimi (ba’zi serverlar ping’ni yopadi).', x: { ip: 'ok' } },
      { t: '3. Port ochiqmi', on: 'tr', d: '`nc -vz app.uz 443`. “refused” — jarayon yo‘q, “timeout” — yo‘lda firewall.', x: { tr: 'bad' } },
      { t: '4. Ilova nima deydi', on: 'app', d: '`curl -v`: status va javob. Shu yergacha yetgan bo‘lsa, tarmoq aybdor emas.', x: { app: 'off' }, ask: { q: '`dig` manzilni topdi, `nc -vz` esa timeout berdi. Muammo qayerda?', o: ['DNS’da', 'Firewall yoki yopiq port', 'Ilova kodida'], a: 1, w: 'Nom topildi, lekin transport qatlamida javob yo‘q. Kodga qarash hali erta.' } },
    ], end: { t: 'Pastdan yuqoriga', d: 'Har qadam bitta qatlamni oqlaydi. Tartibsiz tekshirish esa soatlab vaqt oladi.' } },
  ],
}
