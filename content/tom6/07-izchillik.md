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
lead: Ma’lumot bitta serverda bo‘lsa, “hozir nechta?” degan savolga bitta javob bor. Ikki nusxada esa ular biroz farq qilishi mumkin: Toshkentdagisi bitta, Frankfurtdagisi boshqa sonni ko‘rsatadi. Foydalanuvchiga nima va’da qilasiz — bu **izchillik** (consistency) deyiladi. Bobda qanday va’dalar borligi, har birining narxi va ikki kishi bir narsani bir vaqtda o‘zgartirganda nima qilish tushuntiriladi.
---

::: oddiy hdd / Toshkent / 5 ta qoldi | globus / Oradagi yo‘l / uzilishi mumkin | hdd / Frankfurt / 6 ta qoldi
Ikki do‘kon bitta omborni daftarda yuritadi va kechqurun solishtiradi. Kunduzi telefon uzilsa, savdoni to‘xtatasizmi yoki xavf bilan sotaverasizmi? Ikkalasi ham to‘g‘ri bo‘lishi mumkin: non uchun sotasiz, oxirgi chipta uchun to‘xtaysiz.
- Foydalanuvchiga nima va’da qilishni tanlaysiz
- Ikki kishi bir narsani o‘zgartirganda hal qilasiz
- Aloqa uzilganda tizim nima qilishini belgilaysiz
:::

## Izchillik darajalari

**Bu nima.** “O‘qisam, eng yangisini ko‘ramanmi?” degan savolga tizimning aniq va’dasi. Va’da qancha kuchli bo‘lsa, shuncha qimmat va sekin.

::: sim izchillik | To‘rt va’da, to‘rt xil ekran. Har birida o‘quvchi nechta izohni ko‘rganiga qarang.
:::

| Va’da | Oddiy tilda | Bo‘lmasa nima bo‘ladi |
|---|---|---|
| **Strong** | Hamma har doim eng yangisini ko‘radi | Bitta pul ikki marta sarflanadi |
| **Read-your-writes** | O‘zim yozganimni darhol ko‘raman | “Saqlanmadi” deb yana bosadi |
| **Monotonic reads** | Ko‘rganim orqaga qaytmaydi | Izohlar 15 ta edi, 14 ta bo‘ldi, yana 15 ta |
| **Causal** | Javob savoldan oldin ko‘rinmaydi | “Ha, roziman” — nimaga? |
| **Eventual** | Ertami-kechmi hamma joyda bir xil bo‘ladi | Odatda hech kim sezmaydi |

To‘g‘ri savol “qaysi biri eng yaxshi?” emas, **“shu ekranda, shu odamga nima yetadi?”**. Bitta tizimda hammasi birga ishlatiladi: to‘lovda — strong, profilda — read-your-writes, ko‘rishlar sonida — eventual.

## CAP teoremasi

**Bu nima.** Nusxalar orasidagi aloqa uzilganda tanlash kerakligini aytadigan qoida. Uch harf:

- **C** (consistency) — har o‘qish eng yangi yozuvni ko‘radi yoki xato oladi.
- **A** (availability) — har so‘rov javob oladi, eng yangisi bo‘lmasa ham.
- **P** (partition tolerance) — aloqa uzilsa ham tizim ishlab turadi.

::: sim cap | Uzilish paytida CP va AP nima qilishini solishtiring: kim xizmatsiz qoldi, kimdan uzr so‘raldi?
:::

Ko‘p joyda “uchtadan ikkitasini tanla” deyiladi, bu chalg‘itadi: aloqa uzilishi sizdan so‘ramaydi. Haqiqiy tanlov bitta: **aloqa uzilgan paytda** rad etasizmi (CP) yoki eski bo‘lsa ham javob berasizmi (AP).

| | CP — aniqlik muhim | AP — javob muhim |
|---|---|---|
| Aloqa uzilganda | “Hozir bajarib bo‘lmaydi” | Ikkala tomon ishlaydi, keyin kelishtiriladi |
| Misol | etcd, zaxirasini kutadigan PostgreSQL | Cassandra, DynamoDB, DNS |
| Qayerda kerak | To‘lov, bron, sozlama | Savat, yangiliklar, hisoblagich |

### PACELC: uzilish yo‘q paytda ham tanlov bor

Aloqa yiliga bir necha marta uziladi. Qolgan kunlarda savol boshqa: **tezlikmi yoki aniqlikmi?** Nusxa yozib bo‘lishini kutsangiz, har yozuv 1–100 ms sekinlashadi. Kutmasangiz, tez, lekin eski ma’lumot ko‘rinishi mumkin.

## Kvorum

**Nega kerak.** Hamma nusxani kutmasdan ham eng yangi qiymatni ko‘rish uchun.

Ma’lumot N ta nusxada. Yozganda W tasi “saqladim” deyishini kutamiz, o‘qiganda R tasidan so‘raymiz. **W + R > N** bo‘lsa, so‘ralgan nusxalarning kamida bittasi yangi yozuvni olgan bo‘ladi.

::: sim kvorum | “Tez yozish”ni tanlab, “200 marta sinash”ni bosing. Keyin “Kuchli”da takrorlang va bitta nusxani uzing.
:::

| 3 ta nusxa | Yozish | O‘qish | Nechta nusxa o‘chsa ishlaydi |
|---|---|---|---|
| W=2, R=2 | 2 ta tasdiqni kutadi | Doim eng yangisi | 1 ta |
| W=1, R=1 | Juda tez | Eski bo‘lishi mumkin | 2 ta |
| W=3, R=1 | Eng sekinini kutadi | Eng yangisi, tez | Bittasi o‘chsa, yozib bo‘lmaydi |

Nega nusxalar **toq** sonda bo‘ladi? Ko‘pchilik ovoz berishi kerak. 3 tadan 1 tasi o‘chsa, 2 tasi ko‘pchilik. 4 tada ham faqat 1 tasi o‘chishi mumkin, demak to‘rtinchisi foyda bermaydi. 5 tada — 2 tasi. etcd va Consul shunday ishlaydi (**Raft** algoritmi).

## Bir vaqtda o‘zgartirish

Ikki odam bitta narsani bir vaqtda o‘zgartirdi. Besh yo‘l bor:

| Usul | Nima bo‘ladi | Qayerda |
|---|---|---|
| **Qulf** | Birinchisi tugatguncha ikkinchisi kutadi | Qisqa va muhim ish: `SELECT … FOR UPDATE` |
| **Versiya** | Ikkinchisiga “bu orada o‘zgardi” deyiladi (`409/412`) | Formalar, vazifani tahrirlash |
| **Oxirgisi yutadi** (LWW) | Birinchisining o‘zgarishi **bildirmasdan yo‘qoladi** | Faqat yo‘qolsa zarari yo‘q joyda |
| **Birlashtirish** | Har xil maydon bo‘lsa, ikkalasi ham saqlanadi | Faqat o‘zgargan maydonni yuborish: `PATCH` |
| **CRDT** | Qaysi tartibda birlashtirilsa ham natija bir xil | Birga tahrirlash, internetsiz ishlash |

### Soatga ishonmang

“Oxirgisi” server soati bilan aniqlanadi. Ikki serverning soati 100 ms farq qilsa, keyin yozilgani “oldingi” bo‘lib qolishi mumkin. Yechimlar:

- Tartibni **bitta joy** bersin: bazadagi ketma-ket raqam yoki versiya.
- **Lamport soati**: soat o‘rniga sanoq. Xabar kelganda `max(o‘zimniki, kelgan) + 1` qilinadi. Nima oldin bo‘lganini biladi, soat nechaligini emas.
- **Versiya vektori**: har nusxaning o‘z sanog‘i bor. Ikki o‘zgarish bir vaqtda bo‘lganini **aniqlay oladi**.

### Optimistik interfeys

**Bu nima.** Karta surilganda server javobini kutmasdan ko‘chirish, xato bo‘lsa, joyiga qaytarish. Foydalanuvchiga tez ko‘rinadi, lekin bir lahza hali **tasdiqlanmagan** holatni ko‘radi. Qoidalar: xato bo‘lsa, albatta qaytarilsin; server javobi kelgach, haqiqiy holat qo‘yilsin; pul va o‘chirishda ishlatilmasin.

## Kanban: real-time va izchillik

Vazifalar doskasida karta joyi har doim eng yangi bo‘lishi shartmi?

- Ikki kishi bitta kartani bir vaqtda sursa, oxirgisi yutadi. Bu yerda **mumkin**: karta yo‘qolmaydi, baribir doskada.
- Holatning o‘zgarishi esa (`done` bo‘lsa, hisob-faktura chiqadi) — qoida. Uni server versiya bilan tekshiradi.
- Boshqalar o‘zgarishni 0,1 soniya kech ko‘rsa, sezmaydi.
- Kartalar tartibi: `1, 2, 3…` deb raqamlasangiz, bittasini surganda qolgan 40 tasining raqami ham o‘zgaradi. Yechim — ikki qo‘shni **orasidagi** matnli kalit: `a` va `c` orasiga `b`. Faqat bitta qator o‘zgaradi.

Oxirgi mashqda shuni yozasiz. Jira, Figma va Linear ham shunga o‘xshash usuldan foydalanadi.

## Tipik xatolar

- **“Eventual” ni “qachondir” deb qoldirish.** Qancha kechikishini o‘lchang va chegara qo‘ying: “99 foizi 2 soniyada yetib borsin”.
- **O‘qib, hisoblab, yozish.** `qoldiq = get(); set(qoldiq − 1)`: ikki so‘rov bir vaqtda kelsa, bitta mahsulot ikki marta sotiladi. Bitta buyruqda bajaring: `UPDATE … SET q = q − 1 WHERE q > 0`.
- **Hamma joyda eng kuchli va’da.** Layklar soni uchun ikki qit’a kelishsa, har bosish 200 ms sekinlashadi.
- **Umumiy qulfga ko‘r-ko‘rona ishonish.** Uning muddati ish tugamasdan o‘tib ketishi mumkin. Eski egasining yozuvini rad etish kerak ([4-bob](#t6-bob-4)).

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
