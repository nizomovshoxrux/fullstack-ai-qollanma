---
num: 6
title: Embeddinglar va pgvector: ma’no bo‘yicha qidiruv
short: Embeddinglar
en: Text embeddings, chunking and vector search in PostgreSQL
zone: teal
zonename: Bilim va qidiruv
roadmap: 19-hafta
time: 8–10 soat
versions: Voyage 4 · voyageai 0.6 · pgvector 0.8.7 · PostgreSQL 19
lead: Odam “hisobimga kira olmayman” deb yozadi, kerakli maqola esa “Parolni tiklash” deb nomlangan. Umumiy so‘zi yo‘q, oddiy qidiruv hech narsa topmaydi. **Embedding** buni hal qiladi: matn **ma’nosiga qarab sonlarga** aylantiriladi va ma’nosi yaqin matnlarning sonlari ham yaqin chiqadi. Bobda bu qanday ishlashi, hujjatni bo‘laklarga bo‘lish va sonlarni PostgreSQL’da (`pgvector`) saqlab qidirish o‘rgatiladi. Keyingi bobdagi RAG shunga tayanadi.
---

::: oddiy hujjat / Matn / ma’nosi bor | ai / Embedding / sonlarga aylantiradi | hdd / Baza / yaqinini topadi
Do‘konda mollar alifbo bo‘yicha emas, ishlatilishiga qarab turadi: choy yonida qand, sovun yonida shampun. Birini topsangiz, o‘xshashi shu yerda. Embedding gaplarni shunday joylaydi. So‘zlari boshqa, ma’nosi yaqin gaplar yonma-yon tushadi: “kira olmayapman” deb qidirsangiz, “Parolni tiklash” sahifasi chiqadi.
- Ma’no bo‘yicha qidiruv yasaysiz
- Hujjatni to‘g‘ri bo‘laklarga bo‘lasiz
- Natijani oddiy qidiruv bilan birlashtirasiz
:::

## Embedding nima

**Bu nima.** **Embedding** — matnni sonlar ro‘yxatiga aylantirish, masalan 1024 ta songa. Bu ro‘yxat **vektor** deyiladi. Uni maxsus model yasaydi va ma’nosi yaqin matnlarga yaqin sonlar beradi.

**Tasavvur qiling:** har matn — xaritadagi nuqta. “Parolni unutdim” va “hisobimga kira olmayman” yonma-yon turadi, “pitsa retsepti” esa juda uzoqda.

::: sim vektor | Savol nuqtasini suring yoki “Pitsa retsepti”ni sinang.
:::

| Nima uchun ishlatiladi | Qanday |
|---|---|
| **Ma’no bo‘yicha qidirish** | Savolga eng yaqin hujjatlar |
| **RAG** (7-bob) | Topilgani modelga beriladi |
| **Takrorini topish** | “Bu xat oldingisi bilan bir xilmi?” |
| **Guruhlash** | O‘xshash xatlarni bitta mavzuga yig‘ish |
| **Tavsiya** | “Shunga o‘xshash vazifalar” |
| **Turini aniqlash** | Oldin belgilangan misollardan eng yaqiniga qarab |

**Kerak emas:** aniq narsa qidirilsa — raqam, email, nom. Embedding **o‘xshashini** topadi, aynan o‘zini emas. Buning uchun `WHERE` yoki oddiy matn qidiruvi (3-tom). Eng yaxshisi ko‘pincha **ikkalasi birga** (7-bob).

## O‘xshashlik o‘lchovlari

Ikki matn qanchalik yaqinligi shu sonlardan hisoblanadi:

| O‘lchov | Ma’nosi | pgvector’da |
|---|---|---|
| **Kosinus o‘xshashlik** | Ikki vektor bir tomonga qaraganmi? 1 — bir xil, 0 — aloqasi yo‘q | `1 - (a <=> b)` |
| **Skalyar ko‘paytma** | Voyage’da natijasi kosinus bilan bir xil, tezroq | `(a <#> b) * -1` |
| **Evklid masofa (L2)** | Ikki nuqta orasidagi oddiy masofa | `a <-> b` |

Amalda deyarli doim **kosinus** (`<=>`) va unga mos indeks (`vector_cosine_ops`) ishlatiladi. Formulasini yodlash shart emas.

::: warn Diqqat
**O‘xshashlik soni aniq baho emas.** Aloqasi yo‘q matnlar ham 0.3–0.5 berishi mumkin. “0.75 dan yuqorisi mos” degan chegarani **o‘z hujjatlaringizda** sinab toping (7-, 10-boblar). Mashqlardagi o‘quv model soddaroq: aloqasiz matnga ~0 beradi.
:::

## Embedding modellari: Voyage AI

Anthropic’ning o‘zida bunday model yo‘q, hujjatlarida **Voyage AI** ni tavsiya qiladi:

| Model | Nechta son | Nima uchun |
|---|---|---|
| `voyage-4-large` | 1024 (256, 512, 2048 ham) | Eng sifatli, ko‘p tilli |
| `voyage-4` | 1024 (256, 512, 2048 ham) | Odatiy tanlov |
| `voyage-4-lite` | 1024 (256, 512, 2048 ham) | Eng arzon va tez |
| `voyage-code-4` | 1024 | Koddan qidirish |
| `voyage-context-4` | 1024 | Bo‘lakni butun hujjatni hisobga olib aylantiradi |
| `voyage-multimodal-3.5` | 1024 | Matn, rasm va video |
| `voyage-4-nano` | 2048 | Ochiq model, o‘z serveringizda |

Hammasi bir martada 32 000 tokengacha o‘qiydi.

| Model | O‘lcham | Nima uchun |
|---|---|---|
| `voyage-4-large` | 1024 (256, 512, 2048) | Eng yuqori sifat, ko‘p tilli |
| `voyage-4` | 1024 (256, 512, 2048) | Sifat va narx muvozanati — standart tanlov |
| `voyage-4-lite` | 1024 (256, 512, 2048) | Eng arzon va tez |
| `voyage-code-4` | 1024 (…) | Kod qidiruvi |
| `voyage-context-4` | 1024 (…) | Bo‘lakni butun hujjat konteksti bilan embedding qilish |
| `voyage-multimodal-3.5` | 1024 (…) | Matn, rasm va video aralash |
| `voyage-4-nano` | 2048 (…) | Ochiq vaznli (Apache 2.0), o‘z serveringizda |

::: api vo.embed({ input, model, inputType, outputDimension? }) ¦ voyageai
Matnlarni (bir martada 1000 tagacha) vektorlarga aylantiradi. `inputType` — bu **savolmi** (`'query'`) yoki **saqlanadigan hujjatmi** (`'document'`): model ularga har xil yondashadi, shuning uchun albatta yozing. `outputDimension` — qisqaroq vektor kerak bo‘lsa.

**Qaytaradi:** har matnga bittadan vektor (`embedding`) va uning o‘rni (`index`).

```ts
import { VoyageAIClient } from 'voyageai'
const vo = new VoyageAIClient({ apiKey: process.env.VOYAGE_API_KEY })
// MongoDB Atlas’dan olingan kalit bilan: new VoyageAIClient({ apiKey, environment: 'https://ai.mongodb.com/v1' })

const docs = await vo.embed({ input: chunks.map(c => c.text), model: 'voyage-4', inputType: 'document' })
const [query] = (await vo.embed({ input: ['hisobimga kira olmayman'], model: 'voyage-4', inputType: 'query' })).data
```

::: izoh
`input: chunks.map(c => c.text)` :: Hujjat bo‘laklarining matni.
`inputType: 'document'` :: Bular saqlanadigan hujjatlar.
`inputType: 'query'` :: Bu esa odamning savoli.
`const [query] =` :: Bitta savol — bitta vektor.
:::

**Qachon:** hujjatlarni tayyorlashda va har savolda. Bir xil matnni qayta-qayta aylantirmang, natijasini saqlab qo‘ying.

**Tipik xato:** savolni ham `'document'` deb yuborish yoki hujjatni bir modelda, savolni boshqasida aylantirish. Turli modellarning sonlarini solishtirib bo‘lmaydi.
:::

**Chegaralar.** Bitta so‘rovda 1000 tagacha matn va jami token chegarasi bor (`voyage-4` da 320 ming). Minglab bo‘lakni fon vazifasida, qismlarga bo‘lib qiling (3-tom 8-bob).

**Joy tejash.** `outputDtype: 'int8'` — 4 baravar, `'binary'` — 32 baravar kam joy; `outputDimension: 256` — 4 baravar qisqa. Tayyor vektorni o‘zingiz qisqartirsangiz, birinchi sonlarini olib, **qayta normallashtiring** (uzunligini yana 1 ga keltiring).

## Bo‘laklash (chunking)

**Nega kerak.** Uzun hujjat bitta vektorga aylantirilsa, hamma mavzusi **aralashib** ketadi va hech bir savolga aniq mos kelmaydi. Shuning uchun u kichik **bo‘laklarga** (chunk) bo‘linadi, har biri alohida vektor bo‘ladi.

| Qanday bo‘linadi | Tushuntirish | Qachon |
|---|---|---|
| **Teng o‘lchamda** | Har N so‘zdan, chekkalari biroz ustma-ust | Sarlavhasiz matn |
| **Tuzilishiga qarab** | Sarlavha va xatboshi chegarasidan | Maqola va hujjatlar — **odatiy tanlov** |
| **Ma’nosiga qarab** | Mavzu o‘zgargan joydan | Uzun, sarlavhasiz matn |
| **Izoh qo‘shib** | Bo‘lak oldiga hujjat va bo‘lim nomi yoziladi | Bo‘lak o‘zi tushunarsiz bo‘lsa: “Buni sozlamalarda o‘zgartiring” |

Amaliy qoidalar:

- **O‘lchami** 200–800 token. Kichigi aniqroq, lekin gap yarmida qolishi mumkin; kattasida keraksizi ko‘p.
- **Chekkasi ustma-ust** (10–20 foiz): chegarada kesilgan fikr ikkala bo‘lakda ham qoladi.
- **Har bo‘lakka ma’lumot qo‘shing:** hujjat raqami, bo‘lim yo‘li (`Billing › Pulni qaytarish`), manzil, sana, tashkilot (`org_id`). Filtrlash va manba ko‘rsatish uchun.
- **Bo‘lak oldiga nomini yozing:** “Hujjat: Pulni qaytarish siyosati. Bo‘lim: Muddatlar.” Shu oddiy ish qidiruv xatolarini sezilarli kamaytiradi.

```ts
function chunkMarkdown(doc: Doc, maxWords = 250): Chunk[] {
  const out: Chunk[] = []
  let path: string[] = [], buf: string[] = [], words = 0
  const flush = () => { if (buf.length) out.push({ docId: doc.id, heading: path.join(' › '), text: buf.join('\n\n') }); buf = []; words = 0 }
  for (const block of doc.body.split(/\n{2,}/)) {
    const h = block.match(/^(#{1,3})\s+(.*)/)
    if (h) { flush(); path = [...path.slice(0, h[1].length - 1), h[2]]; continue }
    const n = block.split(/\s+/).length
    if (words + n > maxWords) flush()
    buf.push(block); words += n
  }
  flush()
  return out
}
```

::: izoh
`doc.body.split(/\n{2,}/)` :: Matnni bo‘sh qatorlardan xatboshilarga ajratadi.
`block.match(/^(#{1,3})\s+(.*)/)` :: Bu sarlavhami? (`#`, `##`, `###`)
`if (h) { flush(); path = …` :: Sarlavha bo‘lsa, oldingi bo‘lak yopiladi va yangi bo‘lim nomi eslab qolinadi.
`if (words + n > maxWords) flush()` :: Bo‘lak juda kattalashsa, yopib, yangisini boshlaydi.
`heading: path.join(' › ')` :: Bo‘lim yo‘li: “Billing › Pulni qaytarish”.
:::

## pgvector: vektorlar PostgreSQL’da

**Bu nima.** `pgvector` — PostgreSQL’ga qo‘shimcha: vektor saqlash va eng yaqinini topish imkonini beradi. Alohida vektor bazasi shart emas: hammasi odatdagi jadvalda, `JOIN`, `WHERE`, zaxira va ruxsatlar bilan birga.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE doc_chunks (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  org_id      uuid    NOT NULL REFERENCES organizations (id),
  doc_id      uuid    NOT NULL REFERENCES help_docs (id) ON DELETE CASCADE,
  chunk_index int     NOT NULL,
  heading     text    NOT NULL,
  content     text    NOT NULL,
  content_sha text    NOT NULL,              -- o‘zgarmagan bo‘lakni qayta embedding qilmaslik uchun
  model       text    NOT NULL,              -- 'voyage-4'
  embedding   vector(1024) NOT NULL,
  UNIQUE (doc_id, chunk_index)
);
```

::: izoh
`CREATE EXTENSION IF NOT EXISTS vector` :: Qo‘shimchani yoqadi.
`org_id      uuid    NOT NULL` :: Qaysi tashkilotniki. Usiz begona hujjat chiqib qoladi.
`content_sha text` :: Matnning belgisi: o‘zgarmagan bo‘lsa, qayta aylantirilmaydi, pul tejaladi.
`model       text` :: Qaysi model bilan aylantirilgani.
`embedding   vector(1024)` :: 1024 ta son.
:::

::: api ORDER BY embedding <=> $1 LIMIT k ¦ pgvector
Savolga eng yaqin `k` ta qatorni beradi. `<=>` — orasidagi masofa: kichik bo‘lsa, yaqin.

```sql
SELECT id, heading, content, 1 - (embedding <=> $1) AS similarity
FROM doc_chunks
WHERE org_id = $2                             -- tenant filtri — majburiy
ORDER BY embedding <=> $1
LIMIT 5;
```

```ts
const { rows } = await db.query(sql, [JSON.stringify(queryEmbedding), orgId])   // pgvector '[…]' formatini qabul qiladi
```

::: izoh
`1 - (embedding <=> $1) AS similarity` :: Masofani o‘xshashlikka aylantiradi: 1 ga yaqin — juda o‘xshash.
`WHERE org_id = $2` :: Faqat shu tashkilotning hujjatlari. Doim shart.
`ORDER BY embedding <=> $1` :: Eng yaqinidan boshlab.
`LIMIT 5` :: Beshtasi yetadi.
:::

**Tipik xato:** `ORDER BY 1 - (embedding <=> $1) DESC`. Natija to‘g‘ri, lekin **indeks ishlamaydi** va qidiruv sekin bo‘ladi. Masofa bo‘yicha tartiblang, o‘xshashlikni faqat `SELECT` da hisoblang.
:::

### Indekslar: HNSW va IVFFlat

Indeks bo‘lmasa, savol **har bir** qator bilan solishtiriladi: aniq, lekin sekin. Vektor indeksi juda tez, lekin **taxminiy**: ba’zan eng yaqinlardan birini o‘tkazib yuboradi. Qancha qismini topa olgani **recall** deyiladi.

| | **HNSW** | **IVFFlat** |
|---|---|---|
| Qanday ishlaydi | Yaqin nuqtalar bir-biriga ulangan, qidiruv “qo‘shnidan qo‘shniga” yuradi | Nuqtalar guruhlarga bo‘lingan, faqat yaqin guruhlar ko‘riladi |
| Yaratish | Sekinroq, ko‘p xotira | Tez, lekin jadval **to‘lgandan keyin** yaratiladi |
| Aniqligi | Yuqori | Sozlashga bog‘liq |
| Sozlash | `hnsw.ef_search` (40) — nechta nomzod ko‘rilsin | `lists`, `ivfflat.probes` |
| Qachon | **Odatiy tanlov** | Juda katta jadval |

::: api CREATE INDEX … USING hnsw (embedding vector_cosine_ops) ¦ pgvector
Vektor indeksi yaratadi. So‘rovdagi belgi bilan mos bo‘lishi shart: `<=>` → `vector_cosine_ops`, `<->` → `vector_l2_ops`, `<#>` → `vector_ip_ops`.

```sql
CREATE INDEX CONCURRENTLY doc_chunks_embedding_idx
  ON doc_chunks USING hnsw (embedding vector_cosine_ops);

-- so‘rov darajasida aniqlikni oshirish (sekinroq):
BEGIN; SET LOCAL hnsw.ef_search = 100; SELECT …; COMMIT;
```

::: izoh
`CREATE INDEX CONCURRENTLY` :: Sayt ishlab turganda, jadvalni to‘xtatmasdan yaratadi.
`SET LOCAL hnsw.ef_search = 100` :: Faqat shu so‘rovda ko‘proq nomzod ko‘riladi: aniqroq, sekinroq.
:::

**Qachon:** o‘n minglab bo‘lak bo‘lsa. Bir necha mingta bo‘lsa, indekssiz ham millisekundlarda topadi, buning ustiga aniq.

**Tipik xato:** indeks va so‘rovdagi belgi mos emas — indeks ishlamaydi. `vector` uchun indeks **2000 songacha**, kattasiga `halfvec`.
:::

### Filtrlar va iterativ skan

**Muammo.** Indeks **avval** 40 ta eng yaqinini topadi, `WHERE` **keyin** ishlaydi. Agar ularning faqat 10 foizi shu tashkilotniki bo‘lsa, 5 ta o‘rniga 4 ta natija chiqadi. **Yechim:** yetarlisi topilguncha qidirishni davom ettirish:

```sql
SET hnsw.iterative_scan = relaxed_order;   -- yetarli natija topilguncha indeksni davom ettiradi
SET hnsw.max_scan_tuples = 20000;          -- chegara (standart)
```

Tashkilot juda katta bo‘lsa, unga alohida indeks qilsa ham bo‘ladi.

### Joy va tezlik

- 1024 ta son — ~4 KB. 1 million bo‘lak — ~4 GB, indeks ham taxminan shuncha.
- `halfvec` — ikki baravar kam joy, sifati deyarli o‘sha.
- **Binary quantization** — avval juda qisqa nusxasi bilan tez saralab, keyin eng yaxshilarini to‘liq vektor bilan qayta tekshirish.

## ORM’lar bilan

Bazaga ORM orqali murojaat qilsangiz, vektor ustuni biroz alohida yoziladi, chunki bu tur hamma bazada yo‘q.

- **Prisma 7:** `embedding Unsupported("vector(1024)")`. Qidiruv `$queryRaw` orqali, indeks migratsiyada qo‘lda.
- **Drizzle:** `vector('embedding', { dimensions: 1024 })` va `cosineDistance()` — tayyor.
- **Node `pg`:** `JSON.stringify(arr)` yetadi.

## Modelni almashtirish va versiyalash

Turli modellarning vektorlarini **solishtirib bo‘lmaydi**. Boshqa modelga o‘tish tartibi:

1. Yangi ustun (`embedding_v2`) va indeks qo‘shiladi.
2. Fon vazifasi hamma bo‘lakni yangi model bilan qayta aylantiradi.
3. Sifati solishtiriladi (10-bob), keyin qidiruv yangi ustunga o‘tkaziladi.
4. Eskisi o‘chiriladi.

Hujjat o‘zgarsa, faqat o‘zgargan bo‘laklari qayta aylantiriladi. Hujjat o‘chsa, bo‘laklari ham o‘chadi (`ON DELETE CASCADE`).

::: rare
- **`sparsevec`** — siyrak vektorlar (masalan, SPLADE kabi “o‘rganilgan kalit so‘z” modellari) — gibrid qidiruv uchun.
- **Subvector indekslash** — `subvector(embedding, 1, 256)` ustida indeks, keyin to‘liq vektor bilan qayta tartiblash (Matryoshka modellari uchun).
- **`voyage-context-4`** — `contextualized_embed()`: bir hujjat bo‘laklari birga, har biri butun hujjat kontekstini “biladi”.
- **Multimodal embeddinglar** — skrinshot va rasm bo‘yicha qidiruv (`voyage-multimodal-3.5`).
- **Redis vektor to‘plamlari / Redis Query Engine** — Redis 8 da vektor qidiruv (3-tom 7-bob).
- **pgvectorscale** (StreamingDiskANN) — juda katta jadvallar uchun disk asosidagi indeks.
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **Oddiy matn qidiruvi** (`tsvector`, `pg_trgm`) | Aniq so‘z, nom, xato yozilgan so‘z; embedding bilan birga ham yaxshi (7-bob) |
| **Maxsus vektor bazasi** (Qdrant, Weaviate, Pinecone, Milvus) | Yuz millionlab vektor |
| **Elasticsearch, OpenSearch** | Loyihada allaqachon bor bo‘lsa |
| **Boshqa embedding modellari** (OpenAI, Google, Cohere, ochiq modellar) | Til yoki narx talabi; o‘z hujjatlaringizda solishtirib ko‘ring |

## Tipik xatolar

1. **Hujjatni bo‘laklamasdan aylantirish.**
2. **`inputType` yozilmagan.**
3. **Turli modellar vektorini aralashtirish.**
4. **O‘xshashlik bo‘yicha tartiblash** — indeks ishlamaydi.
5. **Indeks va so‘rov belgisi mos emas.**
6. **Tashkilot filtri yo‘q** — begona hujjat chiqadi.
7. **Filtr bilan natija kam** — davom ettirib qidirish yoqilmagan.
8. **Chegarani “ko‘zga qarab” tanlash.**
9. **O‘zgarmagan bo‘lakni qayta aylantirish** — bekorga pul.
10. **Hujjat tayyorlashni so‘rov ichida qilish** — fon vazifasi kerak.

## Xavfsizlik

- **Har qidiruvda `org_id`** yoki RLS (3-tom 5-bob): indeks ruxsatni bilmaydi.
- **Vektordan matnni qisman tiklash mumkin** — uni ham shaxsiy ma’lumot kabi saqlang.
- **Matn tashqi xizmatga ketadi:** maxfiysini yubormang yoki shartlarini tekshiring.
- **Odamlar yuklagan hujjatda yashirin buyruq bo‘lishi mumkin:** u qidiruvda topilib, modelga ham borib qoladi (7-, 11-boblar).

::: new Embeddinglar 2026
- **Voyage 4** (2026-yanvar): `voyage-4-large`, `voyage-4`, `voyage-4-lite` va ochiq `voyage-4-nano`; `voyage-multimodal-3.5` video ham o‘qiydi.
- **`voyage-context-4`** (iyun), **`voyage-code-4`** (avgust), qayta saralovchi **`rerank-3`** (sentabr).
- **Voyage endi MongoDB Atlas ichida:** kalit ham o‘sha yerdan olinishi mumkin.
- **pgvector 0.8:** filtr bilan yetarli natija topilguncha qidiradi; PostgreSQL 18–19 da ishlaydi.
:::

## Mashqlar

Sandbox’da `import { VoyageAIClient } from 'voyageai'` — **o‘quv embedding modeli**: haqiqiy neyron tarmoq emas, so‘z o‘zaklari va sinonim guruhlaridan deterministik vektorlar (uzunligi 1). Ma’nosi yaqin matnlar (“parolni unutdim” — “password reset”) yaqin chiqadi, model nomlari, o‘lchamlar, `inputType` va limitlar API’dagidek tekshiriladi. SQL mashqlari — brauzerdagi PostgreSQL 19 va haqiqiy pgvector 0.8.7.

:::: ex oson | Kosinus va top-k
`cosine(a, b)` — kosinus o‘xshashlik (normallanmagan vektorlar uchun ham to‘g‘ri; nol vektor bilan — 0). `topK(query, items, k)` — `items: [{ id, vector }]` dan `query` ga eng yaqin `k` tasini `[{ id, score }]` ko‘rinishida, `score` kamayish tartibida.
::: ans
```js
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i] }
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}
function topK(query, items, k) {
  return items.map(it => ({ id: it.id, score: cosine(query, it.vector) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k)
}
```
Bu — “to‘liq skan” (aniq kNN). Bir necha ming element uchun yetarli; undan ko‘pida — ANN indeksi.
:::
::::

:::: ex o‘rta | Xatboshilar bo‘yicha bo‘laklash
Uzun matnni qidirish uchun mayda bo‘laklarga ajratadigan `chunkText(text, maxWords)` ni yozing. Gap o‘rtasidan kesmaslik uchun xatboshilar bo‘yicha bo‘linadi.

- Matnni xatboshilarga ajrating (`\n\n` va undan ko‘p bo‘sh qator).
- Ketma-ket xatboshilarni bitta bo‘lakka **so‘zlar soni `maxWords` dan oshmaguncha** yig‘ing, orasiga `\n\n` qo‘ying.
- Bitta xatboshining o‘zi `maxWords` dan uzun bo‘lsa, uni `maxWords` tadan so‘zga bo‘ling.
- Bo‘sh bo‘laklar bo‘lmasin.
::: ans
```js
function chunkText(text, maxWords) {
  const paras = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  const out = []
  let buf = [], n = 0
  const flush = () => { if (buf.length) out.push(buf.join('\n\n')); buf = []; n = 0 }
  for (const p of paras) {
    const words = p.split(/\s+/)
    if (words.length > maxWords) {
      flush()
      for (let i = 0; i < words.length; i += maxWords) out.push(words.slice(i, i + maxWords).join(' '))
      continue
    }
    if (n + words.length > maxWords) flush()
    buf.push(p); n += words.length
  }
  flush()
  return out
}
```
Haqiqiy loyihada so‘z emas, **token** bo‘yicha o‘lchanadi va uzun xatbosh gap chegarasida bo‘linadi; overlap ham qo‘shiladi.
:::
::::

:::: ex o‘rta | Partiyalab embedding
`embedAll(texts, batchSize)`: `voyage-4`, `inputType: 'document'`, har so‘rovda ko‘pi bilan `batchSize` ta matn. Natija — vektorlar massivi, **kirish tartibida** (javobdagi `index` bo‘yicha joylang).
::: ans
```js
const vo = new VoyageAIClient()
async function embedAll(texts, batchSize) {
  const out = new Array(texts.length)
  for (let start = 0; start < texts.length; start += batchSize) {
    const batch = texts.slice(start, start + batchSize)
    const r = await vo.embed({ input: batch, model: 'voyage-4', inputType: 'document' })
    for (const d of r.data) out[start + d.index] = d.embedding
  }
  return out
}
```
Production’da partiyalar navbat orqali, xatoda qayta urinish bilan; tayyor partiyalar natijasi darhol bazaga yoziladi — jarayon uzilsa, boshidan emas, to‘xtagan joyidan davom etadi.
:::
::::

:::: ex o‘rta | Semantik qidiruv
`search(query, docs, k)`: hujjatlarni (`'document'`) va so‘rovni (`'query'`) `voyage-4` bilan embedding qiling; skalyar ko‘paytma bo‘yicha (vektorlar normallangan) eng yaqin `k` tasini `[{ text, score }]` ko‘rinishida qaytaring.
::: ans
```js
const vo = new VoyageAIClient()
async function search(query, docs, k) {
  const d = await vo.embed({ input: docs, model: 'voyage-4', inputType: 'document' })
  const q = (await vo.embed({ input: [query], model: 'voyage-4', inputType: 'query' })).data[0].embedding
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
  return d.data.map(x => ({ text: docs[x.index], score: dot(q, x.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}
```
Real tizimda hujjat vektorlari oldindan hisoblanib bazada turadi; har so‘rovda faqat so‘rov embedding qilinadi.
:::
::::

:::: ex o‘rta | pgvector: tenant ichida qidiruv
`chunks` jadvalida (tayyor) `org_id = 1` bo‘laklaridan `'[1,0,0]'` vektoriga eng yaqin **2 tasini** qaytaring: `id`, `content`, `similarity` (`1 - kosinus masofa`, 3 xonagacha yaxlitlangan `numeric`). Tartiblash — masofa bo‘yicha (indeks ishlata oladigan shaklda).
::: ans
```sql
SELECT id, content, round((1 - (embedding <=> '[1,0,0]'))::numeric, 3) AS similarity
FROM chunks
WHERE org_id = 1
ORDER BY embedding <=> '[1,0,0]'
LIMIT 2;
```
:::
::::

:::: ex qiyin | HNSW indeksi
`chunks` jadvaliga kosinus masofa uchun HNSW indeksini `chunks_embedding_idx` nomi bilan yarating va `ORDER BY embedding <=> '[1,0,0]' LIMIT 5` so‘rovi uchun `EXPLAIN` ni ko‘ring. Test `enable_seqscan` ni o‘chirib, rejada aynan shu indeks ishlatilganini tekshiradi.
::: ans
```sql
CREATE INDEX chunks_embedding_idx ON chunks USING hnsw (embedding vector_cosine_ops);
SET enable_seqscan = off;
EXPLAIN SELECT id FROM chunks ORDER BY embedding <=> '[1,0,0]' LIMIT 5;
```
Kichik jadvalda planner o‘zi to‘liq skanni tanlaydi (u arzonroq) — `enable_seqscan = off` faqat tekshirish uchun. Operator sinfi `vector_l2_ops` bo‘lsa, `<=>` so‘rovi bu indeksdan foydalana olmaydi.
:::
::::

:::: ex o‘rta | Bo‘lak sxemasini loyihalang
TaskFlow yordam markazida 300 ta maqola (o‘zbek va rus tillarida), har biri o‘rtacha 1200 so‘z, haftasiga 10–20 tasi tahrirlanadi; har tashkilot o‘z ichki “wiki” maqolalarini ham qo‘sha oladi. `doc_chunks` jadvali, bo‘laklash strategiyasi, indekslar va yangilash jarayonini taklif qiling.
::: ans
**Jadval:** `doc_chunks (id, org_id NULL — umumiy yordam markazi uchun, doc_id, chunk_index, heading_path, lang, content, content_sha, model, embedding vector(1024), updated_at)`; umumiy maqolalar `org_id IS NULL`, tashkilot wiki’si — o‘z `org_id` si bilan; qidiruvda `WHERE org_id IS NULL OR org_id = $org`. **Bo‘laklash:** sarlavhalar bo‘yicha (H2/H3), ~300–400 so‘z, 15% overlap; bo‘lak matni oldiga “Maqola: … › Bo‘lim: …” (kontekstli retrieval); `lang` ustuni — foydalanuvchi tiliga mos bo‘laklarni ustun qo‘yish uchun (ko‘p tilli model ikkala tilni ham bitta fazoda joylaydi). **Hajm:** 300 × ~4 bo‘lak ≈ 1200 bo‘lak + wiki’lar — bir necha ming; boshida indekssiz ham tez, o‘sish uchun HNSW `vector_cosine_ops` va `(org_id)` B-tree; `hnsw.iterative_scan = relaxed_order`. **Yangilash:** maqola saqlanganda navbatga vazifa → qayta bo‘laklash → `content_sha` o‘zgargan bo‘laklarni embedding qilish → bitta tranzaksiyada eski bo‘laklarni almashtirish; o‘chirilgan maqola — `ON DELETE CASCADE`. Har kecha nazorat: `model` ustuni joriy modelga mos kelmaydigan bo‘laklar soni (0 bo‘lishi kerak).
:::
::::

::: q
1. Embedding nima va qaysi vazifalarda kalit so‘z qidiruvidan yaxshi?
   = Matnni yuzlab sondan iborat vektorga aylantirish: ma’nosi yaqin matnlar vektorlari ham yaqin. Kalit so‘z qidiruvi topolmaydigan joyda kuchli: “hisobimga kira olmayapman” → “Parolni tiklash” maqolasi, boshqa tildagi matn, dublikatlarni topish, klasterlash. Aniq qiymatda (ID, xato kodi, ism) esa oddiy qidiruv yaxshiroq. [Vektorlar bilan o‘ynang](#lab-vektor)
2. Kosinus, skalyar ko‘paytma va L2 farqi; normallangan vektorlarda-chi?
   = **Kosinus** — yo‘nalish yaqinligi, uzunlik ahamiyatsiz. **Skalyar ko‘paytma** — uzunlik ham ta’sir qiladi, eng tez hisob. **L2** — nuqtalar orasidagi masofa. Vektorlar uzunligi 1 ga normallangan bo‘lsa (Voyage shunday), uchalasi bir xil **tartib** beradi, shuning uchun odatda kosinus (`<=>`) va unga mos indeks ishlatiladi.
3. `inputType` nima uchun kerak?
   = Savol va hujjat har xil yozuv: “parol esdan chiqdi?” va uch xatboshili maqola. `inputType: 'query'` yoki `'document'` modelga buni aytadi va u ikkalasini mos joylashtiradi — qidiruv sifati oshadi. Hujjatlarni `document`, savolni `query` bilan yubormaslik — eng oson yo‘qotiladigan sifat.
4. Nima uchun hujjatlar bo‘laklanadi; bo‘lak o‘lchami va overlap qanday tanlanadi?
   = Bitta vektor butun hujjatning “o‘rtacha” ma’nosini saqlaydi, aniq javob yo‘qolib ketadi; modelga ham butun hujjat emas, kerakli qismi beriladi. 200–800 token oralig‘idan, sarlavha va xatboshi chegaralari bo‘yicha boshlang. Overlap 10–20% — chegarada kesilgan fikr yo‘qolmasin. Yakuniy qiymatni o‘z savollaringizda Recall@k bilan tanlang.
5. pgvector’da eng yaqin qo‘shnilar so‘rovi qanday yoziladi va indeks qachon ishlatilmaydi?
   = `SELECT … FROM chunks WHERE org_id = $2 ORDER BY embedding <=> $1 LIMIT 8`. Indeks ishlatilmaydi: `ORDER BY` da operator aynan shunday bo‘lmasa (`1 - (a <=> b) DESC`), `LIMIT` yo‘q bo‘lsa, indeks boshqa operator uchun qurilgan bo‘lsa yoki jadval kichik bo‘lsa — oxirgisida aniq to‘liq skan tezroq va to‘g‘riroq.
6. HNSW va IVFFlat farqi; `ef_search` nimaga ta’sir qiladi?
   = **HNSW** — ko‘p qatlamli graf: tez va aniq, qurilishi sekin va ko‘p xotira oladi, bo‘sh jadvalda ham yaratsa bo‘ladi. **IVFFlat** — klasterlar: tez quriladi, lekin ma’lumot yuklangandan keyin va aniqligi `probes` ga bog‘liq. `ef_search` — qidiruvda nechta nomzod ko‘rib chiqilishi: oshirsangiz recall yaxshilanadi, so‘rov sekinlashadi.
7. Filtrli ANN so‘rovida nega natija kam bo‘lishi mumkin va qanday tuzatiladi?
   = Indeks avval eng yaqin ~40 nomzodni topadi, `WHERE` esa **keyin** qo‘llanadi: filtr ularning 10% ini qoldirsa, 8 ta o‘rniga 4 ta qaytadi. Yechim: pgvector 0.8 dagi iterativ skan (`hnsw.iterative_scan`), `ef_search` ni oshirish, ko‘p uchraydigan filtr uchun partial indeks yoki tashkilot bo‘yicha partitsiya.
8. Embedding modelini qanday almashtirasiz?
   = Eski va yangi model vektorlari turli “fazo”da — aralashtirib qidirib bo‘lmaydi. Yangi ustun yoki jadvalga hamma bo‘laklar qayta hisoblanadi (fon vazifasi), yangi indeks quriladi, eval bilan ikkalasi solishtiriladi, keyin qidiruv bir marta yangisiga o‘tkaziladi. Shuning uchun har qatorda model nomi saqlanadi.
:::

::: src
- [Claude Platform: Embeddings (Voyage AI)](https://platform.claude.com/docs/en/build-with-claude/embeddings)
- [pgvector](https://github.com/pgvector/pgvector)
- [pgvector CHANGELOG (PGXN)](https://pgxn.org/dist/vector/CHANGELOG.html)
- [Anthropic: Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)
- [MongoDB: Voyage AI models](https://www.mongodb.com/docs/voyageai/models/)
:::
