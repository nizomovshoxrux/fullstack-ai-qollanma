---
num: 10
title: Arxitektura uslublari, DDD, C4 va ADR
short: Arxitektura va ADR
en: Architecture styles, DDD basics, C4 diagrams, decision records
zone: navy
zonename: Qarorlar
roadmap: System Design: 3–4, 7, 13–14, 26-haftalar
time: 6–7 soat
versions: C4 model · Structurizr DSL · Mermaid 13
lead: Hozirgacha serverlar va bazalar haqida gaplashdik. Endi dasturning **ichiga** kiramiz: kod qanday bo‘limlarga bo‘linadi, kim kimni chaqira oladi va ikki yildan keyin kelgan odam buni qanday tushunadi. Yaxshi tuzilgan kodning belgisi — bitta narsani o‘zgartirsangiz, faqat bitta joyga tegasiz.
---

::: oddiy odam / Jamoa / ikki yildan keyin | hujjat / Chizma va qaror / tushuntiradi | quti / Modullar / chegarasi aniq
Yaxshi oshxonada pichoq olish uchun butun shkafni bo‘shatmaysiz. Yaxshi tuzilgan kodda ham bitta narsani o‘zgartirish uchun bitta joyga tegasiz. Nega shunday joylashtirilganini esa devordagi varaq (ADR) aytadi: uni yozgan odam ketgan bo‘lishi mumkin.
- Kodni mustaqil bo‘limlarga ajratasiz
- Tizimni to‘rt darajada chizasiz
- Qarorlarni sababi bilan saqlaysiz
:::

## Arxitektura nima uchun kerak

**Nega kerak.** Kodni keyin o‘zgartirish oson bo‘lishi uchun.

O‘zingizni tekshiring: “To‘lov xizmatini almashtirsak, nechta fayl o‘zgaradi?”, “Vazifa qoidalarini bazasiz sinab ko‘ra olamanmi?”, “Yangi odam birinchi haftada foydali ish qila oladimi?”. Javob yomon bo‘lsa, muammo papka nomlarida emas, **kim kimga bog‘liqligida**.

::: sim arxitektura-uslub | Uch uslubning har birida “o‘zgardi” qadamini oching: nechta blok qizardi?
:::

| Uslub | Qanday tuzilgan | Qachon |
|---|---|---|
| **Qatlamli** | So‘rovni qabul qiluvchi → qoidalar → baza bilan ishlovchi, faqat pastga qarab chaqiradi | Oddiy ilova, kichik jamoa |
| **Hexagonal / Clean** | O‘rtada qoidalar, chetda baza va HTTP: ularni almashtirish oson | Qoidalar ko‘p va murakkab |
| **Vertical slice** | Har imkoniyat o‘z papkasida to‘liq | Bir-biriga bog‘liq bo‘lmagan imkoniyatlar ko‘p |
| **Modulli monolit** | Bitta dastur, ichida qat’iy ajratilgan bo‘limlar | **Ko‘p loyihaga eng to‘g‘risi** |
| **Mikroservislar** | Har bo‘lim alohida dastur, alohida baza | 50 dan ko‘p dasturchi, har xil yuk |

Ularni birga ishlatsa bo‘ladi: bitta dasturda murakkab bo‘lim hexagonal, oddiysi qatlamli bo‘lishi mumkin. Kodi va misollari — [2-tom, 11-bob](#t2-bob-11), frontendda — [1-tom, 8-bob](#bob-8).

### Mikroservis: nimani sotib olasiz

| Nima olasiz | Nima to‘laysiz |
|---|---|
| Har bo‘limni alohida yangilash | Bitta tranzaksiya yo‘q, Saga kerak |
| Alohida kengaytirish | Har chaqiruvda tarmoq xatosi bo‘lishi mumkin |
| Jamoalar bir-birini kutmaydi | Versiyalar va kelishuvlarni tekshirish |
| Har xil til va vosita | Har biriga alohida CI, kuzatuv, himoya |

Uch kishi 12 ta alohida dastur yozsa, natija yomon chiqadi: hammasini baribir birga yangilash kerak, orasida esa tarmoq bor. Avval bo‘limlarni bitta dastur ichida to‘g‘ri ajrating, keyin alohida qilish oson. Teskarisi juda qiyin.

## DDD asoslari

**DDD** (Domain-Driven Design) — kodni mijoz ishlatadigan so‘zlar va qoidalar atrofida qurish. To‘rt tushuncha yetadi.

**Umumiy til.** Mijoz “vazifa” desa, kodda ham `Task` bo‘lsin, `Item` yoki `Record` emas. Atamalar ro‘yxati loyihada turadi:

| Atama | Ma’nosi | Bu emas |
|---|---|---|
| Vazifa | Bitta odamga berilgan, muddati bor ish | Eslatma, izoh |
| Bajarildi | Ijrochi tugatdi va tekshiruvchi tasdiqladi | “Tugatdim” deb belgilash |
| A’zo | Tashkilotga qabul qilingan odam | Taklif olgan, hali kirmagan |

**Bounded context** — so‘zning ma’nosi o‘zgarmaydigan hudud. “Foydalanuvchi” kirish bo‘limida — login va parol, to‘lovda — pul to‘laydigan odam, vazifalarda — ijrochi. Hammasini bitta 40 maydonli `User` ga tiqmang, har bo‘limning o‘zinikini qiling.

**Aggregate** — birga o‘zgaradigan va qoidalari birga tekshiriladigan narsalar to‘plami. Tashqaridan faqat bosh obyekti orqali o‘zgartiriladi.

**Domen hodisasi** — “vazifa bajarildi” degan xabar (`TaskCompleted`). Boshqa bo‘limlar shu orqali biladi.

### Tasks aggregate

**Invariant** — har doim bajarilishi shart bo‘lgan qoida. Vazifada ular to‘rtta:

1. Bajarilgan vazifaning ijrochisi bor.
2. Ichki vazifalari ochiq bo‘lsa, vazifa yopilmaydi.
3. Arxivdagi loyihada vazifa yaratilmaydi.
4. Holat faqat shu tartibda o‘zgaradi: `todo → doing → review → done`, `review → doing`.

1, 2 va 4 — vazifaning o‘z qoidalari, ular `Task` ichida tekshiriladi. 3 — loyihaga tegishli, uni ikkalasini chaqiradigan kod tekshiradi. Izohlar-chi? Izoh vazifa qoidalariga ta’sir qilmaydi, demak **alohida**. Aks holda ikki kishi bir vaqtda izoh yozsa, bir-birini kutadi.

::: tip Aggregate hajmi
Kichik qiling. “Loyiha va uning hamma vazifalari” degan bitta katta obyekt har o‘zgarishda 500 qatorni o‘qiydi va hamma bir-birini kutadi.
:::

## C4: chizmani hamma bir xil o‘qisin

**Bu nima.** Tizimni bir nechta chizmada ko‘rsatish usuli: har biri boshqa yaqinlikda va bitta savolga javob beradi. Hamma narsani bitta rasmga tiqmaslik uchun.

::: sim c4 | TaskFlow’ni yaqinlashtiring. Har darajada so‘rang: bu chizmani kimga ko‘rsataman?
:::

Yaxshi diagramma qoidalari:

- Har qutida: **nomi, turi, texnologiyasi va vazifasi bir gapda**. Shunchaki “Service” degan quti hech narsa aytmaydi.
- Har strelkada: **nima** va **qanday**: “vazifalarni o‘qiydi, SQL”. Yo‘nalishi — kim so‘rasa, o‘shandan.
- Ranglar nimani bildirishi yozib qo‘yilsin.
- Chizmani matn ko‘rinishida saqlang (Mermaid, Structurizr): o‘zgarish ko‘rinadi, eskirib qolmaydi.

```text
C4Container
  Person(user, "Jamoa a’zosi")
  Container(web, "Web ilova", "Nuxt 4", "Sahifalar, SSR")
  Container(api, "API", "NestJS", "Biznes qoidalar")
  ContainerDb(db, "Baza", "PostgreSQL 19", "Vazifalar, outbox")
  Rel(user, web, "ishlatadi", "HTTPS")
  Rel(web, api, "so‘raydi", "JSON/HTTPS")
  Rel(api, db, "o‘qiydi va yozadi", "SQL")
```

::: izoh
`Person(user, "Jamoa a’zosi")` :: Foydalanuvchi.
`Container(web, "Web ilova", "Nuxt 4", "Sahifalar, SSR")` :: Dastur qismi: nomi, texnologiyasi, vazifasi.
`ContainerDb(db,` :: Baza.
`Rel(web, api, "so‘raydi", "JSON/HTTPS")` :: Strelka: kim, kimdan, nima qiladi, qanday.
:::

Birinchi ikki chizma har loyihada bo‘lsin, README’da. Uchinchisi faqat murakkab qism uchun.

## ADR: qaror nega qabul qilindi

**Bu nima.** Bitta muhim qaror yozilgan bir betlik hujjat. Yarim yildan keyin “nega Mongo emas?” degan savolga ikki daqiqada javob topiladi.

Namuna:

```markdown
# ADR-005 · Embedding’lar uchun PostgreSQL + pgvector
Holat: qabul qilindi · 2026-10-14

## Kontekst
Yordamchi uchun embedding saqlash va qidirish kerak. Kutilgan hajm ≤ 1 mln bo‘lak; har qidiruvda tenant filtri; bitta dasturchi.

## Qaror
Mavjud PostgreSQL’ga pgvector qo‘shamiz, HNSW indeks, metadata bitta jadvalda.

## Muqobillar
- Alohida vektor baza — yana bitta backup va sinxronlash.
- Faqat matnli qidiruv — sinonimlarni topmaydi (evalda recall 0,41).

## Oqibatlar
+ bitta backup, SQL’da tenant filtri, tranzaksiya
− indeks qo‘shimcha RAM talab qiladi

## Qayta ko‘rish sharti
Bo‘laklar 10 mln dan oshsa yoki qidiruv p95 300 ms dan oshsa.
```

- Bitta hujjat — bitta qaror, bir bet.
- Qabul qilingani **o‘zgartirilmaydi**. Fikr o‘zgarsa, yangisi yoziladi, eskisiga “almashtirildi: ADR-012” deb qo‘yiladi.
- Boshqa variantlar kamida ikkita, nega rad etilgani **raqam bilan**.
- “Qayta ko‘rish sharti” o‘lchab bo‘ladigan bo‘lsin.

## Eski tizimni almashtirish

Hammasini boshidan yozish deyarli har doim cho‘ziladi va shu paytda ish to‘xtab turadi. **Strangler fig** usuli boshqacha: eski tizim oldiga yo‘naltiruvchi qo‘yiladi, bitta sahifa (`/reports`) yangisiga o‘tkaziladi, ishlasa — keyingisi. Har qadam foyda beradi va orqaga qaytarsa bo‘ladi. Bazani bosqichma-bosqich o‘zgartirish — [11-bobda](#t6-bob-11).

## Tipik xatolar

- **Papka bor, chegara yo‘q.** To‘lov bo‘limi vazifalar bo‘limining ichki fayllarini to‘g‘ridan-to‘g‘ri ishlatadi. Qoidani CI tekshirmasa, u ishlamaydi.
- **Aylanma bog‘liqlik.** Vazifalar → xabarlar → vazifalar. Birini ikkinchisisiz sinab bo‘lmaydi (mashqda topasiz).
- **Keraksiz murakkablik.** Oddiy ilovada bitta maydon qo‘shish uchun olti fayl o‘zgaradi.
- **Bir marta chizilgan rasm.** Ikki yil oldingi chizma yolg‘on gapiradi.

## Mashqlar

:::: ex o‘rta | Aylanma bog‘liqlik
`analyze(graph)` yozing. `graph` — `{ modul: [u import qiladigan modullar] }`. Natija:

- `cycle` — birinchi topilgan aylana: `['a', 'b', 'a']` ko‘rinishida (boshlanishi va oxiri bir xil) yoki `null`;
- `order` — aylana bo‘lmasa, modullarni qurish tartibi: har modul o‘zi import qilganlaridan **keyin**; tengida — alifbo bo‘yicha oldin; aylana bo‘lsa — `null`;
- ro‘yxatda kalit sifatida bo‘lmagan modul (masalan, tashqi) — bog‘liqligi yo‘q modul deb olinadi.
::: ans
```js
function analyze(graph) {
  const nodes = [...new Set([...Object.keys(graph), ...Object.values(graph).flat()])].sort()
  const deps = n => [...(graph[n] ?? [])].sort()
  const state = new Map(), path = []
  let cycle = null
  const visit = n => {
    if (cycle || state.get(n) === 'done') return
    if (state.get(n) === 'open') { cycle = [...path.slice(path.indexOf(n)), n]; return }
    state.set(n, 'open'); path.push(n)
    for (const d of deps(n)) visit(d)
    path.pop(); state.set(n, 'done')
  }
  nodes.forEach(visit)
  if (cycle) return { cycle, order: null }
  const left = new Map(nodes.map(n => [n, new Set(deps(n))])), order = []
  while (left.size) {
    const next = [...left.keys()].filter(n => left.get(n).size === 0).sort()[0]
    order.push(next); left.delete(next)
    for (const s of left.values()) s.delete(next)
  }
  return { cycle: null, order }
}
```
Uch holat: ko‘rilmagan, **ochiq** (hozirgi yo‘lda), tugagan. Ochiq tugunga qaytish — aylana. Aylanani uzish: umumiy qismni uchinchi modulga chiqarish yoki chaqiruvni hodisaga almashtirish.
:::
::::

:::: ex o‘rta | C4: Container darajasi
TaskFlow qanday katta qismlardan iborat va ular qanday gaplashadi? Shu chizmani (C4, Container darajasi) YAML’da yozing:

```yaml
system: TaskFlow
people:     { user: { name: …, does: … } }
containers: { web: { name: …, tech: …, does: … } }
external:   { claude: { name: …, does: … } }
relations:
  - { from: user, to: web, what: …, how: HTTPS }
```

- Qismlar: `web`, `api`, `worker`, `db`, `redis` va kamida ikkita tashqi tizim.
- Har qismda `tech` (texnologiyasi) va kamida 15 belgili `does` (vazifasi).
- Har qismga kamida bitta aloqa tegsin. `from`/`to` — mavjud nomlar, har aloqada `what` (nima) va `how` (qanday).
- Brauzerdagi `web` **bazaga yoki tashqi AI’ga to‘g‘ridan-to‘g‘ri** ulanmasin: kalitlar ko‘rinib qoladi.
::: ans
```yaml
system: TaskFlow
people:
  user: { name: Jamoa a’zosi, does: Vazifalarni yaratadi va kuzatadi }
containers:
  web:    { name: Web ilova, tech: Nuxt 4, does: Sahifalarni SSR bilan chizadi }
  api:    { name: API, tech: NestJS, does: Biznes qoidalar va ruxsatlar }
  worker: { name: Worker, tech: Node.js + BullMQ, does: Email va embedding’ni fonda bajaradi }
  db:     { name: Baza, tech: PostgreSQL 19, does: "Vazifalar, outbox va vektorlar" }
  redis:  { name: Redis, tech: Redis 8, does: "Kesh, navbat va pub/sub" }
external:
  claude: { name: Claude API, does: Xulosa va savol-javob }
  mail:   { name: Email xizmati, does: Bildirishnoma xatlari }
relations:
  - { from: user, to: web, what: ishlatadi, how: HTTPS }
  - { from: web, to: api, what: ma’lumot so‘raydi, how: JSON/HTTPS }
  - { from: api, to: db, what: o‘qiydi va yozadi, how: SQL }
  - { from: api, to: redis, what: kesh va navbatga qo‘yish, how: RESP }
  - { from: worker, to: redis, what: vazifalarni oladi, how: RESP }
  - { from: worker, to: db, what: natijani yozadi, how: SQL }
  - { from: worker, to: claude, what: xulosa so‘raydi, how: HTTPS }
  - { from: worker, to: mail, what: xat yuboradi, how: HTTPS }
```
`{ … }` ichida vergulli matn qo‘shtirnoqda bo‘lsin — aks holda YAML uni yangi maydon deb o‘qiydi.

Diagrammaga qarab savol tug‘iladi: Claude faqat worker’dan chaqirilsa, jonli oqim (SSE) qanday ishlaydi? Yaxshi chizma — bahs boshlaydigan chizma.
:::
::::

:::: ex o‘rta | ADR: kesh kerakmi
Vaziyat: doska sahifasi p95 — 480 ms. Tahlil: vaqtning 85 % i bitta SQL’da, u `project_id` bo‘yicha indekssiz ishlayapti. Bir hamkasb “Redis qo‘yaylik” deyapti.

Shu haqda ADR yozing. Bo‘limlar: `Kontekst`, `Qaror`, `Muqobillar` (kamida ikkita, ro‘yxat), `Oqibatlar` (`+` va `−` bilan boshlanadigan qatorlar), `Qayta ko‘rish sharti` (o‘lchanadigan son bilan). Sarlavha `# ADR-…`, 60 qatordan oshmasin.
::: ans
```markdown
# ADR-008 · Doska sahifasi: avval indeks, kesh emas
Holat: qabul qilindi · 2026-12-24

## Kontekst
Doska sahifasining p95 i 480 ms, maqsad — 200 ms. Trace bo‘yicha vaqtning 85 % i bitta so‘rovda: `tasks` jadvali `project_id` bo‘yicha ketma-ket o‘qiladi. Yuklama — 30 so‘rov/s, baza 25 % band.

## Qaror
`(project_id, status, position)` indeksini `CONCURRENTLY` bilan qo‘shamiz. Kesh qo‘shmaymiz.

## Muqobillar
- Redis kesh — hit’da tez, lekin har miss baribir 400 ms, invalidatsiya va yangi nosozlik nuqtasi qo‘shiladi.
- Kattaroq baza serveri — oyiga +$105, sabab esa yo‘qolmaydi.

## Oqibatlar
+ kod o‘zgarmaydi, p95 ~60 ms kutilmoqda
+ yangi komponent yo‘q
− har yozuvda indeks yangilanadi, diskda ~120 MB

## Qayta ko‘rish sharti
Indeksdan keyin ham p95 200 ms dan oshsa yoki baza 60 % dan ortiq band bo‘lsa.
```
Yaxshi ADR ko‘pincha “**qilmaymiz**” deydi. Rad etilgan variant va sababi yozilgani uchun ikki oydan keyin shu bahs qaytadan boshlanmaydi.
:::
::::

:::: ex o‘rta | Chegaralarni toping
O‘quv markazi tizimi: kurslar va darslar, o‘quvchilar guruhlari, dars jadvali va xonalar, to‘lov va qarzdorlik, o‘qituvchi oyligi, SMS xabarlar, davomat. Bounded context’larga bo‘ling, har birida asosiy aggregate va qo‘shnilariga beradigan bitta hodisani yozing. “O‘quvchi” so‘zi qaysi kontekstda nimani anglatadi?
::: ans
| Kontekst | Aggregate | Hodisa | “O‘quvchi” |
|---|---|---|---|
| Ta’lim dasturi | Kurs (darslari bilan) | `CoursePublished` | — |
| O‘quv jarayoni | Guruh (ro‘yxat, davomat) | `LessonHeld`, `StudentEnrolled` | Guruh a’zosi, davomati bor |
| Jadval | Xona bandligi | `LessonScheduled` | Faqat son: xonaga sig‘adimi |
| Moliya | Hisob (to‘lovlar, qarz) | `PaymentOverdue` | To‘lovchi — ko‘pincha ota-ona! |
| Oylik | O‘qituvchi hisob-kitobi | `PayrollClosed` | — |
| Xabarnoma | Xabar | — | Telefon raqami |

Davomat → `LessonHeld` → Moliya (dars uchun yechish) va Oylik (o‘qituvchiga hisoblash): uch modul bir-birini chaqirmaydi, hodisani tinglaydi. “To‘lovchi ≠ o‘quvchi” degan topilma — mijoz tilini tinglash natijasi, jadvallarni chizish emas.
:::
::::

::: q
1. Arxitekturaning asosiy maqsadi nima?
   = O‘zgarish narxini past ushlash: bitta talab bitta joyda o‘zgarsin. Buni papkalar emas, bog‘liqliklar yo‘nalishi belgilaydi.
2. Hexagonal arxitekturada port va adapter nima?
   = Port — domen kerakli deb e’lon qilgan interfeys (`TaskRepository`). Adapter — uning aniq bajarilishi (Prisma, test uchun xotira). Domen adapterni bilmaydi, shuning uchun bazasiz test qilinadi.
3. “Taqsimlangan monolit” nima?
   = Servislar alohida, lekin faqat birga deploy qilinadi va bir-birini sinxron chaqiradi: mikroservisning hamma narxi bor, foydasi yo‘q.
4. Aggregate chegarasini qanday topasiz?
   = Qaysi qoidalar bir zumda, birga rost bo‘lishi shart — o‘shalar bitta aggregate. Qolgani alohida, hodisa orqali. Kichik bo‘lgani yaxshi: bitta tranzaksiya — bitta aggregate.
5. C4’ning qaysi darajalari har loyihada kerak?
   = Context (tizim va atrofi) va Container (alohida ishga tushadigan qismlar). Component — murakkab servis uchun, Code — chizilmaydi. [Yaqinlashtiring](#lab-c4)
6. Qabul qilingan ADR eskirdi. Nima qilasiz?
   = Matnini o‘zgartirmaysiz: yangi ADR yoziladi, eskisi “almashtirildi” deb belgilanadi. O‘sha paytda nima ma’lum bo‘lgani — qimmatli ma’lumot.
7. Eski tizimni qanday xavfsiz almashtirasiz?
   = Strangler fig: oldiga proksi, yo‘llar bittadan yangisiga o‘tadi, har qadam o‘lchanadi va qaytariladi. To‘liq qayta yozish — eng xavfli variant.
:::

::: src
- [C4 model](https://c4model.com/)
- [Structurizr DSL](https://docs.structurizr.com/dsl)
- [Mermaid: C4 diagrams](https://mermaid.js.org/syntax/c4.html)
- [Michael Nygard: Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [Martin Fowler: Bounded Context](https://martinfowler.com/bliki/BoundedContext.html)
- [Vaughn Vernon: Effective Aggregate Design](https://www.dddcommunity.org/library/vernon_2011/)
- [Martin Fowler: Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html)
:::
