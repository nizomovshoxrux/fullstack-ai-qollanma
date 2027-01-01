---
num: 3
title: Kod agentiga vazifa berish: aniq prompt, tekshiriladigan maqsad, reja
short: Agentga vazifa berish
en: Prompting a coding agent — specific asks, verifiable goals, explore-plan-code
zone: blue
zonename: Poydevor
roadmap: 26-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · plan rejimi · /goal · /code-review
lead: Kod agentiga topshiriq berish — tajribali hamkasbga ish topshirishga o‘xshaydi. U loyihani o‘zi o‘qiydi, shuning uchun uzun yozish shart emas. Faqat u **o‘zi topa olmaydigan** narsani ayting: muammo qanday ko‘rinadi, nimaga tegmasin, ikki yo‘ldan qaysi biri va eng muhimi — tayyor ekanini **qanday tekshirsin**. Bobda aniq topshiriq, tekshirsa bo‘ladigan maqsad va katta ishni reja bilan qilish o‘rgatiladi.
---

::: oddiy odam / Siz / nima va nega | hujjat / Vazifa / aniq, tekshiriladigan | ai / Agent / bajaradi
Ustaga “vannaxonani yaxshila” desangiz, oxirida janjal chiqadi. “Jo‘mrak tomchilayapti, devorga tegmang, tugatgach suvni ochib ko‘rsating” desangiz — bir soatda tugaydi. Agentga ham belgi, chegara va qanday tekshirishni ayting.
- Agent adashmaydigan topshiriq yozasiz
- Katta ishni rejaga bo‘lasiz
- Tayyorligini o‘zi isbotlaydigan qilasiz
:::

## Agent nimani bilmaydi

Agent papkalarni, uslubni va testlarni sizdan tezroq topadi. “Loyihada Vue 3 va Pinia bor” deb yozish shart emas. U **topa olmaydiganlari**:

- yig‘ilishda kelishilgan qaror (“xatolar uchun endi `AppError`”);
- bitta odamning boshidagi tartib (saytni qanday chiqarish);
- testlar uchun kerakli sozlama;
- odam ko‘rgan muammo va siz kutgan natija;
- ikki to‘g‘ri yo‘ldan sizga ma’quli.

Yozishdan oldin o‘zingizdan so‘rang: agent buni kodni o‘qib **topa oladimi**? Topa olsa — yozmang.

## Aniq prompt

**Nega muhim.** Agent bilmagan narsasini so‘ramaydi, taxmin qiladi. Bir-ikki gap ko‘p tuzatishdan qutqaradi:

| Shunday emas | Shunday |
|---|---|
| “login bug’ni tuzat” | “Sessiya muddati tugagandan keyin login ishlamayapti. `src/auth/` dagi token yangilashni ko‘r, avval xatoni takrorlaydigan test yoz, keyin tuzat.” |
| “kalendar vidjeti qo‘sh” | “`TaskDueBadge.vue` dagi uslubga qarab oy tanlanadigan kalendar qil, yillar orasida o‘tish bilan. Yangi kutubxona qo‘shma.” |
| “testlarni yoz” | “`tasks.service.ts` dagi `reassign` uchun testlar: ijrochi yo‘q, arxivlangan vazifa, huquqi yo‘q foydalanuvchi. Mavjud `tasks.service.spec.ts` uslubida.” |
| “kod sekin” | “`GET /api/tasks?projectId=` 10 ming vazifada 2 soniya. `EXPLAIN ANALYZE` bilan sababini top, tuzat, oldin va keyingi vaqtni ko‘rsat.” |

Yaxshi topshiriqda besh narsa bo‘ladi: **qayerda** (fayl), **nima bo‘lyapti** va nima kutilgan, **qachon tayyor** (qaysi buyruq o‘tishi kerak), **nimaga tegmasin**, **qaysi yo‘l ma’qul**. Hammasi har safar shart emas, faqat agent bilmaydigani.

::: sim vazifa | Bitta gapda nechta savol javobsiz qolgan? Qatorlarni qo‘shib, ularni yoping.
:::

::: api @fayl · rasm · quvur (pipe) ¦ kontekst berish usullari
So‘z bilan tushuntirish o‘rniga narsaning o‘zini bering: `@` bilan fayl, `Ctrl+V` bilan ekran surati, `|` (quvur) bilan buyruq natijasi.

```bash
# sessiya ichida
> @src/auth/token.service.ts dagi refresh() nega ikki marta chaqiriladi?
> [Image #1] shu maketga qarab TaskCard’ni yangila, faqat CSS
# shell’dan
cat logs/api-error.log | claude -p "bu xatoning sababi nima, qaysi faylda?"
gh pr diff 128 | claude -p "shu diff’da xavfsizlik muammolari bormi?"
```

::: izoh
`> @src/auth/token.service.ts` :: Suhbat ichida: faylni ko‘rsatib savol berish.
`> [Image #1] shu maketga qarab` :: Qo‘yilgan rasmga qarab ishlash.
`cat logs/api-error.log | claude -p` :: Xato jurnalini to‘g‘ridan-to‘g‘ri berish.
`gh pr diff 128 | claude -p` :: Pull request’dagi o‘zgarishlarni tekshirtirish.
:::

**Kerak emas:** butun papkani `@` bilan qo‘shish. Agent keraklisini o‘zi topadi, siz esa joyni to‘ldirasiz.

**Tipik xato:** xatoni o‘z so‘zingiz bilan aytish (“qandaydir null xatosi”). Xatoning **asl matnini** to‘liq bering.
:::

**Qancha qilsin?** Agent odatda so‘ralganining eng kichigini qiladi. Ko‘prog‘i kerak bo‘lsa, ayting: “bo‘sh va xato holatlarini ham, klaviatura bilan ishlashini ham qil”. Teskarisi ham bor: “faqat shu funksiyani tuzat, boshqasiga tegma”.

Shunchaki o‘ylab ko‘rayotganda noaniq savol ham bo‘laveradi: “bu faylda nimani yaxshilagan bo‘larding?”

## Tekshiriladigan maqsad

**Nega eng muhimi.** Agentga o‘z ishini tekshirish yo‘lini bersangiz, u xatosini o‘zi topib tuzatadi. Bermasangiz, “ko‘rinishidan tayyor” bo‘lganda to‘xtaydi va xatosini **siz** topasiz.

Tekshirish — javobi “o‘tdi” yoki “o‘tmadi” bo‘ladigan har qanday narsa: test, build, lint, ekran surati. Buyrug‘ini `CLAUDE.md` ga yozib qo‘ying — undagi eng foydali qator shu bo‘ladi (4-bob).

| Qanchalik qattiq | Qanday | Kim hal qiladi |
|---|---|---|
| Topshiriqda | “auth testlarini ishlat, o‘tguncha davom et” | Agent |
| Maqsad | `/goal tests/auth dagi testlar o‘tadi va lint toza` | Alohida model har safar tekshiradi |
| `Stop` hook | Skript “yo‘q” desa, agent tugata olmaydi (8-bob) | Dasturning o‘zi |
| Boshqa ko‘z | `/code-review` — suhbatni ko‘rmagan agent tekshiradi | Boshqa agent |

::: api /goal <shart> ¦ Claude Code buyrug‘i
“Shu shart bajarilmaguncha to‘xtama.” Agent har to‘xtaganda alohida model shart bajarilganini tekshiradi, bo‘lmasa davom ettiradi. `/goal clear` — bekor qilish.

```text
/goal tests/tasks dagi hamma testlar o‘tadi, pnpm tsc --noEmit xatosiz
```

**Qachon:** uzoq ish, siz kuzatib turmaganda. Qisqa ishda topshiriqdagi bitta gap yetadi.

**Tipik xato:** tekshirib bo‘lmaydigan shart: “kod chiroyli bo‘lsin”. Shart buyruq natijasidek aniq bo‘lsin.
:::

Qaysi usul bo‘lmasin, **dalil** so‘rang: ishlatilgan buyruq va uning natijasi yoki ekran surati. “Barcha testlar o‘tdi” degan gap dalil emas.

## O‘rganish → reja → kod → tekshiruv

Katta ishni birdaniga topshirsangiz, agent shoshib, noto‘g‘ri joydan boshlashi mumkin. To‘rt bosqichga bo‘linsa, xato arzon bosqichda — hali kod yozilmasdan — bilinadi.

::: sim vazifa-yoli | Reja bilan va “darhol kodga”: xato qaysi bosqichda topildi va qancha vaqt ketdi?
:::

1. **O‘rganish.** Reja rejimida (`/plan`) agent o‘qiydi, o‘zgartirmaydi: “Arxivlash qanday ishlaydi? Qaysi joylar `status` ga tayanadi?”
2. **Reja.** “`archivedAt` ga o‘tish rejasini tuz.” Rejani `Ctrl+G` bilan o‘zingiz tuzating: xatoni shu yerda tuzatish eng arzon.
3. **Kod.** Rejani tasdiqlaysiz, agent yozadi va har qadamda tekshiradi.
4. **Tekshirish.** Testlar, `/verify` (ishga tushirib ko‘rish), `/code-review`.
5. **Saqlash.** “O‘zgarishlarni mazmunli commit’larga bo‘lib, PR och.”

O‘zgarishni bitta gap bilan aytib bera olsangiz, reja kerak emas.

## Avval intervyu, keyin SPEC.md

Nima qurishni o‘zingiz ham aniq bilmasangiz, agent sizga **savol bersin**:

## Avval intervyu, keyin SPEC.md

Nima qurishni o‘zingiz ham aniq bilmasangiz, agentdan **savol berishni** so‘rang:

```text
Public API’ga rate limiting qo‘shmoqchiman, lekin hali o‘ylab ko‘rmadim.
Spetsifikatsiya yoza oladigan darajagacha menga savol ber, keyin uni SPEC.md ga yoz.
```

Agent variantlar bilan so‘raydi: chegara odamgami yoki kalitga, oshib ketsa nima bo‘ladi, nima kirmaydi. `SPEC.md` tayyor bo‘lgach, uni **yangi suhbatda** qurdiring: toza boshlanadi va “tayyor” nima ekani yozilgan. Keyin shu fayl bilan tekshirtiring: “diff’ni SPEC.md ga solishtir, har talab bajarilganini ko‘r, uslubga tegma”.

::: warn Diqqat
“Uslubga tegma” degan qismini tashlab ketmang. Kamchilik topish so‘ralgan agent **doim** nimadir topadi. Hammasini tuzatsangiz, keraksiz murakkab kod bilan qolasiz.
:::

## Sessiyani boshqarish

Birinchi daqiqada kuzatib turing:

- **`Esc`** — noto‘g‘ri tomonga ketsa, darhol to‘xtating va yo‘lini ayting.
- **Yozaverish** — to‘xtatmasdan ham xabar yozsa bo‘ladi, navbati kelganda o‘qiydi.
- **`/rewind`** — sinab ko‘rdingiz, bo‘lmadi: orqaga qaytaring.
- **`/clear`** — ikki marta tuzatib ham bo‘lmasa, yangidan boshlang. Suhbatda qolgan noto‘g‘ri urinishlar agentni chalg‘itadi. Yangi topshiriqqa bilganlaringizni qo‘shing.
- **`/btw`** — ishga aralashmaydigan savol.

## Tipik vazifalar uchun naqshlar

Har tur ishning o‘z “yaxshi so‘rovi” bor. Mosini oling va o‘z loyihangizga moslang.

| Vazifa | Qanday yoziladi |
|---|---|
| **Xato** | Nima bo‘lyapti + qayerda + “avval xatoni takrorlaydigan test yoz, keyin tuzat, o‘tganini ko‘rsat” |
| **Yangi imkoniyat** | Talablar yoki SPEC.md + o‘xshash kod qayerda + “chekka holatlar bilan” yoki “eng oddiysi” |
| **Kodni qayta tartiblash** | Nega kerak + nima o‘zgarmasin + “har qadamdan keyin test” |
| **Testlar** | Qaysi funksiya, qaysi holatlar, qaysi uslubda; “kodning o‘ziga tegma” |
| **Kodni tushunish** | “X qanday ishlaydi? Boshidan bazagacha, fayllari bilan” |
| **Bir xil o‘zgarish ko‘p joyda** | Eskisi → yangisi, bitta fayl namuna, keyin `/batch` |
| **Tekshirish** | O‘zgarishlar + nimaga solishtirish + “faqat to‘g‘riligini” |
| **Hujjat** | Kim uchun + ko‘rinishi + “kodda yo‘q narsani to‘qima” |

## Endi kerak bo‘lmagan odatlar

Internetdagi maslahatlarning bir qismi eski modellar uchun yozilgan. Yangi modellarda ular foyda bermaydi, ba’zilari esa zarar qiladi.

| Eski maslahat | Nega endi kerak emas |
|---|---|
| “MUHIM”, KATTA HARFLAR | Oddiy gapga ham amal qiladi, baqirsangiz keragidan ortiq bajaradi. Istisnosiz qoida — hook |
| “Yaxshilab o‘yla” | Buni effort boshqaradi. Bir martaga — `ultrathink` |
| “Dangasalik qilma, tugat” | O‘zi tugatadi; o‘rniga tekshirish yo‘lini bering |
| Loyiha tuzilishini `CLAUDE.md` da yozish | O‘zi o‘qiydi |
| Joyni qattiq tejash | Joy ko‘p va o‘zi ixchamlaydi |

::: rare
- **Ikki suhbat:** biri yozadi, ikkinchisi yozilganini ko‘rmasdan tekshiradi.
- **`/batch <ko‘rsatma>`** — katta bir xil ishni 5–30 bo‘lakka bo‘lib bajaradi.
- **`claude -p` ni takrorlash** — ko‘p faylga bir xil topshiriq; avval 3 tasida sinang.
- **Brauzerda tekshirish** — Claude in Chrome sahifani ochib, dizayn bilan solishtiradi.
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| **Avval SPEC.md**, keyin yangi suhbat | O‘rta va katta ish, jamoada kelishish kerak |
| **Avval test**, keyin kod | Kirish va chiqishi aniq kod, xatolar |
| **Mayda qadamlar bilan birga** | Notanish kod, xavfli joy |
| **Kodni o‘qimay qabul qilish** (“vibe coding”) | Faqat tashlab yuboriladigan namuna |

## Tipik xatolar

1. **Nima bilan tekshirishni aytmaslik.**
2. **Agent o‘zi topadigan narsani tushuntirish.**
3. **Muammo o‘rniga taxminiy sababni aytish** — “X ni tuzat” deysiz, muammo esa Y’da.
4. **Qancha qilish kerakligini aytmaslik.**
5. **Katta ishni rejasiz boshlash.**
6. **Rejani o‘qimasdan tasdiqlash.**
7. **Uchinchi, to‘rtinchi marta tuzatish** — `/clear` yaxshiroq.
8. **Xatoni o‘z so‘zi bilan aytish.**
9. **“Hamma kamchilikni top” deyish.**
10. **Bitta suhbatda har xil ishlar.**

## Xavfsizlik

- Topshiriqqa kalit, parol yoki haqiqiy odamlar ma’lumotini yozmang: suhbat diskka yoziladi.
- Begona xat, issue yoki sahifani “shunga amal qil” deb bermang, ichida yashirin buyruq bo‘lishi mumkin (10-bob). “Tahlil qil va reja taklif qil” — xavfsizroq.
- Kuzatmasdan qoldirishdan oldin beshta savol: qachon tayyor, nima tekshiradi, nimaga ruxsat bor, nima to‘xtatadi, natijani kim tasdiqlaydi (13-bob).

::: new Agentga topshiriq 2026
- **`/goal`** — shart bajarilmaguncha to‘xtamaydi.
- **`/verify`** — dasturni ishga tushirib ko‘radi.
- **`/code-review`** — suhbatni ko‘rmagan agent tekshiradi; `--fix` bilan tuzatadi ham.
- **Rejadan auto rejimga o‘tish** va rejani `Ctrl+G` bilan tuzatish.
- **`ultrathink`** — “yaxshilab o‘yla” o‘rniga.
:::

## Mashqlar

:::: ex oson | Prompt tekshiruvchi
Topshiriq agentga tushunarlimi? To‘rt narsani tekshiradigan `lintPrompt(text)` → `{ score, missing }` ni yozing (katta-kichik harf farqsiz):

- `joy` — qayerda: `@`, yoki `src/`, `test/`, `apps/` bilan boshlanadigan yo‘l, yoki `.ts`, `.js`, `.vue`, `.sql`, `.md` li fayl nomi;
- `simptom` — nima bo‘lyapti: `xato`, `error`, `yiqil`, `ishlamay`, `kutilgan`, `qaytar` yoki `4xx`/`5xx` ko‘rinishidagi status;
- `tekshiruv` — qanday tekshiriladi: `test`, `typecheck`, `lint`, `build`, `tsc` yoki backtick ichidagi buyruq;
- `doira` — nimaga tegmaslik: `faqat`, `kutubxona`, `tegma`, `o‘zgartirma`, `doira`.

`missing` — yo‘qlari shu tartibda, `score = 4 − missing.length`.
::: ans
```js
const RULES = [
  ['joy', /@\S+|\b(?:src|test|tests|apps)\/\S*|\b[\w.-]+\.(?:ts|js|vue|sql|md)\b/i],
  ['simptom', /xato|error|yiqil|ishlamay|kutilgan|qaytar|\b[45]\d\d\b/i],
  ['tekshiruv', /test|typecheck|lint|build|tsc|`[^`]+`/i],
  ['doira', /faqat|kutubxona|tegma|o[‘']zgartirma|doira/i],
]

function lintPrompt(text) {
  const missing = RULES.filter(([, re]) => !re.test(text)).map(([name]) => name)
  return { score: 4 - missing.length, missing }
}
```
Bu — oddiy evristika, “yaxshi prompt” ning ta’rifi emas: o‘rganish uchun “bu faylda nimani yaxshilarding?” degan noaniq savol ham to‘g‘ri. Lekin bug yoki funksiya topshirig‘ida to‘rt mezondan biri yo‘q bo‘lsa — odatda bir aylanma tuzatish yo‘qotiladi.
:::
::::

:::: ex o‘rta | SPEC.md
TaskFlow API’siga juda ko‘p so‘rov yuborilishini cheklash (rate limiting) uchun agentga beriladigan `SPEC.md` ni yozing. Bo‘limlari:

- `#` sarlavha;
- `## Maqsad`;
- `## Talablar` — kamida 3 ta band, ular orasida `429` va `Retry-After` bo‘lsin;
- `## Chegaraviy holatlar` — kamida 2 ta band;
- `## Qabul mezonlari` — ichida `bash` kod bloki va test buyrug‘i (`pnpm`, `npm` yoki `npx`);
- `## Doiradan tashqari` — kamida 1 ta band.
::: ans
````md
# Public API: rate limiting

## Maqsad
Bitta API kaliti boshqa mijozlarning ishiga xalaqit bermasin va xarajat oldindan aytib bo‘ladigan bo‘lsin.

## Talablar
- Limit API kaliti bo‘yicha: daqiqasiga 100 so‘rov, sirpanuvchi oyna, holat Redis’da.
- Limitdan oshgan so‘rov — `429 Too Many Requests`, `Retry-After` sarlavhasi soniyalarda va RFC 9457 xato tanasi.
- Har javobda `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` sarlavhalari.
- Limit qiymati tarif bo‘yicha konfiguratsiyada (`plans.yaml`), kodda emas.

## Chegaraviy holatlar
- Redis mavjud bo‘lmasa — so‘rov o‘tkaziladi (fail-open) va metrika/alert yoziladi.
- Bir vaqtda kelgan parallel so‘rovlar limitdan oshmasligi kerak (atomar Lua skript).
- Kalit bekor qilinsa — limit hisoblagichi ham o‘chiriladi.

## Qabul mezonlari
```bash
pnpm vitest run src/rate-limit
pnpm test:e2e -- rate-limit.e2e-spec.ts
```
- 101-so‘rov 429 va to‘g‘ri `Retry-After` qaytaradi; 60 soniyadan keyin yana o‘tadi.

## Doiradan tashqari
- IP bo‘yicha limit (nginx darajasida, 3-tom 10-bob).
- Foydalanuvchi interfeysidagi limit ko‘rsatkichi.
````
“Doiradan tashqari” bo‘limi agentning eng ko‘p uchraydigan xatosi — so‘ralmagan ishni oldini oladi; “Qabul mezonlari” dagi buyruq esa uni “tayyor” deyishdan oldin o‘zini tekshirishga majbur qiladi.
:::
::::

:::: ex o‘rta | Promptni qayta yozish
`PROMPT.md` da “login bug’ni tuzat” deb yozilgan, xolos. Agent undan hech narsa tushunmaydi. Uni aniq topshiriqqa aylantiring (80 so‘zgacha, sarlavhasiz oddiy matn):

- qayerda: `@` bilan papka yoki fayl, masalan `@src/auth/`;
- nima bo‘lyapti: sessiya muddati yoki token yangilanishi haqida (`muddat`/`token` so‘zi bo‘lsin);
- **avval yiqiladigan test** yozsin (`avval` va `test` so‘zlari);
- qanday tekshirishi: backtick ichida buyruq;
- nimaga tegmasligi: `faqat`, `kutubxona` yoki `tegma`.
::: ans
```md
Foydalanuvchilar sessiya muddati tugagach qayta kira olmayapti: refresh token yangilanmaydi va 401 qaytadi.
@src/auth/ dagi token yangilash oqimini ko‘r. Avval shu holatni takrorlaydigan yiqiladigan test yoz,
keyin tuzat va `pnpm vitest run src/auth` o‘tganini chiqishi bilan ko‘rsat.
Yangi kutubxona qo‘shma, faqat auth modulini o‘zgartir.
```
:::
::::

:::: ex oson | Ikki muvaffaqiyatsiz tuzatish
Agentdan sana filtrini tuzatishni so‘radingiz:

1. Birinchi urinishda vaqt mintaqasini (UTC) hisobga olmadi. Siz aytdingiz.
2. Filtrni frontend’da o‘zgartirdi, muammo esa API’da edi. Siz yana aytdingiz.
3. Endi ikkala joyda ham o‘zgartirib, eski testni o‘chirib yubordi.

Keyingi qadamingiz nima? Yangi topshiriq qanday bo‘ladi?
::: ans
Uchinchi tuzatish emas — `/rewind` bilan kodni boshlang‘ich holatga qaytarish (yoki `git restore`), keyin `/clear` va o‘rganilgan narsani o‘z ichiga olgan yangi prompt: “`GET /api/tasks?dueFrom=&dueTo=` filtri Toshkent vaqtida kun chegarasini noto‘g‘ri hisoblaydi (masalan, 2026-12-03T23:30+05:00 dagi vazifa 3-dekabrga tushmaydi). Muammo API’da (`src/tasks/tasks.query.ts`), frontend’ga tegma. Avval shu holat uchun yiqiladigan test yoz, mavjud testlarni o‘chirma yoki o‘zgartirma, keyin tuzat va `pnpm vitest run src/tasks` chiqishini ko‘rsat.” Yangi sessiyada ikki noto‘g‘ri urinish kontekstda yo‘q, prompt esa simptom, joy, doira va tekshiruvni aniq beradi. Testni o‘chirish takrorlansa — test fayllarini hook bilan himoyalash (8-bob).
:::
::::

::: q
1. Agentga qaysi ma’lumotni berish kerak va qaysini bermaslik kerak? Ikki savolli test qanday?
   = O‘zi topa olmaydiganini bering: maqsad, qaror sababi, tashqi cheklov, “tayyor” mezoni. Kodda bor narsani (tuzilma, funksiya qayerda) yozmang — o‘zi o‘qiydi. Test: 1) agent buni kodni o‘qib **topa oladimi**? 2) u haqiqatan **borib qaraydimi**? Ikkalasi ham “ha” bo‘lsa — yozmang.
2. Aniq promptning beshta tarkibiy qismi qaysilar?
   = **Joy** (fayl, endpoint), **simptom** (nima bo‘lyapti va nima kutilgan), **tayyor mezoni** (qaysi buyruq o‘tishi kerak), **doira** (nimaga tegmaslik, paket qo‘shish mumkinmi), **afzallik** (ikki yo‘l bo‘lsa qaysi biri). Hammasi shart emas — faqat agent bilmaydiganini yozing.
3. Tekshiriladigan maqsad nima va qat’iylikning qaysi darajalari bor?
   = Natijasi o‘tdi yoki yiqildi deb chiqadigan shart: “`tests/auth` o‘tadi va lint toza”. “Kod chiroyli bo‘lsin” — tekshirib bo‘lmaydi. Qat’iylik ortib boradi: promptdagi iltimos (agent o‘zi hal qiladi) → `/goal` (alohida model tekshiradi) → `Stop` hook (o‘tmasa tugata olmaydi) → CI (chetlab o‘tib bo‘lmaydi).
4. Nega agentdan dalil so‘rash kerak?
   = Agentning “tayyor” degani — xulosa, u xato bo‘lishi mumkin. Ishga tushirilgan buyruq va chiqishi yoki skrinshot bo‘lsa, siz bir necha soniyada tekshirasiz, testni qayta yurgizmasdan. Yana bir foydasi: dalil so‘ralganda agentning o‘zi ham haqiqatan ishga tushirib ko‘radi va xatosini topadi.
5. O‘rganish → reja → kod → tekshiruv tartibi qachon kerak va qachon ortiqcha?
   = Kerak: bir nechta faylga tegadigan, notanish joydagi yoki noaniq vazifa — xato yo‘nalishni rejada to‘xtatish koddagidan ancha arzon. Ortiqcha: diff’ni bitta gap bilan aytib bera olsangiz (nom almashtirish, matn tuzatish) — darhol bajartiring.
6. Intervyu → SPEC.md → yangi sessiya yondashuvining foydasi nimada?
   = Agent savollar berib hal qilinmagan joylarni topadi (“limitdan oshsa nima bo‘ladi?”), javoblar `SPEC.md` ga yoziladi. Yangi sessiya toza kontekst bilan, faqat shu yozma ta’rif asosida quradi — muhokamadagi rad etilgan variantlar xalaqit bermaydi. O‘sha fayl keyin reviewer uchun ham o‘lchov bo‘ladi.
7. Ikki muvaffaqiyatsiz tuzatishdan keyin nima qilish kerak va nega?
   = `/clear` qilib, o‘rganganingizni qo‘shgan holda **yangi, aniqroq** prompt bilan boshlash. Ikki marta xato tushungan sessiyada kontekst noto‘g‘ri urinishlar bilan to‘lgan: agent ularga suyanib yana shu yo‘lga qaytadi. Uchinchi tuzatish odatda yangidan boshlashdan qimmatga tushadi.
8. Qaysi eski prompt odatlari endi kerak emas?
   = KATTA HARF va “MUHIM!!!” — qoida ortiqcha qo‘llanadi. “Puxta o‘yla”, “think harder” — o‘rniga effort sozlamasi. “Dangasalik qilma, tugaguncha davom et” — joriy modellar shundoq ham davom etadi. Har qadamni mayda yozib berish — maqsad va cheklov yetadi. Istisnosiz qoida esa promptda emas, hook’da.
:::

::: src
- [Claude Code: Best practices](https://code.claude.com/docs/en/best-practices)
- [Claude Code: Common workflows](https://code.claude.com/docs/en/common-workflows)
- [Claude Code: Keep Claude working toward a goal (/goal)](https://code.claude.com/docs/en/goal)
- [Claude Code: Prompt library](https://code.claude.com/docs/en/prompt-library)
- [Claude Code: Review locally with /code-review](https://code.claude.com/docs/en/code-review-local)
:::
