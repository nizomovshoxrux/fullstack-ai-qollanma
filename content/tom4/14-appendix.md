---
num: 14
title: Ilovalar: lug‘at, shpargalkalar, cheklistlar va yakuniy loyiha
short: Ilovalar
en: Appendices — glossary, cheat sheets, checklists, capstone project
zone: navy
zonename: Ma’lumotnoma
roadmap: doimiy · capstone 23–25-haftalar
time: 3–4 soat (+ capstone 2–3 hafta)
versions: Claude API 2026-10-21 · TS SDK 1.x · MCP 2026-07-28 · Voyage 4 · pgvector 0.8
lead: Bu bobga ish paytida qaytasiz. Ichida AI so‘zlari lug‘ati, Claude API bo‘yicha qisqa jadvallar (sozlamalar, xatolar, narxlar), har bosqich uchun tekshiruv ro‘yxati va butun tomni jamlaydigan yakuniy loyiha — TaskFlow AI. Har qatorda mavzu qaysi bobda batafsil ekani yozilgan.
---

::: oddiy hujjat / Jadvallar / narx, xato, sozlama | server / Loyiha / yozasiz | qulf / Ro‘yxat / tekshirasiz
Dorixonachining stolida dorilar o‘zaro ta’siri jadvali turadi. Xato qilish qimmat, shuning uchun u har safar qaraydi. Bu sahifalar AI loyihasi uchun shunday jadval, oxirida esa butun tomni jamlaydigan ish bor.
- Kerakli sozlamani tez topasiz
- Ishga tushirishdan oldin ro‘yxatdan o‘tasiz
- TaskFlow AI’ni oxirigacha yig‘asiz
:::

## A. Lug‘at

| O‘zbekcha | English | Qisqacha | Bob |
|---|---|---|---|
| Token | token | Model o‘qiydigan matn bo‘lagi. Narx shunga qarab hisoblanadi | 1 |
| Kontekst oynasi | context window | Model bir so‘rovda ko‘ra oladigan hamma matn (hozir 1 million token) | 1 |
| Mehnat darajasi | effort | Model qancha o‘ylab, qancha yozishi: `low` … `max` | 1 |
| Moslashuvchan fikrlash | adaptive thinking | Model kerak bo‘lganda o‘zi o‘ylab oladi | 1 |
| Tizim prompti | system prompt | Butun suhbatga tegishli ko‘rsatma: kim bo‘lib, qanday javob bersin | 3 |
| Oldindan to‘ldirish | prefill | Javobni boshlab berish. Yangi modellarda ishlamaydi | 3 |
| Tuzilmali chiqish | structured output | Javobni siz belgilagan aniq shakldagi JSON qilib olish | 4 |
| Asbob, asbob chaqirish | tool, tool use | Model so‘raydigan funksiya; uni sizning kodingiz bajaradi | 5 |
| Qat’iy asbob | strict tool | Qiymatlari shaklga mos kelishi kafolatlangan funksiya | 5 |
| Embedding, vektor | embedding, vector | Matnning ma’nosini bildiradigan sonlar ro‘yxati | 6 |
| Kosinus o‘xshashlik | cosine similarity | Ikki matn ma’nosi qanchalik yaqinligi: 1 — bir xil, 0 — aloqasi yo‘q | 6 |
| Bo‘lak | chunk | Hujjatning qidirish uchun kesilgan kichik qismi | 7 |
| Qayta saralash | reranking | Topilganlarni aniqroq model bilan qayta tartiblash | 6, 7 |
| Gibrid qidiruv | hybrid search | Ma’no bo‘yicha va so‘z bo‘yicha qidiruv birga | 7 |
| Asoslanganlik | grounding | Javob berilgan hujjatlarga tayanishi | 7 |
| Gallyutsinatsiya | hallucination | Model ishonch bilan aytgan, lekin to‘qilgan gap | 1, 7 |
| Agent, sikl | agent, loop | Maqsad berilganda qadamlarini o‘zi tanlab, bajarib boradigan dastur | 8 |
| Orkestrator, subagent | orchestrator, subagent | Ishni bo‘lib beruvchi va bir qismini bajaruvchi agent | 8 |
| Ixchamlash | compaction | Uzun suhbatning eski qismini qisqa xulosa bilan almashtirish | 8 |
| MCP server / klient | MCP server / client | Xizmatni AI dasturlarga umumiy til orqali ulash: beruvchi va foydalanuvchi tomon | 9 |
| Eval, baholash to‘plami | eval, eval set | To‘g‘ri javobi ma’lum misollar bilan sifatni o‘lchash | 10 |
| LLM-hakam | LLM-as-judge | Javobni boshqa model baholashi | 10 |
| Prompt in’ektsiyasi | prompt injection | Matn ichiga yashiringan buyruq bilan modelni aldash | 11 |
| Ortiqcha vakolat | excessive agency | Agentga keragidan ko‘p huquq berilgani | 11 |
| Ishonchsiz kontent | untrusted content | Tashqaridan kelgan har qanday matn: xat, hujjat, sahifa | 11 |
| Birinchi token vaqti | TTFT | Birinchi so‘z chiqquncha o‘tgan vaqt | 12 |
| Prompt kesh | prompt caching | O‘zgarmas matnni eslab qolib, arzon qayta o‘qish | 12 |
| Kaskad | cascade | Avval arzon model, yetmasa kuchlisi | 12 |
| Avtomat o‘chirgich | circuit breaker | Ketma-ket xato ko‘paysa, bir muddat so‘ramay turish | 12 |
| Ishdan chiqarish | deprecation, retirement | Model eskirgan deb e’lon qilinishi, keyin butunlay to‘xtashi | 13 |

## B. Messages API shpargalka

```ts
const msg = await client.messages.create({
  model: 'claude-sonnet-5-6',                 // konfiguratsiyadan (12-bob)
  max_tokens: 2048,                           // thinking + javob; sinxronda ≤ ~21K, oqimda 128K gacha
  system: [{ type: 'text', text: RULES }],    // o‘zgarmas — tepada
  messages,                                   // user / assistant; oxirgisi — user
  output_config: { effort: 'medium', format: zodOutputFormat(Schema) },
  tools, tool_choice: { type: 'auto' },       // strict: true — kafolatli kirish
  cache_control: { type: 'ephemeral' },       // avtomatik kesh
  metadata: { user_id: hash(user.id) },
})
msg.stop_reason       // end_turn | max_tokens | tool_use | refusal | pause_turn | stop_sequence | model_context_window_exceeded
msg.usage             // input, output, cache_read, cache_creation, output_tokens_details.thinking_tokens
msg._request_id       // loglar va qo‘llab-quvvatlash uchun
```

| `stop_reason` | Nima qilasiz | Bob |
|---|---|---|
| `end_turn` | Hammasi joyida | 2 |
| `max_tokens` | Javob uzilgan, to‘liq deb ko‘rsatmang | 2 |
| `tool_use` | Funksiyalarni bajarib, natijasini yuboring | 5 |
| `pause_turn` | Javobni o‘zgartirmay qaytarib yuboring | 2 |
| `refusal` | Sababini yozib, muloyim xabar bering | 2, 11 |
| `model_context_window_exceeded` | Suhbatni qisqartiring | 8 |
| `schema_enforcement_failed` | Javobni ishlatmang, bir marta qayta so‘rang | 4 |

## C. Xatolar va qayta urinish

| Kod | Kutubxonadagi nomi | Qayta urinish | Odamga nima qaytadi |
|---|---|---|---|
| 400 | `BadRequestError` | yo‘q, kodni tuzating | 500 (bizning xatomiz) |
| 401 / 403 | `AuthenticationError` / `PermissionDeniedError` | yo‘q | 500, o‘zimizga xabar |
| 404 | `NotFoundError` | yo‘q | Model to‘xtatilganmi? (13-bob) |
| 413 | `ContentTooLargeError` | yo‘q | “Fayl juda katta” |
| 429 | `RateLimitError` | ha, `retry-after` dan keyin | 503 + `Retry-After` |
| 500 | `InternalServerError` | ha | 502 |
| 529 | `OverloadedError` | ha, keyin zaxira model | 503 yoki zaxira javob |
| — | `APIConnectionTimeoutError` | ha, o‘zi | 504 |
| — | `APIUserAbortError` | yo‘q | Odamning o‘zi to‘xtatgan |

Kutubxona o‘zi 2 marta qayta urinadi va 10 daqiqagacha kutadi. Odam kutib turgan joyda bu vaqtni qisqartiring, fon ishida urinishlarni ko‘paytiring.

## D. Narxlar va hisob

| Model | Kirish | Chiqish | Kesh o‘qish | Kesh yozish 5m / 1h |
|---|---|---|---|---|
| Fable 5.2 | 8 | 40 | 0.20 | 10 / 16 |
| Opus 5.6 | 4 | 20 | 0.20 | 5 / 8 |
| Sonnet 5.6 | 2 | 10 | 0.10 | 2.50 / 4 |
| Haiku 5.5 (≤100K) | 0.10 | 0.50 | 0.01 | 0.125 / 0.20 |

1 million token uchun, dollarda, 2026-yil dekabr. Qaror qilishdan oldin rasmiy narxlarni tekshiring. Yana: **Batches** — 50 foiz chegirma; **tez rejim** — Opus 5.5 da $8 / $40; **funksiyalar bo‘lsa** — so‘rovga ~286 token qo‘shiladi; **o‘ylash** — yozish narxida.

```text
narx = (input × P.in + output × P.out + cache_read × P.read + write_5m × P.w5 + write_1h × P.w1) / 1 000 000
oylik ≈ narx(bitta so‘rov) × so‘rovlar/kun × 30
```

## E. Cheklistlar

**Ko‘rsatma (3-bob)**
- Nima qilish, kim uchun va qanday ko‘rinishda ekani aniq.
- Odam matni teg ichida va tozalangan; hujjatlar tepada, savol pastda.
- Misollar har xil; bilmasa nima qilishi yozilgan.
- “MUST” o‘rniga sababi; o‘zgaradigan qismi oxirida.
- Versiyasi bor, sifati o‘lchangan.

**Aniq shakldagi javob va funksiyalar (4–5-boblar)**
- `additionalProperties: false`, tanlanadigan qiymatlar ro‘yxat qilingan.
- Serverda Zod bilan qayta tekshiriladi, qoidalar kodda.
- Funksiya izohi: nima qiladi, qachon ishlatiladi, nima qaytaradi.
- Xato tushunarli qaytadi (`is_error: true`), aylanishga chegara bor.

**RAG (6–7-boblar)**
- Bo‘laklar bo‘limlarga mos, har birida manba, sana, ruxsat.
- Qidiruvda **ruxsat tekshiriladi**; “topilmadi” holati bor.
- Manba ko‘rsatiladi; qidiruv va javob alohida o‘lchanadi.
- Qaysi model bilan aylantirilgani yozilgan.

**Agent va MCP (8–9-boblar)**
- Eng oddiy usul tanlangan.
- Qadam, token va vaqt chegarasi; xavfli ish tasdiq bilan.
- MCP: qiymatlar tekshiriladi, kirish (OAuth 2.1), chegara, jurnal.

**Sinov va xavfsizlik (10–11-boblar)**
- Kamida 100 ta misol, CI’da avtomatik.
- Yashirin buyruqlar bilan sinalgan; begona matndan keyin o‘zgartirish tasdiq bilan.
- Javob tozalanadi; ko‘rsatmada sir yo‘q.
- Har odam va tashkilotga chegara, xarajat haqida ogohlantirish.

**Haqiqiy sayt (12-bob)**
- Oqim va to‘xtatish tugmasi; kesh ishlayotgani o‘lchanadi; ishga mos model.
- Kutish chegarasi, qayta urinish, zaxira model, saqlagich, o‘chirgich.
- Narx, birinchi so‘zgacha vaqt, xatolar kuzatiladi; so‘rov raqami yoziladi.
- Model nomi sozlamada; to‘xtatish sanasi kuzatiladi (13-bob).

## F. Yakuniy loyiha: TaskFlow AI

**Maqsad.** Tomda o‘rganganlaringizni bitta ishlaydigan loyihada ko‘rsatish. Uni ishga kirishda ham ko‘rsatsa bo‘ladi.

| Qism | Nima bo‘lishi kerak | Boblar |
|---|---|---|
| **Yordam chati** | Oqim, hujjatdan javob, manbalar, “topilmadi”, to‘xtatish tugmasi | 6, 7, 12 |
| **Xatlarni saralash** | Haiku 5.5, aniq shakldagi javob, kamida 100 misolda 90% to‘g‘ri | 4, 10 |
| **Vazifa agenti** | 4–6 funksiya (qidirish, yaratish, yangilash, izoh), tasdiq, qadam chegarasi, jurnal | 5, 8, 11 |
| **MCP server** | Vazifalar Claude ilovasidan ko‘rinadi va boshqariladi, OAuth | 9 |
| **Haqiqiy sayt qatlami** | Chegaralar, kesh, avval arzon model, saqlagich, o‘chirgich, o‘lchovlar | 11, 12 |

**Tartibi:** 1-hafta — saralash va uning sinovi (eng kichik qism); 2-hafta — yordam chati; 3-hafta — agent, MCP, xavfsizlik sinovi va hisobot.

**Baholash**

| Nima | Ulushi |
|---|---|
| Ishlaydi va internetda ochilgan (3-tom) | 20% |
| Sinov misollari va CI | 20% |
| Xavfsizlik: hujum sinovlari, ruxsat, tasdiq, chegaralar | 20% |
| Kuzatuv, xarajat, ishonchlilik | 15% |
| Kod sifati va testlar | 15% |
| README: nima, nega shunday qilingan | 10% |

::: tip Maslahat
README’da “nimani qilmadik va nega” degan bo‘lim bo‘lsin: qaysi joyda AI kerak bo‘lmadi, nega shu model tanlandi, sinov nimani hali qamramaydi. Bu sizning faqat texnologiyani emas, muammoni tushunishingizni ko‘rsatadi.
:::

## G. Keyingi qadamlar

- **Rasmiy hujjatlar:** Claude Platform docs va cookbook. Uch oyda bir “nima o‘zgardi” ni ko‘ring (13-bob).
- **O‘z sinov misollaringiz** — eng qimmatli boylik, har yangi model shu bilan tekshiriladi.
- **Ochiq kodli loyihalar:** MCP serverlar, sinov vositalari.
- **Chuqurroq:** ochiq modellar, qo‘shimcha o‘qitish, rasm va ovoz, kompyuterni boshqaradigan agentlar.

## Muqobillar

| Qayerdan qarash | Qachon |
|---|---|
| Rasmiy API hujjati | Aniq sozlama kerak bo‘lsa — har doim birinchi |
| Kutubxonaning tur fayllari (`.d.ts`) | Muharrirda o‘zi chiqadi, ba’zan hujjatdan ham yangi |
| Models API (`GET /v1/models`) | Modelning imkoniyatini koddan bilish |
| Shu bob | Tez eslash |

## Tipik xatolar

1. **Jadvaldagi narxni abadiy deb bilish.**
2. **So‘zlarni aralashtirish** — vektor yasaydigan model va suhbat modeli, sinov va oddiy test.
3. **Tekshiruv ro‘yxatini bir marta to‘ldirib, unutish.**
4. **Loyihada hammasini birdan boshlash** — kichik qismdan boshlang.
5. **Raqamsiz “ishlayapti” deyish.**
6. **README’da faqat “nima” bor, “nega” yo‘q.**
7. **Xavfsizlikni oxirgi haftaga qoldirish.**
8. **Haqiqiy kalitni git’ga qo‘yish.**
9. **Testlar haqiqiy modelga so‘rov yuboradi** — sekin va qimmat.
10. **Xarajatni oxirida hisoblash.**

## Xavfsizlik

- Loyiha hammaga ochiq bo‘lsa — har odamga chegara, kunlik va oylik pul limiti.
- Ko‘rsatish uchun soxta ma’lumot ishlating, haqiqiy odamlarnikini emas.
- MCP server faqat kirish bilan, sinov tokenlari muddatli.
- Hujum sinovi natijasini README’da yozing: nimani sinadingiz, nima topildi, nima tuzatildi.

::: new Ma’lumotnoma yangilanishi
- Ma’lumotlar **2026-yil dekabr** holatiga ko‘ra; narx va model nomlari o‘zgarishi mumkin.
- Yangisini qayerdan bilish — 13-bobdagi jadvalda.
:::

## Mashqlar

:::: ex o‘rta | Oylik xarajat kalkulyatori
AI imkoniyati oyiga qancha turishini hisoblaydigan `monthlyCost(f, prices)` ni yozing. `f = { model, perDay, input, cached, hitRate, output, batch? }`:

- `perDay` — kuniga nechta so‘rov;
- `input` — har safar to‘liq narxda o‘qiladigan matn (token), `output` — javob;
- `cached` — keshlanadigan boshi, `hitRate` — so‘rovlarning qancha qismida u keshdan o‘qiladi. Qolganida 5 daqiqalik keshga yoziladi;
- `batch: true` — kutib bajariladigan so‘rov, 50 % arzon.

Bitta so‘rov: `input × in + cached × (hitRate × read + (1 − hitRate) × w5) + output × out`, 1e6 ga bo‘linadi. Oylik = × `perDay` × 30, sentgacha yaxlitlanadi: `Math.round(x × 100) / 100`.
::: ans
```js
function monthlyCost(f, prices) {
  const p = prices[f.model]
  if (!p) throw new Error('Noma’lum model: ' + f.model)
  const h = f.hitRate ?? 0
  let one = (f.input * p.in + (f.cached ?? 0) * (h * p.read + (1 - h) * p.w5) + f.output * p.out) / 1e6
  if (f.batch) one *= 0.5
  return Math.round(one * f.perDay * 30 * 100) / 100
}
```
Kalkulyator — reja uchun; haqiqiy xarajatni 12-bobdagi usage logidan oling va ikkalasini solishtiring.
:::
::::

:::: ex qiyin | AI so‘rov linteri
AI so‘rovidagi eskirgan yoki xavfli sozlamalarni topadigan `lintRequest(params)` ni yozing. Natija — kodlar massivi, alifbo tartibida, takrorsiz:

- `sampling` — `temperature`/`top_p`/`top_k` ishlatilgan;
- `budget-thinking` — `thinking.type === 'enabled'` (eski usul);
- `prefill` — oxirgi xabar `assistant` niki;
- `dynamic-system` — `system` matnida aniq vaqt bor (`2026-12-03T10:15` kabi): kesh ishlamaydi;
- `no-cache` — `system` 1536 belgidan uzun, `cache_control` esa hech qayerda yo‘q;
- `forced-tool` — `tool_choice` turi `any`/`tool`, model esa `NO_FORCED` ro‘yxatida;
- `dated-model` — model nomi `-YYYYMMDD` bilan tugaydi;
- `sync-max-tokens` — `stream` yo‘q va `max_tokens > 21333`.
::: ans
```js
function lintRequest(p) {
  const out = new Set()
  if (['temperature', 'top_p', 'top_k'].some(k => k in p)) out.add('sampling')
  if (p.thinking?.type === 'enabled') out.add('budget-thinking')
  if (p.messages?.at(-1)?.role === 'assistant') out.add('prefill')
  const blocks = typeof p.system === 'string' ? [{ type: 'text', text: p.system }] : (p.system ?? [])
  const sys = blocks.map(b => b.text ?? '').join('\n')
  if (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(sys)) out.add('dynamic-system')
  if (sys.length > 1536 && !p.cache_control && !blocks.some(b => b.cache_control)) out.add('no-cache')
  if (['any', 'tool'].includes(p.tool_choice?.type) && NO_FORCED.includes(p.model)) out.add('forced-tool')
  if (/-\d{8}$/.test(p.model ?? '')) out.add('dated-model')
  if (!p.stream && p.max_tokens > 21333) out.add('sync-max-tokens')
  return [...out].sort()
}
```
Bunday linter CI’da ishlaydi: kod bazasidagi barcha `messages.create` chaqiruvlari parametrlarini (yoki prompt registry’dagi konfiguratsiyalarni) tekshiradi va 13-bobdagi migratsiya ro‘yxatini avtomatlashtiradi.
:::
::::

::: q
1. Token, kontekst oynasi va effort o‘rtasidagi bog‘liqlik qanday?
   = Hammasi tokenda o‘lchanadi: kontekst oynasi — bitta so‘rovdagi kirish va chiqish tokenlarining umumiy chegarasi, `max_tokens` — shundan chiqish ulushi. **Effort** yuqori bo‘lsa thinking ko‘proq token yozadi: `max_tokens` tezroq tugaydi, narx oshadi, suhbat tarixi ham tezroq to‘ladi.
2. Messages API so‘rovining majburiy va eng muhim ixtiyoriy maydonlari qaysilar?
   = Majburiy: `model`, `max_tokens`, `messages`. Eng muhim ixtiyoriylari: `system` (o‘zgarmas qoidalar), `output_config` (`effort`, `format`), `tools`, `cache_control`, `stream`, `metadata.user_id`. So‘rov darajasida: `timeout`, `maxRetries`, `signal`.
3. Qaysi xatolar qayta uriniladi, qaysilari — yo‘q? Nega?
   = Uriniladi: 408, 409, 429, 5xx (529 — servis band) va tarmoq uzilishi — bular vaqtinchalik, bir ozdan keyin o‘tishi mumkin. Urinilmaydi: 400, 401, 403, 404, 413 — so‘rovning o‘zi noto‘g‘ri, yuz marta yuborsangiz ham natija shu. Birinchisida kutish, ikkinchisida kodni yoki sozlamani tuzatish kerak.
4. Oylik xarajatni qanday baholaysiz va qaysi dastaklar uni kamaytiradi?
   = Bitta so‘rovning tokenlarini haqiqiy misollarda o‘lchab (kirish, chiqish va **thinking**), narxga ko‘paytirib, kunlik so‘rovlar va 30 kunga ko‘paytirasiz; zaxira — 30%. Kamaytiradi: arzonroq model, past effort, prompt kesh, qisqa chiqish, Batches. Birinchi hafta haqiqiy `usage` bilan solishtirib tuzating.
5. RAG cheklistidagi eng xavfli tushirib qoldiriladigan band qaysi?
   = **Ruxsat filtri qidiruvda**: `org_id` va hujjat ruxsati. Unutilsa hammasi “yaxshi ishlaydi”, testlar o‘tadi, faqat boshqa mijozning hujjati javobda chiqib qoladi — buni hech bir sifat metrikasi ko‘rsatmaydi. Shuning uchun alohida test: A tashkilot savoliga B hujjati hech qachon qaytmasin. Ikkinchi o‘rinda — “topilmadi” holati.
6. Capstone’ni qaysi moduldan boshlaysiz va nega?
   = Murojaatlarni saralash (triage) va uning eval’idan: kichik, natijasi aniq o‘lchanadi (toifa to‘g‘rimi), foydasi darhol ko‘rinadi, xavfi past. Unda qurilgan narsalar — AI klient, structured output, log, xarajat hisobi, eval — keyingi modullarda (RAG, agent) qayta ishlatiladi.
7. Capstone’ni baholashda eval va xavfsizlik nima uchun eng katta ulushga ega?
   = Chunki chiroyli demo qilish oson, uning **ishonchli** ekanini isbotlash qiyin. Eval’siz “ishlayapti” — taxmin: har o‘zgarish yangi xato olib kelishi mumkin. Xavfsizlik esa AI’da oddiy ilovadagidan boshqacha: bitta begona matn butun tizimni boshqarishi mumkin. Haqiqiy ishda aynan shu ikkisi funksiya chiqish-chiqmasligini hal qiladi.
8. AI so‘rov linteri qaysi xatolarni avtomatik ushlay oladi, qaysilarini — yo‘q?
   = Ushlaydi: olib tashlangan parametr (`temperature`), `max_tokens` yo‘qligi, eskirgan model ID’si, `assistant` bilan tugagan `messages`, juftsiz `tool_use` / `tool_result`, promptdagi sana yoki kalitga o‘xshash satr. Ushlay olmaydi: javob to‘g‘rimi, prompt yaxshimi, ruxsat filtri bormi, injection’ga chidamlimi — bularga eval, test va review kerak.
:::

::: src
- [Claude Platform: Messages API reference](https://platform.claude.com/docs/en/api/messages)
- [Claude Platform: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Claude Platform: Errors](https://platform.claude.com/docs/en/api/errors)
- [Claude Cookbook](https://github.com/anthropics/claude-cookbooks)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [OWASP GenAI Security Project](https://genai.owasp.org/)
:::
