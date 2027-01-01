---
num: 8
title: AI hujumidan himoya: tezlikka qarshi beshta ish
short: AI hujumidan himoya
en: Defending against agentic attacks, patch SLAs, egress control, honeytokens, automated containment
zone: coral
zonename: AI davri
roadmap: Istalgan paytda
time: 3–4 soat
versions: CISA BOD 26-04 · FBI PSA (2026-12-05)
lead: AI agentning kuchi — tezlik va sabr. Uni tezroq bo‘lish bilan emas, tezlik foyda bermaydigan sharoit bilan yengasiz: eshiklar yopiq, kalitlar qisqa muddatli, chiqish yo‘li cheklangan, tuzoqlar qo‘yilgan va birinchi javob odamsiz beriladi.
---

::: oddiy ai:evil / Tez hujum / soniyalar | darvoza / Yopiq eshik / tezlik foydasiz | quti / Tuzoq / teginsa, bilinadi | protsessor / Avto-javob / darhol uzadi
Tez yugurayotgan odamni quvib yetmaysiz. Lekin yo‘lga suv sepib, oldiga eshik qo‘yib, ostonaga qo‘ng‘iroq bog‘lasangiz, tezligi foyda bermaydi. AI hujumiga qarshi ham shunday: poyga emas, tayyorgarlik. Birinchi javobni esa odam uyg‘onguncha skript beradi.
- Internetdan ichkariga ham, ichkaridan tashqariga ham yo‘lni cheklaysiz
- Tuzoq qo‘yib, kirganni birinchi daqiqada bilasiz
- Odamsiz ishlaydigan birinchi javobni yozasiz
:::

## Xuddi shu hujum, ikki xil natija

::: sim artex-himoya | Ikki kompaniyaga bir xil buyruq bilan borishdi. Farqi qimmat dasturdami yoki oldindan qilingan ishlardami?
:::

Beshta ish va har biri nimani buzadi:

| Ish | Agentning qaysi kuchini yo‘q qiladi |
|---|---|
| 1. Panellarni yashirish | Birinchi qadami: ochiq eshik qidirish |
| 2. Tez yangilash | Tayyor zaifliklarni ishlatish |
| 3. Qisqa muddatli kalit | Bitta serverdan butun tizimga o‘tish |
| 4. Chiqishni cheklash | Ma’lumotni olib chiqish va “miyasi” bilan gaplashish |
| 5. Tuzoq va avtomatik javob | Tezligi: u soniyada harakat qilsa, siz ham soniyada |

## 1. Panellarni yashirish

Agent birinchi bo‘lib nima qidiradi? Boshqaruv panellari, VPN qurilmalari, monitoring sahifalari, ochiq AI serverlar. Hammasi bitta xususiyatga ega: **internetdan ko‘rinishi shart emas**.

- Panel — faqat VPN yoki “kimligingni isbotla” darvozasi (Cloudflare Access, Tailscale) ortida.
- Monitoring, navbat, baza paneli — `127.0.0.1` yoki ichki tarmoq.
- Ishlatilmayotgan VPN qurilmasi, eski panel — o‘chirilsin.

Ro‘yxat tuzish va tekshirish [1-bobda](#t7-bob-1).

## 2. Tez yangilash: hammasini emas, to‘g‘risini

Har yili o‘n minglab zaiflik e’lon qilinadi. Hammasini bir kunda yopib bo‘lmaydi. AQSH kiberxavfsizlik idorasi 2026-yil iyunda muddatni **to‘rt savolga** bog‘ladi, buni o‘zingizga ham olsangiz bo‘ladi:

| Savol | Nega muhim |
|---|---|
| Internetdan ko‘rinadimi? | Ko‘rinmasa, agent yeta olmaydi |
| Hozir hujumlarda ishlatilyaptimi (KEV)? | Ishlatilsa, tayyor yo‘li bor |
| Hujumni to‘liq avtomatlashtirsa bo‘ladimi? | Bo‘lsa, minglab joyga birdan uriladi |
| Natijasi to‘liq nazoratmi? | To‘liq bo‘lsa, qolgani ahamiyatsiz |

To‘rttasiga “ha” — **3 kun**. Ko‘pchiligiga “yo‘q” — navbatdagi rejali yangilanish. Shunda jamoa charchamaydi va haqiqatan xavflisi birinchi yopiladi.

Internetga qaragan narsa uchun eng yaxshi odat — **avtomatik** yangilanish. “Yangilansa, buzilib qolishi mumkin” degan xavotir to‘g‘ri, shuning uchun qaytarish tugmasi ham tayyor tursin ([6-tom, 11-bob](#t6-bob-11)).

## 3. Kalitlar: qisqa va tor

Agent serverga kirgach, birinchi ishi — kalit qidirish: `.env`, sozlama fayllari, bulut xizmatining ichki manzili. Topilgan kalit unga nima beradi?

- **Muddatsiz admin kalit** — butun bulut hisobi.
- **15 daqiqalik, faqat bitta papkani o‘qiydigan kalit** — deyarli hech narsa.

Amalda: serverda kalit fayli o‘rniga **rol** (bulutning o‘zi qisqa muddatli ruxsat beradi), CI’da OIDC ([6-bob](#t7-bob-6)), bazaga har xizmat o‘z hisobi bilan ulanadi.

## 4. Chiqishni cheklash

Bu qadam ko‘pincha unutiladi, AI agentga qarshi esa eng kuchlilaridan. Serveringiz ichiga kirgan dastur ikki narsa uchun tashqariga chiqadi: **ma’lumotni olib chiqish** va **buyruq olish**.

Yechim: serverga faqat ro‘yxatdagi manzillarga chiqish ruxsat. Kubernetes’da:

```yaml [faqat keraklisiga chiqish]
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api-chiqish, namespace: app }
spec:
  podSelector: { matchLabels: { app: api } }
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: { matchLabels: { app: db } } }]
      ports: [{ port: 5432 }]
    - to: [{ podSelector: { matchLabels: { app: chiqish-proksi } } }]
      ports: [{ port: 3128 }]
    - to: [{ namespaceSelector: {}, podSelector: { matchLabels: { k8s-app: kube-dns } } }]
      ports: [{ port: 53, protocol: UDP }]
```
::: izoh
`policyTypes: [Egress]` :: chiqish qoidasi. Ro‘yxatda yo‘q hamma yo‘nalish yopiladi
`app: chiqish-proksi` :: tashqi dunyoga faqat proksi orqali. Unda **domen nomlari** ro‘yxati turadi: to‘lov, pochta, AI API
`port: 53, protocol: UDP` :: nomlarni topish uchun DNS, usiz hech narsa ishlamaydi
:::

Bitta serverda shu ishni Docker ichki tarmog‘i (`internal: true`) va proksi konteyner bilan qilsa bo‘ladi.

Alohida signal: serveringiz hech qachon AI modeliga murojaat qilmaydigan bo‘lsa-yu, jurnalda til modeli manziliga so‘rov ko‘rinsa — bu juda yomon belgi.

## 5. Tuzoq

**Bu nima.** Hech kim tegmasligi kerak bo‘lgan soxta narsa: kalit, fayl, foydalanuvchi, sahifa. Unga tegilsa — bu albatta begona. Inglizcha *honeytoken*.

::: sim tuzoq | Nega bu signalda yolg‘on ogohlantirish deyarli bo‘lmaydi?
:::

Nega AI agentlarga qarshi ayniqsa yaxshi? Agent topgan har bir kalitni **sinamasdan qo‘ymaydi**: ishlash tartibi shunaqa. Odam shubhalanishi mumkin edi.

Bir soatda qo‘yiladigan tuzoqlar:

- `.env.backup` ichida soxta bulut kaliti. Bepul xizmatlar bor (masalan, Canarytokens): kalit ishlatilsa, pochtangizga xabar keladi.
- Bazada `admin_old` degan foydalanuvchi. Unga kirishga urinish — signal.
- `/admin-backup/` sahifasi: hech qayerda havolasi yo‘q, ochilsa — signal.

Jamoaga “tuzoqlar bor” deb ayting, joyini faqat ikki kishi bilsin.

```js [tuzoq manzil]
const TUZOQ = new Set(['/admin-backup', '/.env.old', '/api/internal/keys'])

app.use(async (req, res, next) => {
  if (!TUZOQ.has(req.path)) return next()
  await signal('tuzoq', { ip: req.ip, path: req.path, ua: req.get('user-agent') })
  await blockIp(req.ip, { hours: 24 })
  res.status(404).end()
})
```
::: izoh
`TUZOQ.has(req.path)` :: bu manzillar saytda hech qayerda yozilmagan, demak oddiy odam kira olmaydi
`blockIp(req.ip, { hours: 24 })` :: vaqtinchalik: manzil keyin boshqa odamniki bo‘lishi mumkin
`res.status(404).end()` :: javob oddiy “topilmadi”: hujumchi tuzoqni sezmasin
:::

## 6. Avtomatik javob: avval to‘xtat, keyin so‘ra

FBI’ning dekabrdagi tavsiyasi aynan shu: kalitni bekor qilish va serverni ajratish **avtomatik** bo‘lsin, odam keyin tekshirsin. Chunki odam uyg‘onguncha 20 daqiqa o‘tadi.

Lekin avtomat ham xato qilishi mumkin, demak unga ham **chegara** kerak:

| Signal | Avtomatik amal | Chegara |
|---|---|---|
| Tuzoqqa tegildi | Serverni tarmoqdan ajratish | Bir vaqtda ko‘pi bilan 20 % server |
| Admin yangi davlatdan kirdi | Sessiyani yopish, qaytadan kirish | Zaxira admin hisobi tegilmaydi |
| Bir daqiqada 50 ta begona hujjat | Shu sessiyani to‘xtatish | Faqat o‘sha foydalanuvchi |
| Notanish manzilga 1 GB chiqdi | Chiqishni yopish | To‘lov manzillari ochiq qoladi |

Uch qoida:

1. **Qaytariladigan amal.** Ajratish — ha, o‘chirish — yo‘q.
2. **Tinch kunda sinalgan.** Bir marta o‘zingiz tuzoqqa tegib ko‘ring: hammasi ishladimi, kim xabar oldi?
3. **Hammasi yozilsin.** Nima, qachon, nima uchun to‘xtatildi.

## AI bilan himoyalanish

Xuddi shu asbobni o‘zingizga ham ishlatsa bo‘ladi, **o‘z tizimingizda va yozma ruxsat bilan**:

- **Kodni tekshirish.** AI’ga PR’ni “hujumchi ko‘zi bilan o‘qi” deb bering. Topganlarini odam tasdiqlaydi: yolg‘on topilma ko‘p bo‘ladi.
- **Jurnalni o‘qish.** Ming qator ogohlantirishdan o‘ntasini ajratib berish.
- **Muntazam o‘zini tekshirish.** Sinov muhitida, haqiqiy ma’lumotsiz, cheklangan vaqt va manzillar bilan.

Himoyachi AI’ning ham ruxsati kam bo‘lsin: u begona matn o‘qiydi (jurnalda hujumchi yozgan matn bor), demak unga ham yashirin buyruq yozib ketish mumkin ([9-bob](#t7-bob-9)).

## Birinchi hafta rejasi

Hammasini birdan qilib bo‘lmaydi. Quyidagi tartib eng ko‘p uchraydigan kirish yo‘llarini birinchi haftadayoq yopadi.

| Kun | Ish | Natija |
|---|---|---|
| 1 | Tashqi yuza ro‘yxati, panellarni VPN ortiga olish | Ochiq eshiklar soni |
| 2 | Internetga qaragan hamma narsani yangilash, avtomatik yangilanish | “Oxirgi yangilanish” sanasi |
| 3 | Admin, GitHub, bulut, pochtaga passkey | Parol bilan kiradigan admin qolmadi |
| 4 | Muddatsiz kalitlarni topish, yarmini almashtirish | Kalitlar jadvali |
| 5 | Chiqish ro‘yxati, ikkita tuzoq, bitta avtomatik amal | Tuzoqqa tegib sinov |

## Tipik xatolar

- **“AI’ga qarshi AI dasturi sotib olamiz”** va ochiq panelni o‘z joyida qoldirish.
- **Signal bor, javob yo‘q.** 400 ta ogohlantirish pochtada yotibdi.
- **Avtomat chegarasiz.** Bitta xato qoida butun saytni o‘chirib qo‘yadi.
- **Tuzoqni hamma biladi** yoki uni o‘z skriptingiz har kecha o‘qiydi: bir haftada signalga hech kim qaramay qo‘yadi.
- **Zaxira va log o‘sha server ichida.** Hujumchi ularni birinchi o‘chiradi.

## Mashqlar

:::: ex o‘rta | Qaysi zaiflik birinchi?
`deadline(v)` yozing. `v = { exposed, kev, automatable, total }` — to‘rtta `true`/`false`. Kunlarni qaytarsin:

- `exposed` va `kev` — ikkalasi ham bo‘lsa: qolgan ikkitasidan kamida bittasi `true` bo‘lsa `3`, aks holda `14`;
- faqat `kev` (tashqaridan ko‘rinmaydi) — `14`;
- faqat `exposed`: `automatable` va `total` ikkalasi ham bo‘lsa `14`, aks holda `60`;
- hech biri — `null` (navbatdagi rejali yangilanish).

Keyin `plan(list)` — `{ id, ...v }` ro‘yxatini muddati bo‘yicha tartiblab, `[{ id, days }]` qaytarsin; `null` oxirida, tengida `id` alifbo tartibida.
::: ans
```js
function deadline({ exposed, kev, automatable, total }) {
  if (kev && exposed) return automatable || total ? 3 : 14
  if (kev) return 14
  if (exposed) return automatable && total ? 14 : 60
  return null
}
function plan(list) {
  return list.map(v => ({ id: v.id, days: deadline(v) }))
    .sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity) || a.id.localeCompare(b.id))
}
```
Bu CISA jadvalining soddalashtirilgani: haqiqiysida 16 qator bor. G‘oya bir xil: **jiddiylik balli** emas, vaziyat hal qiladi. Serverni internetdan olib tashlasangiz, muddat ham uzayadi.
:::
::::

:::: ex qiyin | Avtomatik javob, lekin chegara bilan
`Responder` klassini yozing: `new Responder({ servers, maxShare: 0.2, never: [] })`.

- `handle(signal)` — `{ action, target }` qaytaradi:
  - `{ type: 'honeytoken', server }` → `{ action: 'isolate', target: server }`;
  - `{ type: 'mass-read', session }` → `{ action: 'kill-session', target: session }`;
  - boshqasi → `{ action: 'notify' }`;
- `never` dagi serverlar **ajratilmaydi**: `{ action: 'page', target: server }` (odamni uyg‘otish);
- ajratilganlar ulushi `maxShare` dan oshib ketadigan bo‘lsa — ajratmasdan `page`;
- allaqachon ajratilgan server uchun yana `isolate` qaytsin, lekin soniga qo‘shilmasin;
- `restore(server)` — joyni bo‘shatadi; `log` — hamma qarorlar `{ signal, action, target }` tartib bilan.
::: ans
```js
class Responder {
  constructor({ servers, maxShare = 0.2, never = [] }) { this.total = servers.length; this.max = maxShare; this.never = new Set(never); this.off = new Set(); this.log = [] }
  handle(signal) {
    const r = this.#decide(signal)
    this.log.push({ signal, ...r })
    return r
  }
  #decide(s) {
    if (s.type === 'mass-read') return { action: 'kill-session', target: s.session }
    if (s.type !== 'honeytoken') return { action: 'notify' }
    if (this.never.has(s.server)) return { action: 'page', target: s.server }
    if (!this.off.has(s.server) && (this.off.size + 1) / this.total > this.max) return { action: 'page', target: s.server }
    this.off.add(s.server)
    return { action: 'isolate', target: s.server }
  }
  restore(server) { this.off.delete(server) }
}
```
Chegara bo‘lmasa, hujumchi himoyaning o‘zidan foydalanadi: hamma serverdagi tuzoqqa birdan tegib, saytni **sizning qo‘lingiz bilan** o‘chiradi.
:::
::::

:::: ex o‘rta | Chiqish ro‘yxati
Berilgan NetworkPolicy hamma yoqqa chiqishga ruxsat beryapti. Uni shunday yozing: `api` pod’i faqat `db` ga (5432), `redis` ga (6379), `chiqish-proksi` ga (3128) va DNS’ga (53/UDP) chiqa olsin.
::: ans
```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-chiqish
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Egress]
  egress:
    - to: [{ podSelector: { matchLabels: { app: db } } }]
      ports: [{ port: 5432 }]
    - to: [{ podSelector: { matchLabels: { app: redis } } }]
      ports: [{ port: 6379 }]
    - to: [{ podSelector: { matchLabels: { app: chiqish-proksi } } }]
      ports: [{ port: 3128 }]
    - to: [{ namespaceSelector: {}, podSelector: { matchLabels: { k8s-app: kube-dns } } }]
      ports: [{ port: 53, protocol: UDP }]
```
`egress: - {}` — “hamma yoqqa” degani, bo‘sh ro‘yxat `egress: []` esa “hech qayerga”. Bitta belgi farqi.
:::
::::

:::: ex oson | Nima avtomatik, nima odam bilan?
Oltita amal. Qaysi birini kechasi avtomat o‘zi qilsin, qaysi birini faqat odam?
::: ans
O‘lchov: amal **qaytariladimi** va **kimga zarar** qiladi? Ajratish, sessiyani yopish, kalitni almashtirish — qaytariladi, tez qilinadi. Ma’lumotni o‘chirish, hammaga xabar yuborish, to‘lovlarni to‘xtatish — odam.
:::
::::

::: q
1. Nega tezlikka qarshi kurashishning eng yaxshi yo‘li tezroq bo‘lish emas?
   = Yopiq eshikka qancha tez urilsa ham ochilmaydi. Tezlik faqat ochiq narsa bo‘lganda foyda beradi. [Simulyatsiya](#lab-artex-himoya)
2. Yangilash muddatini qaysi to‘rt savol hal qiladi?
   = Internetdan ko‘rinadimi, hozir ishlatilyaptimi, avtomatlashtirsa bo‘ladimi, natijasi to‘liq nazoratmi.
3. Chiqishni cheklash AI agentga nega ayniqsa xalal beradi?
   = Ma’lumotni olib chiqa olmaydi va o‘z modeli bilan gaplasha olmaydi.
4. Tuzoq signali nega ishonchliroq?
   = Unga haqiqiy foydalanuvchi ham, dastur ham tegmaydi. Tegildi — begona. [Simulyatsiya](#lab-tuzoq)
5. Avtomatik javobga nega chegara kerak?
   = Xato qoida yoki ataylab chaqirilgan signal butun saytni o‘chirib qo‘yishi mumkin.
6. Himoyachi AI’ga ham ishonib bo‘lmasligi nimadan?
   = U hujumchi yozgan matnni (jurnal, xat) o‘qiydi va yashirin buyruqqa uchishi mumkin. Ruxsati kam bo‘ladi.
:::

::: src
- [Global Policy Watch: CISA va FBI ogohlantirishlari](https://www.globalpolicywatch.com/2026/12/cisa-and-fbi-issue-alerts-on-malicious-use-of-agentic-ai-frameworks/)
- [BleepingComputer: FBI avtomatik himoyaga chaqirmoqda](https://www.bleepingcomputer.com/news/security/fbi-urges-automated-defenses-against-ai-powered-cyberattacks)
- [Automox: CISA BOD 26-04](https://www.automox.com/blog/cisa-bod-26-04-three-day-clock)
- [Kubernetes: Network Policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [Canarytokens](https://canarytokens.org)
- [Help Net Security: M-Trends 2026](https://www.helpnetsecurity.com/2026/03/24/mandiant-m-trends-2026/)
:::
