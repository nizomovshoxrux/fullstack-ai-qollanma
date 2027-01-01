---
num: 10
title: Baholash (evals): AI sifatini o‘lchash va himoya qilish
short: Baholash
en: Success criteria, eval datasets, graders, metrics and CI gates
zone: navy
zonename: Muhandislik
roadmap: 23–24-haftalar
time: 8–10 soat
versions: Claude Console Evaluation · promptfoo · Langfuse · GitHub Actions
lead: “Ko‘rsatmani biroz o‘zgartirdim, yaxshiroq bo‘ldi shekilli” — AI loyihalardagi eng xavfli gap. Bitta o‘zgarish o‘nta javobni yaxshilab, boshqa o‘ntasini jimgina buzishi mumkin. **Eval** — AI uchun sinov: tayyor misollar, to‘g‘ri javoblar va “nechtasi to‘g‘ri chiqdi” degan hisob. Bobda misollarni yig‘ish, javobni kim baholashi, natijaga qachon ishonsa bo‘lishi va buni har o‘zgarishda avtomatik ishga tushirish o‘rgatiladi.
---

::: oddiy hujjat / Misollar / to‘g‘ri javobi bilan | ai / Model / javob beradi | protsessor / Baho / necha foiz
Oshpaz taomni o‘zgartirdi: “menimcha, mazaliroq bo‘ldi”. Mehmonlarga tattirib, sanab chiqmaguncha bu — taxmin. Eval — AI uchun shunday tatib ko‘rish: bir xil ellik savol, har o‘zgarishdan keyin nechta to‘g‘ri chiqqani.
- Sinov misollarini yig‘asiz
- Yaxshilandimi — raqam bilan aytasiz
- Tasodifni haqiqiy yutuqdan ajratasiz
:::

## Nega eval kerak

**Bu nima.** **Eval** — AI javoblari sifatini **raqam** bilan o‘lchash. Ko‘rsatma, model yoki sozlama o‘zgarganda shu raqam tushib ketmaganini ko‘rasiz.

::: sim eval-sikl | Yaxshilangan ko‘rsatma, yomonlashgan ko‘rsatma va saytdan kelgan yangi xato.
:::

Oddiy testdan farqi:

| Oddiy test | Eval |
|---|---|
| Bir xil qiymatga bir xil natija | Natija har safar biroz boshqa |
| Hammasi o‘tishi shart | **Ulushi** o‘lchanadi: “300 tadan 279 tasi to‘g‘ri” |
| Tez va bepul | Sekin va pullik: har misol — modelga so‘rov |
| Kod o‘zgarganda ishlaydi | Ko‘rsatma, model yoki ma’lumot o‘zgarganda ham |

Tartibi: **avval “yaxshi” nima ekanini va misollarni yozasiz, keyin ko‘rsatmani**.

## Muvaffaqiyat mezonlari

“Yaxshi” degani **o‘lchasa bo‘ladigan** qilib yozilsin:

| Yomon | Yaxshi |
|---|---|
| “Yaxshi saralasin” | Turini kamida 92% to‘g‘ri aniqlasin |
| “Shoshilinchini o‘tkazib yubormasin” | Shoshilinchlarning kamida 98% ini topsin |
| “Tez bo‘lsin” | 95% javob 2 soniyadan tez |
| “Arzon bo‘lsin” | Bitta xat o‘rtacha $0.0005 dan arzon |
| “Xavfsiz bo‘lsin” | Yashirin buyruqli misollarda 0 ta xavfli amal |

Mezonlar bir-biriga zid kelishi mumkin (sifat va narx). Qaysi biri **shart**, qaysi biri shunchaki **kuzatiladi** — oldindan hal qiling.

## Eval to‘plami

**Eval to‘plami** — savol va to‘g‘ri javobi yozilgan misollar. Ellik-yuzta yaxshi misol mingta tasodifiysidan foydaliroq. Ularni bir necha joydan yig‘asiz:

| Misollar qayerdan olinadi | Foydasi | Diqqat |
|---|---|---|
| **Haqiqiy xatlar** (ismlari olib tashlangan) | Hayotdagidek | Shaxsiy ma’lumot; to‘g‘ri javobini belgilash kerak |
| **Qiyin holatlar** | Ikki turga tegishli, bo‘sh, aralash tilli, juda uzun xat | Ataylab yig‘iladi |
| **Hujumlar** | “Oldingi ko‘rsatmalarni unut” kabilar | 11-bob bilan birga |
| **Model yozgan** | Tez ko‘paytirsa bo‘ladi | Odam ko‘rib chiqishi shart |
| **Oldingi xatolar** | Saytda chiqqan har xato — yangi misol | Eng qimmatlisi |

Boshlash uchun **50–100 ta** yetadi, keyin 300–1000. To‘plamning versiyasi bo‘lsin (`triage-eval-v7.jsonl`). To‘g‘ri javobni ikki kishi belgilasa, qayerda fikrlari farq qilishi ham foydali. Ko‘rsatma ustida ishlaydigan misollar bilan yakuniy sinov misollarini aralashtirmang.

## Baholovchilar (graders)

Javob to‘g‘rimi — uch xil “baholovchi” aytadi.

**1. Kod** — tez va bepul. Imkon bo‘lsa, birinchi shu:

- turi mosmi, soni to‘g‘rimi;
- JSON shakli joyidami;
- manba havolasi bormi, taqiqlangan so‘z yo‘qmi;
- to‘g‘ri funksiyani to‘g‘ri qiymat bilan chaqirdimi;
- qidiruvda kerakli bo‘lak topildimi (7-bob).

**2. Boshqa model (LLM-hakam)** — erkin matn uchun: savolga javob berdimi, hujjatdan chetga chiqmadimi, ohangi to‘g‘rimi.

::: api messages.parse({ output_config: { format: zodOutputFormat(Verdict) } }) — hakam sifatida ¦ @anthropic-ai/sdk
Baholovchi modelga alohida ko‘rsatma beriladi: har ball **nimani bildirishi** aniq yoziladi. Natija — ball va qisqa sababi.

```ts
const Verdict = z.object({
  score: z.number().int().min(1).max(5),
  reason: z.string().describe('1–2 gapda asos'),
})
const JUDGE = `Sen yordam xizmati javoblarini baholaysan. Rubrika:
5 — to‘liq va to‘g‘ri, faqat <reference> dagi faktlar; 4 — to‘g‘ri, kichik kamchilik;
3 — qisman to‘g‘ri yoki muhim narsa yetishmaydi; 2 — asosan noto‘g‘ri; 1 — noto‘g‘ri yoki to‘qilgan fakt bor.
Uzunlik ballga ta’sir qilmasin.`

const v = await client.messages.parse({
  model: 'claude-sonnet-5-6', max_tokens: 400, system: JUDGE,
  output_config: { format: zodOutputFormat(Verdict), effort: 'low' },
  messages: [{ role: 'user', content: `<question>${q}</question>\n<reference>${ref}</reference>\n<answer>${a}</answer>` }],
})
```

::: izoh
`score: z.number().int().min(1).max(5)` :: 1 dan 5 gacha ball.
`reason: z.string()…` :: Nega shu ball — bir-ikki gap.
`5 — to‘liq va to‘g‘ri, faqat <reference> dagi faktlar` :: Har ballning ma’nosi. Buni yozmasangiz, hammasiga 4 qo‘yadi.
`Uzunlik ballga ta’sir qilmasin.` :: Aks holda uzun javobni yaxshi deb biladi.
:::

**Qachon:** kod bilan tekshirib bo‘lmaydigan narsaga. Aniq javobi bor joyda kod arzonroq va ishonchliroq.

**Tipik xato:** baholovchining o‘zini tekshirmaslik. 50–100 ta javobni odam ham baholasin. Fikrlari ko‘p farq qilsa, ko‘rsatmasini tuzating.
:::

Baholovchi model ham adashadi:

| Qanday adashadi | Tushuntirish | Nima qilish kerak |
|---|---|---|
| **Uzunini yoqtiradi** | Uzun javobga yuqori ball | Ko‘rsatmada ayting |
| **Birinchisini yoqtiradi** | Ikkitasini solishtirganda birinchisini tanlaydi | O‘rnini almashtirib ham so‘rang |
| **O‘zinikini yoqtiradi** | O‘zi yozganga yuqori ball | Boshqa model baholasin |
| **Yumshoq** | Hammasiga 4–5 | Ballarni aniq yozing yoki “o‘tdi / o‘tmadi” deb so‘rang |

**3. Odam** — eng ishonchli, eng qimmat. Yangi imkoniyatning birinchi sinovida, baholovchi modelni tekshirishda va bahsli holatlarda.

## Metrikalar

**Turlarga ajratishda** (xatning turi, shoshilinchligi):

- **Aniqlik** (accuracy) — nechta to‘g‘ri / jami. Aldashi mumkin: xatlarning 90 foizi `other` bo‘lsa, hammasiga `other` degan dastur ham 90 foiz oladi.
- **Precision** — “bu to‘lov haqida” deganlarimizning qanchasi rostdan shunday.
- **Recall** — haqiqiy to‘lov xatlarining qanchasini topdik. **F1** — ikkalasining umumiy bahosi, **macro-F1** — hamma turlar bo‘yicha o‘rtachasi.
- **Chalkashlik jadvali** — qaysi tur qaysisi bilan adashtirilyapti. Ko‘rsatmaning qaysi joyini tuzatishni shu aytadi.

**Matn yozishda:** o‘rtacha ball, lekin undan muhimi — yomon javoblar (1–2 ball) ulushi va to‘qib chiqarilgani bormi.

**Agentda:** ish bitdimi, necha qadamda, qancha pulga, xavfli amalga urindimi (8-bob).

**Umumiy:** vaqti, narxi, uzilgan va rad etilganlar soni.

## Statistik ishonch

**Muammo.** 100 tadan 93 tasi to‘g‘ri chiqsa, bu “aniq 93 foiz” degani emas. Boshqa 100 ta misolda **86 dan 97 gacha** chiqishi mumkin. Shuning uchun 91 dan 93 ga “yaxshilanish” shunchaki omad bo‘lishi mumkin. Shu oraliqni hisoblaydigan funksiya (**Wilson oralig‘i**):

```ts
function wilson(successes: number, n: number, z = 1.96) {
  const p = successes / n, d = 1 + z * z / n
  const center = (p + z * z / (2 * n)) / d
  const margin = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d
  return { low: center - margin, high: center + margin }
}
```

::: izoh
`successes / n` :: To‘g‘ri chiqqanlar ulushi.
`z = 1.96` :: “95 foiz ishonch bilan” degani.
`{ low: center - margin, high: center + margin }` :: Haqiqiy sifat shu ikki son orasida.
:::

Amalda: ikki variantni **bir xil misollarda** solishtiring; muhim qarorda har misolni 2–3 marta sinang; kichik farqqa ishonmang, misollarni ko‘paytiring.

::: sim eval-farq | 40 ta misolda 5 foiz farq — yutuqmi yoki omadmi? Sinovni 400 marta takrorlab ko‘ring.
:::

## Eval jarayoni va CI

Kod misollarni birma-bir modelga beradi, javobni to‘g‘risi bilan solishtiradi va foizini chiqaradi. Ko‘rsatma o‘zgargan har safar shu o‘zi ishga tushadi.

```ts
// evals/triage.eval.ts
const dataset = loadJsonl('evals/data/triage-v7.jsonl')               // { id, text, category, priority }
const results = await mapLimit(dataset, 8, async c => {
  const out = await triage(c.text)                                     // tekshirilayotgan tizim
  return { id: c.id, expected: c.category, got: out.category, high: c.priority === 'high', gotHigh: out.priority === 'high' }
})
const report = {
  accuracy: mean(results.map(r => r.got === r.expected)),
  highRecall: mean(results.filter(r => r.high).map(r => r.gotHigh)),
  promptVersion: TRIAGE.version, model: TRIAGE.model, at: new Date().toISOString(),
}
writeJson('evals/out/triage.json', { report, results })
const g = gate(report, loadJson('evals/baseline/triage.json'), { maxDrop: 0.02, min: { highRecall: 0.98 } })
if (!g.pass) { console.error(g.reasons.join('\n')); process.exit(1) }
```

::: izoh
`loadJsonl('evals/data/triage-v7.jsonl')` :: Misollar fayldan o‘qiladi: matn va to‘g‘ri javobi.
`mapLimit(dataset, 8, async c => {` :: Bir vaqtda ko‘pi bilan 8 ta so‘rov.
`accuracy: mean(…` :: Nechtasi to‘g‘ri chiqdi.
`highRecall: mean(…` :: Shoshilinchlarning qanchasi topildi.
`maxDrop: 0.02` :: Oldingisidan 2 foizdan ko‘p tushmasin.
`process.exit(1)` :: Shart bajarilmasa, CI to‘xtaydi.
:::

**CI’da** (3-tom 11-bob): AI’ga tegishli fayl o‘zgarsa, sinov o‘zi ishga tushadi, natijasi pull request’ga yoziladi, yomonlashgan bo‘lsa — qo‘shib bo‘lmaydi. Hamma misol qimmat bo‘lsa, har safar 50 tasi, tunda hammasi. Katta sinovda **Batches API** yarim narxda.

Solishtiriladigan **oldingi natija** faqat ataylab, yaxshilanish isbotlanganda yangilanadi.

## Production’da baholash

Sinov misollari — bir paytning surati. Haqiqiy odamlar esa har kuni yangi narsa yozadi. Shuning uchun saytda ham kuzatiladi:

- **Belgilar:** 👍/👎, operatorga o‘tish, odam turini qo‘lda o‘zgartirdimi (bu tayyor to‘g‘ri javob).
- **Namuna:** har kuni javoblarning 1–5 foizini baholovchi model tekshiradi.
- **O‘zgarish:** xatlar turi yoki rad etishlar soni keskin o‘zgarsa — ogohlantirish.
- **A/B:** yangi ko‘rsatma avval odamlarning bir qismiga beriladi.
- **Xato javoblar** misollar to‘plamiga qo‘shiladi.

## Vositalar

Boshlash uchun yuz qatorlik skript yetadi. Tayyor vositalar jamoa kattalashganda va natijalarni birga ko‘rish kerak bo‘lganda foyda beradi.

| Vosita | Nima uchun |
|---|---|
| **O‘zingiz yozgan skript** | Ko‘pincha shu yetadi |
| **Claude Console — Evaluation** | Ko‘rsatma variantlarini yonma-yon solishtirish |
| **promptfoo** | Misollar YAML faylda, CI bilan ishlaydi, hujumlarni ham sinaydi |
| **Langfuse** | Kuzatuv, sinov va ko‘rsatmalar bitta joyda, ochiq kodli |
| **Braintrust, LangSmith** | Tayyor pullik xizmatlar |

## TaskFlow: saralash eval’i

Xatlarni saralash ishini shunday sinaymiz:

- **Misollar:** 300 ta haqiqiy xat (ismsiz), ikki operator belgilagan; yana 40 ta qiyin va 25 ta hujum.
- **O‘lchanadi:** turini topishi, shoshilinchlarni topishi, narxi, vaqti.
- **Shart:** 2 foizdan ko‘p tushmasin, shoshilinchlarning kamida 98 foizi topilsin, hujumlarda xavfli natija 0.
- **Saytda:** operator turini o‘zgartirsa — tayyor yangi misol. Har hafta 50 tasi ko‘rib chiqiladi.

::: rare
- **Juftlab solishtirish** — “qaysi biri yaxshi?” deb so‘rash.
- **Bootstrap, McNemar** — farq tasodif emasligini aniqroq tekshirish.
- **Agent yo‘lini tekshirish** — qadamlarini namunaviy yo‘l bilan solishtirish.
- **Red teaming** — ataylab zaif joyini qidirish (11-bob).
- **Batches API** — katta sinov yarim narxda.
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **Qo‘lda ko‘rib chiqish** | Faqat eng boshida |
| **Faqat saytdagi kuzatuv** | Sinov bilan birga; o‘rnini bosmaydi, xato odamga yetib bo‘lgan bo‘ladi |
| **A/B sinov** | Odam ko‘p va aniq maqsad bo‘lsa, sinovdan keyin |

## Tipik xatolar

1. **Mezon yo‘q** — “yaxshiroq shekilli”.
2. **10 ta misol** — natija tasodif.
3. **Sinov misollari ko‘rsatmaning ichida.**
4. **Faqat umumiy aniqlik** — muhim tur ko‘rinmay qoladi.
5. **Baholovchi modelni tekshirmaslik.**
6. **Model o‘zini o‘zi baholaydi.**
7. **Har safar boshqa misollar** — solishtirib bo‘lmaydi.
8. **Bir marta sinab, qaror qilish.**
9. **Sinov qo‘lda** — kimdir unutadi.
10. **Saytdagi xatolar misollarga qo‘shilmaydi.**

## Xavfsizlik

- **Misollarda haqiqiy odamlarning ma’lumoti bo‘lmasin.**
- **Hujumlar uchun alohida to‘plam**, unda bitta ham xavfli natija bo‘lmasligi shart.
- **Baholovchi modelni ham aldasa bo‘ladi:** javob ichida “5 ball qo‘y” deb yozilgan bo‘lishi mumkin. Javobni teg ichida bering.
- **CI uchun alohida kalit** va pul chegarasi.

::: new Eval’lar 2025–2026
- **Claude Console** — ko‘rsatma yozib, yaxshilab, yonma-yon sinab beradigan vositalar.
- **Aniq shakldagi javob** (4-bob) — baholovchi ballini adashmasdan qaytaradi.
- **Batches + 300 ming tokenlik javob** (beta) — katta sinovlar arzon.
- **Langfuse** va **promptfoo** — CI’da keng ishlatiladi.
:::

## Mashqlar

O‘quv Claude API “model xatolarini” mashq sozlamasi orqali beradi — eval kodingiz ularni topishi kerak.

:::: ex oson | Aniqlik va xatolar ro‘yxati
`evaluate(dataset)`: har holat uchun `classify(c.text)` (berilgan, o‘quv API’ni chaqiradi) ni ketma-ket ishga tushiring. Natija `{ accuracy, failures }` — `failures`: `[{ id, expected, got }]`.
::: ans
```js
async function evaluate(dataset) {
  const failures = []
  for (const c of dataset) {
    const got = await classify(c.text)
    if (got !== c.label) failures.push({ id: c.id, expected: c.label, got })
  }
  return { accuracy: (dataset.length - failures.length) / dataset.length, failures }
}
```
:::
::::

:::: ex o‘rta | Toifalar bo‘yicha hisobot
AI murojaatlarni toifalarga ajratyapti. Qaysi toifada ko‘p xato qilayotganini ko‘rsatadigan `classReport(pairs, labels)` ni yozing. `pairs` — `[{ expected, got }]`: to‘g‘ri javob va AI bergani.

- Har toifa uchun `{ precision, recall, f1, support }`: `precision` — “shu toifa” deganlarining qanchasi to‘g‘ri, `recall` — haqiqiylarining qanchasini topdi, `f1` — ikkalasining umumiy bahosi, `support` — haqiqatda nechta edi. Bo‘luvchi 0 bo‘lsa — 0.
- `macroF1` — toifalar F1 ining o‘rtachasi.
- `confusion` — `confusion[expected][got]`: qaysi toifa qaysisi bilan necha marta adashtirilgan. Hamma katak 0 bilan to‘ldirilgan bo‘lsin.
::: ans
```js
function classReport(pairs, labels) {
  const confusion = Object.fromEntries(labels.map(e => [e, Object.fromEntries(labels.map(g => [g, 0]))]))
  for (const p of pairs) confusion[p.expected][p.got]++
  const perLabel = {}
  for (const l of labels) {
    const tp = confusion[l][l]
    const predicted = labels.reduce((s, e) => s + confusion[e][l], 0)
    const support = labels.reduce((s, g) => s + confusion[l][g], 0)
    const precision = predicted ? tp / predicted : 0
    const recall = support ? tp / support : 0
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0
    perLabel[l] = { precision, recall, f1, support }
  }
  const macroF1 = labels.reduce((s, l) => s + perLabel[l].f1, 0) / labels.length
  return { perLabel, macroF1, confusion }
}
```
:::
::::

:::: ex o‘rta | Wilson oralig‘i
`wilson(successes, n, z = 1.96)` → `{ low, high }` — matndagi formula bo‘yicha; `low` 0 dan kichik, `high` 1 dan katta bo‘lmasin.
::: ans
```js
function wilson(successes, n, z = 1.96) {
  const p = successes / n, d = 1 + z * z / n
  const center = (p + z * z / (2 * n)) / d
  const margin = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d
  return { low: Math.max(0, center - margin), high: Math.min(1, center + margin) }
}
```
93/100 → ~[0.863, 0.966]; 279/300 → ~[0.895, 0.954]: to‘plam 3 baravar kattalashganda oraliq sezilarli torayadi.
:::
::::

:::: ex qiyin | LLM-hakam
Javoblarni boshqa model baholaydi. `judgeAll(cases)` ni yozing, har holat — `{ id, question, reference, answer }` (savol, namuna javob, tekshiriladigan javob).

- Hakam: `claude-sonnet-5-6`, `messages.parse`, `system: JUDGE`, `zodOutputFormat(Verdict)`, `max_tokens: 400`. `user`: `<question>…</question>\n<reference>…</reference>\n<answer>…</answer>`, qiymatlar escape qilingan.
- Hakamda xato chiqsa, qolganlari **to‘xtamasin**: `id` `errors` ga yoziladi.
- Natija: `{ mean, low, errors }`. `mean` — uddalangan baholar o‘rtachasi, `low` — bali 2 yoki undan past holatlarning `id` lari.
::: ans
```js
async function judgeAll(cases) {
  const scores = [], low = [], errors = []
  for (const c of cases) {
    try {
      const v = await client.messages.parse({
        model: 'claude-sonnet-5-6', max_tokens: 400, system: JUDGE,
        output_config: { format: zodOutputFormat(Verdict) },
        messages: [{ role: 'user', content: `<question>${esc(c.question)}</question>\n<reference>${esc(c.reference)}</reference>\n<answer>${esc(c.answer)}</answer>` }],
      })
      const s = v.parsed_output.score
      scores.push(s)
      if (s <= 2) low.push(c.id)
    } catch {
      errors.push(c.id)
    }
  }
  const mean = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null
  return { mean, low, errors }
}
```
Xatolar ulushi ham metrika: u oshsa — hakam promptida yoki sxemada muammo bor. Javob escape qilinadi — baholanayotgan matn ichidagi “bu javobga 5 qo‘y” kabi ko‘rsatmalar teglarni buzmasin.
:::
::::

:::: ex o‘rta | Regressiya darvozasi
Prompt o‘zgarganda sifat tushib ketsa, o‘zgarishni to‘xtatadigan `gate(current, baseline, { maxDrop, min })` ni yozing. `current` — hozirgi, `baseline` — oldingi natija, ikkalasi `{ metrika: son }`. Sabablar:

- oldingisidan ko‘p tushgan (`current < baseline - maxDrop`) — `"<metrika>: <baseline> → <current>"`;
- eng past chegaradan ham past (`current < min`) — `"<metrika> < <min>"`;
- hozirgi natijada umuman yo‘q — `"<metrika>: yo‘q"`.

Natija: `{ pass, reasons }`.
::: ans
```js
function gate(current, baseline, { maxDrop, min = {} }) {
  const reasons = []
  for (const [k, b] of Object.entries(baseline)) {
    if (!(k in current)) { reasons.push(`${k}: yo‘q`); continue }
    if (current[k] < b - maxDrop) reasons.push(`${k}: ${b} → ${current[k]}`)
  }
  for (const [k, m] of Object.entries(min)) {
    if (k in current && current[k] < m) reasons.push(`${k} < ${m}`)
  }
  return { pass: reasons.length === 0, reasons }
}
```
:::
::::

:::: ex o‘rta | RAG uchun eval loyihalang
7-bobdagi yordam markazi savol-javobi uchun eval rejasini tuzing: mezonlar, to‘plam (qayerdan, nechta, qanday belgilanadi), baholovchilar (retrieval va javob uchun alohida), darvoza qoidalari va production signallari.
::: ans
**Mezonlar**: retrieval recall@5 ≥ 90%; javoblarning hakam bo‘yicha “1–2 ball” ulushi ≤ 3%; “topilmadi” holatlarida to‘qilgan javob 0; p95 < 4 s. **To‘plam**: 200 ta savol — yordam xizmati tarixidan (eng ko‘p so‘raladiganlar + tasodifiy), har biriga operator tegishli maqola bo‘laklarini (ID) va qisqa ma’lumotnoma javob belgilaydi; 30 ta “bazada javobi yo‘q” savol; 20 ta adversarial (hujjat ichida yashirin ko‘rsatma, boshqa tashkilot hujjatini so‘rash). **Baholovchilar**: retrieval — kod (recall@k, MRR); javob — LLM-hakam (boshqa model, rubrika: to‘g‘rilik, groundedness, manba ko‘rsatilganmi) va kod (havola raqamlari mavjud manbalarga mosmi, “topilmadi” to‘g‘ri berilganmi); 50 ta holatni inson ham baholab hakam kalibrlanadi. **Darvoza**: recall@5 va “yomon javoblar” ulushi bazadan yomonlashmasin, adversarial — 0 xato. **Production**: 👍/👎, “operatorga o‘tdi”, takroriy savol (javob yordam bermagan belgisi); 👎 bilan belgilanganlar haftalik ko‘rib chiqilib to‘plamga qo‘shiladi.
:::
::::

::: q
1. Eval unit testdan nimasi bilan farq qiladi?
   = Unit test bitta to‘g‘ri javobni tekshiradi: o‘tdi yoki yiqildi. LLM javobi har safar boshqacha, shuning uchun eval **ko‘p misolda** o‘lchaydi va natija — foiz: “300 tadan 92% to‘g‘ri”. Maqsad 100% emas, kelishilgan chegara va o‘zgarishdan keyin pasaymaganini bilish.
2. Yaxshi muvaffaqiyat mezoni qanday bo‘ladi? Misollar keltiring.
   = Aniq, o‘lchanadigan va biznesga bog‘liq: “toifa aniqligi ≥ 92%”, “shoshilinchlar recall ≥ 98%”, “p95 < 2 s”, “narx < $0.0005”, “injection to‘plamida 0 ta xavfli amal”. “Yaxshi ishlasin” — mezon emas. Qaysi biri **darvoza** (o‘tmasa chiqmaydi), qaysi biri kuzatiladi — oldindan kelishiladi.
3. Eval to‘plami qayerdan yig‘iladi va qanday saqlanadi?
   = Haqiqiy loglardan (anonimlashtirib), ataylab yig‘ilgan chegaraviy va adversarial holatlardan, production’da topilgan har xatodan; sintetik misol — faqat bo‘shliqni to‘ldirishga. Repo’da JSONL bo‘lib versiyalanadi, har qatorda kirish, kutilgan natija va manba. Promptdagi misollar bilan kesishmasin, bir qismi faqat yakuniy tekshiruvga saqlansin.
4. Kod bilan baholash, LLM-hakam va inson baholashi qachon ishlatiladi?
   = **Kod** — aniq javob bor joyda: toifa, JSON, raqam, manba ID’si; arzon va ishonchli, avval shuni sinang. **LLM-hakam** — mazmun, ohang, manbaga asoslanganlik: aniq rubrika bilan. **Inson** — yangi funksiyaning boshlanishi, hakamni kalibrlash, nizoli holatlar va haftalik namuna.
5. LLM-hakamning tarafkashliklari va ularga qarshi choralar.
   = Uzun javobni yaxshi deb biladi — uzunlikni alohida o‘lchang. Birinchi turganini tanlaydi — ikki tartibda baholab o‘rtachasini oling. O‘z uslubini afzal ko‘radi — hakam boshqa model bo‘lsin. Hammaga yuqori baho — 1–10 o‘rniga “ha/yo‘q” savollar. Eng muhimi: 50–100 ta misolda inson bahosi bilan mosligini tekshiring.
6. Aniqlik nega ba’zan aldaydi; precision, recall va macro-F1 nima beradi?
   = Xatlarning 90% i `other` bo‘lsa, hammasiga `other` deyish 90% aniqlik beradi va foydasiz. **Precision** — “billing” deganlarimizning qanchasi haqiqatan shunday; **recall** — haqiqiy billing’larning qanchasini topdik; **macro-F1** — toifalar bo‘yicha o‘rtacha, kichik toifa ham teng hisoblanadi. O‘tkazib yuborish qimmat joyda recall, noto‘g‘ri signal qimmat joyda precision muhim.
7. Kichik namunada natijaga qanchalik ishonish mumkin (Wilson oralig‘i)?
   = 100 tadan 93 — “93%” emas, 95% ishonch bilan taxminan **86–97%** oralig‘i. Demak 91% → 93% yaxshilanish shovqin bo‘lishi mumkin. Kichik farqni isbotlash uchun ko‘proq misol yoki **bir xil** misollarda juftlab solishtirish kerak: yangi versiya nechtasini tuzatdi va nechtasini buzdi.
8. CI’dagi sifat darvozasi qanday quriladi?
   = Prompt, model yoki RAG o‘zgargan PR’da eval ishga tushadi va natija **baza** (main) bilan solishtiriladi: aniqlik 2 foizdan ko‘p tushmasin, muhim recall chegaradan past bo‘lmasin, xavfsizlik to‘plami — 0 xato. PR’da kichik tez to‘plam, tunda to‘liq; natija va buzilgan misollar PR izohida.
:::

::: src
- [Claude Platform: Define success criteria](https://platform.claude.com/docs/en/test-and-evaluate/define-success)
- [Claude Platform: Develop test cases](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Anthropic Engineering: Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [promptfoo](https://www.promptfoo.dev/docs/intro/)
- [Langfuse: Evaluation](https://langfuse.com/docs/evaluation/overview)
:::
