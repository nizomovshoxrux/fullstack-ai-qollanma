---
num: 7
title: Izchillik: CAP, kvorum va bir vaqtdagi o‘zgarishlar
short: Izchillik
en: Consistency models, CAP/PACELC, quorums, conflict resolution, clocks
zone: teal
zonename: Ma’lumotlar
roadmap: System Design: 22-hafta
time: 5–6 soat
versions: PostgreSQL 19 · Raft · CRDT (Yjs)
lead: Bitta serverda “hozirgi qiymat” degan gap aniq. Ikki nusxada — endi emas: Toshkentdagi nusxa bitta, Frankfurtdagisi boshqa narsani ko‘rsatishi mumkin. Bu bobda qanday kafolatlar borligi, ularning narxi va foydalanuvchi buni qanday his qilishini ko‘rasiz. Oxirida Kanban kartasini ziddiyatsiz ko‘chirishni yozasiz.
---

## Izchillik darajalari

**Vazifasi.** “O‘qiganimda nimani ko‘raman?” degan savolga aniq va’da.

::: sim izchillik | To‘rt va’da, to‘rt xil ekran. Har birida o‘quvchi nechta izohni ko‘rganiga qarang.
:::

| Kafolat | Kundalik misol | Buzilsa |
|---|---|---|
| **Strong** (linearizable) | Pul yechildi — hamma joyda bir xil qoldiq | Bitta pul ikki marta sarflanadi |
| **Read-your-writes** | Izoh yozdim — o‘zim darhol ko‘raman | “Saqlanmadi” deb yana bosadi |
| **Monotonic reads** | Sahifani yangilasam, izohlar **kamayib** qolmaydi | 15 ta edi, 14 ta bo‘ldi, yana 15 ta |
| **Causal** | Javob savoldan oldin ko‘rinmaydi | “Ha, roziman” — nimaga? |
| **Eventual** | Layklar soni bir ozdan keyin to‘g‘rilanadi | Odatda hech kim sezmaydi |

Eng foydali savol “strong yoki eventual” emas, **“shu ekranda, shu odamga nima yetarli”**. Bitta tizimda hammasi birga yashaydi: to‘lov — strong, profil — read-your-writes, ko‘rishlar soni — eventual.

## CAP teoremasi

**Vazifasi.** Nusxalar orasida tarmoq uzilganda tanlov muqarrarligini aytadi.

- **C** — har o‘qish oxirgi yozuvni ko‘radi yoki xato oladi.
- **A** — har so‘rov javob oladi (xato emas), eng yangisi bo‘lishi shart emas.
- **P** — nusxalar orasidagi aloqa uzilsa ham ishlash.

::: sim cap | Uzilish paytida CP va AP nima qilishini solishtiring: kim xizmatsiz qoldi, kimdan uzr so‘raldi?
:::

“Uchtadan ikkitasini tanla” degan ta’rif chalg‘itadi: tarmoq uzilishi sizdan ruxsat so‘ramaydi, ya’ni P — berilgan. Haqiqiy tanlov: **uzilish paytida** rad etamizmi (CP) yoki eskirgan bo‘lsa ham javob beramizmi (AP).

| | CP | AP |
|---|---|---|
| Uzilganda | “Hozir bajarib bo‘lmaydi” | Ikkala tomon ishlaydi, keyin kelishtiriladi |
| Misol | etcd, PostgreSQL sinxron replika bilan | Cassandra, DynamoDB (standart), DNS |
| Qayerda | To‘lov, bron, qulf, sozlama | Savat, lenta, hisoblagich |

### PACELC: uzilish yo‘q paytda ham tanlov bor

Uzilish yiliga bir necha marta bo‘ladi. Kunlik savol boshqa: **kechikishmi yoki izchillikmi?** Sinxron replika — har yozuvga +1–100 ms, asinxron — tez, lekin eskirgan o‘qish. To‘liq yozuv: *uzilsa — A yoki C, aks holda — kechikish (L) yoki C*.

## Kvorum

**Vazifasi.** Hamma nusxani kutmasdan ham eng yangi qiymatni ko‘rishni kafolatlash.

N nusxadan W tasi yozuvni tasdiqlaydi, o‘qish R tasidan so‘raydi. **W + R > N** bo‘lsa, ikki to‘plam kamida bitta nusxada kesishadi — demak eng yangisi albatta ko‘rinadi.

::: sim kvorum | “Tez yozish”ni tanlab, “200 marta sinash”ni bosing. Keyin “Kuchli”da takrorlang va bitta nusxani uzing.
:::

| N=3 | Yozish | O‘qish | Nusxa yo‘qolsa |
|---|---|---|---|
| W=2, R=2 | 2 ta tasdiq | eng yangisi | 1 tasiga chidaydi |
| W=1, R=1 | bir zumda | eskirgan bo‘lishi mumkin | 2 tasiga chidaydi |
| W=3, R=1 | eng sekinini kutadi | eng yangisi, tez | yozish to‘xtaydi |

Nega nusxalar **toq** bo‘ladi? 3 ta — 1 tasiga, 4 ta ham faqat 1 tasiga chidaydi (ko‘pchilik — 3), 5 ta — 2 tasiga. To‘rtinchi server pulga arzimaydi. etcd, Consul, Kafka’ning boshqaruvi (**Raft** algoritmi) aynan ko‘pchilik ovozi bilan ishlaydi: kim rahbar ekanini hamma bir xil biladi.

## Bir vaqtda o‘zgartirish

Ikki odam bitta narsani bir vaqtda o‘zgartirdi. Besh yo‘l:

| Usul | Nima bo‘ladi | Qayerda |
|---|---|---|
| **Qulf** (pessimistik) | Ikkinchisi kutadi | Qisqa, kritik: `SELECT … FOR UPDATE` |
| **Versiya** (optimistik) | Ikkinchisi `409/412` oladi, qayta o‘qiydi | Formalar, vazifa tahriri |
| **LWW** — oxirgi yozuv yutadi | Birinchisi **jimgina yo‘qoladi** | Faqat yo‘qotish bilinmaydigan joyda |
| **Birlashtirish** | Har xil maydonlar — ikkalasi ham saqlanadi | Maydon darajasida `PATCH` |
| **CRDT** | Har qanday tartibda birlashtirilsa ham natija bir xil | Birga tahrirlash, oflayn ilova |

### Soatga ishonmang

LWW “oxirgi”ni server soati bilan aniqlaydi. Ikki serverning soati 100 ms farq qilsa, keyingi yozuv avvalgisiga “yutqazadi”. Yechimlar:

- Tartibni **bitta joy** bersin: baza ketma-ketligi, versiya raqami.
- **Lamport soati**: har xabarda hisoblagich, qabul qilgan `max(o‘zimniki, kelgan) + 1` qiladi. “Avval-keyin” tartibini beradi, haqiqiy vaqtni emas.
- **Versiya vektori**: har nusxaning o‘z hisoblagichi — ikki o‘zgarish parallel bo‘lganini **aniqlay oladi**.

### Optimistik interfeys

Karta surildi — server javobini kutmasdan ko‘chiriladi, xato bo‘lsa qaytariladi. Bu ham izchillik qarori: foydalanuvchi bir necha yuz millisoniya **bo‘lmagan** holatni ko‘radi. Qoidalar: qaytarish yo‘li albatta bo‘lsin; server javobi kelganda haqiqiy holat yozilsin; pul va o‘chirish uchun ishlatilmasin.

## Kanban: real-time va izchillik

Roadmap’ning 22-haftalik mashqi. Karta joyi **strong** bo‘lishi shartmi?

- Ikki kishi bitta kartani bir vaqtda sursa, oxirgisi yutadi — bu yerda LWW **mumkin**: hech narsa yo‘qolmaydi, karta baribir doskada.
- Status o‘tishi (`done` → avtomatik hisob-faktura) esa qoida — u serverda versiya bilan tekshiriladi.
- Boshqalar o‘zgarishni 100 ms kech ko‘rsa — sezmaydi: SSE orqali eventual.
- Tartib raqami (`position: 1, 2, 3…`) — muammo: bitta kartani suradigan bo‘lsangiz, qolgan 40 tasining raqami o‘zgaradi va parallel surishlar to‘qnashadi. Yechim — **oraliq kalit**: ikki qo‘shni orasidagi matn (`a` va `c` orasida — `b`). Faqat bitta qator yangilanadi.

Oxirgi mashqda aynan shuni yozasiz. Jira, Figma va Linear ham shunga o‘xshash usuldan foydalanadi.

## Tipik xatolar

- **“Eventual” ni “tasodifiy” deb tushunish.** Qachon yetib borishini o‘lchang va chegara qo‘ying: “99 % — 2 soniyada”.
- **O‘qib, hisoblab, yozish.** `qoldiq = get(); set(qoldiq − 1)` — ikki parallel so‘rov bitta mahsulotni sotadi. Atomar `UPDATE … SET q = q − 1 WHERE q > 0`.
- **Hamma joyda strong talab qilish.** Layk soni uchun global tranzaksiya — ikki qit’a orasida har bosishga 200 ms.
- **Taqsimlangan qulfga mutlaq ishonish.** Qulf muddati o‘tib ketishi mumkin — fencing kerak ([4-bob](#t6-bob-4)).

## Mashqlar

:::: ex o‘rta | Kvorumli o‘qish
Uch nusxadan javob keldi. `quorumRead(replies, R)` yozing. `replies` — `{ node, version, value }` massivi, javob bermagan nusxa — `null`.

- Tirik javoblar `R` dan kam bo‘lsa — `throw new Error('quorum')`;
- natija: `{ value, version, repair }` — eng katta versiyali qiymat va shu versiyadan **orqada qolgan** nusxalar nomlari (tartibi `replies` dagidek): keyin ularga yangi qiymat yoziladi (*read repair*).
::: ans
```js
function quorumRead(replies, R) {
  const live = replies.filter(Boolean)
  if (live.length < R) throw new Error('quorum')
  const best = live.reduce((a, b) => (b.version > a.version ? b : a))
  return { value: best.value, version: best.version, repair: live.filter(r => r.version < best.version).map(r => r.node) }
}
```
Cassandra o‘qish paytida eskirgan nusxani shunday davolaydi. Hech kim o‘qimaydigan kalitlar esa davolanmay qoladi — ular uchun alohida fon jarayoni (anti-entropy repair) kerak.
:::
::::

:::: ex o‘rta | Ziddiyatsiz hisoblagich
Oflayn ishlaydigan ilovada har qurilma like/unlike sanaydi, keyin birlashtiradi. `PNCounter` (CRDT) yozing:

- `new PNCounter(id)`; `inc(n = 1)`, `dec(n = 1)`; `value` — hozirgi qiymat;
- `state()` — JSON’ga aylanadigan holat; `merge(state)` — boshqa qurilmaning holatini qo‘shadi;
- birlashtirish tartibi va takrori natijaga ta’sir qilmasin: `a+b = b+a`, bir xil holat ikki marta kelsa — o‘zgarmaydi.

Yo‘nalish: har qurilma uchun **alohida** ikki son — jami qo‘shilgan va jami ayirilgan. Birlashtirishda — `max`.
::: ans
```js
class PNCounter {
  constructor(id) { this.id = id; this.p = {}; this.n = {} }
  inc(k = 1) { this.p[this.id] = (this.p[this.id] ?? 0) + k }
  dec(k = 1) { this.n[this.id] = (this.n[this.id] ?? 0) + k }
  get value() {
    const sum = o => Object.values(o).reduce((a, b) => a + b, 0)
    return sum(this.p) - sum(this.n)
  }
  state() { return { p: { ...this.p }, n: { ...this.n } } }
  merge({ p, n }) {
    for (const [k, v] of Object.entries(p)) this.p[k] = Math.max(this.p[k] ?? 0, v)
    for (const [k, v] of Object.entries(n)) this.n[k] = Math.max(this.n[k] ?? 0, v)
  }
}
```
Nega bitta son yetmaydi? `max(5, 3)` ayirishni yo‘qotadi. Har qurilma faqat **o‘z** katagini oshiradi — shuning uchun `max` har doim eng yangisini beradi. Yjs va Automerge matn tahriri uchun shu g‘oyani murakkabroq tuzilmada ishlatadi.
:::
::::

:::: ex oson | Kim yutadi?
Ikki server bir xil kalitga yozdi. Soatlari farq qiladi. Kod nima chiqaradi?
```js
const lww = (a, b) => (b.ts > a.ts ? b : a)

const real = [
  { at: 1000, server: 'A', skew: 0, value: 'eski narx' },
  { at: 1050, server: 'B', skew: -80, value: 'yangi narx' },
]
const stored = real.map(w => ({ value: w.value, ts: w.at + w.skew }))
console.log(stored.reduce(lww).value)
console.log(stored.map(s => s.ts).join(' '))
```
::: ans
```text
eski narx
1000 970
```
B serverning soati 80 ms orqada. Haqiqatda **keyin** yozilgan “yangi narx”ga kichikroq vaqt belgisi qo‘yildi va u yutqazdi. Hech qanday xato chiqmaydi — ma’lumot jimgina yo‘qoladi. Tartibni soat emas, bitta manba (baza versiyasi) bersin.
:::
::::

:::: ex qiyin | Ikki karta orasiga
`between(a, b)` yozing: alifbo tartibida `a` va `b` **orasida** turadigan kalit qaytarsin. `a = null` — boshiga, `b = null` — oxiriga qo‘yish. Kalitlar faqat `a…z` harflaridan, solishtirish — oddiy matn solishtirish (`<`).

- `between(null, null)` — istalgan bo‘sh bo‘lmagan kalit;
- natija `a < k < b`, va **`k` hech qachon `a` harfi bilan tugamasin**: aks holda undan oldinga (`a` va `aa` orasiga) joy qolmaydi;
- kalit ketma-ket qo‘yishlarda sekin uzaysin: 100 marta oxiriga qo‘shilganda ham 30 belgidan oshmasin.
::: ans
```js
function between(a, b) {
  const lo = a ?? '', digit = c => c.charCodeAt(0) - 97, letter = d => String.fromCharCode(97 + d)
  let out = '', tight = b !== null                   // tight — hozircha b bilan bir xil boshlanyapmiz
  for (let i = 0; ; i++) {
    const x = i < lo.length ? digit(lo[i]) : 0       // pastki chegara
    const y = tight ? digit(b[i]) : 26               // yuqori chegara (kirmaydi)
    if (y - x > 1) {
      const append = b === null && (i > 0 || a !== null)
      return out + letter(append ? x + 1 : Math.floor((x + y) / 2))
    }
    out += letter(x)
    if (x < y) tight = false
  }
}
```
Har harf — 26 lik sanoqdagi raqam: “o‘rtasini top, sig‘masa — keyingi xonaga o‘t”. Oxiriga qo‘shishda o‘rtani emas, **keyingi harfni** olamiz: `n, o, p … z, zb, zc …` — har 25 qo‘shishda bitta belgi. Bazada ustunga `COLLATE "C"` qo‘ying: lokal alifbo tartibi JavaScript’nikidan farq qiladi. Kalitlar juda uzayib ketsa, tunda qayta taqsimlanadi.
:::
::::

::: q
1. CAP’dagi “uchtadan ikkitasini tanla” nega chalg‘ituvchi?
   = Tarmoq uzilishi tanlov emas, u sodir bo‘ladi. Tanlov faqat uzilish paytida: rad etish (C) yoki eskirgan bo‘lsa ham javob berish (A).
2. Read-your-writes va eventual consistency bir vaqtda bo‘lishi mumkinmi?
   = Ha: yozgan odam o‘z o‘zgarishini darhol ko‘radi, boshqalar biroz kechroq. Ko‘pchilik ilova uchun shu yetadi.
3. N=3, W=2, R=2. Nega eskirgan javob chiqmaydi va nechta nusxa yo‘qolishi mumkin?
   = 2 + 2 > 3: yozilgan va o‘qilgan nusxalar kamida bittada kesishadi. Bitta nusxa yo‘qolsa ishlaydi, ikkitasi yo‘qolsa — rad etadi. [Sinang](#lab-kvorum)
4. Nega klasterda 4 ta emas, 3 yoki 5 ta server bo‘ladi?
   = Ko‘pchilik kerak: 4 tada ko‘pchilik 3, ya’ni baribir bitta yo‘qotishga chidaydi — 3 tadagidek. To‘rtinchisi foyda bermaydi.
5. “Oxirgi yozuv yutadi” qachon mumkin va xavfi nima?
   = Yo‘qotish bilinmaydigan joyda: karta joyi, oxirgi ko‘rilgan vaqt. Xavfi — parallel o‘zgarish jimgina yo‘qoladi, soatlar farqi tufayli hatto keyingisi ham.
6. CRDT nimani kafolatlaydi?
   = Nusxalar o‘zgarishlarni istalgan tartibda va takror olsa ham oxirida bir xil holatga keladi — markaziy qulf yoki kelishuvsiz. Narxi — ko‘proq metadata va cheklangan amallar.
7. PACELC CAP’ga nimani qo‘shadi?
   = Uzilish bo‘lmagan oddiy kunda ham tanlov bor: kechikish yoki izchillik. Sinxron replika sekinroq, asinxron — eskirgan o‘qish beradi.
:::

::: src
- [Martin Kleppmann: Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)
- [Jepsen: Consistency Models](https://jepsen.io/consistency)
- [Raft vizualizatsiyasi](https://thesecretlivesofdata.com/raft/)
- [Werner Vogels: Eventually Consistent](https://www.allthingsdistributed.com/2008/12/eventually_consistent.html)
- [CRDT.tech](https://crdt.tech/)
- [Figma: Realtime editing of ordered sequences](https://www.figma.com/blog/realtime-editing-of-ordered-sequences/)
:::
