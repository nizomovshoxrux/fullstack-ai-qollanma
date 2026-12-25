// To‘rt qatlam: har biri o‘z qobig‘ini qo‘shadi
const layers = [
  { id: 'app', l: 'Ilova · HTTP, DNS', s: 'GET /tasks', c: 'blue', m: 'browser', d: 'Dastur nima demoqchi: so‘rov matni, sarlavhalar, JSON.' },
  { id: 'tr', l: 'Transport · TCP, UDP', s: 'port 52431 → 443', c: 'teal', m: 'pipe', d: 'Ma’lumot qaysi dasturga borishi (port raqami) va hammasi yetib kelganini tekshirish.' },
  { id: 'ip', l: 'Internet · IP', s: '192.168.1.23 → 203.0.113.10', c: 'violet', m: 'globe', d: 'Qaysi kompyuterga borishi: jo‘natuvchi va qabul qiluvchining IP manzili, yo‘l tanlash.' },
  { id: 'eth', l: 'Kanal · Wi-Fi, Ethernet', s: 'MAC manzillar', c: 'amber', m: 'router', d: 'Eng yaqin qurilmaga (router) yetkazish: Wi-Fi signali yoki kabel, qurilmaning MAC manzili.' },
]
export default {
  kind: 'stack', title: 'So‘rov tarmoqdan qanday o‘tadi: to‘rt qatlam', layers,
  intro: 'Tarmoqdagi ish to‘rt qatlamga bo‘lingan, har biri **bitta savolga** javob beradi: nima deymiz, qaysi dasturga, qaysi kompyuterga, qanday simdan yoki to‘lqindan.\n**O‘xshatish:** xatni konvertga solasiz, uni pochta qutisiga, qutini mashinaga. Har qatlam oldingisining ustiga o‘z “konvertini” kiydiradi.',
  variants: [
    { id: 'down', label: 'Yuborish', steps: [
      { t: 'Ilova: nima deymiz', on: 'app', d: 'Brauzer so‘rov matnini yozdi: `GET /tasks HTTP/1.1`. Bu matn Wi-Fi’dan ketadimi yoki kabeldanmi — bu qatlam bilmaydi va bilishi shart emas.', go: [['top', 'app', 'blue', 'HTTP']], s2: { app: 'GET /tasks' } },
      { t: 'Transport: port va tartib', on: 'tr', d: 'TCP matnni bo‘laklarga ajratadi, har biriga tartib raqami va **port** raqamini yozadi. Port — server kompyuteridagi qaysi dastur olishi kerakligi, 443 — HTTPS.\n**Yo‘qolsa**, bo‘lakni shu qatlam qayta yuboradi.', go: [['app', 'tr', 'teal', 'TCP [ HTTP ]']] },
      { t: 'Internet: manzil', on: 'ip', d: 'IP bo‘lakning ustiga kimdan va kimga degan **manzillarni** yozadi. Yo‘ldagi routerlar faqat shu yozuvni o‘qib, qayoqqa uzatishni hal qiladi. Ichida nima borligini ko‘rishmaydi.', go: [['tr', 'ip', 'violet', 'IP [ TCP [ HTTP ] ]']] },
      { t: 'Kanal: eng yaqin qo‘shni', on: 'eth', d: 'Paket avval uydagi routerga yetishi kerak. Shu yaqin masofa uchun qurilmaning **MAC manzili** qo‘shiladi va hammasi radio signalga aylanadi. Bu qobiq har routerda almashadi, ichidagilari o‘zgarmaydi.', go: [['ip', 'eth', 'amber', 'Wi-Fi [ IP [ TCP […] ] ]'], ['eth', 'wire', 'amber', '101101…']] },
    ], end: { t: 'Serverda teskari tartibda ochiladi', d: 'Har qatlam o‘z yozuvini tashqaridan qo‘shadi va ichidagisiga tegmaydi. Server esa qobiqlarni birma-bir yechib, oxirida brauzer yozgan matnni oladi.' } },
    { id: 'diag', label: 'Tashxis', steps: [
      { t: '1. Tarmoq bormi', on: 'eth', d: 'Kompyuter tarmoqqa ulanganmi? `ip a` buyrug‘i yoki Wi-Fi belgisini ko‘ring. IP manzil olinmagan bo‘lsa, keyingi qadamlarni tekshirishdan foyda yo‘q.', x: { eth: 'ok' } },
      { t: '2. Manzilgacha yo‘l bormi', on: 'ip', d: 'Nom manzilga aylanyaptimi? `dig app.uz +short` IP manzil qaytarishi kerak. `ping app.uz` esa kompyuterga yetib borishini tekshiradi (ba’zi serverlar ping’ga javob bermaydi, bu xato emas).', x: { ip: 'ok' } },
      { t: '3. Port ochiqmi', on: 'tr', d: 'Kerakli port ochiqmi? `nc -vz app.uz 443`. “Refused” — kompyuter bor, dastur ishlamayapti. “Timeout” — yo‘lda firewall to‘syapti.', x: { tr: 'bad' } },
      { t: '4. Ilova nima deydi', on: 'app', d: 'Dastur nima deb javob beryapti? `curl -v` javob kodi va matnini ko‘rsatadi. Shu yergacha hammasi ishlagan bo‘lsa, muammo tarmoqda emas, dasturning o‘zida.', x: { app: 'off' }, ask: { q: '`dig` manzilni topdi, `nc -vz` esa timeout berdi. Muammo qayerda?', o: ['DNS’da', 'Firewall yoki yopiq port', 'Ilova kodida'], a: 1, w: 'Nom topildi, ya’ni DNS joyida. Lekin portdan javob kelmadi: paketni firewall to‘syapti. Kodga qarash hali erta.' } },
    ], end: { t: 'Pastdan yuqoriga qarab tekshiring', d: 'Har qadam bitta qatlamning joyida ekanini isbotlaydi va qidiradigan joy torayib boradi. Tartibsiz tekshirsangiz, sababni topish ancha uzoq cho‘ziladi.' } },
  ],
}
