---
num: 12
title: Production: oqimli UI, prompt kesh, xarajat, ishonchlilik va kuzatuv
short: Production
en: Shipping AI features — streaming, caching, cost, reliability, observability
zone: navy
zonename: Muhandislik
roadmap: 25-hafta · capstone
time: 10–12 soat
versions: SSE · prompt caching · Message Batches · OpenTelemetry · BullMQ
lead: Sinov dasturida AI — bitta so‘rov. Haqiqiy saytda esa savollar ko‘payadi: javob yozilayotgan paytida ko‘rinsinmi? Odam to‘xtatsa-chi? Bir xil matnga har safar to‘lash shartmi? Claude band bo‘lsa nima bo‘ladi? Hisob kutilmaganda oshib ketsa-chi? Bobda shularning hammasi hal qilinadi va TaskFlow’ning `AiService` i tugallanadi. Asosiy qoida: AI o‘chib qolsa ham sayt ishlayveradi.
---

::: oddiy telefon / Ko‘p odam / savol beradi | xotira / Kesh / takrorni tejaydi | ai / Model / javob beradi | darvoza / Chegara / hisob oshmaydi
Uyda bitta choy damlash oson. To‘yda mingta odamga choy — boshqa ish: navbat, zaxira samovar, kim nechta ichgani. AI’ni ham haqiqiy saytga chiqarganda shunday savollar paydo bo‘ladi: tezlik, narx va ishlamay qolsa nima qilish.
- Javobni tez va arzon qilasiz
- AI ishlamaganda ham sayt ishlaydigan qilasiz
- Sarfni kuzatib, cheklaysiz
:::

## Arxitektura

::: sim ai-qatlam | Oddiy so‘rov, Claude band bo‘lgan payt va tugagan pul: so‘rov qaysi qavatgacha boradi?
:::

Ish turiga qarab to‘rt xil yo‘l bor:

| Ish | Qanday | TaskFlow’da |
|---|---|---|
| **Qisqa** | Oddiy so‘rov, 10–30 soniyagacha kutish | Xat turi, matndan vazifa |
| **Uzun, odam kutib turibdi** | Oqim: yozilayotgan paytida ko‘rsatish | Yordamchi chat |
| **Fonda** | Navbatdagi vazifa (BullMQ) | Haftalik hisobot, agent |
| **Ko‘p va shoshilinch emas** | Batches API: yarim narx, 24 soatgacha | Eski xatlarni qayta saralash |

## Oqimli UI: SSE

**Nega kerak.** Odam birinchi so‘zlarni 1–2 soniyada ko‘radi va xohlagan payti to‘xtata oladi.

::: api res.write(`event: …\ndata: …\n\n`) — Server-Sent Events ¦ Express / NestJS
**SSE** — server javobni birdan emas, bo‘lak-bo‘lak yuborib turadigan oddiy usul. Ulanish ochiq turadi. Har bo‘lak `event:` (nomi) va `data:` (ma’lumoti) qatorlaridan iborat, oxirida bo‘sh qator.

```ts
app.post('/api/ai/chat', auth, async (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' })
  res.flushHeaders()
  const send = (event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)

  const stream = client.messages.stream({ model: 'claude-sonnet-5-6', max_tokens: 4096, system, messages: req.body.messages })
  res.on('close', () => { if (!res.writableEnded) stream.abort() })  // foydalanuvchi ketdi — qolgan tokenlar uchun to‘lamaymiz
  const ping = setInterval(() => res.write(': ping\n\n'), 15_000)  // proksi ulanishni uzmasin

  stream.on('text', delta => send('delta', { text: delta }))
  try {
    const final = await stream.finalMessage()
    send('done', { stop_reason: final.stop_reason, output_tokens: final.usage.output_tokens })
  } catch (e) {
    send('error', { message: 'Javob uzildi, qayta urinib ko‘ring' })
  } finally {
    clearInterval(ping)
    res.end()
  }
})
```

::: izoh
`'Content-Type': 'text/event-stream'` :: “Javob bo‘lak-bo‘lak keladi.”
`'X-Accel-Buffering': 'no'` :: nginx to‘plab turmasin, darhol uzatsin.
`if (!res.writableEnded) stream.abort()` :: Odam ketdi — Claude yozishni to‘xtatadi, pul tejaladi.
`res.write(': ping\n\n'), 15_000` :: Har 15 soniyada bo‘sh belgi, orada kimdir ulanishni uzib qo‘ymasin.
`stream.on('text', delta => send('delta', { text: delta }))` :: Har yangi bo‘lak brauzerga ketadi.
`send('error', { message: …` :: Xato bo‘lsa, ekran “yozilmoqda…”da qotib qolmaydi.
:::

**Kerak emas:** javob 1–2 soniyada tayyor bo‘ladigan qisqa ishlarda.

**Tipik xatolar:**
- nginx ortida hammasi birdan keladi: `proxy_buffering off` va uzunroq `proxy_read_timeout` kerak (3-tom 10-bob);
- `error` xabari yuborilmaydi va ekran qotib qoladi;
- odam ketganini `req.on('close')` bilan kutish. U so‘rov **o‘qib bo‘lingach** ishlaydi, ulanish uzilganda emas. To‘g‘risi — yuqoridagidek `res.on('close')`.
:::

**Brauzer tomoni.** Tayyor `EventSource` `POST` yubora olmaydi va token qo‘sha olmaydi, shuning uchun `fetch` ishlatiladi:

```ts
// composables/useAiStream.ts
export function useAiStream() {
  const text = ref(''), status = ref<'idle' | 'streaming' | 'done' | 'error'>('idle')
  let ac: AbortController | null = null

  async function start(messages: ChatMessage[]) {
    ac = new AbortController(); text.value = ''; status.value = 'streaming'
    const res = await fetch('/api/ai/chat', { method: 'POST', body: JSON.stringify({ messages }), signal: ac.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token.value}` } })
    const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
    const parser = createSseParser(ev => {
      if (ev.event === 'delta') text.value += JSON.parse(ev.data).text
      if (ev.event === 'done') status.value = 'done'
      if (ev.event === 'error') status.value = 'error'
    })
    for (;;) { const { value, done } = await reader.read(); if (done) break; parser.push(value) }
  }
  const stop = () => ac?.abort()
  return { text, status, start, stop }
}
```

::: izoh
`status = ref<'idle' | 'streaming' | 'done' | 'error'>('idle')` :: Ekran holati: kutmoqda, yozilmoqda, tugadi, xato.
`res.body!.pipeThrough(new TextDecoderStream()).getReader()` :: Javobni bo‘lak-bo‘lak matn qilib o‘qiydi.
`if (ev.event === 'delta') text.value += …` :: Yangi bo‘lak matnga qo‘shiladi, ekran o‘zi yangilanadi.
`const stop = () => ac?.abort()` :: “To‘xtatish” tugmasi.
:::

Bo‘laklar notekis keladi: bitta o‘qishda yarimta yoki uchta xabar bo‘lishi mumkin. Shuning uchun o‘quvchi ularni yig‘ib, bo‘sh qatordan ajratadi (2-mashq). Har bo‘lakda matnni qayta bezash qimmat, `requestAnimationFrame` bilan kamaytiring va har safar tozalang (11-bob).

## Prompt kesh strategiyasi

**Bu nima.** Har so‘rovda bir xil katta matn yuboriladi: ko‘rsatma, funksiyalar, hujjat. **Kesh** uni eslab qoladi va keyingi safar arzon o‘qiydi: oddiy narxning **10 foizi** (Opus 5.6 va Sonnet 5.6 da **5 foizi**, Fable 5.2 da 2,5). Birinchi yozish biroz qimmat: 1,25 baravar (5 daqiqaga) yoki 2 baravar (1 soatga).

::: api cache_control: { type: 'ephemeral', ttl?: '5m' | '1h' } ¦ Messages API
“Shu yergacha eslab qol” degan belgi. So‘rovning o‘ziga qo‘ysangiz, API joyini o‘zi tanlaydi. Ko‘pi bilan **4** ta belgi. Tartibi: funksiyalar → ko‘rsatma → suhbat. Belgigacha hamma narsa **harfma-harf bir xil** bo‘lsagina keshdan o‘qiladi.

```ts
const msg = await client.messages.create({
  model: 'claude-sonnet-5-6', max_tokens: 1024,
  tools,                                                    // o‘zgarmas
  system: [{ type: 'text', text: HELP_CENTER_RULES_AND_DOCS, cache_control: { type: 'ephemeral', ttl: '1h' } }],
  cache_control: { type: 'ephemeral' },                     // suhbat tarixi ham — avtomatik
  messages,
})
// usage: { cache_creation_input_tokens: 0, cache_read_input_tokens: 41_230, input_tokens: 85, … }
```

::: izoh
`cache_control: { type: 'ephemeral', ttl: '1h' }` :: Ko‘rsatma va hujjatlar 1 soat eslab qolinadi.
`cache_control: { type: 'ephemeral' },` :: Suhbat ham keshlanadi, joyini API tanlaydi.
`cache_read_input_tokens: 41_230` :: Shuncha token arzon narxda o‘qildi.
`input_tokens: 85` :: Faqat shunchasiga to‘liq narx.
:::

**Qachon:** o‘zgarmas qism 512 tokendan uzun va tez-tez takrorlansa — chat, agent, bitta hujjat bo‘yicha savollar.

**Tipik xato:** ko‘rsatmaga soat yoki odamning ismini yozish. Har safar boshqa bo‘ladi va kesh **hech qachon** ishlamaydi, xato ham chiqmaydi. O‘zgaradigan narsa eng oxirgi xabarda tursin.
:::

Keshni yana nima buzadi: funksiyalar ro‘yxati o‘zgarsa — **hammasini**; o‘ylash sozlamasi, javob shakli yoki `tool_choice` o‘zgarsa — suhbat qismini. Suhbat davomida ularni o‘zgartirmang.

**Ishlayotganini tekshirish:** keshdan o‘qilgan tokenlar ulushini kuzating. Past bo‘lsa, boshida nimadir o‘zgarib turibdi.

::: sim prompt-kesh | Ikkinchi so‘rovda nima o‘zgardi? Qaysi bo‘laklar keshdan o‘qiladi va qancha turadi?
:::

## Xarajatni boshqarish

AI’ning haqi har so‘rovda yechiladi: odam ko‘paysa, hisob ham ko‘payadi. Yaxshi xabar — ko‘p loyihada xarajatning yarmidan ko‘pini sifatni tushirmay tejasa bo‘ladi.

| Usul | Qancha tejaydi | Izoh |
|---|---|---|
| **Mos model** | 20–80 baravar | Oddiy ishga Haiku 5.5 |
| **Kam o‘ylash** (`effort: 'low'`) | O‘ylash tokenlari | Oddiy ishda |
| **Prompt kesh** | O‘zgarmas qism 10–20 baravar arzon | Yuqorida |
| **Batches API** | 50 foiz | Shoshilinch bo‘lmasa |
| **Qisqa javob** | Yozish o‘qishdan 5 baravar qimmat | “3 gapgacha”, aniq shakl |
| **Keraksizini yubormaslik** | Yuboriladigan tokenlar | Kamroq hujjat, qisqa suhbat |
| **Tayyor javob** | To‘liq | Aynan bir xil savolga saqlangan javob. **O‘xshash** savolga berishda ehtiyot bo‘ling |
| **Haiku 5.5 chegarasi** | 5 baravar | So‘rovni 100 ming tokendan kichik tuting |

**Bosqichma-bosqich (cascade):** avval arzon model javob beradi, ishonchi komil bo‘lmasa — kuchlisi. Savollarning 80 foizi arzonida hal bo‘lsa, o‘rtacha narx keskin tushadi (4-mashq).

**Nazorat:** har imkoniyat va tashkilot uchun kunlik xarajat, Console’da chegara, “kechagidan 3 barobar ko‘p” degan ogohlantirish.

## Kechikish

**Kechikish** — savoldan javobgacha o‘tgan vaqt. Model oddiy serverdan o‘nlab marta sekin, buni yo‘qotib bo‘lmaydi, lekin odamga sezdirmasa bo‘ladi.

- Ikki xil vaqt o‘lchanadi: **birinchi so‘zgacha** (TTFT) va **to‘liq javobgacha**. Chatda birinchisi muhimroq.
- **Oqim** — eng oson tezlashtirish.
- **Kichikroq model, kamroq o‘ylash, kesh** — tezroq.
- **Tez rejim** (`speed: 'fast'`) — Opus 5.5 va Fable 5.2 da 2,5 baravargacha tez, ikki baravar qimmat.
- **Oldindan tayyorlash:** haftalik xulosa odam ochganda emas, tunda yoziladi.

## Ishonchlilik

AI xizmati tashqarida: u band bo‘ladi, sekinlashadi, ba’zan o‘chadi. Sayt esa shu paytda ham ishlashi kerak.

| Chora | Qanday |
|---|---|
| **Qayta urinish** | Kutubxona vaqtinchalik xatolarda o‘zi qiladi (2-bob) |
| **Kutish chegarasi** | Chatda 30–60 soniya |
| **Zaxira model** | Band bo‘lsa, Sonnet → Haiku |
| **Saqlagich (circuit breaker)** | Ketma-ket xato ko‘paysa, bir muddat umuman so‘ramaslik (6-mashq) |
| **Navbat** | Birdan ko‘paygan ishni tekis taqsimlash |
| **Takrorga chidamlilik** | Qayta urinishda ikki marta bajarilmasin (8-bob) |
| **O‘chirgich (kill switch)** | AI’ni bir zumda o‘chirish; sayt AI’siz ham ishlaydi |

**Bir nechta server bo‘lsa,** hammasi bitta chegarani birga sarflaydi. Hisobni Redis’da yuriting (3-tom 7-bob) va odam kutayotgan so‘rovga fon ishidan **oldin** yo‘l bering.

## Kuzatuv

Oddiy serverda “ishlayaptimi?” deb so‘raysiz. AI’da yana ikki savol qo‘shiladi: “qancha turyapti?” va “yaxshi javob beryaptimi?”.

| Nima o‘lchanadi | Nima uchun |
|---|---|
| So‘rovlar va xatolar | Hammasi joyidami; `429` va `529` ko‘paymadimi |
| Tokenlar: yuborilgan, yozilgan, keshdan, o‘ylash | Xarajat va kesh ishlayotgani |
| Narx: imkoniyat, model, tashkilot bo‘yicha | Pul qayerga ketyapti |
| Birinchi so‘zgacha va to‘liq vaqt | Odamga qulayligi |
| Nega to‘xtagani | Uzilgan va rad etilganlar ko‘paysa — yomon belgi |
| 👍/👎 | Odamlar fikri |

**Yo‘lini kuzatish:** kutubxona OpenTelemetry bilan ishlaydi, Claude so‘rovi ham umumiy zanjirda ko‘rinadi (3-tom 12-bob). **Jurnalga:** so‘rov raqami, ko‘rsatma versiyasi, imkoniyat nomi, xato turi. So‘rov va javob matni alohida, qisqa muddat saqlanadi yoki umuman saqlanmaydi.

**Ogohlantirish kelsin:** xarajat keskin oshsa, xato ko‘paysa, javob sekinlashsa, keshdan o‘qish birdan kamaysa (kimdir ko‘rsatmaga o‘zgaruvchan narsa qo‘shgan).

## Versiyalash, reliz va testlar

Ko‘rsatmadagi bitta so‘z ham kod kabi natijani o‘zgartiradi. Shuning uchun u ham versiyalanadi, sinaladi va asta-sekin chiqariladi.

- **Model nomi va ko‘rsatma versiyasi sozlamada** turadi. O‘zgarish sinovdan o‘tadi (10-bob), keyin 5 → 50 → 100 foiz odamga beriladi.
- **Modellar ham eskiradi:** har birining tugash sanasi bor (Opus 5.6 — kamida 2027-yil 21-dekabrgacha). Oldindan yangisiga o‘tishni sinang.
- **Oddiy testlar** haqiqiy model bilan emas, uning nusxasi bilan yoziladi: tez va bepul.
- **Sifat** — eval bilan; **yuklama sinovi** — yozib olingan javoblar bilan, haqiqiy API’ni bombardimon qilmang.

## Provayderdan mustaqillik

Modellarning imkoniyatlari har xil, shuning uchun to‘liq mustaqil bo‘lish qimmat. O‘rtacha yo‘l: dasturning qolgan qismi faqat `AiService` ni biladi (`classifyTicket`, `draftTask`, `answerHelp`), Claude’ga oid kod bitta joyda turadi. Almashtirish kerak bo‘lsa, faqat shu joy o‘zgaradi.

::: rare
- **Priority Tier** (`service_tier`) — oldindan kelishilgan, kafolatlangan joy.
- **`inference_geo`** — ma’lumot qaysi hududda qayta ishlansin.
- **Batches** — natijalar `custom_id` bilan; 300 ming tokenlik javob (beta).
- **Files API** — bitta faylni ko‘p so‘rovda ishlatish.
- **OpenTelemetry GenAI nomlari** — har kompaniya modelida bir xil o‘lchovlar.
- **`cache_miss_reason`** — kesh nega ishlamaganini API aytadi.
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **WebSocket** | Ikki tomon ham doim yozib tursa; oddiy oqimga SSE yetadi |
| **AI gateway** (LiteLLM, Portkey, Cloudflare AI Gateway) | Ko‘p dastur, ko‘p model: kalit, chegara va jurnal bitta joyda |
| **Bulut orqali** (Bedrock, Google Cloud, Foundry) | Kompaniya shu bulutda ishlasa |

## Tipik xatolar

1. **Oqimsiz chat** — odam 20 soniya bo‘sh ekranga qaraydi.
2. **Odam ketsa ham model yozaveradi.**
3. **nginx oqimni to‘plab qo‘yadi.**
4. **Ko‘rsatmada soat yoki ism** — kesh ishlamaydi.
5. **Hamma ish eng qimmat modelda.**
6. **Qaysi imkoniyat qancha turishi noma’lum.**
7. **Zaxira va o‘chirgich yo‘q** — Claude band bo‘lsa, butun sayt to‘xtaydi.
8. **Fon ishi odamlarning so‘roviga xalaqit beradi.**
9. **Model nomi kod ichida.**
10. **Testlar haqiqiy modelga so‘rov yuboradi.**

## Xavfsizlik

- **Oqim manzilida ham kirish va chegara** bo‘lsin.
- **Oqim bilan kelgan matn ham tozalanadi** (11-bob).
- **Saqlangan javoblar** tashkilot bo‘yicha ajratiladi (3-tom 7-bob).
- **Jurnaldagi matnlarda shaxsiy ma’lumot bor:** muddati va kim ko‘rishi belgilangan bo‘lsin.
- **Har muhitga alohida kalit** va pul chegarasi.

::: new Production 2026
- **Keshdan o‘qish arzonlashdi:** Opus va Sonnet’da 5 foiz (oldin 10), Fable 5.2 da 2,5; kamida 512 token.
- **Avtomatik kesh:** so‘rovga bitta `cache_control` yetadi.
- **Tez rejim** — Opus 5.5 ($8 / $40) va Fable 5.2.
- **Kutubxonada kuzatuv** (OpenTelemetry) tayyor; uzun suhbatni xulosalash (beta).
- **Yuklamani keskin oshirsangiz** — `429` (`ramp_limit_exceeded`): sekin boshlang.
:::

## Mashqlar

Sandbox’da Express va supertest (2-tom), o‘quv Claude API. Backend o‘quv nusxasi `res.write` bilan oqimni qo‘llaydi — supertest javobni to‘liq matn sifatida oladi.

:::: ex o‘rta | SSE endpoint
AI javobini yozilgan sari brauzerga yuboradigan `POST /api/ai/chat` ni yozing (`app` tayyor).

- Sarlavhalar: `Content-Type: text/event-stream`, `Cache-Control: no-cache`.
- `client.messages.stream`: `claude-sonnet-5-6`, `max_tokens: 1024`, `messages: req.body.messages`.
- Har matn bo‘lagi — `event: delta` va `data: {"text": …}`.
- Oxirida `event: done`, `data: {"stop_reason", "output_tokens"}`.
- Xato bo‘lsa — `event: error`, `data: {"message": "Javob uzildi"}`.
- Har holda `res.end()`. Foydalanuvchi sahifani yopsa, `res.on('close')` da `stream.abort()`: bekorga pul ketmasin.
::: ans
```js
app.post('/api/ai/chat', async (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
  res.flushHeaders()
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  const stream = client.messages.stream({ model: 'claude-sonnet-5-6', max_tokens: 1024, messages: req.body.messages })
  res.on('close', () => { if (!res.writableEnded) stream.abort() })
  stream.on('text', text => send('delta', { text }))
  try {
    const final = await stream.finalMessage()
    send('done', { stop_reason: final.stop_reason, output_tokens: final.usage.output_tokens })
  } catch {
    send('error', { message: 'Javob uzildi' })
  } finally {
    res.end()
  }
})
```
:::
::::

:::: ex o‘rta | SSE parser
Server yuborgan SSE oqimini o‘qiydigan `createSseParser(onEvent)` → `{ push(chunk) }` ni yozing. Matn istalgan joyidan bo‘linib kelishi mumkin.

- Har hodisa bo‘sh qator bilan tugaydi, shunda `onEvent({ event, data })` chaqiriladi.
- `event:` qatori — nomi, yo‘q bo‘lsa `'message'`.
- `data:` qatorlari bir nechta bo‘lsa, `\n` bilan qo‘shiladi. `data:` dan keyingi bitta bo‘shliq olib tashlanadi.
- `:` bilan boshlangan qator — izoh, o‘tkazib yuboriladi.
- `\r\n` ham qator oxiri hisoblanadi.
::: ans
```js
function createSseParser(onEvent) {
  let buf = ''
  function dispatch(block) {
    let event = 'message'; const data = []
    for (const line of block.split('\n')) {
      if (!line || line.startsWith(':')) continue
      const i = line.indexOf(':')
      const field = i < 0 ? line : line.slice(0, i)
      let value = i < 0 ? '' : line.slice(i + 1)
      if (value.startsWith(' ')) value = value.slice(1)
      if (field === 'event') event = value
      else if (field === 'data') data.push(value)
    }
    if (data.length) onEvent({ event, data: data.join('\n') })
  }
  return {
    push(chunk) {
      buf += chunk.replace(/\r\n?/g, '\n')
      let k
      while ((k = buf.indexOf('\n\n')) >= 0) {
        dispatch(buf.slice(0, k))
        buf = buf.slice(k + 2)
      }
    },
  }
}
```
`\r\n` ni almashtirish bo‘lak chegarasida `\r` va `\n` ajralib qolsa xato beradi; to‘liq ishonchli parser `\r` ni keyingi bo‘lakkacha ushlab turadi (SSE spetsifikatsiyasidagi kabi).
:::
::::

:::: ex o‘rta | Keshga mos prompt
Starter’dagi `ask(question)` hech qachon keshdan o‘qimaydi. Tuzating: `SYSTEM` (uzun, o‘zgarmas) — yagona `system` bloki, `cache_control: { type: 'ephemeral' }` bilan; joriy vaqt (`nowIso()`) — `user` xabari boshida (`<now>…</now>\n`). `hitRate(usages)` — `Σ cache_read / Σ (cache_read + cache_creation + input)`.
::: ans
```js
async function ask(question) {
  const msg = await client.messages.create({
    model: 'claude-sonnet-5-6', max_tokens: 500,
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: `<now>${nowIso()}</now>\n${question}` }],
  })
  return msg.usage
}
function hitRate(usages) {
  let read = 0, all = 0
  for (const u of usages) {
    const r = u.cache_read_input_tokens ?? 0, w = u.cache_creation_input_tokens ?? 0
    read += r; all += r + w + u.input_tokens
  }
  return all ? read / all : 0
}
```
Birinchi so‘rov keshga **yozadi** (1,25× narx), keyingilari 5 daqiqa ichida o‘qiydi. Vaqt `user` xabarida — u baribir har so‘rovda o‘zgaradigan qism.
:::
::::

:::: ex qiyin | Model kaskadi
Avval arzon model javob bersin, ishonchi komil bo‘lmasa, kuchlisi. `answer(question)` ni yozing.

1. `claude-haiku-5-5`: `messages.parse`, `zodOutputFormat(Draft)` (`{ answer, confident }`), `effort: 'low'`, `max_tokens: 800`. `confident: true` bo‘lsa — `{ model: 'claude-haiku-5-5', text: answer }`.
2. Aks holda yoki xato chiqsa — `claude-sonnet-5-6` (`create`, `max_tokens: 1500`, o‘sha savol): `{ model: 'claude-sonnet-5-6', text }`.
::: ans
```js
async function answer(question) {
  try {
    const r = await client.messages.parse({
      model: 'claude-haiku-5-5', max_tokens: 800,
      output_config: { format: zodOutputFormat(Draft), effort: 'low' },
      messages: [{ role: 'user', content: question }],
    })
    if (r.parsed_output?.confident) return { model: 'claude-haiku-5-5', text: r.parsed_output.answer }
  } catch {
    // arzon model uddalay olmadi — kuchlisiga
  }
  const m = await client.messages.create({
    model: 'claude-sonnet-5-6', max_tokens: 1500,
    messages: [{ role: 'user', content: question }],
  })
  return { model: 'claude-sonnet-5-6', text: m.content.filter(b => b.type === 'text').map(b => b.text).join('') }
}
```
`confident` — modelning o‘z bahosi, kalibrlanmagan (4-bob); kaskad chegarasini eval bilan tekshiring: Haiku “ishonchli” degan javoblarning qanchasi haqiqatan to‘g‘ri?
:::
::::

:::: ex o‘rta | Usage logi
Har AI so‘rovi qancha turganini yozib boradigan `withUsageLog(client, log)` → `{ create(params) }` ni yozing. U `client.messages.create` ni chaqiradi va `log` massiviga qo‘shadi:

- `{ model, input, output, cacheRead, cacheWrite, cost, stop, ms, requestId }`;
- `cost` — `PRICES[model]` bo‘yicha dollar, `ms` — butun son, `requestId` — `msg._request_id`;
- xato bo‘lsa — `{ model, error: e.name, ms }`, keyin xatoni qayta tashlaydi.
::: ans
```js
function withUsageLog(client, log) {
  return {
    async create(params) {
      const t0 = performance.now()
      try {
        const msg = await client.messages.create(params)
        const u = msg.usage, p = PRICES[msg.model]
        const c = u.cache_creation || {}
        const cost = (u.input_tokens * p.input + u.output_tokens * p.output
          + (c.ephemeral_5m_input_tokens ?? 0) * p.write5m + (c.ephemeral_1h_input_tokens ?? 0) * p.write1h
          + (u.cache_read_input_tokens ?? 0) * p.read) / 1e6
        log.push({ model: msg.model, input: u.input_tokens, output: u.output_tokens,
          cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0,
          cost, stop: msg.stop_reason, ms: Math.round(performance.now() - t0), requestId: msg._request_id })
        return msg
      } catch (e) {
        log.push({ model: params.model, error: e.name, ms: Math.round(performance.now() - t0) })
        throw e
      }
    },
  }
}
```
:::
::::

:::: ex o‘rta | Circuit breaker
AI ketma-ket xato bersa, unga vaqtincha murojaat qilmaydigan saqlagich yozing: `new Breaker({ failures, coolDownMs, now })` va `await breaker.call(fn)`.

- Ketma-ket `failures` ta xatodan keyin **ochiladi**: `coolDownMs` davomida `fn` chaqirilmaydi, darhol `Error('AI vaqtincha o‘chirilgan')`.
- Muddat o‘tgach, bitta sinov: uddalansa yopiladi va hisob 0 dan, xato bo‘lsa yana `coolDownMs` ga ochiladi.
- Har muvaffaqiyat xatolar hisobini nolga tushiradi.
::: ans
```js
class Breaker {
  constructor({ failures, coolDownMs, now = () => Date.now() }) {
    Object.assign(this, { failures, coolDownMs, now, count: 0, openUntil: 0 })
  }
  async call(fn) {
    if (this.openUntil && this.now() < this.openUntil) throw new Error('AI vaqtincha o‘chirilgan')
    const trial = this.openUntil !== 0
    try {
      const r = await fn()
      this.count = 0; this.openUntil = 0
      return r
    } catch (e) {
      this.count++
      if (trial || this.count >= this.failures) this.openUntil = this.now() + this.coolDownMs
      throw e
    }
  }
}
```
Bir nechta servis nusxasi bo‘lsa, holat Redis’da umumiy bo‘lishi mumkin; ko‘pincha har nusxada lokal breaker yetarli. Ochiq holatda UI “AI vaqtincha mavjud emas” ko‘rsatadi va qo‘lda yo‘llar ishlaydi.
:::
::::

::: q
1. Qaysi AI ishlari sinxron, qaysilari oqim, fon yoki Batches orqali bajariladi?
   = - **Sinxron** — qisqa va tez: toifa, ma’lumot ajratish.
   - **Oqim (SSE)** — foydalanuvchi o‘qib turadigan uzun javob: chat.
   - **Fon (navbat)** — daqiqalar davom etadigan: hisobot, agent; progress bilan.
   - **Batches** — minglab shoshilinch bo‘lmagan so‘rov: 50% arzon, 24 soatgacha.
2. SSE javobi qanday tuziladi; nginx ortida nimaga e’tibor berish kerak?
   = `Content-Type: text/event-stream`, har hodisa `event: …` va `data: …` qatorlari, oxirida **bo‘sh qator**; ulanish ochiq qoladi. Nginx javobni to‘plab, bir yo‘la beradi — `proxy_buffering off` (yoki `X-Accel-Buffering: no`), siqishsiz va uzun `proxy_read_timeout`. Jimlikda ulanish uzilmasin deb vaqti-vaqti bilan `: ping`; xato uchun alohida `error` hodisasi.
3. Brauzerda nega `EventSource` emas, `fetch` + `ReadableStream`; parser nega bufer ushlaydi?
   = `EventSource` faqat `GET` yuboradi va header qo‘shib bo‘lmaydi — chatga esa POST tanasi va `Authorization` kerak. `ReadableStream` baytlarni **istalgan joydan** bo‘lib beradi: hodisaning yarmi bir bo‘lakda, yarmi keyingisida keladi, hatto bitta harf ham kesilishi mumkin. Parser bo‘sh qator kelguncha buferda ushlab turadi, UTF-8 ni esa `TextDecoderStream` yig‘adi.
4. Prompt kesh qanday ishlaydi, nimani keshlaymiz va nima uni buzadi?
   = So‘rovning **boshi** (asboblar → system → xabarlar) oldingisi bilan aynan bir xil bo‘lsa, `cache_control` belgisigacha bo‘lgan qism keshdan o‘qiladi — 10–20 baravar arzon va tezroq. Keshlanadi: yo‘riqnoma, asbob ta’riflari, umumiy hujjatlar, suhbat tarixi. Buzadi: boshdagi sana yoki ism, asboblar ro‘yxati o‘zgarishi, thinking yoki effort sozlamasining almashishi.
5. Xarajatni kamaytirishning asosiy dastaklari qaysilar?
   = Ta’siri bo‘yicha: **to‘g‘ri model** (Haiku o‘rniga Opus — o‘nlab baravar farq), **effort**, **prompt kesh**, qisqa chiqish (chiqish 5 baravar qimmat), **Batches** — 50%, kaskad, keraksiz kontekstni kesish, takroriy savollarga javob keshi. Avval xarajatni funksiya bo‘yicha o‘lchang — ko‘pincha bitta joy ko‘p qismini yeydi.
6. Kaskad qanday ishlaydi va uning sifatini qanday tekshirasiz?
   = Avval arzon model; u ishonchsizligini bildirsa (`confident: false`), validatsiyadan o‘tmasa yoki “topilmadi” desa — kuchlisiga. So‘rovlarning 80% i birinchisida yopilsa, o‘rtacha narx keskin tushadi. Tekshirish: eval to‘plamida umumiy aniqlik va narxni faqat kuchli model bilan solishtirish, hamda arzon model **ishonch bilan xato** qilgan holatlar ulushi.
7. Ishonchlilik choralari: qayta urinish, fallback, breaker, kill switch.
   = **Qayta urinish** — vaqtinchalik xatolarda, jitter bilan (SDK o‘zi qiladi). **Fallback** — boshqa, avvaldan eval qilingan model yoki AI’siz oddiy javob. **Circuit breaker** — ketma-ket xatodan keyin ma’lum vaqt chaqirmaslik: foydalanuvchi 30 soniya kutmaydi. **Kill switch** — funksiyani deploy’siz o‘chirish: narx yoki xavfsizlik muammosida birinchi qadam.
8. AI funksiyasi uchun qaysi metrikalar va alertlar kerak?
   = Birinchi token vaqti (TTFT) va jami vaqt (p95), xato va `429` ulushi, `stop_reason` taqsimoti (`max_tokens`, `refusal`), funksiya va tashkilot bo‘yicha token va xarajat, kesh ulushi, sifat signali (👍/👎, namunaga hakam). Alert: xarajat kechagidan 3 baravar, xato ulushi, `refusal` yoki `max_tokens` keskin oshishi, kesh ulushi to‘satdan tushishi.
:::

::: src
- [Claude Platform: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Claude Platform: Streaming](https://platform.claude.com/docs/en/build-with-claude/streaming)
- [Claude Platform: Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [Claude API: Rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [OpenTelemetry: GenAI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
:::
