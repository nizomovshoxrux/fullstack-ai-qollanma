---
num: 13
title: Yangiliklar: 2025–2026 yillarda AI muhandisligida nima o‘zgardi
short: Yangiliklar
en: What changed in 2025–2026 — models, API, SDKs, MCP, retrieval, security
zone: navy
zonename: Ma’lumotnoma
roadmap: doimiy · har oy
time: 3–4 soat
versions: API 2026-10-21 · TS SDK 1.0 · MCP 2026-07-28 · Voyage 4 · OWASP LLM 2026
lead: AI juda tez o‘zgaradi: bir yil oldin yozilgan kod bugun xato berishi mumkin. 2025-yil noyabridan 2026-yil dekabrigacha Claude’ning yangi avlodi chiqdi, API’dan ba’zi sozlamalar olib tashlandi, MCP soddalashdi. Bobda shu o‘zgarishlar tartib bilan, eski kodni nimaga almashtirish jadvali va yangiliklardan orqada qolmaslik yo‘li bor. Ma’lumotlar **2026-yil dekabr oxiri** holatiga ko‘ra, rasmiy manbalardan.
---

::: oddiy globus / Yangiliklar / har oy | hujjat / Jadval / eskisi → yangisi | server / Kodingiz / moslanadi
Shaharda yo‘llar o‘zgardi: eski xarita bilan yursangiz, boshi berk ko‘chaga kirasiz. AI’da yo‘llar har oyda o‘zgaradi. Bob — yangilangan xarita: qaysi yo‘l yopildi, o‘rniga qaysi biri ochildi.
- Eskirgan sozlamalarni topasiz
- Kodni qadam-baqadam yangilaysiz
- Yangiliklarni oyiga bir marta ko‘rib chiqasiz
:::

## Xronologiya

::: sim yangilik-ai | O‘n besh voqea: har birida kodingizda nima o‘zgaradi.
:::

## Modellar: Claude 5 oilasi

**Nega kerak.** Har modelning ishlash muddati bor: tugagach, unga so‘rov xato qaytaradi. Quyida narxi va kamida qachongacha ishlashi:

| Model | ID | Chiqdi | Narx, $/MTok (kirish / chiqish) | Ishdan chiqarish — kamida |
|---|---|---|---|---|
| Opus 5.6 | `claude-opus-5-6` | 2026-12-21 | 4 / 20 | 2027-12-21 |
| Sonnet 5.6 | `claude-sonnet-5-6` | 2026-12-21 | 2 / 10 | 2027-12-21 |
| Fable 5.2 | `claude-fable-5-2` | 2026-11-09 | 8 / 40 | 2027-11-09 |
| Haiku 5.5 | `claude-haiku-5-5` | 2026-10-07 | 0.10 / 0.50 (≤100K) | 2027-10-07 |
| Sonnet 5.5 | `claude-sonnet-5-5` | 2026-09-28 | 2 / 10 | 2027-09-28 |
| Opus 5.5 | `claude-opus-5-5` | 2026-09-22 | 4 / 20 | 2027-09-22 |
| Fable 5.1 | `claude-fable-5-1` | 2026-09-01 | 10 / 50 | 2027-09-01 |
| Opus 5 | `claude-opus-5` | 2026-07-24 | 5 / 25 | 2027-07-24 |
| Sonnet 5 | `claude-sonnet-5` | 2026-06-30 | 2 / 10 | 2027-06-30 |
| Fable 5 | `claude-fable-5` | 2026-06-09 | 10 / 50 | 2027-06-09 |

- **Mythos** — Fable bilan bir xil model, qo‘shimcha cheklovlarsiz. Faqat **Project Glasswing** ishtirokchilariga.
- **Claude 4.x:** Opus 4.5 (2025-11-24), Opus 4.6 (2026-02-05), Sonnet 4.6 (02-17), Opus 4.7 (04-16), Opus 4.8 (05-28). Ko‘pi hali ishlaydi, lekin yangi loyihaga 5-avlodini oling.
- **Fable 5 va Mythos 5** 2026-yil 12-iyundan 1-iyulgacha AQShning eksport nazorati talablari sababli yopib qo‘yilgan, keyin qaytarilgan. Xulosa: eng yaxshi model ham bir kun ishlamay qolishi mumkin, zaxirasi bo‘lsin (12-bob).

**2026-yilda to‘xtatilganlar.** Bu nomlar bilan so‘rov yuborsangiz, xato keladi:

| Model | Sana |
|---|---|
| Opus 3 | 5-yanvar |
| Sonnet 3.7, Haiku 3.5 | 19-fevral |
| Haiku 3 | 20-aprel |
| Sonnet 4, Opus 4 | 15-iyun |
| Opus 4.1 | 5-avgust |
| **Sonnet 4.5** | **30-noyabr** |

Navbatdagisi: **Opus 4.5 — 2027-yil 22-yanvar**.

## API va SDK

So‘rov yozishda nima o‘zgardi. O‘ng ustundagi ishni qilmasangiz, eski kod xato berishi mumkin.

| Sana | Nima o‘zgardi | Kodda nima qilish kerak |
|---|---|---|
| 2025-11-24 | `effort` (beta), funksiyalarni qidirib topish | O‘ylashni token soni bilan emas, `effort` bilan boshqarish |
| 2026-01-29 | **Aniq shakldagi javob** sinovdan chiqdi | `output_format` → `output_config.format` |
| 2026-02-05 | Opus 4.6: model o‘ylashni **o‘zi boshqaradi** | `budget_tokens` eskirdi, javobni boshlab berib bo‘lmaydi |
| 2026-02-19 | **Avtomatik kesh** | Bitta `cache_control` yetadi |
| 2026-03-13 | 1 million token hammaga, oddiy narxda (4.6) | `context-1m` sarlavhasini olib tashlang |
| 2026-03-16 | `thinking.display: 'omitted'` | O‘ylaganini ko‘rsatmaslik mumkin, oqim tezroq |
| 2026-04-08 | **Managed Agents** (beta) | Agent Anthropic serverida ishlaydi |
| 2026-04-16 | Opus 4.7: matnni boshqacha bo‘laklaydi | Token soni o‘zgardi, narxni qayta hisoblang |
| 2026-05-28 | Opus 4.8: suhbat o‘rtasida `system` xabari, `stop_details` | Rad etish sababini bilsa bo‘ladi (11-bob) |
| 2026-07-24 | Opus 5: `effort` ga `max` qo‘shildi | — |
| 2026-09-01 | Fable 5.1: funksiyani majburlab chaqirtirib bo‘lmaydi | `strict` yoki aniq shakldagi javob; suhbatga faqat oxiridan qo‘shish |
| 2026-09-22 | **Opus 5.5** ($4 / $20) | Arzonlashdi |
| 2026-10-07 | **Haiku 5.5** | Oddiy ishlar uchun juda arzon (12-bob) |
| 2026-10-21 | **API `2026-10-21`**, SDK 1.0 | `temperature`, `top_p`, `top_k` → `400` |
| 2026-10-28 | So‘rov hajmi 32 dan 128 MB gacha | Katta PDF va rasmlar |
| 2026-11-09 | **Fable 5.2** ($8 / $40), tez rejim ($16 / $80) | — |
| 2026-12-21 | **Opus 5.6 va Sonnet 5.6**, narxi 5.5 dagidek, bilimi 2026-yil oktyabrigacha | Sonnet’da odatiy effort `high` → `medium`; `between_tools` yo‘q; yangi to‘xtash sababi `schema_enforcement_failed`; Opus 5.6 da ma’lumot 30 kun saqlanadi |

::: api anthropic-version: 2026-10-21 ¦ HTTP sarlavha · SDK
API’ning qaysi **versiyasi** bilan gaplashayotganingiz. Buni kutubxona o‘zi yuboradi. Demak, kutubxonaning katta versiyasini yangilasangiz, API versiyasi ham almashadi.

```ts
// package.json: "@anthropic-ai/sdk": "^1.0.0"  → har so‘rovda anthropic-version: 2026-10-21
const client = new Anthropic()
await client.messages.create({ model: 'claude-sonnet-5-6', max_tokens: 1024, temperature: 0.2, messages })
// → 400: temperature: This parameter is not supported in API version 2026-10-21. Remove it from the request.
```

::: izoh
`"^1.0.0"` :: Kutubxona 1.x bo‘lsa, API versiyasi `2026-10-21` bo‘ladi.
`temperature: 0.2` :: Eski sozlama. Yangi versiyada u yo‘q.
`// → 400: temperature: This parameter…` :: Shuning uchun so‘rov rad etiladi, sababi matnda yozilgan.
:::

**Qanday yangilanadi:** alohida pull request’da, o‘zgarishlar ro‘yxatini o‘qib, testlar va sifat sinovi bilan (10-bob). “`npm update` hammasini yangilab qo‘ydi” bo‘lmasin.

**Tipik xato:** “model yomonlashib qoldi” deb o‘ylash. Aslida eski sozlama qabul qilinmayapti. `400` ning matnini to‘liq yozib boring.
:::

## MCP

AI dasturlarni xizmatlarga ulaydigan umumiy kelishuvdagi o‘zgarishlar:

- **2025-11-25:** odamdan havola orqali so‘rash, uzoq ishlar (sinov).
- **2026-07-28:** server **hech narsa eslamaydi**, `server/discover` qo‘shildi. Roots, Sampling, Logging va HTTP+SSE eskirdi.
- **TypeScript kutubxonasi v2:** `@modelcontextprotocol/sdk` o‘rniga alohida `server`, `client`, `node` paketlari, Zod 4; hozir 2.6 (9-bob).
- **Messages API connector:** `mcp-client-2025-11-20`, keyin `mcp-client-2026-09-15`.

## Embeddinglar va qidiruv

Ma’no bo‘yicha qidiruv uchun modellar va bazadagi yangiliklar:

- **Voyage 4** (2026-yanvar): `voyage-4-large`, `voyage-4`, `voyage-4-lite`, ochiq `voyage-4-nano`; keyin `voyage-context-4`, `voyage-code-4` va qayta saralovchi `rerank-3`.
- **Voyage endi MongoDB Atlas ichida** (6-bob).
- **pgvector 0.8:** filtr bilan qidiruv ishonchli bo‘ldi.
- **Arzon kesh va 1 million token** tufayli kichik hujjatlar uchun RAG’siz ham bo‘ladi (7-bob).

::: warn Diqqat
Vektor yasaydigan modelni almashtirsangiz, **hamma hujjatni qaytadan** aylantirish kerak: `voyage-3` va `voyage-4` sonlarini solishtirib bo‘lmaydi. Shuning uchun jadvalda `model` ustuni bor (6-bob): yangisi yonma-yon tayyorlanadi, solishtiriladi, keyin almashtiriladi.
:::

## Xavfsizlik

- **OWASP 2026** (avgust): agentga ortiqcha huquq berish — 3-o‘rin, cheksiz sarf — 6-o‘rin; rasmdagi yashirin buyruqlar ham hisobga olindi (11-bob).
- **MCP 2026-07-28:** kelgan tokenni boshqa xizmatga uzatish taqiqlangan (9-bob).
- **Claude:** rad etish sababi `stop_details` da; model yozgan matnda yashirin belgi (**watermark**) bor; Fable va Opus 5.6 da ma’lumot 30 kun saqlanadi; 5.6 modellarida shifrni buzishga oid so‘rovlar (`cryptanalysis`) rad etilishi mumkin.

## Eski kodni yangilash: migratsiya ro‘yxati

Loyihangizda chapdagilardan biri bo‘lsa, o‘ngdagisiga almashtiring.

| Eskisi | Yangisi | Nega |
|---|---|---|
| `temperature`, `top_p`, `top_k` | Olib tashlang | `2026-10-21` da `400` |
| `thinking: { type: 'enabled', budget_tokens }` | `{ type: 'adaptive' }` + `output_config.effort` | Claude 5 da `400` |
| `thinking: { type: 'disabled' }` | Olib tashlang, `effort: 'low'` | Fable, Opus 5.5+, Sonnet 5.5+ da `400` |
| Javobni boshlab berish (oxirgi `assistant` xabari) | Aniq shakldagi javob yoki aniq ko‘rsatma | 4.6 dan beri `400` |
| `output_format` | `output_config.format` | Nomi o‘zgardi |
| `tool_choice: { type: 'any' \| 'tool' }` | `auto` + `strict` yoki aniq shakldagi javob | Fable 5.x, Opus 5.5+, Sonnet 5.5+ da `400` |
| `claude-sonnet-4-5-20250929` kabi eski nomlar | `claude-sonnet-5-6` va h.k. | To‘xtatilgan model xato beradi |
| Hamma joyda qo‘lda kesh belgisi | So‘rovga bitta `cache_control` | Soddaroq |
| `@modelcontextprotocol/sdk` (v1) | `@modelcontextprotocol/server` / `client` (v2) | v1 eskirdi |
| MCP HTTP+SSE | Streamable HTTP | Eskirgan |
| `voyage-3*` | `voyage-4*`, qaytadan aylantirish bilan | Yangi avlod |

**Tartibi:** 1) testlar yashil; 2) yangi model bilan sifat, narx va tezlikni o‘lchash (10-bob); 3) ko‘rsatmani moslash — yangi modellar aniqroq bo‘ysunadi, “MUST” larni yumshating (3-bob); 4) avval odamlarning bir qismiga; 5) eski yo‘l yana bir versiya davomida tursin.

## Yangiliklarni kuzatish tartibi

| Qayerdan | Nima bilasiz | Qanchada bir |
|---|---|---|
| Claude Platform **release notes** | API va modellar | Haftada |
| **Model deprecations** sahifasi | Qaysi model qachon to‘xtaydi | Oyda, kalendarga yozib |
| Kutubxonaning **CHANGELOG** i | Nima buziladi, nima qo‘shildi | Har yangi versiyada |
| MCP’ning **changelog** i | Yangi versiyalari | Chiqqanda |
| Voyage / MongoDB | Yangi qidiruv modellari | Uch oyda |
| OWASP GenAI Security Project | Yangi xavflar | Yilda |

**Jamoada:** oyiga bir marta “nima o‘zgardi va bizga nima ta’sir qiladi” deb ko‘rib chiqing. Avtomatlashtirsa bo‘ladi: sozlamadagi model nomlarini to‘xtatish sanalari bilan solishtirib, xabar beradigan skript (3-mashq).

::: rare
- **Models API** (`GET /v1/models`) — modelning chegara va imkoniyatlarini koddan bilish.
- **`fallbacks`** (beta) — model ishlamasa, API o‘zi zaxirasiga o‘tadi.
- **`cache_miss_reason`** — kesh nega ishlamagani.
- **Workload Identity Federation** — doimiy kalit o‘rniga qisqa muddatli ruxsat.
- **AWS, Google Cloud, Microsoft Foundry** — o‘sha API bulut ichida.
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| **Yangi modelga darhol o‘tish** | Sinov misollari tayyor bo‘lsa |
| **Bir avlod orqada yurish** | Tekshirish qimmat bo‘lsa; to‘xtatish sanasini kuzating |
| **Model nomini qotirish** | Claude 5 da nomning o‘zi aniq (`claude-opus-5-6`) |
| **Bir nechta kompaniya modeli** | Zaxira va narx uchun; har biri alohida tekshiriladi |

## Tipik xatolar

1. **Model nomi kodning o‘nlab joyida yozilgan.**
2. **To‘xtatish e’lonini ko‘rmay qolish** — sayt bir kuni birdan xato beradi.
3. **Kutubxonani o‘qimasdan yangilash.**
4. **Yangi modelga tekshirmasdan o‘tish.**
5. **Eski uslubdagi ko‘rsatma** — “MUST”, “qadam-baqadam o‘yla”, javobni boshlab berish.
6. **Token soni o‘zgarganini hisobga olmaslik.**
7. **Vektor modelini almashtirib, hujjatlarni qayta aylantirmaslik.**
8. **Eski sinov sarlavhalarini qoldirish.**
9. **Notanish xabar kelganda dastur yiqilishi** — API yangisini qo‘shib turadi (2-mashq).
10. **Yangilikni faqat ijtimoiy tarmoqdan bilish.**

## Xavfsizlik

- **Shoshilib notanish xizmatga o‘tmang:** ma’lumot qayerga ketishini tekshiring.
- **Yangi model — yangi tekshiruv:** aldashga chidamliligi va rad etishi o‘zgaradi, 11-bobdagi sinovlarni qayta o‘tkazing.
- **Kutubxona yangilanishlari:** lockfile, `npm audit`, yangi versiyani darhol emas, bir necha kundan keyin o‘rnatish.
- **Ma’lumot saqlash muddati** modellarda har xil (Fable va Opus 5.6 — 30 kun).

::: new 2026-dekabr holatiga eng muhim beshta o‘zgarish
- **API `2026-10-21`** va SDK 1.0: `temperature` yo‘q, o‘ylash `effort` bilan boshqariladi.
- **Opus 5.6 va Sonnet 5.6** (21-dekabr): narxi o‘sha ($4 / $20 va $2 / $10). Eng arzoni — Haiku 5.5, eng kuchlisi — Fable 5.2.
- **Aniq shakldagi javob va `strict`** — funksiyani majburlash o‘rniga.
- **MCP 2026-07-28** — server hech narsa eslamaydi, kutubxona v2.
- **OWASP 2026** — agentlarning ortiqcha huquqi eng katta xavflar qatorida.
:::

## Mashqlar

:::: ex o‘rta | So‘rovni yangi API’ga ko‘chirish
`migrateRequest(old)` → yangi obyekt (kirish **o‘zgarmasin**):

1. `model` — `REPLACEMENT` jadvali bo‘yicha (yo‘q bo‘lsa o‘zgarmaydi)
2. `temperature`, `top_p`, `top_k` — olib tashlanadi
3. `output_format` → `output_config.format`
4. `thinking.type === 'enabled'` → `{ type: 'adaptive' }` va `output_config.effort`: `budget_tokens < 4000` — `low`, `< 16000` — `medium`, aks holda `high` (effort allaqachon bo‘lsa — tegmang)
5. `thinking.type === 'disabled'` → `thinking` olib tashlanadi, effort yo‘q bo‘lsa — `low`
6. oxirgi `assistant` xabari (prefill) olib tashlanadi
7. `tool_choice` turi `any` yoki `tool` bo‘lsa → `{ type: 'auto' }`
::: ans
```js
const effortFor = budget => budget < 4000 ? 'low' : budget < 16000 ? 'medium' : 'high'

function migrateRequest(old) {
  const p = structuredClone(old)
  p.model = REPLACEMENT[p.model] ?? p.model
  delete p.temperature; delete p.top_p; delete p.top_k
  const oc = { ...(p.output_config ?? {}) }
  if (p.output_format) { oc.format = p.output_format; delete p.output_format }
  if (p.thinking?.type === 'enabled') {
    oc.effort ??= effortFor(p.thinking.budget_tokens)
    p.thinking = { type: 'adaptive' }
  } else if (p.thinking?.type === 'disabled') {
    oc.effort ??= 'low'
    delete p.thinking
  }
  if (Object.keys(oc).length) p.output_config = oc
  if (p.messages.at(-1)?.role === 'assistant') p.messages = p.messages.slice(0, -1)
  if (p.tool_choice?.type === 'any' || p.tool_choice?.type === 'tool') p.tool_choice = { type: 'auto' }
  return p
}
```
Avtomatik migratsiya — faqat birinchi qadam: prefill o‘rniga format yoki yo‘riqnoma kerakmi, majburiy asbob o‘rniga strict tool yetarlimi — har funksiya uchun eval hal qiladi.
:::
::::

:::: ex oson | Oqimga chidamli parser
`reduceEvents(events)` → `{ text, stopReason, outputTokens }`: xom oqim hodisalari (`message_start`, `content_block_delta`, `message_delta`, …). Matn — faqat `text_delta` lardan; `stopReason` va `outputTokens` — `message_delta` dan; `error` hodisasi — `Error(error.message)`. **Noma’lum** hodisa va delta turlari jimgina o‘tkazib yuborilsin — API yangilarini qo‘shib boradi.
::: ans
```js
function reduceEvents(events) {
  let text = '', stopReason = null, outputTokens = 0
  for (const ev of events) {
    if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') text += ev.delta.text
    else if (ev.type === 'message_delta') {
      stopReason = ev.delta?.stop_reason ?? stopReason
      outputTokens = ev.usage?.output_tokens ?? outputTokens
    } else if (ev.type === 'error') throw new Error(ev.error?.message ?? 'Oqim xatosi')
    // qolganlari (ping, thinking, yangi turlar) — e’tiborsiz
  }
  return { text, stopReason, outputTokens }
}
```
API hujjati buni ochiq aytadi: yangi hodisa turlari qo‘shilishi mumkin, klient ularni o‘tkazib yuborishi kerak. Rasmiy SDK’lar shunday qiladi.
:::
::::

:::: ex o‘rta | Model hayot sikli hisoboti
Ishlatayotgan modellarimizdan qaysilari tez orada o‘chiriladi? `lifecycleReport(config, models, today)` ni yozing. `config` — `[{ feature, model }]`, `models` — `MODELS` jadvali (`id`, `retiresOn`, `notBefore`, `replacement`), `today` — `'YYYY-MM-DD'`.

Har imkoniyat uchun `{ feature, model, level, days, replacement }`. `level`:

- `retired` — `retiresOn` o‘tib ketgan;
- `deprecated` — o‘chirilish sanasi e’lon qilingan, hali kelmagan;
- `watch` — sana yo‘q, lekin `notBefore` gacha 90 kun yoki kam qolgan (o‘tib ketgan bo‘lsa ham);
- `unknown` — jadvalda yo‘q (`days: null`);
- `ok` — qolganlari.

`days` — tegishli sanagacha necha kun (UTC). Tartib: `retired`, `deprecated`, `watch`, `unknown`, `ok`, keyin `feature` bo‘yicha.
::: ans
```js
const ORDER = ['retired', 'deprecated', 'watch', 'unknown', 'ok']
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

function lifecycleReport(config, models, today) {
  const byId = new Map(models.map(m => [m.id, m]))
  return config.map(({ feature, model }) => {
    const m = byId.get(model)
    if (!m) return { feature, model, level: 'unknown', days: null, replacement: null }
    const replacement = m.replacement ?? null
    if (m.retiresOn) {
      const days = daysBetween(today, m.retiresOn)
      return { feature, model, level: days <= 0 ? 'retired' : 'deprecated', days, replacement }
    }
    const days = daysBetween(today, m.notBefore)
    return { feature, model, level: days <= 90 ? 'watch' : 'ok', days, replacement }
  }).sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level) || a.feature.localeCompare(b.feature))
}
```
Bu funksiya CI’da yoki kunlik cron’da ishlaydi: `retired` — build qizil, `deprecated` — alert va vazifa, `watch` — haftalik hisobotda.
:::
::::

::: q
1. Claude 5 oilasida qaysi modellar bor va qaysi biri qaysi ish uchun?
   = **Fable 5.2** — eng qiyin va uzoq davom etadigan agentik ishlar. **Opus 5.6** (2026-yil 21-dekabr) — ko‘p murakkab ishlar uchun standart tanlov. **Sonnet 5.6** — kundalik kod, chat, agentlar. **Haiku 5.5** — ommaviy va tez: tasniflash, ajratish. Mythos 5.2 — Fable imkoniyatlari bilan, faqat tekshirilgan tashkilotlar uchun.
2. API `2026-10-21` versiyasi nimani o‘zgartirdi va u kodga qanday yetib keladi?
   = `temperature`, `top_p` va `top_k` olib tashlandi — yuborilsa `400`. Versiya `anthropic-version` sarlavhasida, uni **SDK o‘zi** qo‘yadi: TypeScript SDK 1.x — `2026-10-21`. Ya’ni SDK’ni major versiyaga ko‘tarish API xatti-harakatini ham o‘zgartiradi: avval changelog, keyin testlar.
3. `budget_tokens` dan effort’ga o‘tish nima uchun kerak bo‘ldi?
   = Qat’iy byudjetni to‘g‘ri tanlab bo‘lmasdi: oson savolda ortiqcha, qiyinida kam. Adaptive thinking’da model qancha kerakligini o‘zi hal qiladi va asboblar orasida ham o‘ylaydi, siz esa bitta tushunarli dastak — **effort** bilan sifat va narx nisbatini tanlaysiz. U matn va asbob chaqiruvlari soniga ham ta’sir qiladi.
4. Model deprecation jarayoni qanday: e’lon, ishdan chiqarish, tavsiya etilgan almashtirish?
   = Yangi model chiqqach eskisi “deprecated” deb e’lon qilinadi, unda **ishdan chiqarish sanasi** (odatda kamida bir necha oy keyin) va tavsiya etilgan almashtirish yoziladi. Sana kelganda so‘rovlar xato qaytaradi. Shuning uchun model ID’si bitta sozlamada turadi, deprecations sahifasi kalendarda, almashtirish esa eval va kichik foizda sinovdan keyin.
5. MCP 2026-07-28 reviziyasidagi asosiy o‘zgarishlar qaysilar?
   = Protokol **holatsiz** (sessiyasiz), `server/discover`, `subscriptions/listen`, ro‘yxatlarda kesh maslahatlari; Roots, Sampling, Logging va eski HTTP+SSE — eskirgan; mijozni dinamik ro‘yxatdan o‘tkazish o‘rniga Client ID Metadata Documents; uzoq vazifalar — rasmiy kengaytma.
6. Embedding modelini almashtirishda nima qilish kerak?
   = Butun indeksni qayta hisoblash: eski va yangi vektorlar bitta fazoda emas, aralashtirib bo‘lmaydi. Yangi model bilan parallel ustun va indeks quriladi, o‘z savollaringizda Recall@k solishtiriladi, keyin qidiruv bir marta o‘tkaziladi va eskisi o‘chiriladi. O‘lchami o‘zgarsa, sxema ham o‘zgaradi.
7. Oqim parseri nega noma’lum hodisalarni o‘tkazib yuborishi kerak?
   = API versiyasi o‘zgarmasdan ham yangi hodisa turlari, blok va delta turlari qo‘shilishi mumkin — bu “buzmaydigan” o‘zgarish hisoblanadi. Parser noma’lum turda xato otsa, ilova bir kuni o‘z-o‘zidan sinadi. Shuning uchun `switch` da `default` — e’tiborsiz qoldirish va (ixtiyoriy) logga yozish.
8. Jamoada AI stack yangiliklarini kuzatish jarayonini qanday tashkil qilasiz?
   = Bitta mas’ul, oyiga bir marta qisqa “AI stack review”: release notes, deprecations sahifasi, SDK changelog, MCP spetsifikatsiyasi. Har o‘zgarish: bizga ta’sir qiladimi → vazifa. Avtomatika: sozlamadagi model ID’larini ishdan chiqish sanalari bilan solishtirib alert berish, Renovate’da AI paketlari alohida guruh, CI’da eval.
:::

::: src
- [Claude Platform: Release notes](https://platform.claude.com/docs/en/release-notes/overview)
- [Claude Platform: Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [Claude Platform: Migration guide](https://platform.claude.com/docs/en/about-claude/models/migration-guide)
- [Anthropic: Fable va Mythos’ga kirish haqida bayonot](https://www.anthropic.com/news/fable-mythos-access)
- [Model Context Protocol: Specification](https://modelcontextprotocol.io/specification)
- [OWASP GenAI Security Project](https://genai.owasp.org/)
:::
