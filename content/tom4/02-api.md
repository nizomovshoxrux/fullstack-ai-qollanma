---
num: 2
title: Claude API: so‘rov, javob, oqim va xatolar
short: Claude API
en: Messages API, streaming, errors and retries
zone: blue
zonename: Poydevor
roadmap: 15–16-haftalar
time: 10–12 soat
versions: API 2026-10-21 · @anthropic-ai/sdk 1.25 · Node.js 26
lead: Claude bilan ishlash uchun bitta manzilga so‘rov yuboriladi: `POST /v1/messages`. Bu bobda so‘rovni qanday tuzish, javobni qanday o‘qish, u nega to‘xtaganini bilish, suhbatni davom ettirish, javobni yozilayotgan paytida ko‘rsatish va xatolarda nima qilish tushuntiriladi. Oxirida TaskFlow uchun shularning hammasini bajaradigan `AiService` yoziladi.
---

::: oddiy server / Dasturingiz / savol yuboradi | qulf / Kalit / faqat serverda | ai / Claude / javob beradi
Taksi chaqirasiz: manzilni aytasiz, mashina keladi, pulini to‘laysiz. Ichida motor qanday ishlashini bilish shart emas, lekin manzilni aniq aytish va kutib turish kerak. Claude API ham shunday xizmat: aniq so‘rov, javob va har chaqiriqning narxi.
- Birinchi so‘rovni yuborasiz
- Javobni yozilayotgan paytida ko‘rsatasiz
- Xato va chegaralarni to‘g‘ri qabul qilasiz
:::

## Arxitektura: kalit faqat backend’da

**Bu nima.** Claude’dan foydalanish uchun maxfiy **API kaliti** beriladi (`sk-ant-…`). U sizning hisobingizdan pul sarflaydi. Brauzer yoki telefon ilovasiga tushib qolsa, uni istalgan odam ko‘ra oladi. Shuning uchun sayt **o‘z serveringizga** murojaat qiladi, server esa — Claude’ga.

::: sim kalit-qayerda | Kalit serverda va brauzerda: ikki holatda begona odam nimaga erishadi.
:::

Server shu yerda qorovul bo‘ladi: kim so‘rayotganini va chegarasini tekshiradi, ko‘rsatmani tuzadi, javobni tekshiradi va narxini yozib qo‘yadi. Kutubxonaning o‘zi ham brauzerda ishlashdan bosh tortadi.

::: api new Anthropic({ apiKey?, maxRetries?, timeout?, baseURL?, logLevel? }) ¦ @anthropic-ai/sdk
Claude bilan gaplashadigan obyekt yasaydi. Hech narsa yozmasangiz ham bo‘ladi: kalitni `ANTHROPIC_API_KEY` dan oladi, xatoda **2 marta** qayta urinadi, javobni **10 daqiqagacha** kutadi.

```ts
// ai.module.ts — bitta klient butun ilova uchun
import Anthropic from '@anthropic-ai/sdk'

export const anthropicProvider = {
  provide: Anthropic,
  useFactory: (config: ConfigService) => new Anthropic({
    apiKey: config.getOrThrow('ANTHROPIC_API_KEY'),
    maxRetries: 3,
    timeout: 60_000,          // chat uchun: 1 daqiqadan uzoq javob — oqim bilan
  }),
  inject: [ConfigService],
}
```

::: izoh
`provide: Anthropic` :: Bitta obyekt butun dasturga yetadi: kerakli joyda NestJS o‘zi beradi.
`config.getOrThrow('ANTHROPIC_API_KEY')` :: Kalitni sozlamadan oladi, yo‘q bo‘lsa dastur ishga tushmaydi.
`maxRetries: 3` :: Vaqtincha xatoda 3 marta qayta urinadi.
`timeout: 60_000` :: 1 daqiqadan ortiq kutmaydi.
:::

**Qachon:** dastur ishga tushganda bir marta. Har so‘rovga yangisi kerak emas. Sayt kodida umuman ishlatilmaydi.

**Tipik xato:** kalitni kodga yozish yoki `.env` ni git’ga qo‘shish. GitHub ochiq repo’larda bunday kalitlarni topib, bekor qildiradi, lekin undan oldin birov ishlatib ulgurishi mumkin.
:::

## So‘rov tuzilmasi

Claude’ga yuboriladigan so‘rov — oddiy JSON: qaysi model, qancha yozsin va suhbatda nima deyilgan. Shart bo‘lgani uchtagina, qolgani kerak bo‘lganda qo‘shiladi.

| Nomi | Shartmi | Ma’nosi |
|---|---|---|
| `model` | ha | Qaysi model: `claude-opus-5-6`, `claude-sonnet-5-6` … |
| `max_tokens` | ha | O‘ylash va javob birga **shundan oshmaydi**; 128 000 gacha |
| `messages` | ha | Suhbat: kim (`user` — odam, `assistant` — model) nima degan |
| `system` | — | Umumiy ko‘rsatma: kim bo‘lib, qanday qoidalar bilan javob bersin |
| `output_config` | — | Qancha harakat qilsin (`effort`) va javob shakli (4-bob) |
| `thinking` | — | O‘ylash sozlamasi (1-bob) |
| `tools`, `tool_choice` | — | Model ishlata oladigan funksiyalar (5-bob) |
| `stop_sequences` | — | Shu so‘z chiqsa, to‘xtasin |
| `cache_control` | — | O‘zgarmas qismni arzonroq qayta o‘qish (12-bob) |
| `metadata.user_id` | — | Odamning yashirin raqami (email yoki ism emas), suiiste’molni topish uchun |
| `service_tier`, `speed`, `inference_geo` | — | Xizmat turi, tez rejim, hudud |

Xabar matni oddiy satr yoki **bo‘laklar** ro‘yxati bo‘ladi: matn, rasm, hujjat, funksiya natijasi. Ketma-ket ikkita `user` xabari bittaga qo‘shib yuboriladi.

::: warn Diqqat
**Javobni boshlab berib bo‘lmaydi.** Ilgari oxirgi xabarga `{ role: 'assistant', content: '{' }` deb yozib, modelni JSON’ga majburlashardi (**prefill**). Claude 4.6 dan beri bunga `400` qaytadi. JSON kerak bo‘lsa — 4-bobdagi usul.
:::

**Suhbat o‘rtasida qoidani o‘zgartirish.** Opus 5.5 dan beri `messages` ichiga ham `{ role: 'system', content }` yozsa bo‘ladi: “endi faqat inglizcha javob ber”. Boshidagi ko‘rsatma o‘zgarmagani uchun kesh saqlanib qoladi.

## Javob tuzilmasi

Javob bitta matn emas, **bo‘laklar ro‘yxati** bo‘lib keladi: avval o‘ylagani, keyin yozgani. Undan tashqari nega to‘xtagani va necha token sarflangani ham yoziladi.

```jsonc
{
  "id": "msg_01XF…",
  "type": "message",
  "role": "assistant",
  "model": "claude-opus-5-6",
  "content": [
    { "type": "thinking", "thinking": "", "signature": "EqQBCkY…" },   // display: omitted
    { "type": "text", "text": "Ertaga soat 10:00 gacha …" }
  ],
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "stop_details": null,
  "usage": { "input_tokens": 412, "output_tokens": 188, "cache_read_input_tokens": 0, "cache_creation_input_tokens": 0,
             "output_tokens_details": { "thinking_tokens": 96 }, "service_tier": "standard" }
}
```

::: izoh
`"content"` :: Javob bo‘laklari. Avval o‘ylash (`thinking`), keyin matn (`text`).
`"stop_reason": "end_turn"` :: Nega to‘xtadi: gapini tugatdi.
`"input_tokens": 412` :: Siz yuborgan matn hajmi.
`"output_tokens": 188` :: Model yozgani, o‘ylashi bilan birga.
`"thinking_tokens": 96` :: Shundan o‘ylashga ketgani.
:::

Bo‘laklarni **turiga qarab** o‘qing: birinchisi doim ham matn bo‘lavermaydi. Matnni yig‘ib beradigan kichik funksiya:

```ts
export function textOf(msg: Anthropic.Message) {
  return msg.content.filter((b): b is Anthropic.TextBlock => b.type === 'text').map(b => b.text).join('')
}
```

### `stop_reason` — har qiymatda nima qilish kerak

**`stop_reason`** — model nega yozishni to‘xtatgani. Uni har safar tekshiring:

| Qiymati | Nima bo‘ldi | Nima qilasiz |
|---|---|---|
| `end_turn` | Gapini tugatdi | Hammasi joyida |
| `max_tokens` | Joy tugadi, javob **uzilgan** | To‘liq deb ko‘rsatmang: chegarani oshiring yoki davomini so‘rang |
| `stop_sequence` | Siz aytgan so‘zga yetdi | Odatdagidek davom eting |
| `tool_use` | Funksiya chaqirmoqchi | Bajarib, natijasini yuboring (5-bob) |
| `pause_turn` | Uzoq ishni vaqtincha to‘xtatib turibdi | Javobni o‘zgartirmay qaytarib yuboring, davom etadi |
| `refusal` | Xavfsizlik sababli rad etdi | Sababini yozib qo‘ying, odamga muloyim xabar bering. Qayta urinish foydasiz |
| `model_context_window_exceeded` | Matn sig‘may qoldi | Suhbatni qisqartiring (8-bob) |
| `schema_enforcement_failed` | Javob siz so‘ragan shaklga tushmadi (5.6 modellari) | Uni ishlatmang, bir marta qayta so‘rang (4-bob) |

::: api client.messages.create(params, options?) ¦ @anthropic-ai/sdk
Bitta so‘rov yuboradi va to‘liq javobni kutadi. Ikkinchi qavsda shu so‘rovga xos sozlamalar: qancha kutsin, bekor qilish belgisi. `msg._request_id` — so‘rov raqami, muammo bo‘lsa yordam xizmatiga shuni aytasiz.

```ts
const ac = new AbortController()
req.on('close', () => ac.abort())                    // foydalanuvchi sahifani yopdi — so‘rovni bekor qilamiz

const msg = await client.messages.create({
  model: 'claude-sonnet-5-6',
  max_tokens: 2048,
  system: 'Sen TaskFlow yordamchisisan. Qisqa va aniq javob ber.',
  messages,
  metadata: { user_id: sha256(user.id) },
}, { signal: ac.signal, timeout: 30_000 })

if (msg.stop_reason === 'max_tokens') logger.warn({ id: msg._request_id }, 'javob uzildi')
```

::: izoh
`req.on('close', () => ac.abort())` :: Odam sahifani yopsa, so‘rov ham bekor bo‘ladi.
`system: 'Sen TaskFlow yordamchisisan. …` :: Modelga umumiy ko‘rsatma.
`metadata: { user_id: sha256(user.id) }` :: Odamning haqiqiy raqami emas, o‘girilgani yuboriladi.
`{ signal: ac.signal, timeout: 30_000 }` :: 30 soniyadan ortiq kutmaydi.
`if (msg.stop_reason === 'max_tokens')` :: Javob uzilgan bo‘lsa, jurnalga yozadi.
:::

**Qachon:** javob qisqa yoki o‘rtacha bo‘lsa. `max_tokens` 21 333 dan katta bo‘lsa, kutubxona rad etadi: uzun javobga `stream()` kerak.

**Tipik xato:** `stop_reason` ni tekshirmaslik. Uzilgan yoki rad etilgan javob to‘g‘ri javob sifatida bazaga yoziladi.
:::

## Suhbat tarixi

Model hech narsani eslamaydi, shuning uchun har so‘rovda **butun suhbat** qayta yuboriladi. Uning javobini ro‘yxatga **hamma bo‘laklari bilan** qo‘shing, faqat matnini emas: aks holda funksiyalar bilan ishlaganda `400` chiqadi.

```ts
const history: Anthropic.MessageParam[] = []

async function send(text: string) {
  history.push({ role: 'user', content: text })
  const msg = await client.messages.create({ model, max_tokens: 2048, system, messages: history })
  history.push({ role: 'assistant', content: msg.content })     // matn emas — bloklar
  return textOf(msg)
}
```

::: izoh
`history.push({ role: 'user', content: text })` :: Odamning gapi ro‘yxatga qo‘shildi.
`messages: history` :: Butun suhbat yuborildi.
`history.push({ role: 'assistant', content: msg.content })` :: Modelning javobi ham to‘liq qo‘shildi, keyingi savol uchun.
:::

TaskFlow’da suhbat bazada turadi: `ai_conversations` (suhbatlar) va `ai_messages` (xabarlar). Uzun suhbat qisqartiriladi yoki xulosa bilan almashtiriladi (8-bob).

## Oqim (streaming)

**Bu nima.** **Oqim** (streaming) — javobni tayyor bo‘lguncha kutmasdan, yozilayotgan paytida ko‘rsatish. Oddiy so‘rovda odam 5–30 soniya bo‘sh ekranga qaraydi, oqimda birinchi so‘zlar 1–2 soniyada chiqadi. Birinchi so‘zgacha bo‘lgan vaqt **TTFT** deyiladi. Uzun javobda oqim shart.

::: sim claude-oqim | Har hodisa — bitta xabar; foydalanuvchi ketib qolsa-chi?
:::

::: api client.messages.stream(params, options?) → MessageStream ¦ @anthropic-ai/sdk
Oqim bilan so‘rov yuboradi. Kelgan bo‘laklarni o‘zi yig‘ib boradi: `text` hodisasi — yangi bo‘lak keldi, `finalMessage()` — oxirgi to‘liq javob, `abort()` — to‘xtatish.

```ts
const stream = client.messages.stream({
  model: 'claude-sonnet-5-6', max_tokens: 4096, system, messages,
})
stream.on('text', delta => res.write(`data: ${JSON.stringify({ delta })}\n\n`))   // SSE brauzerga
req.on('close', () => stream.abort())

const final = await stream.finalMessage()                       // to‘liq Message, usage bilan
res.write(`event: done\ndata: ${JSON.stringify({ stop: final.stop_reason })}\n\n`)
res.end()
```

::: izoh
`stream.on('text', delta => res.write(…` :: Har kelgan bo‘lak darhol brauzerga yuboriladi.
`req.on('close', () => stream.abort())` :: Odam ketsa, yozishni to‘xtatadi — pul tejaladi.
`await stream.finalMessage()` :: Tugashini kutadi va to‘liq javobni beradi.
`event: done` :: Brauzerga “tugadi” degan xabar.
:::

**Qachon:** odam javobni kutib tursa. Fon vazifasi va qisqa javobda oddiy `create()` yetadi.

**Tipik xato:** o‘rtada kelgan xatoni ushlamaslik. Shunda ekranda yarim javob va “yozilmoqda…” abadiy qoladi. Oqim **boshlangandan keyin** kutubxona o‘zi qayta urinmaydi.
:::

Xom hodisalarning o‘zi kerak bo‘lsa, `create({ ..., stream: true })` ishlatiladi. Ko‘pincha `stream()` qulayroq.

Brauzerda bu oqim `EventSource` bilan emas (u `POST` yubora olmaydi), `fetch` bilan o‘qiladi. To‘liq misol 12-bobda.

## Xatolar va qayta urinishlar

So‘rov har doim ham o‘tavermaydi. Muhim savol bitta: **qayta yuborsam, o‘zgaradimi?** Server band bo‘lsa — ha. So‘rovning o‘zi xato bo‘lsa — yo‘q, mingta urinish ham foyda bermaydi.

| HTTP | Kutubxonadagi nomi | Qayta urinsinmi? | Sababi |
|---|---|---|---|
| 400 | `BadRequestError` | yo‘q | So‘rov noto‘g‘ri tuzilgan, sababi matnida yozilgan |
| 401 | `AuthenticationError` | yo‘q | Kalit noto‘g‘ri yoki bekor qilingan |
| 402 | `PaymentRequiredError` | yo‘q | Pul tugagan |
| 403 | `PermissionDeniedError` | yo‘q | Kalitga ruxsat berilmagan |
| 404 | `NotFoundError` | yo‘q | Bunday model yo‘q |
| 413 | `ContentTooLargeError` | yo‘q | So‘rov juda katta |
| 429 | `RateLimitError` | **ha** | Juda ko‘p so‘rov. Oylik pul chegarasi tugagan bo‘lsa (`enforced_spend_limit_reached`), foydasiz |
| 500 | `InternalServerError` | **ha** | Anthropic tomonidagi xato |
| 529 | `OverloadedError` | **ha** | Xizmat vaqtincha band |
| — | `APIConnectionError`, `APIConnectionTimeoutError` | **ha** | Internet uzildi yoki javob kechikdi |
| — | `APIUserAbortError` | yo‘q | O‘zingiz bekor qildingiz |

**Kutubxona o‘zi qayta urinadi:** 429, 5xx va ulanish xatolarida. Orasida har safar uzoqroq kutadi: 0,5 → 1 → 2 soniya, 8 gacha. Server `retry-after` da vaqtni aytsa, shuncha kutadi.

::: api try { … } catch (e) { e instanceof Anthropic.RateLimitError … } ¦ @anthropic-ai/sdk
Xatoning turini aniqlash. Har xatoda `status` (HTTP kodi), `message` (sababi) va `requestID` (so‘rov raqami) bor.

```ts
try {
  return await client.messages.create(params)
} catch (e) {
  if (e instanceof Anthropic.RateLimitError) {
    if (e.errorCode === 'enforced_spend_limit_reached') alerts.page('Claude oylik limiti tugadi')
    throw new ServiceUnavailableException('AI vaqtincha band', { cause: e })
  }
  if (e instanceof Anthropic.OverloadedError) return fallbackModel(params)
  if (e instanceof Anthropic.BadRequestError) logger.error({ requestId: e.requestID, msg: e.message }, 'Claude so‘rovi noto‘g‘ri')
  throw e
}
```

::: izoh
`e instanceof Anthropic.RateLimitError` :: Juda ko‘p so‘rov yuborilgan.
`alerts.page('Claude oylik limiti tugadi')` :: Pul chegarasi tugagan bo‘lsa, mas’ul odamga xabar.
`throw new ServiceUnavailableException(…` :: Foydalanuvchiga tushunarli javob: “AI vaqtincha band”.
`return fallbackModel(params)` :: Xizmat band bo‘lsa, boshqa modeldan so‘raydi.
`throw e` :: Qolgan xatolar yuqoriga uzatiladi.
:::

**Tipik xato:** ustidan yana o‘zingizning cheksiz urinishingizni qo‘shish — chegaraga tezroq yetasiz. Yoki `400` ni qayta yuborish: natija o‘zgarmaydi, matnini o‘qing, qaysi joy noto‘g‘riligi yozilgan.
:::

### Rate limit

**Bu nima.** Bir daqiqada qancha ishlatsa bo‘lishi chegarasi. Har model turi uchun uchta: nechta **so‘rov** (RPM), nechta token **yuborish** (ITPM), nechta token **yozdirish** (OTPM). Joy asta-sekin bo‘shab boradi, shuning uchun birdan ko‘p so‘rov yuborilsa ham `429` keladi.

- **Keshdan o‘qilgan matn bu chegaraga kirmaydi** — kesh tezlikni ham oshiradi.
- `max_tokens` emas, haqiqatda yozilgani sanaladi.
- Qancha qolgani javob headerlarida keladi: `anthropic-ratelimit-requests-remaining`, `retry-after`.
- **Birdan ko‘paytirmang:** yuklama keskin oshsa, chegaraga yetmasdan ham `429` keladi. Katta fon ishini sekin boshlang.
- **Oylik pul chegarasi** tugasa, keyingi oygacha ishlamaydi.

## Fallback va ishonchlilik

Xizmat ba’zan vaqtincha band bo‘ladi (`529`). Ko‘pincha qayta urinish yetadi. Muhim joylarda qo‘shimcha:

1. **Zaxira model.** Asosiysi javob bermasa, bir marta boshqasidan so‘rash (Sonnet → Haiku). Sifati yetarli ekani oldin tekshirilgan bo‘lsin.
2. **Kutish chegarasi.** Chatda 30–60 soniya, fon ishida ko‘proq, lekin cheksiz emas.
3. **Navbat.** Odam kutmaydigan ish (hisobot) BullMQ’ga beriladi (3-tom 8-bob).
4. **Saqlagich (circuit breaker).** Ketma-ket ko‘p xato bo‘lsa, AI imkoniyatini bir muddat o‘chirib, “vaqtincha ishlamayapti” deb ko‘rsatish.

## TaskFlow: `AiService`

Claude’ga murojaat loyihaning yigirma joyida sochilib yotsa, na xarajatni, na xatoni boshqarib bo‘ladi. Shuning uchun hammasi bitta xizmatdan o‘tadi: kalit, chegara, jurnal va qayta urinish shu yerda.

```ts
@Injectable()
export class AiService {
  private readonly log = new Logger(AiService.name)
  constructor(private readonly client: Anthropic, private readonly usage: UsageRepository) {}

  async complete(userId: string, feature: string, params: Anthropic.MessageCreateParamsNonStreaming) {
    const started = performance.now()
    try {
      const msg = await this.client.messages.create({ ...params, metadata: { user_id: hashId(userId) } })
      await this.usage.record({ userId, feature, model: msg.model, usage: msg.usage, requestId: msg._request_id,
                                stopReason: msg.stop_reason, ms: Math.round(performance.now() - started) })
      if (msg.stop_reason === 'refusal') throw new UnprocessableEntityException('So‘rov bajarilmadi')
      return msg
    } catch (e) {
      this.log.warn({ feature, err: e instanceof Anthropic.APIError ? { status: e.status, type: e.type, requestId: e.requestID } : String(e) }, 'Claude xatosi')
      throw mapAiError(e)          // 429/529 → 503, timeout → 504, 400 → 500 (bizning xato)
    }
  }
}
```

::: izoh
`async complete(userId: string, feature: string,…` :: Butun loyihada Claude’ga faqat shu funksiya orqali murojaat qilinadi.
`metadata: { user_id: hashId(userId) }` :: Odamning yashirin raqami.
`await this.usage.record({…` :: Kim, nima uchun, qaysi model bilan, necha token ishlatdi — yozib qo‘yiladi.
`if (msg.stop_reason === 'refusal')` :: Model rad etgan bo‘lsa, `422` qaytaradi.
`throw mapAiError(e)` :: Claude xatosini o‘z saytimizning tushunarli xatosiga aylantiradi.
:::

Har so‘rovda yozib boring: qaysi **imkoniyat** uchun, kim, qaysi model, nechta token, nega to‘xtadi, qancha vaqt ketdi, so‘rov raqami, ko‘rsatma versiyasi. Xarajat hisoboti, chegaralar va sifat tahlili shundan olinadi (10- va 12-boblar).

::: rare
- **Message Batches API** (`client.messages.batches.create`) — minglab so‘rov yarim narxda, natija 24 soat ichida. [Hujjat](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- **Sinovdagi imkoniyatlar** — `client.beta.messages.create({ betas: ['…'] })`.
- **`.withResponse()`** — javob bilan birga HTTP headerlarini ham olish.
- **OpenTelemetry** — kuzatuv yoqilgan bo‘lsa (3-tom 12-bob), Claude so‘rovlari ham o‘zi qo‘shiladi.
- **Rad etilganda boshqa modelga o‘tish** (beta) — server tomonda.
- **Bulut kutubxonalari** — `@anthropic-ai/bedrock-sdk`, `@anthropic-ai/vertex-sdk`.
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **Oddiy `fetch`** | Kutubxona o‘rnatib bo‘lmasa; qayta urinish va oqimni o‘zingiz yozasiz |
| **Vercel AI SDK** (`ai` 7 + `@ai-sdk/anthropic`) | Bir nechta kompaniya modeli, tayyor chat qismlari kerak bo‘lsa |
| **LangChain.js** | Ko‘p tayyor bog‘lanish; lekin qatlami qalin, xatosini topish qiyin |
| **Amazon Bedrock, Google Cloud, Microsoft Foundry** | Kompaniya shu bulutda ishlasa |

## Tipik xatolar

1. **Kalit saytda** yoki git’da.
2. **`content[0].text`** — birinchi bo‘lak o‘ylash bo‘lishi mumkin.
3. **Model javobidan faqat matnini saqlash** — qolgan bo‘laklar yo‘qoladi.
4. **`stop_reason` ni tekshirmaslik.**
5. **Javobni boshlab berish** (prefill) — `400`.
6. **Oqimsiz so‘rovda juda katta `max_tokens`.**
7. **Ustiga o‘z cheksiz qayta urinishini qo‘shish.**
8. **`400` ni qayta yuborish** — matnini o‘qing.
9. **Oqim o‘rtasidagi xatoni ushlamaslik** va odam ketganda to‘xtatmaslik.
10. **Token soni va so‘rov raqamini yozmaslik.**

## Xavfsizlik

- Kalit faqat server sozlamasida. Sinov va haqiqiy sayt uchun **alohida** kalit va har birida pul chegarasi.
- `metadata.user_id` ga email yoki telefon yozmang.
- Odam yozgan matnda shaxsiy ma’lumot bo‘lishi mumkin: jurnalda qancha saqlanishini belgilang (3-tom 12-bob).
- AI manzillariga ham **kirish va har odamga chegara** kerak, aks holda begonalar sizning hisobingizdan foydalanadi.
- Javobni sahifaga chiqarishdan oldin tozalang (11-bob).

::: new Claude API 2026
- **`2026-10-21` versiyasi** (SDK 1.0): `temperature`, `top_p`, `top_k` yo‘q.
- **Suhbat o‘rtasida** `role: 'system'` xabari.
- **`stop_details`** — rad etish sababi.
- **Tez rejim** (`speed: 'fast'`) — Opus 5.5 va Fable 5.2.
- **Kutubxona** kuzatuvni (OpenTelemetry) o‘zi qo‘shadi, `ANTHROPIC_LOG` bilan batafsil jurnal.
:::

## Mashqlar

Sandbox’da `import Anthropic from '@anthropic-ai/sdk'` — **o‘quv Claude API**. So‘rovlar API kabi tekshiriladi (noto‘g‘ri tuzilma → `BadRequestError`), javobni mashq sozlamasi beradi: `llm.respond(...)`, `llm.queue(...)`, xatolar — `llm.fail(529, { times: 3 })`. `llm.requests` — yuborilgan so‘rovlar, `llm.calls` — HTTP urinishlar soni. Claude 5 modellarida javob `thinking` bloki bilan boshlanadi — xuddi haqiqiy API’dagidek.

:::: ex oson | Matnni to‘g‘ri olish
`ask(question)`: `claude-opus-5-6`, `max_tokens: 1024`, bitta `user` xabari. Javobdagi **barcha** `text` bloklarini birlashtirib qaytaring.
::: ans
```js
const client = new Anthropic()
async function ask(question) {
  const msg = await client.messages.create({
    model: 'claude-opus-5-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: question }],
  })
  return msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
}
```
`content[0]` — bu yerda `thinking` bloki (matni bo‘sh). Asboblar bilan ishlaganda matn bir nechta blokda kelishi mumkin.
:::
::::

:::: ex o‘rta | Suhbat sinfi
`new Chat(system)` va `await chat.send(text)` → javob matni. Tarix `chat.messages` da: har `send` — `user` xabari, so‘rov (`claude-sonnet-5-6`, `max_tokens: 1024`, `system`), keyin assistant javobi **bloklari bilan**.
::: ans
```js
class Chat {
  constructor(system) {
    this.system = system
    this.messages = []
  }
  async send(text) {
    this.messages.push({ role: 'user', content: text })
    const msg = await client.messages.create({
      model: 'claude-sonnet-5-6', max_tokens: 1024, system: this.system, messages: this.messages,
    })
    this.messages.push({ role: 'assistant', content: msg.content })
    return msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
  }
}
```
So‘rov xato bilan tugasa, oxirgi `user` xabari tarixda qolib ketadi — keyingi `send` ikki ketma-ket `user` yuboradi (API ularni birlashtiradi, lekin ma’no buziladi). Ishonchliroq: xabarni muvaffaqiyatdan keyin qo‘shish yoki xatoda olib tashlash.
:::
::::

:::: ex o‘rta | stop_reason bilan ishlash
Model har doim ham to‘liq javob bermaydi. Nega to‘xtagani `stop_reason` da yoziladi. Matnni qisqartiradigan `summarize(text)` ni yozing, natija — `{ status, text, category? }`:

- `end_turn` — to‘liq tugatdi: `'ok'`;
- `max_tokens` — joy yetmay, yarmida uzildi: `'truncated'`, matni bilan;
- `refusal` — javob berishdan bosh tortdi: `'refused'` va `category` (`stop_details` dan);
- boshqasi — `'error'`.

Model: `claude-haiku-5-5`, `max_tokens: 400`, prompt: `Qisqacha mazmunini yoz:\n\n` + matn.
::: ans
```js
async function summarize(text) {
  const msg = await client.messages.create({
    model: 'claude-haiku-5-5', max_tokens: 400,
    messages: [{ role: 'user', content: 'Qisqacha mazmunini yoz:\n\n' + text }],
  })
  const out = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
  switch (msg.stop_reason) {
    case 'end_turn': return { status: 'ok', text: out }
    case 'max_tokens': return { status: 'truncated', text: out }
    case 'refusal': return { status: 'refused', text: out, category: msg.stop_details?.category ?? null }
    default: return { status: 'error', text: out }
  }
}
```
:::
::::

:::: ex o‘rta | Oqim
`streamAnswer(question, onText)`: `client.messages.stream` (`claude-sonnet-5-6`, `max_tokens: 1024`); har matn bo‘lagi kelganda `onText(delta)` chaqirilsin. Natija: `{ text, outputTokens }` — yakuniy xabardan.
::: ans
```js
async function streamAnswer(question, onText) {
  const stream = client.messages.stream({
    model: 'claude-sonnet-5-6', max_tokens: 1024,
    messages: [{ role: 'user', content: question }],
  })
  stream.on('text', delta => onText(delta))
  const final = await stream.finalMessage()
  const text = final.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return { text, outputTokens: final.usage.output_tokens }
}
```
:::
::::

:::: ex qiyin | Zaxira model
`askWithFallback(question)`: avval `claude-sonnet-5-6` (SDK’ning standart qayta urinishlari bilan). Natija `OverloadedError` bo‘lsa — **bir marta** `claude-haiku-5-5` bilan. Boshqa xatolar (400, 429, …) — o‘zgarishsiz qayta tashlansin. Natija: `{ model, text }` (`model` — javob bergan model).
::: ans
```js
async function askWithFallback(question) {
  const params = { max_tokens: 1024, messages: [{ role: 'user', content: question }] }
  let msg
  try {
    msg = await client.messages.create({ ...params, model: 'claude-sonnet-5-6' })
  } catch (e) {
    if (!(e instanceof Anthropic.OverloadedError)) throw e
    msg = await client.messages.create({ ...params, model: 'claude-haiku-5-5' })
  }
  return { model: msg.model, text: msg.content.filter(b => b.type === 'text').map(b => b.text).join('') }
}
```
Sonnet’ga jami 3 urinish (1 + 2 qayta), keyin Haiku’ga yana 3 tagacha. 429 uchun fallback qilinmaydi: limit tashkilot bo‘yicha, boshqa modelga o‘tish ko‘pincha yordam bermaydi va limit muammosini yashiradi.
:::
::::

:::: ex o‘rta | Xatoni HTTP javobga aylantirish
AI xatosini foydalanuvchiga tushunarli javobga aylantiradigan `toHttp(err)` ni yozing. Natija: `{ status, message, retryAfter? }`.

- `RateLimitError` (juda ko‘p so‘rov) — 503 va `retryAfter`: `retry-after` sarlavhasidagi soniya, son ko‘rinishida;
- `OverloadedError` (AI band) — 503;
- `APIConnectionTimeoutError` (javob kelmadi) — 504;
- `BadRequestError` — 500, `'AI so‘rovi noto‘g‘ri tuzilgan'`: bu bizning xatomiz;
- `AuthenticationError` — 500;
- qolgan hammasi — 502.

`message` — o‘zbekcha, ichki tafsilotlarsiz.
::: ans
```js
function toHttp(err) {
  if (err instanceof Anthropic.RateLimitError) {
    const ra = Number(err.headers?.get('retry-after'))
    return { status: 503, message: 'AI hozir band, birozdan keyin urinib ko‘ring', ...(ra ? { retryAfter: ra } : {}) }
  }
  if (err instanceof Anthropic.OverloadedError) return { status: 503, message: 'AI hozir band, birozdan keyin urinib ko‘ring' }
  if (err instanceof Anthropic.APIConnectionTimeoutError) return { status: 504, message: 'AI javobi kechikdi' }
  if (err instanceof Anthropic.BadRequestError) return { status: 500, message: 'AI so‘rovi noto‘g‘ri tuzilgan' }
  if (err instanceof Anthropic.AuthenticationError) return { status: 500, message: 'AI xizmati sozlanmagan' }
  return { status: 502, message: 'AI xizmatida xato' }
}
```
Tartib muhim: `APIConnectionTimeoutError` — `APIConnectionError` ning ichki sinfi; `OverloadedError` — `InternalServerError` niki. Umumiyroq sinfni oldin tekshirsangiz, xususiysi hech qachon ishlamaydi.
:::
::::

:::: ex o‘rta | Nima loglanadi
TaskFlow’da AI chaqiruvlari uchun log va `ai_usage` jadvali loyihasini tuzing: qaysi ustunlar, qaysi indekslar, nima **loglanmaydi** va nega. Bu jadval asosida qanday uchta hisobot qurasiz?
::: ans
Ustunlar: `id`, `created_at`, `user_id`, `org_id`, `feature` (`ticket_triage`, `assistant_chat`, …), `model`, `prompt_version`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_write_tokens`, `thinking_tokens`, `cost_usd` (yozish paytidagi narx bilan — narx keyin o‘zgarishi mumkin), `stop_reason`, `latency_ms`, `request_id`, `error_type`. Indekslar: `(org_id, created_at)`, `(feature, created_at)`, `(user_id, created_at)`. **Loglanmaydi** (yoki alohida, qisqa muddatli, cheklangan kirishli joyda): to‘liq prompt va javob matni — shaxsiy ma’lumot, hajm katta; kalitlar. Hisobotlar: 1) kunlik xarajat funksiya va model bo‘yicha; 2) foydalanuvchi/tashkilot bo‘yicha sarf va limitga yaqinlashganlar; 3) sifat signallari — `max_tokens`/`refusal` ulushi, xatolar va p95 kechikish funksiya bo‘yicha.
:::
::::

::: q
1. Nima uchun Claude API’ga brauzerdan to‘g‘ridan-to‘g‘ri murojaat qilinmaydi?
   = API kalit — hisobingizdan pul sarflash huquqi: brauzerga tushgan kalitni har kim DevTools’da ko‘radi va o‘zi ishlatadi. Backend orqali esa kalit yashirin, foydalanuvchi limiti, xarajat hisobi, log, kirish tekshiruvi va kesh bir joyda bo‘ladi. [So‘rov yo‘lini ko‘ring](#lab-claude-oqim)
2. `messages` qanday tuziladi; prefill nima va nega endi ishlamaydi?
   = Navbatma-navbat `user` va `assistant` xabarlari, oxirgisi — `user`; `content` satr yoki bloklar ro‘yxati. **Prefill** — `messages` ni yarim yozilgan `assistant` xabari bilan tugatib, modelni shu joydan davom ettirish usuli edi (`{` bilan JSON majburlash). Joriy modellar buni `400` bilan rad etadi; o‘rniga structured output va system prompt.
3. Javob bloklarini nega turi bo‘yicha o‘qish kerak?
   = `content` — ro‘yxat, unda birinchi bo‘lib `thinking` bloki kelishi mumkin, asboblar bilan esa `text` va `tool_use` aralash. `content[0].text` shuning uchun `undefined` beradi yoki izohni javob deb oladi. Kerakli turini tanlang: `content.filter(b => b.type === 'text')`; matn bloki umuman bo‘lmasligi ham mumkin.
4. Har `stop_reason` qiymatida ilova nima qilishi kerak?
   = - `end_turn` — tayyor javob.
   - `max_tokens` — uzilgan: to‘liq deb ko‘rsatmang, JSON’ni parse qilmang.
   - `tool_use` — asbobni bajarib, `tool_result` yuboring.
   - `pause_turn` — javobni o‘zgartirmasdan qayta yuborib davom ettiring.
   - `refusal` — `stop_details` ni loglang, muloyim xabar; shu so‘rovni takrorlash foydasiz.
   - `model_context_window_exceeded` — tarixni qisqartiring.
   - `schema_enforcement_failed` (5.6 modellari) — natija sxemaga mos kelmadi, qayta so‘rang.
5. Suhbat tarixiga assistant javobi qanday qo‘shiladi?
   = Hamma bloklari bilan, **o‘zgarishsiz**: `history.push({ role: 'assistant', content: msg.content })`. Faqat matnini olsangiz, `thinking` va `tool_use` bloklari yo‘qoladi: asboblar bilan keyingi so‘rov `400` beradi, model esa o‘z fikrlash zanjirini unutadi. Tarix faqat oxiriga qo‘shib boriladi, eskisi tahrirlanmaydi.
6. Oqim qachon kerak va oqim o‘rtasidagi xato qanday ushlanadi?
   = Javob uzun yoki foydalanuvchi kutayotgan bo‘lsa — matn bir soniyada paydo bo‘ladi; katta `max_tokens` da esa sinxron so‘rov umuman timeout’ga uchraydi. Oqim boshlangach HTTP status `200` bo‘lib bo‘lgan, xato **hodisa** bo‘lib keladi va SDK uni qayta urinmaydi. `for await` ni `try/catch` ga oling va UI’ga alohida `error` hodisasini yuboring — aks holda “yozilmoqda…” abadiy qoladi.
7. SDK qaysi xatolarni o‘zi qayta urinadi va qanday kutadi?
   = 408, 409, 429, 5xx va ulanish xatolari — standart 2 marta. Kutish: `retry-after` sarlavhasi bo‘lsa — shuncha; bo‘lmasa 0,5 s → 1 s → 2 s … va tasodifiy qo‘shimcha. 400, 401, 404 — qayta urinilmaydi, chunki natija o‘zgarmaydi. SDK ustiga yana o‘z tsiklingizni qo‘ymang: urinishlar ko‘payib ketadi.
8. Rate limit qaysi o‘lchovlarda; prompt kesh limitga qanday ta’sir qiladi?
   = Model sinfi bo‘yicha uchta: daqiqasiga **so‘rovlar** (RPM), **kirish** (ITPM) va **chiqish** (OTPM) tokenlari; token bucket bilan uzluksiz to‘ladi, shuning uchun qisqa portlash ham `429` berishi mumkin. Keshdan o‘qilgan tokenlar ITPM’ga **kirmaydi** — prompt kesh faqat pulni emas, o‘tkazuvchanlikni ham oshiradi.
:::

::: src
- [Claude API: Messages](https://platform.claude.com/docs/en/api/messages)
- [Claude API: Errors](https://platform.claude.com/docs/en/api/errors)
- [Claude API: Rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- [Claude Platform: Streaming](https://platform.claude.com/docs/en/build-with-claude/streaming)
- [Claude API: Versions](https://platform.claude.com/docs/en/api/versioning)
- [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript)
:::
