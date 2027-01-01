---
num: 11
title: Xavfsizlik chegaralari, multi-tenancy va deploy arxitekturasi
short: Xavfsizlik va deploy
en: Trust boundaries, tenant isolation, data residency, release strategies
zone: navy
zonename: Qarorlar
roadmap: System Design: 12, 27, 32-haftalar
time: 6–7 soat
versions: PostgreSQL 19 RLS · “Shaxsga doir ma’lumotlar” qonuni (2026-03-27)
lead: Ikki savolni kod yozishdan oldin o‘ylash kerak: tizimda kimga ishonamiz va yangi versiyani qanday chiqaramiz. Birinchisi — bitta tashkilot boshqasining ma’lumotini ko‘rib qolmasligi uchun. Ikkinchisi — xato kod hamma foydalanuvchiga yetib bormasligi uchun. Ikkalasini ham keyin qo‘shish juda qiyin.
---

::: oddiy telefon / Mijozlar / har xil tashkilot | darvoza / Chegara / aralashmaydi | konveyer / Yangi versiya / asta-sekin chiqadi
Ko‘p qavatli uyda har kvartiraning o‘z kaliti bor, qo‘shni kira olmaydi. Liftni almashtirganda esa hamma uyni birdan to‘xtatishmaydi: avval bitta yo‘lakda sinashadi. Bob shu ikki narsa haqida: devor va ehtiyotkor yangilash.
- Tashkilotlarni ishonchli ajratasiz
- Yangi versiyani oz odamda sinab chiqarasiz
- Xato bo‘lsa daqiqada qaytarasiz
:::

## Ishonch chegaralari

**Bu nima.** Tizimning bir qismidan ikkinchisiga ma’lumot o‘tadigan va **tekshirilishi shart** bo‘lgan joylar. Chizmada shu joylar chiziq bilan belgilanadi.

::: sim ishonch-chegara | Tashqaridan kelgan so‘rov, navbat ortidagi fon dasturi va AI javobi: qaysi biri tekshirilmay qoladi?
:::

Har shunday joyda to‘rt savol:

1. **Kim?** — so‘rayotgan kimligini isbotladimi: tizimga kirgan, imzosi bor.
2. **Nimaga ruxsati bor?** — shu tashkilotdanmi, roli yetadimi, aynan shu obyektga haqlimi.
3. **Yuborgani to‘g‘rimi?** — shakli, hajmi, turi.
4. **Iz qoldimi?** — kim, qachon, nima qilgani yozildimi.

Ko‘p unutiladigan joylar:

- **Navbat.** Fon dasturi xabarga ko‘r-ko‘rona ishonadi. Xabardagi `tenantId` to‘g‘rimi? Fon dasturi ham faqat shu tashkilot ma’lumotini ko‘radigan bo‘lsin.
- **AI javobi.** Foydalanuvchi yozgan matn AI’ga kirgan, demak javobiga ham ishonib bo‘lmaydi: sahifaga HTML qilib qo‘yilmaydi, buyruq sifatida bajarilmaydi ([4-tom, 11-bob](#t4-bob-11)).
- **Ichki tarmoq.** “Ichkarida, demak xavfsiz” degan fikr bitta dastur buzilguncha to‘g‘ri. **Zero trust** — har dastur har so‘rovni tekshiradi, ichkaridan kelsa ham.
- **CI/CD.** Unda haqiqiy serverning kalitlari bor, demak uni ham himoya qilish kerak.

### Qisqa threat model

**Bu nima.** Yangi imkoniyat qo‘shishdan oldin 15 daqiqa “kim va qanday zarar qilishi mumkin?” deb o‘ylash. Ma’lumot yo‘lini chizasiz, har joyda so‘raysiz: soxtalashtirsa-chi, o‘zgartirsa-chi, sizib chiqsa-chi, to‘xtatib qo‘ysa-chi? Natija 3–5 qatorli jadval: **xavf → himoya → kim, qachon qiladi**. Misol — [2-tom, 10-bob](#t2-bob-10).

## Multi-tenancy

**Bu nima.** Bitta tizimdan ko‘p tashkilot foydalanadi, lekin hech kim boshqasining ma’lumotini ko‘rmaydi. Har tashkilot **tenant** deyiladi. Uch yo‘l:

| | Bitta jadval + `tenant_id` | Har biriga alohida sxema | Har biriga alohida baza |
|---|---|---|---|
| Narxi | Eng arzon | O‘rtacha | Qimmat |
| Ajratilishi | Kod va baza qoidasiga (RLS) bog‘liq | Kuchliroq | Eng kuchli |
| Jadvalni o‘zgartirish | Bir marta | Har birida | Har birida |
| Nechta tashkilot | Millionlab | Yuzlab | O‘nlab |
| Bittasini tiklash, ko‘chirish | Qiyin | Oson | Juda oson |
| Kimga | Ko‘p onlayn xizmatlarga | O‘rta kompaniyalar bilan ishlasangiz | Bank, davlat |

Amalda **aralash** bo‘ladi: hamma bitta jadvalda, uchta yirik mijoz alohida bazada. Shuning uchun “qaysi tashkilot qaysi bazada” degan jadvalni boshidanoq qo‘ying.

::: sim tenant | Birinchi variantda sizib chiqishni ko‘ring, keyin bir xil xato RLS bilan nima bo‘lishini solishtiring.
:::

Ajratish faqat bazada emas. Tekshirib chiqing:

- [ ] Kesh kaliti, navbatdagi xabar, fayl yo‘li (`tenants/42/…`), qidiruv, vektorlar — hammasida tashkilot raqami bor.
- [ ] `FOREIGN KEY (tenant_id, project_id)`: vazifani begona loyihaga ulab bo‘lmaydi.
- [ ] Yozuvlarda (log) tashkilot raqami bor, shaxsiy ma’lumot yo‘q.
- [ ] Admin sahifasi va hisobotlar tekshirilgan: ma’lumot eng ko‘p shu yerdan sizib chiqadi.
- [ ] Har manzil uchun avtomatik test: “boshqa tashkilotdan so‘ralsa — 404”.

### Shovqinli qo‘shni

Bitta tashkilot 200 000 ta vazifa yuklayapti, qolgan 999 tasi sekinlashdi. Ma’lumot sizmadi, lekin bittasi hammaga xalal berdi. Himoya:

- Har tashkilotga chegara: soniyasiga so‘rov, disk, AI uchun pul.
- Navbatda **adolat**: tashkilotlardan navbatma-navbat bittadan olish (mashqda yozasiz).
- Og‘ir ishlarga alohida fon dasturlari.
- Kuzatuv: eng ko‘p yuk berayotgan 10 ta tashkilot doim ko‘rinib tursin.

### Ma’lumot qayerda saqlanadi

::: new O‘zbekistonda qoida o‘zgardi: 2026-yil 27-mart
2021-yildan beri fuqarolarning shaxsiy ma’lumotlari O‘zbekistondagi serverda saqlanishi shart edi. Endi **faqat uch tur** majburiy mamlakat ichida qoladi: **biometrik** (yuz, barmoq izi), **genetik** va **telekom operatorlari abonentlari** ma’lumotlari.

Qolganini chet elda saqlash mumkin, agar quyidagilardan biri bajarilsa: davlat yetarli himoya ta’minlaydiganlar ro‘yxatida; vakolatli organ tasdiqlagan standart shartnoma yoki korporativ qoidalar bor; belgilangan xalqaro standartlarga rioya qilinadi.
:::

Dizaynga ta’siri: yuz tanish rasmi va ovoz namunasi — biometrik, mamlakat ichida saqlanadi. Ism, telefon, vazifa matni shartlar bilan chet elda bo‘lishi mumkin. Bu yuridik maslahat emas: ishga tushirishdan oldin yurist va [lex.uz](https://lex.uz/uz/docs/-8099215) dagi matn bilan tekshiring.

Yevropa mijozlari bo‘lsa, ularning qonuni (GDPR) ham bor: ma’lumotni so‘ralganda o‘chirish, u bilan ishlaydigan har kompaniya bilan shartnoma. AI’ga yuboriladigan matn ham shunga kiradi.

## Deploy arxitekturasi

**Bu nima.** Yangi versiyani serverga chiqarish usuli. Maqsad: xato bo‘lsa, kam odam ko‘rsin va bir daqiqada eskisiga qaytish mumkin bo‘lsin.

::: sim deploy | Har usulda “Yangi versiyada xato bor” ni belgilang va nechta so‘rov xato bilan tugaganini solishtiring.
:::

| Usul | Qanday | Sayt to‘xtaydimi | Xato bo‘lsa | Qo‘shimcha server | Qachon |
|---|---|---|---|---|---|
| Recreate | Hammasini o‘chirib, yangisini yoqish | Ha | Hamma ko‘radi | Yo‘q | Faqat xodimlar uchun dastur |
| **Rolling** | Serverlarni bittadan almashtirish | Yo‘q | Asta-sekin tarqaladi | +1 | Odatdagi tanlov |
| Blue-green | Yangisini yonida qurib, birdan o‘tish | Yo‘q | Hamma ko‘radi, lekin bir zumda qaytadi | 2 barobar | Muhim, odami kam |
| **Canary** | Avval 1–5 % odamga | Yo‘q | 1–5 % ko‘radi | +1 | Odam ko‘p, kuzatuv yaxshi |

### Deploy va reliz — boshqa-boshqa narsa

**Deploy** — kod serverga chiqdi. **Reliz** — foydalanuvchi uni ko‘rdi. Ularni **feature flag** ajratadi: kod ichidagi yoqish-o‘chirish tugmasi. Kod o‘chiq holda chiqadi, ertasi kuni 5 % odamga, keyin hammaga yoqiladi. Xato bo‘lsa, tugma o‘chiriladi, qayta chiqarish kerak emas.

Har tugmaning egasi va o‘chirish sanasi bo‘lsin. Yig‘ilib qolsa, qaysi biri nima qilishini hech kim bilmay qoladi.

### Bazani o‘zgartirish: expand va contract

Yangilash paytida eski va yangi kod **bir vaqtda** ishlaydi, demak baza ikkalasiga ham mos bo‘lishi kerak. Ustun nomini to‘g‘ridan-to‘g‘ri o‘zgartirsangiz (`RENAME COLUMN`), eski kod shu zahoti ishdan chiqadi. Shuning uchun avval yangisi **qo‘shiladi**, keyin eskisi **olib tashlanadi**.

::: sim expand-contract | Avval bitta `RENAME`, keyin to‘rt bosqich: har qadamda v1 ishlayaptimi?
:::

Qoidalar: har qadam alohida chiqariladi; eskisi kamida bir hafta keyin o‘chiriladi; katta jadvalga indeks `CONCURRENTLY` bilan qo‘shiladi (jadval to‘xtab turmaydi); eski ma’lumot bo‘laklab ko‘chiriladi. Kod eskisiga qaytarilsa ham, baza **qaytarilmaydi**, bunga ehtiyoj ham yo‘q: u ikkalasiga mos. Kodi — [3-tom, 6-bob](#t3-bob-6).

### Rollback rejasi

**Rollback** — eski versiyaga qaytish. Chiqarishdan **oldin** javob bering: nimaga qarab qaytamiz (xato 1 % dan oshsa, sayt 2 barobar sekinlashsa), kim hal qiladi, qancha vaqt oladi, qaytarib bo‘lmaydigan qadam bormi? Bitta buyruq bo‘lsin va oldindan sinab ko‘rilsin.

Tunda, shoshib yangi kod yozib tuzatish — yomon reja. Avval qaytaring, ertalab tuzating.

### Capstone uchun reliz rejasi

Yakuniy loyiha uchun tayyor tartib:

1. Kod `main` ga qo‘shiladi, CI testlarni o‘tkazib, image yig‘adi.
2. Bazaga **yangisi qo‘shiladi**, eskisiga tegilmaydi.
3. Serverlar bittadan yangilanadi.
4. 15 daqiqa kuzatiladi: xatolar, tezlik, navbat.
5. Yangi imkoniyat 5 % odamga, keyin 50 %, keyin hammaga ochiladi.
6. Bir haftadan keyin bazadan **eskisi olib tashlanadi**.

**Qaytarish:** tugmani o‘chirish — soniyalar, oldingi versiyani qo‘yish — bir daqiqa.

## Tipik xatolar

- **Tashkilot raqami so‘rovdan olinadi** (`?tenant=42`). Faqat tekshirilgan kirish ma’lumotidan oling.
- **Baza qoidasi (RLS) bor, lekin dastur bosh administrator nomidan ulanadi** — qoida umuman ishlamaydi.
- **Sinov va haqiqiy muhitda bitta kalit.** Sinov buzilsa, haqiqiysi ham buziladi.
- **Juma oqshomi katta yangilash.** Kichik va tez-tez chiqaring: xato ehtimoli ham, uni qidirish joyi ham kam.
- **5 daqiqada 40 ta so‘rov keldi — “yaxshi”.** Xulosa uchun yetarli son kerak (mashqda).

## Mashqlar

:::: ex o‘rta | Foizli flag
`isOn(flag, userId)` yozing. `flag = { name, percent, allow = [], deny = [] }`, `hash(text)` tayyor (0…2³²−1).

- `deny` dagilar — hech qachon, `allow` dagilar — har doim (`deny` ustun);
- qolganlar: `hash(name + ':' + userId)` ni 0…100 oralig‘iga keltirib, `percent` dan kichik bo‘lsa — yoqiq;
- bitta foydalanuvchi har safar **bir xil** javob oladi; foiz 5 dan 20 ga oshsa, avval yoqilganlar **yoqiq qoladi**;
- turli flag’larda turli odamlar tushsin (shuning uchun nom xeshga kiradi);
- `percent: 0` — hech kim (ro‘yxatdan tashqari), `100` — hamma.
::: ans
```js
function isOn({ name, percent, allow = [], deny = [] }, userId) {
  if (deny.includes(userId)) return false
  if (allow.includes(userId)) return true
  return (hash(`${name}:${userId}`) / 2 ** 32) * 100 < percent
}
```
`Math.random() < 0.05` — eng ko‘p uchraydigan xato: foydalanuvchi sahifani yangilasa, funksiya yo‘qolib qoladi. Nom xeshga kirmasa, har doim o‘sha 5 % odam sinov quyoniga aylanadi.
:::
::::

:::: ex qiyin | Canary qarori
`decide({ base, canary }, rules)` yozing. Ikkala tomonda `{ requests, errors, p95 }`. `rules = { minRequests: 500, maxErrorDelta: 0.01, maxLatencyRatio: 1.2, hardErrorRate: 0.1 }` — standart qiymatlar shu. Natija `{ action, reason }`:

1. Canary xatosi `hardErrorRate` dan yuqori **va** kamida 50 so‘rov bo‘lsa — kutmasdan `rollback`, sabab `'hard'`;
2. canary so‘rovlari `minRequests` dan kam — `wait`, `'traffic'`;
3. canary xato ulushi baza ulushidan `maxErrorDelta` dan ko‘p oshsa — `rollback`, `'errors'`;
4. canary p95 > base p95 × `maxLatencyRatio` — `rollback`, `'latency'`;
5. aks holda `promote`, `'ok'`.

Nolga bo‘linmasin: so‘rov 0 bo‘lsa, ulush 0. `base` da so‘rov yo‘q bo‘lsa (solishtirib bo‘lmaydi) — `wait`, `'baseline'` (2-qoidadan keyin tekshiriladi).
::: ans
```js
function decide({ base, canary }, rules = {}) {
  const { minRequests = 500, maxErrorDelta = 0.01, maxLatencyRatio = 1.2, hardErrorRate = 0.1 } = rules
  const rate = s => (s.requests ? s.errors / s.requests : 0)
  if (canary.requests >= 50 && rate(canary) > hardErrorRate) return { action: 'rollback', reason: 'hard' }
  if (canary.requests < minRequests) return { action: 'wait', reason: 'traffic' }
  if (!base.requests) return { action: 'wait', reason: 'baseline' }
  if (rate(canary) - rate(base) > maxErrorDelta) return { action: 'rollback', reason: 'errors' }
  if (canary.p95 > base.p95 * maxLatencyRatio) return { action: 'rollback', reason: 'latency' }
  return { action: 'promote', reason: 'ok' }
}
```
Canary **bir vaqtdagi** eski versiya bilan solishtiriladi, kechagi bilan emas: hozir hamma joyda xato ko‘p bo‘lishi mumkin (provayder yiqilgan) — bu yangi versiyaning aybi emas.
:::
::::

:::: ex qiyin | Shovqinli qo‘shni
`FairQueue` yozing — tenant’lar bo‘yicha adolatli navbat:

- `push(tenant, job)`;
- `next()` — `{ tenant, job }`: ishi bor tenant’lardan **navbatma-navbat**. Bitta tenant 10 000 ta ish qo‘shsa ham, boshqasining bitta ishi ko‘pi bilan bitta aylanadan keyin chiqadi. Hech narsa yo‘q yoki hamma limitda bo‘lsa — `null`;
- bitta tenant’ning ishlari o‘zaro tartibini saqlaydi (FIFO);
- `new FairQueue({ perTenant })` — bir tenant’dan bir vaqtda bajarilayotgan ishlar ko‘pi bilan `perTenant` ta; `done(tenant)` joyni bo‘shatadi;
- `size` — kutayotgan ishlar soni.
::: ans
```js
class FairQueue {
  constructor({ perTenant = Infinity } = {}) { this.perTenant = perTenant; this.q = new Map(); this.running = new Map(); this.size = 0 }
  push(tenant, job) {
    if (!this.q.has(tenant)) this.q.set(tenant, [])
    this.q.get(tenant).push(job)
    this.size++
  }
  next() {
    for (const [tenant, jobs] of this.q) {
      if ((this.running.get(tenant) ?? 0) >= this.perTenant) continue
      const job = jobs.shift()
      this.q.delete(tenant)                       // aylananing oxiriga o‘tadi
      if (jobs.length) this.q.set(tenant, jobs)
      this.running.set(tenant, (this.running.get(tenant) ?? 0) + 1)
      this.size--
      return { tenant, job }
    }
    return null
  }
  done(tenant) {
    const n = (this.running.get(tenant) ?? 0) - 1
    if (n > 0) this.running.set(tenant, n)
    else this.running.delete(tenant)
  }
}
```
`Map` qo‘shilish tartibini saqlaydi: o‘chirib qayta qo‘shish — “navbat oxiriga o‘tish”. BullMQ Pro’dagi *groups* shu ishni Redis’da qiladi. Massiv `shift()` katta navbatda sekin — haqiqiy kodda aylanma bufer.
:::
::::

:::: ex o‘rta | Qayerda saqlaymiz
Klinikalar uchun onlayn xizmat yasayapsiz. Mijozlar — O‘zbekistondagi 40 ta klinika, ikkitasi davlat klinikasi. Unda shunday ma’lumotlar bor:

- bemor ismi, telefoni, tashxisi;
- UZI suratlari;
- yuz tanish orqali kirish;
- qo‘ng‘iroqlar yozuvi;
- AI yozgan tashxis xulosasi.

Har biri uchun jadval qilib yozing: qayerda saqlanadi, klinikalar bir-biridan qanday ajratiladi, AI’ga nima yuboriladi?
::: ans
| Ma’lumot | Qayerda | Izoh |
|---|---|---|
| Yuz shabloni | Mamlakat ichida, iloji bo‘lsa **qurilmaning o‘zida** (passkey) | Biometrik. Serverda saqlamaslik — eng yaxshi himoya |
| Qo‘ng‘iroq yozuvi | Mamlakat ichida | Ovoz namunasi biometrik deb qaralishi mumkin — yurist hal qiladi |
| Tashxis, UZI | Mamlakat ichida (ehtiyotkor tanlov) | Tibbiy sir; genetik tahlil natijasi bo‘lsa — majburiy |
| Ism, telefon | Asosiy baza bilan birga | Chet elda — faqat qonundagi shartlar bilan |
| Texnik log, metrika | Chet elda ham bo‘ladi | Shaxsiy ma’lumotsiz |

**Tenant:** 38 klinika — umumiy baza + RLS, ikki davlat klinikasi — alohida baza (shartnoma talabi, alohida backup). **AI:** ism, telefon, manzil olib tashlanadi, bemor o‘rniga tasodifiy raqam; provayder bilan ma’lumotni qayta ishlash shartnomasi; xulosa — tavsiya, tasdiqlovchi — shifokor. Javob yuridik tekshiruvdan o‘tadi: bu yerda dasturchi savollarni tayyorlaydi, qarorni yolg‘iz qabul qilmaydi.
:::
::::

::: q
1. Ishonch chegarasi nima va navbat nega chegara hisoblanadi?
   = Ma’lumot boshqa ishonch darajasiga o‘tadigan joy — u yerda hammasi tekshiriladi. Navbatdagi xabarni boshqa kod (yoki xato versiya) yozgan bo‘lishi mumkin: worker tenant va sxemani qayta tekshiradi.
2. Umumiy jadval, alohida sxema, alohida baza: SaaS uchun standart qaysi va qachon chekinasiz?
   = Umumiy jadval + `tenant_id` + RLS. Yirik yoki qonuniy talabi bor mijoz alohida bazaga chiqariladi. Shuning uchun `tenant → baza` xaritasi boshidan bo‘lsin.
3. RLS yoqilgan, lekin ishlamayapti. Birinchi nimani tekshirasiz?
   = Ilova qaysi rol bilan ulanyapti: superuser, `BYPASSRLS` yoki jadval egasi siyosatni ko‘rmaydi. So‘ng kontekst tranzaksiya ichida `SET LOCAL` bilan qo‘yilganini. [Simulyatsiya](#lab-tenant)
4. O‘zbekistonda qaysi ma’lumotlar 2026-yil martidan keyin ham faqat mamlakat ichida saqlanadi?
   = Biometrik, genetik va telekom operatorlari abonentlarining ma’lumotlari. Boshqa shaxsiy ma’lumotlar qonundagi shartlardan biri bajarilsa chet elda saqlanishi mumkin.
5. Deploy va reliz farqi nima, ularni nima ajratadi?
   = Deploy — kod serverda, reliz — foydalanuvchi ko‘rdi. Feature flag ajratadi: kod o‘chiq holda chiqadi, keyin foizlab yoqiladi va xatoda bir zumda o‘chadi.
6. Rolling deploy’da `RENAME COLUMN` nega xavfli?
   = Eski versiya hali ishlayapti va eski nomni so‘raydi — darhol yiqiladi. Expand → ikkalasiga yozish → to‘ldirish → yangidan o‘qish → contract.
7. Canary qachon foydasiz?
   = Trafik kam bo‘lsa: 5 % — soatiga bir necha so‘rov, statistik xulosa chiqmaydi. Bunday joyda feature flag bilan ichki foydalanuvchilar yoki blue-green yaxshiroq. [Solishtiring](#lab-deploy)
:::

::: src
- [Kun.uz: shaxsga doir ayrim ma’lumotlarni chet elda saqlashga ruxsat berildi](https://kun.uz/kr/news/2026/03/28/shaxsga-doir-ayrim-malumotlarni-ozbekistondan-tashqarida-saqlashga-ruxsat-berildi)
- [Lex.uz: o‘zgartirish kirituvchi qonun](https://lex.uz/uz/docs/-8099215)
- [PostgreSQL: Row Security Policies](https://www.postgresql.org/docs/19/ddl-rowsecurity.html)
- [AWS SaaS Lens: Tenant isolation](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html)
- [Martin Fowler: Feature Toggles](https://martinfowler.com/articles/feature-toggles.html)
- [Martin Fowler: Parallel Change](https://martinfowler.com/bliki/ParallelChange.html)
- [OWASP: Threat Modeling](https://owasp.org/www-community/Threat_Modeling)
:::
