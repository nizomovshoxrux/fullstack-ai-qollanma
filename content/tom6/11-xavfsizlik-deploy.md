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
lead: Ikki savol butun dizaynga ta’sir qiladi: kimga ishonamiz va yangi versiyani qanday chiqaramiz. Birinchisi — bitta tashkilot boshqasining vazifasini ko‘rib qolmasligi, ikkinchisi — xato kod hamma foydalanuvchiga yetib bormasligi haqida. Ikkalasi ham keyin qo‘shib bo‘lmaydigan narsalar: dizayn paytida o‘ylanadi.
---

## Ishonch chegaralari

**Vazifasi.** Diagrammada “shu chiziqdan o‘tgan har narsa tekshiriladi” degan joylarni belgilash.

::: sim ishonch-chegara | Tashqaridan kelgan so‘rov, navbat ortidagi worker va AI javobi.
:::

Har chegarada to‘rt savol:

1. **Kim?** — autentifikatsiya: sessiya, imzo, mTLS, ish yuklamasi identifikatori (workload identity).
2. **Nimaga ruxsati bor?** — avtorizatsiya: tenant, rol, obyekt.
3. **Yuborgani to‘g‘rimi?** — sxema, hajm, tur.
4. **Iz qoldimi?** — audit: kim, qachon, nima.

Ko‘p unutiladigan chegaralar:

- **Navbat.** Worker xabarga ko‘r-ko‘rona ishonadi. Xabarda `tenantId` bor — uni yuborgan kod to‘g‘ri qo‘yganmi? Worker ham tenant kontekstida ishlasin.
- **AI javobi.** Foydalanuvchi matni promptga kirdi — demak javob ham **ishonchsiz kiritma**: HTML sifatida chiqarilmaydi, buyruq sifatida bajarilmaydi ([4-tom, 11-bob](#t4-bob-11)).
- **Ichki tarmoq.** “VPN ichida — demak xavfsiz” degan taxmin bitta buzilgan konteynerdan keyin tugaydi. **Zero trust**: har servis har so‘rovni tekshiradi.
- **CI/CD.** Unda production kaliti bor, ya’ni u ham production.

### Qisqa threat model

Har yangi funksiya uchun 15 daqiqa. Oqimni chizasiz, chegaralarni belgilaysiz, har birida STRIDE bo‘yicha so‘raysiz (soxtalashtirish, o‘zgartirish, inkor, sizib chiqish, to‘xtatish, huquq oshirish). Natija — 3–5 qatorli jadval: **xavf → himoya → kim, qachon**. To‘liq misol — [2-tom, 10-bob](#t2-bob-10).

## Multi-tenancy

**Vazifasi.** Bitta tizim ko‘p tashkilotga xizmat qiladi, hech kim boshqasini ko‘rmaydi va sezmaydi.

| | Umumiy jadval + `tenant_id` | Har tenant’ga sxema | Har tenant’ga baza |
|---|---|---|---|
| Narx | eng arzon | o‘rta | qimmat |
| Ajratish | kod va RLS’ga bog‘liq | kuchliroq | eng kuchli |
| Migratsiya | bitta | N ta | N ta |
| Tenant soni | millionlab | yuzlab | o‘nlab |
| Bittasini tiklash, ko‘chirish | qiyin | oson | juda oson |
| Kimga | SaaS standarti | o‘rta B2B | bank, davlat, maxsus shartnoma |

Amalda **aralash**: hamma — umumiy jadvalda, uchta yirik mijoz — alohida bazada. Shuning uchun `tenant → qaysi baza` jadvalini boshidanoq qo‘ying, hozir hamma bitta qiymatga ega bo‘lsa ham.

::: sim tenant | Birinchi variantda sizib chiqishni ko‘ring, keyin bir xil xato RLS bilan nima bo‘lishini solishtiring.
:::

Ajratish faqat bazada emas — tekshiruv ro‘yxati:

- [ ] Kesh kaliti, navbat xabari, fayl yo‘li (`tenants/42/…`), qidiruv indeksi, vektorlar — hammasida tenant.
- [ ] Kompozit cheklov: `FOREIGN KEY (tenant_id, project_id)` — vazifa begona loyihaga ulanmaydi.
- [ ] Log va metrikada tenant bor, lekin shaxsiy ma’lumot yo‘q.
- [ ] Admin paneli va hisobotlar: eng ko‘p sizib chiqish aynan shu yerda.
- [ ] Avtomatik test: har endpoint uchun “boshqa tenant bilan — 404”.

### Shovqinli qo‘shni

Bitta tashkilot 200 000 ta vazifani import qilmoqda — qolgan 999 tasi sekinlashdi. Ma’lumot sizmadi, lekin ajratish buzildi. Himoya:

- Tenant bo‘yicha rate limit va kvota (so‘rov, disk, AI token).
- Navbatda **adolatli taqsimot**: tenant’lardan navbatma-navbat (mashqda yozasiz).
- Og‘ir amallarga alohida worker’lar.
- Metrika: eng ko‘p yuk berayotgan 10 tenant — doskaning birinchi grafigi.

### Ma’lumot qayerda saqlanadi

::: new O‘zbekistonda qoida o‘zgardi: 2026-yil 27-mart
2021-yildan beri fuqarolarning shaxsiy ma’lumotlari O‘zbekistondagi serverda saqlanishi shart edi. Yangi tahrirda **faqat uch tur** majburiy ravishda mamlakat ichida qoladi: **biometrik**, **genetik** va **telekom operatorlari abonentlari** ma’lumotlari.

Qolganini chet elda saqlash va qayta ishlash mumkin — quyidagilardan biri bajarilsa: davlat teng himoya ta’minlaydiganlar ro‘yxatida; vakolatli organ tasdiqlagan standart shartnoma yoki korporativ qoidalar qabul qilingan; belgilangan xalqaro standartlarga rioya qilinadi.
:::

Dizaynga ta’siri: yuz tanish (Face ID) rasmi va ovoz namunasi — biometrik, demak mahalliy saqlash. Ism, telefon, vazifa matni — chet el regionida bo‘lishi mumkin, lekin shartlar bilan. Bu — texnik mo‘ljal, yuridik maslahat emas: production’dan oldin yurist va [lex.uz](https://lex.uz/uz/docs/-8099215) dagi matn bilan tekshiring.

Yevropa mijozlari bo‘lsa — GDPR: qonuniy asos, o‘chirish huquqi, DPA. AI provayderga yuborilayotgan matn ham shu ro‘yxatda.

## Deploy arxitekturasi

**Vazifasi.** Yangi versiyani shunday chiqarish: xato bo‘lsa — kam odam ko‘rsin va bir daqiqada qaytsin.

::: sim deploy | Har strategiyada “v2 da xato bor”ni yoqing va “xato ko‘rgan so‘rovlar” sonini solishtiring.
:::

| Strategiya | To‘xtash | Xato bo‘lsa | Qo‘shimcha server | Qachon |
|---|---|---|---|---|
| Recreate | bor | hamma ko‘radi | yo‘q | Ichki asbob |
| **Rolling** | yo‘q | asta tarqaladi | +1 nusxa | Standart |
| Blue-green | yo‘q | hamma, lekin bir zumda qaytadi | ×2 | Muhim, kam trafikli |
| **Canary** | yo‘q | 1–5 % | +1 nusxa | Trafik ko‘p, metrika yaxshi |

### Deploy va reliz — boshqa-boshqa narsa

**Deploy** — kod serverga bordi. **Reliz** — foydalanuvchi ko‘rdi. Ularni **feature flag** ajratadi: kod tushda, o‘chiq holda chiqadi; ertalab 5 % ga, keyin hammaga yoqiladi. Xato bo‘lsa — flag o‘chadi, deploy kerak emas.

Flag’larning ham umri bor: har birida egasi va o‘chirish sanasi. Ikki yillik 80 ta flag — 2⁸⁰ ta holat, ularni hech kim sinamagan.

### Bazani o‘zgartirish: expand va contract

Rolling’da v1 va v2 **bir vaqtda** ishlaydi, demak baza ikkalasiga ham mos bo‘lishi shart. `RENAME COLUMN` — v1 ni shu zahoti yiqitadi.

::: sim expand-contract | Avval bitta `RENAME`, keyin to‘rt bosqich: har qadamda v1 ishlayaptimi?
:::

Qoidalar: har qadam — alohida deploy; `DROP` — kamida bir hafta keyin; katta jadvalga indeks — `CONCURRENTLY`; to‘ldirish — bo‘laklab, orada pauza bilan. Kod rollback bo‘lsa ham migratsiya **qaytmaydi** — u oldinga mos bo‘lgani uchun qaytarish shart ham emas. Kodi — [3-tom, 6-bob](#t3-bob-6).

### Rollback rejasi

Deploy’dan **oldin** javob bering: nimaga qarab qaror qilamiz (xato > 1 %, p95 > 2×), kim qaror qiladi, qancha vaqt oladi, qaytarib bo‘lmaydigan qadam bormi? Bitta buyruq bilan, sinab ko‘rilgan.

**Oldinga tuzatish** (roll forward) — yaxshi reja emas: tunda, bosim ostida, sinalmagan yangi kod. Avval qaytaring, ertalab tuzating.

### Capstone uchun reliz rejasi

Roadmap’ning 32-haftalik mashqi: `main` ga merge → CI (test, build, image) → **expand** migratsiya → rolling deploy (2 nusxa, `readiness` bilan) → 15 daqiqa kuzatuv: xato ulushi, p95, navbat kechikishi → flag 5 % → 50 % → 100 % → bir haftadan keyin **contract** migratsiya. Qaytarish: flag o‘chirish (soniya) yoki oldingi image (daqiqa).

## Tipik xatolar

- **`tenant_id` so‘rovdan olinadi** (`?tenant=42`). Faqat sessiyadan.
- **RLS bor, lekin ilova superuser bilan ulanadi** — siyosat umuman ishlamaydi.
- **Hamma muhitda bitta kalit.** Staging buzilsa — production ham.
- **Juma oqshomi, katta deploy.** Kichik va tez-tez deploy — har birida xato ehtimoli ham, qidirish joyi ham kam.
- **Canary 5 daqiqa turdi, 40 ta so‘rov keldi — “yaxshi”.** Xulosa uchun yetarli son kerak (mashqda).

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
Klinikalar uchun SaaS: bemor ismi, telefoni, tashxisi, UZI suratlari, yuz tanish orqali kirish, qo‘ng‘iroqlar yozuvi, AI yordamida tashxis xulosasi. Mijozlar — O‘zbekistondagi 40 ta klinika, ikkitasi davlat klinikasi. Har ma’lumot turi uchun: qayerda saqlanadi, tenant modeli, AI’ga nima yuboriladi? Javobingizni jadval qilib yozing.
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
