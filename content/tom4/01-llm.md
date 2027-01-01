---
num: 1
title: LLM asoslari: tokenlar, kontekst, thinking va model tanlash
short: LLM asoslari
en: How large language models work and what they cost
zone: blue
zonename: Poydevor
roadmap: 15-hafta
time: 6–8 soat
versions: Claude Fable 5.2 · Opus 5.6 · Sonnet 5.6 · Haiku 5.5 · API 2026-10-21
lead: Bu bobda til modeli nima ekani, matnni qanday o‘qib, qanday yozishi va qayerda adashishi tushuntiriladi. Formulalar yo‘q. Uchta narsani bilib olsangiz yetadi: model matnni **token** degan bo‘laklarga bo‘lib o‘qiydi va shunga qarab pul oladi; oldingi gapni **eslamaydi**; bilmagan narsasini ham **ishonch bilan** aytib yuboradi. Oxirida mos modelni tanlaysiz va narxini hisoblaysiz.
---

::: oddiy hujjat / Matn / bo‘laklarga bo‘linadi | ai / Model / keyingisini tanlaydi | telefon / Javob / so‘zma-so‘z
Telefoningiz xat yozayotganda keyingi so‘zni taklif qiladi. Til modeli ham shu ishni qiladi, faqat deyarli butun internetni o‘qib chiqqan. U “biladi” emas, “eng mos davomini topadi”. Shuning uchun chiroyli, lekin noto‘g‘ri gap ham chiqishi mumkin.
- Token va narx qanday hisoblanishini bilasiz
- Model nega adashishini tushunasiz
- Ish uchun mos modelni tanlaysiz
:::

## LLM nima qiladi

**Bu nima.** **LLM** (katta til modeli) — matnning **davomini yozadigan** dastur. U juda ko‘p matn o‘qib, “bundan keyin odatda nima keladi?” deb topishni o‘rgangan. Keyin unga savolga javob berish va ko‘rsatmaga amal qilish ham o‘rgatilgan.

Shuning uchun u javob beradi, kod yozadi, matnni qisqartiradi va turlarga ajratadi. Lekin hammasining ostida bitta ish yotadi: **keyingi bo‘lakni tanlash**.

::: sim keyingi-token | Tasodifiylikni o‘zgartiring va 100 marta tanlang.
:::

Shundan kelib chiqadigan narsalar:

| Xususiyati | Siz uchun nimani bildiradi |
|---|---|
| Javobi ehtimolga qarab tanlanadi | Bir xil savolga har safar boshqacha matn. Testda aniq matnni emas, **ma’nosini** tekshirasiz (10-bob) |
| Faktlar ombori emas | Yo‘q narsani ham ishonch bilan aytadi — bu **gallyutsinatsiya**. Muhim faktni o‘zingiz bering (7-bob) yoki funksiya orqali oldiring (5-bob) |
| Bilimi bir kunda to‘xtagan | Opus 5.6 va Sonnet 5.6 **2026-yil oktyabrigacha**, Fable 5.2 va Haiku 5.5 iyungacha biladi. Undan keyingisini bilmaydi |
| Eslab qolmaydi | “Xotirasi” — siz har safar qayta yuboradigan suhbat |
| Bo‘lak-bo‘lak yozadi | Uzun javob sekin chiqadi, shuning uchun yozilayotgan paytida ko‘rsatiladi (2-bob) |
| Hammasi token bilan o‘lchanadi | Narx ham, tezlik ham, sig‘im ham |

**Qachon kerak:** odam yozgan matnni tushunish (xat, izoh), aniq qoidasi yo‘q ish (turlarga ajratish, xulosa, tarjima), matn yoki kod yozish. **Kerak emas:** aniq qoidasi bor ish — sanani yozish, email tekshirish, hisob-kitob. Oddiy kod tezroq, arzonroq va adashmaydi.

## Tokenlar

**Bu nima.** **Token** — model o‘qiydigan eng kichik matn bo‘lagi: ba’zan butun so‘z, ba’zan uning bir qismi. Ko‘p uchraydigan so‘z bitta token, kam uchraydigani bir nechta bo‘lakka bo‘linadi. Hozirgi Claude modellarida 1 million token ≈ **2,5 million belgi** ≈ 555 ming inglizcha so‘z.

**Nega muhim.** Pul so‘z yoki so‘rovga emas, **tokenga** to‘lanadi.

- **O‘zbekcha matn ko‘proq token oladi:** qo‘shimchalari ko‘p va model uchun kamroq tanish. Aniq sonini **o‘lchang**.
- **Nimalar sanaladi:** ko‘rsatma, butun suhbat, funksiyalar ro‘yxati (yana ~286 token qo‘shiladi), hujjat, rasm, PDF; javob tomonda — matnning o‘zi va modelning **o‘ylashi**.
- **Yozish o‘qishdan 5 baravar qimmat:** siz yuborgani — kirish (input), model yozgani — chiqish (output).

::: api client.messages.countTokens({ model, messages, system?, tools? }) ¦ @anthropic-ai/sdk
So‘rovni modelga yubormasdan, necha token chiqishini aytadi. Bepul. Ko‘rsatma, rasm va funksiyalar ham sanaladi.

**Qaytaradi:** `{ input_tokens: son }`.

```ts
const { input_tokens } = await client.messages.countTokens({
  model: 'claude-haiku-5-5',
  system: SUPPORT_PROMPT,
  messages: [{ role: 'user', content: ticket.body }],
})
if (input_tokens > 50_000) throw new BadRequestException('Murojaat juda uzun')
```

::: izoh
`countTokens({…` :: So‘rovni xuddi yuboradigandek yozasiz, lekin faqat sanaladi.
`if (input_tokens > 50_000) throw` :: Juda uzun bo‘lsa, modelga umuman yubormaydi — pul ketmaydi.
:::

**Qachon:** odam katta fayl yoki uzun xat yuborganda. Har so‘rovdan oldin shart emas: javobning `usage` qismida aniq son baribir keladi.

**Tipik xato:** `text.length / 4` deb taxmin qilish. Tilga qarab ikki baravar adashadi.
:::

## Kontekst oynasi

**Bu nima.** **Kontekst oynasi** — model bitta so‘rovda ko‘ra oladigan hamma narsa: ko‘rsatma, hujjat, suhbat va yoziladigan javob. Hozirgi Claude modellarida — **1 million token**, bitta javob esa **128 minggacha**.

::: sim api-kontekst | Suhbat uzaygan sari idish qanday to‘lishini kuzating. Ikkinchi savolda nima qaytadan ketdi?
:::

**Muammo.** 20-xabarni yuborganingizda oldingi 19 tasi ham qayta yuboriladi va **qayta to‘lanadi**. Suhbat uzaygan sari har javob qimmatroq va sekinroq bo‘ladi. **Yechim:** o‘zgarmas qismni keshlash (12-bob), eski gaplarni xulosa bilan almashtirish (8-bob), keraksizini olib tashlash.

- **Uzun matn qimmat.** 900 ming tokenlik so‘rov 9 mingligidan 100 baravar qimmat.
- **Tartibi muhim.** Uzun hujjat — boshida, savol — **oxirida** (3-bob).
- **To‘lib qolsa,** xato chiqmaydi. Javob to‘xtaydi va sababi yoziladi: `stop_reason: 'model_context_window_exceeded'`.

::: warn Diqqat
**1 million token bor degani hammasini yuborish kerak degani emas.** Keraksiz matn modelni chalg‘itadi. Kerakli 5 ta parchani topib berish (RAG, 7-bob) ko‘pincha 500 tasini yuborgandan **yaxshiroq** javob beradi.
:::

## Ehtimoliylik va determinizm

Model har bo‘lakni ehtimolga qarab tanlaydi. Ilgari bu tanlovni `temperature`, `top_p`, `top_k` sozlamalari bilan boshqarish mumkin edi. **`2026-10-21` versiyadan ular yo‘q**: yuborsangiz, `400` xatosi keladi. Endi modelning ishiga ko‘rsatma, **effort** (pastda) va javob shakli orqali ta’sir qilinadi.

Demak, **bir xil so‘rovga bir xil javob kelishiga ishonib bo‘lmaydi.** Shuning uchun:

- Javobni kod o‘qisa — uni **aniq shaklda** so‘rang (4-bob), erkin matndan qidirib topmang.
- Testda matnni emas, xususiyatini tekshiring: kerakli maydon bormi, turi ruxsat etilganlardanmi (10-bob).
- Keyin “nega bunday javob berdi?” deb so‘ralishi mumkin bo‘lsa — so‘rov, javob, model nomi va so‘rov raqamini (`request-id`) yozib boring.

## Thinking va effort

**Bu nima.** **Thinking** — model javob yozishdan oldin o‘zi uchun **o‘ylab oladigan** matn. Qiyin masalada (reja, kod, ko‘p shart) javob yaxshilanadi. Qachon va qancha o‘ylashni model o‘zi hal qiladi, siz esa **effort** (“qancha harakat qilsin”) bilan yo‘naltirasiz.

| Effort | Ma’nosi | Qachon |
|---|---|---|
| `low` | Eng tejamkor | Oddiy va ko‘p sonli so‘rovlar, chat |
| `medium` | O‘rtacha. Opus 5.6, Sonnet 5.6 va Haiku 5.5 da odatiy | Ko‘p ishlar |
| `high` | Kerakligicha. Fable 5.2 da odatiy | Qiyin tahlil va kod |
| `xhigh` | Uzoq ish uchun | 30 daqiqadan uzoq vazifalar |
| `max` | Cheklovsiz | Model nimaga qodirligini bilish |

::: api output_config: { effort } · thinking: { type: 'adaptive', display } ¦ Messages API
`effort` — modelga maslahat: qancha o‘ylasin, qancha yozsin, necha marta funksiya chaqirsin. Aniq chegara emas. `display` — o‘ylaganini sizga ko‘rsatsinmi: `'omitted'` — yo‘q (odatiy), `'summarized'` — qisqa xulosasini.

```ts
const msg = await client.messages.create({
  model: 'claude-opus-5-6',
  max_tokens: 16_000,                              // thinking + javob uchun joy
  output_config: { effort: 'high' },
  thinking: { type: 'adaptive', display: 'summarized' },
  messages: [{ role: 'user', content: 'Sprint rejasidagi bog‘liqliklarni tekshir: …' }],
})
for (const b of msg.content) {
  if (b.type === 'thinking') console.log('O‘yladi:', b.thinking)    // xulosa
  if (b.type === 'text') console.log(b.text)
}
console.log(msg.usage.output_tokens_details?.thinking_tokens)     // to‘langan o‘ylash tokenlari
```

::: izoh
`max_tokens: 16_000` :: O‘ylash ham, javob ham shu songa sig‘ishi kerak.
`output_config: { effort: 'high' }` :: “Yaxshilab o‘yla.”
`if (b.type === 'thinking')` :: O‘ylaganining xulosasi.
`if (b.type === 'text')` :: Javobning o‘zi.
`output_tokens_details?.thinking_tokens` :: O‘ylashga ketgan, pullik tokenlar soni.
:::

**Qachon:** qiyin ishda javob yetarli bo‘lmasa — oshiring, oddiy ishda `low` bilan tejang. Lekin avval ko‘rsatmangizni tuzating: yomon ko‘rsatmani effort qutqarmaydi.

**Tipik xato:** `max_tokens: 500` va `effort: 'high'`. O‘ylash hamma joyni olib qo‘yadi, javob uziladi (`stop_reason: 'max_tokens'`). O‘ylash ko‘rsatilmasa ham **to‘liq to‘lanadi**.
:::

Fable 5.2, Opus 5.6 va Sonnet 5.6 da o‘ylashni **o‘chirib bo‘lmaydi**: `thinking: { type: 'disabled' }` yuborsangiz, `400` keladi. Haiku 5.5 da `high` va undan past effort’da o‘chirsa bo‘ladi. Eski `budget_tokens` va `between_tools` usullari ham `400` beradi. Kamroq o‘ylasin desangiz — `effort: 'low'`.

## Model tanlash

Hozirgi Claude modellari (2026-yil dekabr). Narx — 1 million token uchun:

| Model | Koddagi nomi | Narxi (kirish / chiqish, $) | Odatiy effort | Nima uchun |
|---|---|---|---|---|
| **Claude Fable 5.2** | `claude-fable-5-2` | 8 / 40 | `high` | Eng qiyin masalalar, soatlab ishlaydigan agentlar |
| **Claude Opus 5.6** | `claude-opus-5-6` | 4 / 20 | `medium` | Ko‘p ish uchun birinchi tanlov |
| **Claude Sonnet 5.6** | `claude-sonnet-5-6` | 2 / 10 | `medium` | Tezroq va arzonroq: kundalik kod, matn |
| **Claude Haiku 5.5** | `claude-haiku-5-5` | 0.10 / 0.50 (so‘rov ≤100K) · 0.50 / 2.50 (>100K) | `medium` | Eng tez: turlarga ajratish, ma’lumot ajratib olish |

Hammasi 1 million token ko‘radi, 128 minggacha yozadi va rasmni tushunadi. Nomi aynan jadvaldagidek yoziladi, sana qo‘shilmaydi. **Claude Mythos 5.2** — Fable 5.2 ning faqat tekshiruvdan o‘tgan tashkilotlar uchun varianti.

**Qanday tanlanadi:**

1. Avval **kuchli model** bilan qilib ko‘ring va natijani o‘lchang (10-bob).
2. Arzonroq modelga yoki pastroq effort’ga o‘ting. Natija hali ham yetarli bo‘lsa — shu yetadi.
3. Har ishga o‘z modeli: xatlarni saralash — Haiku, yordamchi — Sonnet yoki Opus.

::: tip Maslahat
Model nomini kod ichiga emas, sozlamaga yozing: yangisi chiqsa, bitta qatorni almashtirasiz va testlarni qayta o‘tkazasiz. Modelning chegaralarini koddan so‘rasa ham bo‘ladi: `client.models.retrieve('claude-opus-5-6')`.
:::

## Narxni hisoblash

Har javobda `usage` keladi — nechta token ketgani. Narx shundan hisoblanadi:

```ts
// usage: { input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens,
//          cache_creation: { ephemeral_5m_input_tokens, ephemeral_1h_input_tokens } }
const P = { input: 2, output: 10, write5m: 2.5, write1h: 4, read: 0.1 }   // Sonnet 5.6, $ / 1M
function costUsd(u) {
  return (u.input_tokens * P.input
    + u.output_tokens * P.output
    + (u.cache_creation?.ephemeral_5m_input_tokens ?? 0) * P.write5m
    + (u.cache_creation?.ephemeral_1h_input_tokens ?? 0) * P.write1h
    + (u.cache_read_input_tokens ?? 0) * P.read) / 1e6
}
```

::: izoh
`const P = { input: 2, output: 10, … }` :: Sonnet 5.6 narxi, 1 million token uchun dollarda.
`u.input_tokens * P.input` :: Siz yuborgan matn.
`u.output_tokens * P.output` :: Model yozgani (o‘ylashi bilan).
`ephemeral_5m_input_tokens` :: Keshga birinchi marta yozilgani — biroz qimmatroq.
`cache_read_input_tokens` :: Keshdan o‘qilgani — 20 barobar arzon.
`/ 1e6` :: Narx million token uchun bo‘lgani sababli bo‘lamiz.
:::

**Misol.** TaskFlow kuniga 20 000 ta xatni saralaydi. Har birida ~1 500 token yuboriladi, ~40 token javob keladi. (µ$ — dollarning milliondan biri.)

| Model | Bir so‘rov | Kuniga | Oyiga (30 kun) |
|---|---|---|---|
| Opus 5.6 | 1 500 × 4 + 40 × 20 = 6 800 µ$ ≈ $0.0068 | ≈ $136 | ≈ $4 080 |
| Sonnet 5.6 | 1 500 × 2 + 40 × 10 = 3 400 µ$ | ≈ $68 | ≈ $2 040 |
| Haiku 5.5 | 1 500 × 0.1 + 40 × 0.5 = 170 µ$ | ≈ $3.4 | ≈ $102 |

Bu yerda o‘ylash hisobga olinmagan, u bo‘lsa javob tomoni bir necha baravar oshadi. Tejash yo‘llari: `effort: 'low'`, qisqa va aniq shakldagi javob; **prompt kesh** — o‘zgarmas ko‘rsatma qayta o‘qilganda 10–20 baravar arzon; **Batches API** — javob darhol kerak bo‘lmasa, 50 foiz chegirma, natija 24 soat ichida.

## LLM nimaga yaxshi emas

Model matn bilan zo‘r ishlaydi, lekin aniq hisob, yangi xabar va kafolat uning kuchli tomoni emas. Kuchsiz joyini bilsangiz, o‘sha yerga boshqa asbob qo‘yasiz.

| Nimada kuchsiz | Misol | Nima qilish kerak |
|---|---|---|
| To‘qib chiqarish | Yo‘q funksiya yoki havolani aytadi | Manbani bering, “bilmasang, bilmayman de” deb yozing |
| Aniq hisob | Katta sonlarni ko‘paytirish, harflarni sanash | Hisobni kod qilsin |
| Yangi ma’lumot | Bugungi kurs, odamning vazifalari | Funksiya yoki hujjat orqali bering |
| Bir xil javob | Har safar boshqacha yozadi | Aniq shakl so‘rang, natijani saqlab qo‘ying |
| Sir saqlash | Ko‘rsatmadagi kalitni aytib qo‘yishi mumkin | Ko‘rsatmaga sir yozmang (11-bob) |
| 100% bo‘ysunish | “Hech qachon qilma” desangiz ham, ba’zan qiladi | Muhim taqiqni kodda qo‘ying |

## Ko‘p modallik: rasm va PDF

Claude rasm va PDF’ni ham o‘qiydi: ekran surati, chizma, skanerlangan hisob. Rasm ham tokenga aylanadi (yuzlab yoki minglab), shuning uchun kattasini oldin kichraytiring. TaskFlow’da: odam xato haqida yozib, ekran suratini qo‘shsa, model uni ham ko‘radi.

```ts
await client.messages.create({
  model: 'claude-sonnet-5-6', max_tokens: 1024,
  messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/png', data: pngBase64 } },
    { type: 'text', text: 'Skrinshotdagi xato xabarini va qaysi sahifa ekanini yoz.' },
  ] }],
})
```

::: izoh
`type: 'image'` :: Rasm. `base64` — rasm fayli matn ko‘rinishiga o‘girilgan.
`type: 'text'` :: Rasmga oid savol. Bitta xabarda ikkalasi ham bo‘ladi.
:::

::: rare
- **Fast mode** (`speed: 'fast'`) — Opus 5.5 va Fable 5.2 javobni 2,5 baravargacha tez yozadi, narxi ikki baravar (Opus 5.5: $8 / $40). [Hujjat](https://platform.claude.com/docs/en/build-with-claude/fast-mode)
- **Message Batches API** — minglab so‘rovni birga yuborish, yarim narxda, natija 24 soat ichida. [Hujjat](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- **Files API** — faylni bir marta yuklab, ko‘p so‘rovda raqami bilan ishlatish.
- **`inference_geo`** — ma’lumot qaysi hududda qayta ishlanishini tanlash.
- **Models API** (`GET /v1/models`) — modellar ro‘yxati va chegaralari.
- **Bulut xizmatlari** (Amazon Bedrock, Google Cloud, Microsoft Foundry) — o‘sha modellar, boshqa nom va kirish usuli bilan.
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **Oddiy kod** | Aniq qoida bo‘lsa — har doim birinchi shu |
| **Klassik mashinali o‘qitish** | Belgilangan ma’lumot ko‘p, javob millisekundda kerak |
| **Oddiy matn qidiruvi** (PostgreSQL, 3-tom) | Aniq so‘z yoki nom qidirilsa |
| **Boshqa kompaniya modeli** (OpenAI, Google Gemini) | Tushunchalar bir xil, almashtirsa bo‘ladi |
| **Ochiq model** (Ollama, vLLM orqali) | Ma’lumot tashqariga chiqmasligi kerak; kuchli server o‘zingizdan |

## Tipik xatolar

1. **`content[0].text`** — birinchi bo‘lak o‘ylash bo‘lishi mumkin.
2. **`temperature` yuborish** — yangi versiyada `400`.
3. **Tokenni belgilar soniga qarab taxmin qilish.**
4. **`max_tokens` juda kichik** — javob uziladi.
5. **Butun suhbatni cheksiz yuborish** — har xabar oldingisidan qimmat.
6. **Aytgan faktiga tekshirmasdan ishonish.**
7. **Hisob-kitobni modelga topshirish.**
8. **Hamma ishga eng qimmat model** — Opus Haiku’dan 40 baravar qimmat.
9. **Model nomi kod ichida** — almashtirish uchun yangi versiya chiqarish kerak.
10. **Narxni kuzatmaslik** — hisob oy oxirida kutilmaganda keladi.

## Xavfsizlik

- **Model yozganiga ishonmang.** Uni to‘g‘ridan-to‘g‘ri SQL’ga, `innerHTML` ga yoki terminalga bermang (11-bob).
- **Ko‘rsatmaga sir yozmang:** kalit, parol, boshqa odamning ma’lumoti javobda chiqib ketishi mumkin.
- **Shaxsiy ma’lumotning faqat keragini yuboring** va u qancha saqlanishini biling (masalan, Fable 5.2 da 30 kun).
- **Pul ham xavfsizlik masalasi:** har odamga chegara, `max_tokens` va oylik limit qo‘ying. Aks holda bitta bot hisobni to‘ldirib yuboradi.

::: new LLM’lar 2025–2026
- **Claude 5 oilasi** (2026): Fable 5 va Mythos 5 (9-iyun), Opus 5 (24-iyul), Sonnet 5, Opus 5.5 (22-sentabr), Sonnet 5.5 (28-sentabr), Haiku 5.5 (7-oktabr), Fable 5.2 (9-noyabr), **Opus 5.6 va Sonnet 5.6 (21-dekabr)** — narxi o‘sha, Sonnet’da odatiy effort `high` dan `medium` ga tushdi.
- **O‘ylash (thinking)** endi odatda yoqilgan va model o‘zi boshqaradi, siz `effort` bilan yo‘naltirasiz.
- **`2026-10-21` versiyasi:** `temperature`, `top_p`, `top_k` olib tashlandi.
- **1 million token** hamma hozirgi modelda bor.
- **Narxlar tushdi:** Opus 5.5 dan beri $4 / $20 (oldin $5 / $25), Haiku 5.5 kichik so‘rovda $0.10 / $0.50.
:::

## Mashqlar

Sandbox’da `import Anthropic from '@anthropic-ai/sdk'` — o‘quv Claude API. Bu bobda u faqat `countTokens` uchun kerak; qolgan mashqlar — oddiy JavaScript.

:::: ex oson | So‘rov narxi
`costUsd(usage, price)` yozing: `price` — `{ input, output, write5m, write1h, read }` ($ / 1M token), `usage` — API javobidagi obyekt. Kesh maydonlari bo‘lmasligi yoki `null` bo‘lishi mumkin. Natija — dollar (yaxlitlamang).
::: ans
```js
function costUsd(usage, price) {
  const c = usage.cache_creation || {}
  const tokens =
    usage.input_tokens * price.input +
    usage.output_tokens * price.output +
    (c.ephemeral_5m_input_tokens ?? 0) * price.write5m +
    (c.ephemeral_1h_input_tokens ?? 0) * price.write1h +
    (usage.cache_read_input_tokens ?? 0) * price.read
  return tokens / 1e6
}
```
`cache_creation_input_tokens` — ikki TTL yig‘indisi; uni alohida qo‘shsangiz, kesh yozuvi ikki marta hisoblanadi.
:::
::::

:::: ex o‘rta | Haiku 5.5 ning ikki pog‘onali narxi
Haiku 5.5 da uzun so‘rov qimmatroq. Bitta so‘rovning narxini hisoblaydigan `haikuCost(usage)` ni yozing.

Matn uzunligi: `input_tokens` + keshdan o‘qilgan + keshga yozilgan. **100 000 dan oshsa**, so‘rovning **hamma** tokenlari qimmat narxda hisoblanadi.

Narxlar ($, 1 million token uchun):

- 100 000 gacha: kirish 0.10, chiqish 0.50, keshga yozish 5 daqiqaga 0.125, 1 soatga 0.20, keshdan o‘qish 0.01;
- undan ko‘p: 0.50, 2.50, 0.625, 1, 0.05.
::: ans
```js
const LOW = { input: 0.1, output: 0.5, write5m: 0.125, write1h: 0.2, read: 0.01 }
const HIGH = { input: 0.5, output: 2.5, write5m: 0.625, write1h: 1, read: 0.05 }
function haikuCost(u) {
  const c = u.cache_creation || {}
  const w5 = c.ephemeral_5m_input_tokens ?? 0, w1 = c.ephemeral_1h_input_tokens ?? 0
  const read = u.cache_read_input_tokens ?? 0
  const prompt = u.input_tokens + read + w5 + w1
  const p = prompt > 100_000 ? HIGH : LOW
  return (u.input_tokens * p.input + u.output_tokens * p.output + w5 * p.write5m + w1 * p.write1h + read * p.read) / 1e6
}
```
Chegara **so‘rov bo‘yicha**: 100 001 tokenli so‘rovning keshdan o‘qilgan qismi ham yuqori narxda. Haiku’da kontekstni 100K dan past ushlash — 5 baravar tejov.
:::
::::

:::: ex o‘rta | Tarixni byudjetga sig‘dirish
`fitHistory(messages, budget, count)`: `count(m)` — xabarning token soni. Eng **so‘nggi** xabarlarni saqlab, jami `budget` dan oshmaydigan eng uzun qismni qaytaring. Natija `role: 'user'` bilan boshlanishi shart (kerak bo‘lsa boshidagi assistant xabarini ham tashlang). Oxirgi xabarning o‘zi sig‘masa — `Error` tashlang.
::: ans
```js
function fitHistory(messages, budget, count) {
  let total = 0, start = messages.length
  for (let i = messages.length - 1; i >= 0; i--) {
    const t = count(messages[i])
    if (total + t > budget) break
    total += t
    start = i
  }
  if (start === messages.length) throw new Error('Oxirgi xabar byudjetga sig‘maydi')
  while (start < messages.length && messages[start].role !== 'user') start++
  return messages.slice(start)
}
```
Production’da kesilgan qismni tashlab yubormasdan, uning qisqa xulosasini birinchi xabarga qo‘shish yaxshiroq (8-bob) — aks holda model suhbat boshidagi kelishuvlarni “unutadi”.
:::
::::

:::: ex o‘rta | Yuborishdan oldin o‘lchash
Juda uzun matnni AI’ga yuborib, bekorga pul sarflamaslik uchun avval o‘lchang. `safeAsk(text, limit)` ni yozing (model `claude-haiku-5-5`, system: `'Qisqa javob ber.'`).

- `client.messages.countTokens` bilan nechta token ekanini bilib oling.
- `limit` dan oshsa, model chaqirilmaydi: `{ ok: false, tokens }`.
- Aks holda `messages.create` (`max_tokens: 300`) va `{ ok: true, tokens, text }`. `text` — javobning `text` bloklari.
::: ans
```js
const client = new Anthropic()
async function safeAsk(text, limit) {
  const params = { model: 'claude-haiku-5-5', system: 'Qisqa javob ber.', messages: [{ role: 'user', content: text }] }
  const { input_tokens: tokens } = await client.messages.countTokens(params)
  if (tokens > limit) return { ok: false, tokens }
  const msg = await client.messages.create({ ...params, max_tokens: 300 })
  const out = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return { ok: true, tokens, text: out }
}
```
:::
::::

:::: ex o‘rta | TaskFlow uchun model va effort tanlang
Har vazifaga model va effort tanlang, sababini bir jumlada yozing:

1. kuniga 50 000 ta bildirishnoma matnini “muhim / oddiy” ga ajratish
2. foydalanuvchi bilan chatda vazifalar bo‘yicha yordamchi (asboblar bilan)
3. har dushanba 200 ta loyiha uchun haftalik hisobot (javob ertalabgacha kerak)
4. yangi API uchun migratsiya rejasi va kod (bir martalik, murakkab)
5. skrinshotdan xato matnini o‘qish
::: ans
1) **Haiku 5.5, `low`** — oddiy tasniflash, katta hajm; structured output bilan bitta so‘z. 2) **Sonnet 5.6, `medium`** (chat kechikishi muhim) yoki sifat yetmasa Opus 5.6 — asboblar va bir necha qadam. 3) **Sonnet 5.6 yoki Opus 5.6 + Message Batches API** — darhol javob kerak emas, 50% arzon. 4) **Opus 5.6 `high`/`xhigh` yoki Fable 5.2** — bir martalik, sifat narxdan muhim. 5) **Haiku 5.5 yoki Sonnet 5.5** — vision hamma modelda bor; oddiy OCR uchun arzon model yetadi, eval bilan tekshiring.
:::
::::

:::: ex oson | LLM kerakmi?
Qaysilariga LLM kerak, qaysilariga oddiy kod yetadi:

1. email formatini tekshirish
2. mijoz xatidan buyurtma raqami, muammo turi va kayfiyatini ajratib olish
3. vazifa muddati o‘tganini aniqlash
4. vazifa izohlarini ingliz tiliga tarjima
5. “eng ko‘p vazifa bajargan 3 kishi” hisoboti
6. uzun muhokamadan qaror va mas’ullarni xulosa qilish
::: ans
Oddiy kod: **1** (regex/validator), **3** (sana solishtirish), **5** (SQL `GROUP BY` + `ORDER BY`). LLM: **2** (erkin matndan tuzilma — structured output bilan), **4** (tarjima), **6** (xulosa). Qoida: natijani aniq algoritm bilan olish mumkin bo‘lsa — kod; tabiiy tilni tushunish yoki yaratish kerak bo‘lsa — LLM. Aralash ham bo‘ladi: 2-da buyurtma raqamini regex bilan, kayfiyatni model bilan olish mumkin.
:::
::::

:::: ex o‘rta | Gallyutsinatsiya tahlili
Yordam chatida foydalanuvchi so‘radi: “TaskFlow’da vazifani Jira’ga qanday eksport qilaman?” Model batafsil javob berdi: “Sozlamalar → Integratsiyalar → Jira → Ulash” — lekin TaskFlow’da Jira integratsiyasi **yo‘q**. Nega shunday bo‘ldi va arxitekturada nimani o‘zgartirasiz? Kamida uchta chora.
::: ans
Model TaskFlow’ni bilmaydi va “odatda shunday bo‘ladi” degan ehtimoliy davomni yozdi — o‘xshash mahsulotlar hujjatlarida bunday yo‘llar ko‘p. Choralar: 1) **RAG** — javobni faqat yordam markazi hujjatlaridan berish (7-bob), kontekstda bo‘lmasa “bilmayman”; 2) system prompt’da “hujjatda yo‘q funksiyani taklif qilma, bilmasang ayt” va javobni **manbaga havola** bilan berish; 3) **eval** to‘plamiga mavjud bo‘lmagan funksiyalar haqidagi savollarni qo‘shish (10-bob); 4) foydalanuvchiga “javob AI tomonidan, xato bo‘lishi mumkin” va fikr bildirish tugmasi; 5) ma’lum mavjud bo‘lmagan funksiyalar ro‘yxatini promptga qo‘shish.
:::
::::

::: q
1. LLM nima uchun ishonchli ohangda noto‘g‘ri javob bera oladi?
   = Model faktlar bazasidan qidirmaydi — matnning eng **ehtimolli davomini** yozadi. Bilmagan narsasi ham ravon va ishonchli jumla bo‘lib chiqadi (gallyutsinatsiya): mavjud bo‘lmagan metod, to‘qilgan havola. Shuning uchun muhim faktni manbadan bering (RAG) yoki asbob bilan oling, “bilmasang — ayt” deb ruxsat bering va javobni tekshiring.
2. Token nima va nima uchun o‘zbekcha matnda ko‘proq token bo‘ladi?
   = Token — model ko‘radigan so‘z bo‘lagi: tez-tez uchraydigan so‘z bitta token, kam uchraydigani bir nechtasiga bo‘linadi. Lug‘at asosan ingliz matnidan tuzilgan, o‘zbekcha esa kamroq uchraydi va qo‘shimchalarga boy (`vazifa-lar-imiz-dan`) — bir xil ma’no ko‘proq tokenga tushadi, ya’ni qimmatroq. Sonini taxmin qilmang, `count_tokens` bilan o‘lchang. [Qanday tanlanishini ko‘ring](#lab-keyingi-token)
3. Kontekst oynasiga nimalar kiradi; nima uchun uzun suhbat har xabarda qimmatlashadi?
   = System prompt, asbob ta’riflari, butun suhbat tarixi, hujjat va rasmlar, asbob natijalari hamda yoziladigan javob (thinking bilan). API hech narsani eslab qolmaydi: 20-xabarda oldingi 19 tasi ham **qayta yuboriladi va qayta to‘lanadi**. Yechim: prompt kesh, eski qismni xulosa bilan almashtirish, katta natijalarni kesish. [Oynani to‘ldirib ko‘ring](#lab-kontekst)
4. API 2026-10-21 da qaysi parametrlar olib tashlandi va bu testlarga qanday ta’sir qiladi?
   = `temperature`, `top_p`, `top_k` — ularni yuborish endi `400`. “`temperature: 0` bilan har doim bir xil javob” degan yo‘l yo‘q (aslida u hech qachon to‘liq kafolat bermagan). Testlar aniq matnni emas, **xossalarni** tekshiradi: JSON sxemaga mosmi, toifa to‘g‘rimi; umumiy sifat esa eval to‘plami bilan o‘lchanadi.
5. Adaptive thinking va effort qanday ishlaydi; thinking qanday to‘lanadi?
   = Model qachon va qancha o‘ylashni o‘zi hal qiladi (**adaptive**), siz esa `output_config.effort` bilan yo‘naltirasiz: `low` dan `max` gacha — bu signal, qat’iy byudjet emas. Thinking tokenlari **chiqish narxida to‘liq** to‘lanadi, matni ko‘rsatilmasa ham, va `max_tokens` ga kiradi. Oddiy ommaviy ishda `low`, murakkab tahlilda yuqoriroq.
6. To‘rt joriy Claude modelini narx va vazifa bo‘yicha solishtiring.
   = - **Haiku 5.5** ($0.10 / $0.50 dan) — tasniflash, ajratib olish, marshrutlash.
   - **Sonnet 5.6** ($2 / $10) — kundalik kod, chat, agentlar: tezlik va aql muvozanati.
   - **Opus 5.6** ($4 / $20) — murakkab agentik kod va bilim ishi.
   - **Fable 5.2** ($8 / $40) — eng qiyin, soatlab davom etadigan ishlar.

   Narx — 1M kirish / chiqish tokeni uchun. Kuchli modeldan boshlab, eval qabul qilguncha arzoniga tushing.
7. Narxni hisoblashda kesh maydonlari qanday qo‘shiladi?
   = `input_tokens` — faqat keshdan **tashqari** qism. Alohida qo‘shiladi: `cache_creation_input_tokens` (yozish: 5 daqiqalik — kirish narxi × 1,25, 1 soatlik — × 2) va `cache_read_input_tokens` (o‘qish: × 0,05–0,1). Jami = kirish + yozish + o‘qish + chiqish, har biri o‘z narxida. Faqat `input_tokens` ga qarasangiz, xarajatni kam ko‘rasiz.
8. LLM o‘rniga oddiy kod qachon yaxshiroq?
   = Qoida aniq bo‘lsa: sana formati, email tekshirish, hisob-kitob, ruxsat, ID bo‘yicha qidiruv. Oddiy kod minglab marta arzon, tez, har doim bir xil va testlanadi. LLM — kirish tabiiy tilda, qoida noaniq yoki matn yaratish kerak bo‘lgan joyda. Ko‘p hollarda ikkalasi birga: model tushunadi, kod tekshiradi va bajaradi.
:::

::: src
- [Claude Platform: Models overview](https://platform.claude.com/docs/about-claude/models/overview)
- [Claude Platform: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Claude Platform: Effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Claude Platform: Adaptive thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)
- [Claude Platform: API versions](https://platform.claude.com/docs/en/api/versioning)
- [Models overview](https://platform.claude.com/docs/en/models/overview)
- [Claude Opus 5.6 migration guide](https://platform.claude.com/docs/en/models/opus-5-6/migration-guide)
- [Claude Haiku 5.5: overview](https://platform.claude.com/docs/en/models/haiku-5-5/overview)
:::
