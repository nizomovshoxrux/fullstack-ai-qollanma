---
num: 8
title: Agentlar: workflow’lar, sikl, kontekst va nazorat
short: Agentlar
en: Workflows, agent loops, context management and human oversight
zone: amber
zonename: Agentlar va asboblar
roadmap: 21–22-haftalar
time: 12–14 soat
versions: Messages API · compaction (beta) · Claude Agent SDK · Managed Agents
lead: “Agent” deb hozir hamma narsani aytishadi. Aslida **agent** — unga maqsad berilganda yo‘lini **o‘zi tanlaydigan** dastur: funksiya chaqiradi, natijasini ko‘radi, keyingi qadamni hal qiladi va maqsadga yetguncha davom etadi. Bu kuchli, lekin qimmat va oldindan aytib bo‘lmaydi. Shuning uchun bob avval soddaroq yo‘ldan boshlanadi — qadamlarni **siz** belgilaydigan ketma-ketliklardan. Keyin agentning o‘zi, uni qachon to‘xtatish, suhbat uzayib ketmasligi va odam nazorati.
---

::: oddiy odam / Maqsad / berasiz | ai / Agent / o‘zi yo‘l tanlaydi | laptop:term / Asboblar / ishlatadi | darvoza / Chegara / to‘xtatadi
Taksichiga “chapga, o‘ngga” deb aytib turish mumkin. Yoki “vokzalga” deb, yo‘lini o‘ziga qoldirish mumkin. Ikkinchisi agent: qulay, lekin qimmatroq tushishi, adashishi mumkin. Shuning uchun hisoblagich va “shu yerda to‘xta” degan chegara kerak.
- Agent qachon kerak, qachon ortiqcha — bilasiz
- To‘xtash shartini qo‘yasiz
- Ishini kuzatasiz va cheklaysiz
:::

## Workflow yoki agent

Ko‘p qadamli ishni model bilan bajarishning ikki yo‘li bor:

- **Workflow** (tayyor ketma-ketlik) — qadamlarni **kod** belgilaydi, model har birini bajaradi.
- **Agent** — qaysi funksiyani, qanday tartibda, necha marta chaqirishni **modelning o‘zi** hal qiladi. Siz faqat funksiyalar va chegaralarni berasiz.

**Oddiy misol.** Workflow — retsept bo‘yicha ovqat pishirish. Agent — “muzlatgichda bor narsadan biror narsa pishir” deyish.

::: sim agent-naqsh | Olti xil tartibni birma-bir o‘ynating: model necha marta chaqirildi va keyingi qadamni kim tanladi?
:::

**Qaysi birini tanlash kerak?** Eng soddasidan boshlang: bitta so‘rov + yaxshi ma’lumot. Yetmasa — ketma-ketlik. Agent faqat qadamlarini oldindan bilib bo‘lmaydigan ishga: kod tuzatish, tadqiqot.

| Savol | Workflow | Agent |
|---|---|---|
| Qadamlar oldindan ma’lummi? | Ha | Yo‘q |
| Nechta so‘rov ketadi? | Belgilangan | 3 dan 100 gacha |
| Narxi va vaqti | Oldindan aytsa bo‘ladi | Har safar boshqa, ko‘pincha qimmat |
| Xatoni topish | Qaysi qadamda ekani aniq | Butun yo‘lini ko‘rib chiqish kerak |
| TaskFlow’da | Xatni saralash → javob qoralamasi | “Kechikkan loyihalarni tekshir va har biriga reja tuz” |

## Workflow naqshlari

Ko‘p ishga agent kerak emas: qadamlar oldindan ma’lum bo‘lsa, ularni kod boshqaradi, model esa har qadamda bitta ish qiladi. Arzon va oldindan aytsa bo‘ladigan. Besh xil tartib uchraydi:

| Tartib | Qanday | Qachon |
|---|---|---|
| **Zanjir** | Birinchi qadam natijasi ikkinchisiga beriladi, orada kod tekshiradi | Ish tabiiy bosqichlardan iborat |
| **Marshrut** (routing) | Avval turi aniqlanadi, keyin shu turga mos ko‘rsatma | Kelgan narsalar har xil |
| **Parallel** | Mustaqil qismlar bir vaqtda; yoki bir ish uch marta, ko‘pchilik ovozi | Tezlik yoki ishonchlilik kerak |
| **Orkestrator → ishchilar** | Model ishni o‘zi qismlarga bo‘ladi, boshqalar bajaradi | Nechta qism bo‘lishi oldindan noma’lum |
| **Baholovchi → tuzatuvchi** | Biri yozadi, biri tekshiradi, izoh bilan qaytaradi | “Yaxshi” nima ekani aniq |

```ts
// Routing: Haiku tasniflaydi, har toifa o‘z promptiga
const { category } = (await client.messages.parse({
  model: 'claude-haiku-5-5', max_tokens: 200, output_config: { format: zodOutputFormat(Route), effort: 'low' },
  messages: [{ role: 'user', content: ticketPrompt(ticket) }],
})).parsed_output!
const h = HANDLERS[category] ?? HANDLERS.other                      // { model, system }
const reply = await client.messages.create({ model: h.model, max_tokens: 1500, system: h.system, messages: [...] })
```

::: izoh
`zodOutputFormat(Route)` :: Arzon model faqat xatning turini aytadi.
`HANDLERS[category] ?? HANDLERS.other` :: Shu turga mos model va ko‘rsatma olinadi. Topilmasa — umumiysi.
`model: h.model` :: Oddiy savolga arzon, qiyiniga kuchli model javob beradi.
:::

Bir vaqtda juda ko‘p so‘rov yubormang: 200 ta loyihaga birdan 200 ta so‘rov ketsa, `429` keladi. 4–8 tadan yetarli (2-mashq).

## Agent sikli

Agent — 5-bobdagi aylanmaning davomi. Farqi: qadamlar ko‘p, maqsad ochiq va **qachon to‘xtashini** siz hal qilasiz.

::: sim agent-sikl | Agent testni tuzatadi; chegarasiz qolsa nima bo‘ladi.
:::

```ts
type Stop = 'done' | 'max_steps' | 'budget' | 'loop' | 'cancelled'

async function runAgent(goal: string, opts: { maxSteps: number; maxTokens: number; signal: AbortSignal }) {
  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: goal }]
  let tokens = 0
  for (let step = 1; step <= opts.maxSteps; step++) {
    if (opts.signal.aborted) return finish('cancelled')
    const msg = await client.messages.create({ model, max_tokens: 8000, system, tools, messages }, { signal: opts.signal })
    tokens += msg.usage.input_tokens + msg.usage.output_tokens
    messages.push({ role: 'assistant', content: msg.content })
    await trace.step(runId, step, msg)                                    // kuzatuv
    if (msg.stop_reason !== 'tool_use') return finish('done', msg)
    if (tokens > opts.maxTokens) return finish('budget')
    if (repeatsLastCall(messages)) return finish('loop')                  // bir xil chaqiruv qayta-qayta
    messages.push({ role: 'user', content: await executeAll(msg) })
  }
  return finish('max_steps')
}
```

::: izoh
`for (let step = 1; step <= opts.maxSteps; step++)` :: Qadamlar soni cheklangan.
`if (opts.signal.aborted) return finish('cancelled')` :: Odam “To‘xtat” ni bosdi.
`tokens += msg.usage.input_tokens + msg.usage.output_tokens` :: Sarflangan token yig‘ib boriladi.
`if (msg.stop_reason !== 'tool_use') return finish('done', msg)` :: Boshqa funksiya so‘ramadi — ish tugadi.
`if (tokens > opts.maxTokens) return finish('budget')` :: Pul chegarasi tugadi.
`if (repeatsLastCall(messages)) return finish('loop')` :: Bir xil ishni takrorlayapti — tiqilib qolgan.
`await executeAll(msg)` :: So‘ralgan funksiyalar bajariladi, natijasi suhbatga qo‘shiladi.
:::

| Qachon to‘xtaydi | Nega kerak |
|---|---|
| **Tugatdi** (`end_turn`) | Odatiy holat. Lekin natijasini baribir tekshiring |
| **Qadamlar soni** | Cheksiz aylanish — eng ko‘p uchraydigan muammo |
| **Token yoki pul** | Har qadamda butun suhbat qayta yuboriladi, narx tez o‘sadi |
| **Vaqt** | Odam kutib turibdi |
| **Takrorlanish** | Bir xil funksiya bir xil qiymat bilan 3 marta |
| **Odam to‘xtatdi** | “To‘xtatish” tugmasi |

To‘xtaganda **nima qilingani, nima qolgani va nega to‘xtaganini** ayting: odam yoki keyingi urinish davom ettira olsin.

## Kontekstni boshqarish

**Muammo.** Har funksiyaning natijasi suhbatda qoladi. 30 qadamdan keyin u juda uzun, sekin va qimmat bo‘ladi, model esa eski keraksiz narsalarga chalg‘iydi. Yechimlar, oddiysidan boshlab:

1. **Natijalar qisqa bo‘lsin** (5-bob): faqat kerakli maydonlar.
2. **Eski katta natijalarni qisqartirish:** “[qisqartirildi: 12 KB, kerak bo‘lsa qayta so‘rang]” (5-mashq). API’da buning tayyor yo‘li ham bor — **context editing**.
3. **Xulosa bilan almashtirish** (**compaction**): eski qadamlar o‘rniga ularning qisqa bayoni qoladi. API o‘zi qilib berishi mumkin (beta, `compact-2026-09-04`).
4. **Daftarga yozib borish:** agent muhim narsalarni faylga yoki bazaga yozadi, keyin keragini o‘qiydi.
5. **Oldindan hammasini bermaslik:** avval nomlar ro‘yxati, keyin kerakligini o‘zi ochib o‘qiydi.
6. **Yordamchi agent** (subagent): katta ishni alohida, toza suhbatda bajarib, faqat **qisqa natijasini** qaytaradi.

::: warn Diqqat
**Suhbatning eski qismini o‘zgartirmang.** Modelning o‘ylashi undan oldingi matnga bog‘langan: ko‘rsatma, funksiyalar yoki eski xabar o‘zgarsa, xato chiqishi mumkin. Faqat **oxiriga qo‘shib** boring, qisqartirishni esa yuqoridagi tayyor yo‘llar bilan qiling.
:::

## Holat, davom ettirish va fon ishlari

5 daqiqa davom etadigan ish oddiy so‘rov ichida bajarilmaydi, u navbatga beriladi (BullMQ, 3-tom 8-bob).

- **Holati bazada:** `agent_runs` (maqsad, holat, nega to‘xtadi, narxi) va `agent_steps` (har qadam). Server o‘chib qolsa, oxirgi qadamdan davom etadi.
- **Takrorga chidamli:** qayta urinishda vazifa ikki marta yaratilmasin (2-tom 3-bob).
- **Odam ko‘rib tursin:** “3/12 loyiha tahlil qilindi”.
- **Tasdiq kutish:** xavfli ishda `waiting_approval` holatida turadi, odam javobidan keyin davom etadi.

## Ko‘p agentli tizimlar

Bosh agent ishni bo‘lib, yordamchi agentlarga beradi va natijalarini yig‘adi. Foydasi: ular bir vaqtda ishlaydi va har birining suhbati toza. Zarari: token bir necha baravar ko‘p ketadi, ikkitasi bir ishni qilib qo‘yishi mumkin. Har biriga **aniq topshiriq, chegara va javob shaklini** bering.

## Inson nazorati

Agent adashishi mumkin. Savol — xatosi qancha turadi. Qaytarib bo‘ladigan ishni o‘zi qilaversin, qaytarib bo‘lmaydiganini esa odam tasdiqlasin.

- **Tasdiq** — qaytarib bo‘lmaydigan ishdan oldin (5-bob).
- **Narxi ko‘rinsin:** “bu ish ~$0.40 sarflaydi, davom etaymi?”
- **To‘xtatish tugmasi** haqiqatan ishlasin.
- **Hisobot:** qaysi funksiyalar chaqirildi, nima o‘zgardi.
- **Natijani tekshiring:** agent “bajardim” desa ham, test yoki kod tasdiqlasin.

## Kuzatuv

Agent nega adashganini bitta yozuvdan bilib bo‘lmaydi, **butun yo‘li** kerak: har qadamda ko‘rsatma, model javobi, funksiyalar, natijalar, token va vaqt. Ularni kuzatuv tizimida saqlang (3-tom 12-bob) va tekshiring: to‘g‘ri funksiyani chaqirdimi, ortiqcha qadamlar bormi (10-bob).

## Tayyor vositalar

Agent aylanmasini har kim noldan yozishi shart emas. Farqi — qancha narsani o‘zingiz boshqarishingizda.

| Vosita | Nima beradi |
|---|---|
| **O‘zingiz yozgan aylanma** | To‘liq nazorat: tasdiq, chegara, jurnal. TaskFlow uchun shu |
| **Tool runner** (`client.beta.messages.toolRunner`) | Aylanmani kutubxona yuritadi, oddiy agentga yetadi |
| **Claude Agent SDK** (`@anthropic-ai/claude-agent-sdk`) | Claude Code’ning ichki mexanizmi kutubxona sifatida: fayl, terminal, yordamchi agentlar, ruxsatlar |
| **Managed Agents** (Claude API) | Agent Anthropic serverida ishlaydi, o‘zingiz server ko‘tarmaysiz |
| **Vercel AI SDK, LangGraph** | Bir nechta kompaniya modeli bilan ishlash |

## TaskFlow: haftalik hisobot

Har dushanba 07:00 da har tashkilot uchun:

1. **Kod** bazadan sonlarni oladi: nechta bajarildi, kechikdi, yangi.
2. **Model** (Sonnet, 4 tadan bir vaqtda) har loyiha haqida 3–5 gap yozadi, faqat berilgan sonlarga qarab.
3. **Yana bir model** ulardan umumiy xulosa va “e’tibor kerak” ro‘yxatini tuzadi.
4. **Kod va Haiku** tekshiradi: matndagi sonlar haqiqiymi? Mos kelmasa, bir marta qaytariladi.
5. Natija bazaga va xatga, narxi va vaqti yozib qo‘yiladi.

Bu agent emas, **tayyor ketma-ketlik**: yo‘li oldindan ma’lum, shuning uchun arzon va tekshirsa bo‘ladi. Agent esa odam chatda ochiq vazifa berganda kerak.

::: rare
- **Task budgets** (beta) — modelga butun ish uchun token chegarasini aytish.
- **Har xabarga alohida effort** (beta).
- **Advisor** — kuchliroq modeldan maslahat so‘rash.
- **Kompyuter va brauzerni boshqarish** — ekran bilan ishlaydigan agentlar.
- **Claude Code** — terminaldagi tayyor kod agenti (5-tom).
:::

## Muqobillar

| Nima | Qachon |
|---|---|
| **Bitta so‘rov + RAG yoki funksiya** | Ko‘pincha yetadi, avval shuni sinang |
| **Tayyor ketma-ketlik** | Qadamlar ma’lum, narx muhim |
| **Agent** | Ochiq vazifa, kod, tadqiqot |
| **Oddiy kod va jadval** (cron) | Aniq qoidasi bor ish — model umuman kerak emas |

## Tipik xatolar

1. **Hamma narsani agent qilish.**
2. **Qadam va pul chegarasi yo‘q.**
3. **Suhbat cheksiz uzayadi.**
4. **Funksiya natijalari juda katta.**
5. **Uzoq ish oddiy so‘rov ichida** — vaqti tugab, hammasi yo‘qoladi.
6. **Qayta urinishda ikki marta bajariladi.**
7. **“Tayyor” degan gapiga ishonish.**
8. **Bir vaqtda cheksiz so‘rov** — `429`.
9. **Yo‘li yozib borilmaydi.**
10. **Suhbatning eski qismini o‘zgartirish.**

## Xavfsizlik

- **Agentning huquqi odamnikidan oshmasin.**
- **Qaytarib bo‘lmaydigan ish, to‘lov va xat** — har doim odam tasdig‘i bilan.
- **Chegaralar xavfsizlik uchun ham kerak:** aldangan agent cheksiz ishlab, pulingizni sarflashi mumkin.
- **O‘qigan narsasiga ishonmang:** sahifa, xat yoki faylda yashirin buyruq bo‘lishi mumkin (11-bob).
- **Kod ishlatadigan agent** — alohida, cheklangan muhitda (**sandbox**).

::: new Agentlar 2026
- **Compaction** (beta) — eski qismni xulosa bilan almashtirishni API o‘zi qiladi.
- **Context editing** — eski natijalarni qoida bo‘yicha tozalash.
- **Managed Agents** — Anthropic serverida ishlaydigan agentlar.
- **Task budgets** va **har xabarga effort** (beta).
- **O‘ylash oldingi matnga bog‘langan** (Opus 5.5 dan beri): suhbatga faqat oxiridan qo‘shiladi.
:::

## Mashqlar

O‘quv Claude API bilan. `usage` tokenlari o‘quv tokenizatoridan (taxminiy), lekin byudjet hisoblash mantig‘i haqiqiy API bilan bir xil.

:::: ex o‘rta | Routing
`route(ticket)`: 1) `claude-haiku-5-5`, `messages.parse`, `zodOutputFormat(Route)` (`{ category: 'billing' | 'bug' | 'other' }`), `max_tokens: 200`; 2) `HANDLERS[category]` (`{ model, system }`) bilan `messages.create` (`max_tokens: 1000`, `user` — xat matni). Natija `{ category, reply }`.
::: ans
```js
async function route(ticket) {
  const r = await client.messages.parse({
    model: 'claude-haiku-5-5', max_tokens: 200,
    output_config: { format: zodOutputFormat(Route) },
    messages: [{ role: 'user', content: ticket }],
  })
  const category = r.parsed_output.category
  const h = HANDLERS[category]
  const msg = await client.messages.create({
    model: h.model, max_tokens: 1000, system: h.system,
    messages: [{ role: 'user', content: ticket }],
  })
  return { category, reply: msg.content.filter(b => b.type === 'text').map(b => b.text).join('') }
}
```
:::
::::

:::: ex o‘rta | Cheklangan parallellik
`mapLimit(items, limit, fn)`: har elementga `fn(item, index)` (asinxron) ni qo‘llang, bir vaqtda ko‘pi bilan `limit` ta; natija — kirish tartibida. Biri xato bersa — `mapLimit` shu xato bilan rad etilsin.
::: ans
```js
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let next = 0
  async function worker() {
    while (next < items.length) {
      const i = next++
      out[i] = await fn(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return out
}
```
`next++` — JavaScript bir oqimli, shuning uchun ikki ishchi bir xil indeksni ololmaydi. Xato bo‘lsa `Promise.all` rad etiladi, lekin boshqa ishchilar o‘z joriy ishini tugatadi — production’da `AbortSignal` bilan to‘xtatish qo‘shiladi.
:::
::::

:::: ex qiyin | Byudjetli agent sikli
Agent cheksiz ishlab, pulni tugatib qo‘ymasin. Qadam va token chegarasi bor `runAgent(goal, { maxSteps, maxTokens })` ni yozing: `tools: TOOLS`, `claude-sonnet-5-6`, `max_tokens: 2000`.

- Har javobdan keyin `tokens += input_tokens + output_tokens`.
- `end_turn` (yoki `tool_use` dan boshqa har qanday) — ish tugadi: `'done'`.
- `tool_use` — avval chegara tekshiriladi: `tokens > maxTokens` bo‘lsa `'budget'`. Keyin `executeAll(msg)` (tayyor) natijasi `user` xabari qilib qo‘shiladi.
- Qadamlar tugasa — `'max_steps'`.

Natija: `{ status, steps, tokens, text }`, `text` — oxirgi javob matni.
::: ans
```js
async function runAgent(goal, { maxSteps, maxTokens }) {
  const messages = [{ role: 'user', content: goal }]
  let tokens = 0, text = ''
  for (let step = 1; step <= maxSteps; step++) {
    const msg = await client.messages.create({ model: 'claude-sonnet-5-6', max_tokens: 2000, tools: TOOLS, messages })
    tokens += msg.usage.input_tokens + msg.usage.output_tokens
    text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
    messages.push({ role: 'assistant', content: msg.content })
    if (msg.stop_reason !== 'tool_use') return { status: 'done', steps: step, tokens, text }
    if (tokens > maxTokens) return { status: 'budget', steps: step, tokens, text }
    messages.push({ role: 'user', content: await executeAll(msg) })
  }
  return { status: 'max_steps', steps: maxSteps, tokens, text }
}
```
Byudjet asbobni bajarishdan **oldin** tekshiriladi: keyingi so‘rov butun tarixni yana yuboradi va byudjetni yanada oshiradi.
:::
::::

:::: ex qiyin | Baholovchi → tuzatuvchi
Bir model yozadi, boshqasi tekshiradi, birinchisi tuzatadi. `improve(task)` ni yozing.

1. `claude-sonnet-5-6` qoralama yozadi: `system: WRITER`, `max_tokens: 1500`, suhbat `messages` da saqlanadi.
2. `claude-haiku-5-5` baholaydi: `messages.parse`, `zodOutputFormat(Verdict)` — `{ pass, feedback }`, `user`: `RUBRIC + '\n\n<draft>' + qoralama + '</draft>'`.
3. `pass` bo‘lsa — tayyor. Bo‘lmasa, yozuvchining suhbatiga o‘z javobi va `Tuzat: ` + `feedback` qo‘shiladi, u qayta yozadi.

Ko‘pi bilan 3 ta qoralama. Natija: `{ draft, rounds, passed }`.
::: ans
```js
async function improve(task) {
  const messages = [{ role: 'user', content: task }]
  let draft = ''
  for (let round = 1; round <= 3; round++) {
    const w = await client.messages.create({ model: 'claude-sonnet-5-6', max_tokens: 1500, system: WRITER, messages })
    draft = w.content.filter(b => b.type === 'text').map(b => b.text).join('')
    const v = await client.messages.parse({
      model: 'claude-haiku-5-5', max_tokens: 500,
      output_config: { format: zodOutputFormat(Verdict) },
      messages: [{ role: 'user', content: RUBRIC + '\n\n<draft>' + draft + '</draft>' }],
    })
    if (v.parsed_output.pass) return { draft, rounds: round, passed: true }
    messages.push({ role: 'assistant', content: w.content })
    messages.push({ role: 'user', content: 'Tuzat: ' + v.parsed_output.feedback })
  }
  return { draft, rounds: 3, passed: false }
}
```
Baholovchi — boshqa (arzonroq) model va **aniq rubrika** bilan; yozuvchi o‘zini baholasa, xatolarini ko‘pincha ko‘rmaydi. `passed: false` natija foydalanuvchiga “tekshiruvdan o‘tmadi” belgisi bilan ko‘rsatiladi.
:::
::::

:::: ex o‘rta | Eski asbob natijalarini qisqartirish
`trimToolResults(messages, keepLast, maxChars)`: oxirgi `keepLast` ta `user` xabaridan **oldingi** `user` xabarlaridagi `tool_result` bloklarining satr `content` i `maxChars` dan uzun bo‘lsa — birinchi `maxChars` belgi + `'… [qisqartirildi]'`. Kirish massivi va obyektlari **o‘zgarmasin**; boshqa bloklar va xabarlar o‘z holicha.
::: ans
```js
function trimToolResults(messages, keepLast, maxChars) {
  const userIdx = messages.map((m, i) => (m.role === 'user' ? i : -1)).filter(i => i >= 0)
  const protectedFrom = userIdx.length > keepLast ? userIdx[userIdx.length - keepLast] : 0
  return messages.map((m, i) => {
    if (m.role !== 'user' || i >= protectedFrom || !Array.isArray(m.content)) return m
    return {
      ...m,
      content: m.content.map(b =>
        b.type === 'tool_result' && typeof b.content === 'string' && b.content.length > maxChars
          ? { ...b, content: b.content.slice(0, maxChars) + '… [qisqartirildi]' }
          : b),
    }
  })
}
```
Bu tarixni **o‘zgartiradi** — prompt kesh shu joydan boshlab ishlamaydi va joriy modellarda thinking bloklari bilan ehtiyot bo‘lish kerak. Shuning uchun qisqartirishni har qadamda emas, kontekst chegaraga yaqinlashganda, bir martada va katta qism bilan qiling.
:::
::::

:::: ex oson | Takrorlanishni aniqlash
`isStuck(calls, n = 3)`: `calls` — `[{ name, input }]` (asbob chaqiruvlari tarixi). Oxirgi `n` ta chaqiruv **bir xil** nom va bir xil kirish (`JSON.stringify` bo‘yicha) bo‘lsa — `true`.
::: ans
```js
function isStuck(calls, n = 3) {
  if (calls.length < n) return false
  const key = c => c.name + ':' + JSON.stringify(c.input)
  const last = calls.slice(-n).map(key)
  return last.every(k => k === last[0])
}
```
`JSON.stringify` kalitlar tartibiga sezgir (`{a,b}` ≠ `{b,a}`); ishonchliroq taqqoslash uchun kalitlarni saralab serializatsiya qiling.
:::
::::

:::: ex o‘rta | Workflow yoki agent
Har vazifa uchun tanlang (bitta so‘rov / workflow naqshi / agent) va asoslang:

1. yangi murojaatga toifa va javob qoralamasi
2. “TaskFlow’dagi barcha kechikkan vazifalarni ko‘rib chiqib, har biri uchun nima qilish kerakligini taklif qil” (chat)
3. PR’dagi o‘zgarishlarni ko‘rib chiqib, xatolarni topish va tuzatish
4. maqolani 5 tilga tarjima qilish
5. hisobotdagi raqamlar bazadagi bilan mosligini tekshirish
::: ans
1) **Workflow — routing + zanjir**: qadamlar ma’lum (tasniflash → toifaga mos qoralama), arzon va testlanadi. 2) **Agent** (yoki orkestrator → ishchilar): vazifalar soni va har biri uchun kerakli ma’lumot oldindan ma’lum emas, model qidirish va o‘qish asboblarini o‘zi chaqiradi; byudjet va tasdiq bilan (muddatni o‘zgartirish — tasdiq). 3) **Agent** — kod o‘qish, testlarni ishga tushirish, qayta urinish; Claude Code / Agent SDK aynan shu uchun. 4) **Workflow — parallellashtirish** (5 ta mustaqil so‘rov, `mapLimit`), ixtiyoriy baholovchi. 5) **Kod** (SQL bilan solishtirish) + kerak bo‘lsa bitta so‘rov raqamlarni matndan ajratish uchun (structured output) — agent kerak emas.
:::
::::

::: q
1. Workflow va agent farqi; qachon qaysi biri?
   = **Workflow** — qadamlar tartibini **kod** belgilaydi, model har qadamni bajaradi: oldindan aytib bo‘ladigan, arzon, testlash oson. **Agent** — qaysi asbobni, qanday tartibda va necha marta chaqirishni **model** hal qiladi: moslashuvchan, lekin qimmat va kutilmagan. Yo‘l oldindan ma’lum bo‘lsa — workflow; qadamlar soni va tartibi vazifaga qarab o‘zgarsa — agent. [Agent siklini ko‘ring](#lab-agent-sikl)
2. Beshta workflow naqshini va har biri qachon kerakligini ayting.
   = 1. **Zanjir** — qadamlar ketma-ket: ajratish → yozish → tarjima.
   2. **Routing** — avval turini aniqlab, mos yo‘lga yuborish.
   3. **Parallel** — mustaqil bo‘laklar yoki bir necha “ovoz” bir vaqtda.
   4. **Orkestrator–ishchilar** — bo‘laklar soni oldindan noma’lum bo‘lsa, model taqsimlaydi.
   5. **Evaluator–optimizer** — biri yozadi, biri mezon bo‘yicha tanqid qiladi, aniq mezon bor joyda.
3. Agent siklining to‘xtash shartlari qaysilar va nega har biri kerak?
   = Model tugatdi (`end_turn`); **qadam** chegarasi — aylanib qolishdan; **token va pul** byudjeti — kutilmagan hisobdan; **vaqt** — foydalanuvchi va infratuzilma uchun; **bekor qilish**; bir xil chaqiruv takrorlansa — tiqilib qolganining belgisi; tasdiq kerak bo‘lgan amal. To‘xtaganda nima qilingani, nima qolgani va sababi qaytariladi.
4. Agent konteksti nega o‘sadi va uni boshqarishning usullari qanday?
   = Har qadamda asbob chaqiruvi va natijasi tarixga qo‘shiladi va keyingi so‘rovda qayta yuboriladi: 30 qadamdan keyin kontekst katta, sekin, qimmat, model esa eski tafsilotlarga chalg‘iydi. Usullar: asbob natijalarini qisqa qilish, eski natijalarni kesish, compaction, oraliq natijani faylga yozib kerak bo‘lganda o‘qish, alohida ishni subagentga berish. [Kontekstni to‘ldirib ko‘ring](#lab-kontekst)
5. Compaction nima; tarixni o‘zgartirishning qanday xavfi bor?
   = **Compaction** — uzun tarixni xulosa bilan almashtirib, ishni davom ettirish. Xavfi: xulosada muhim tafsilot (qaror, cheklov, fayl nomi) tushib qoladi, prompt kesh boshidan yoziladi, `thinking` bloklari esa oldingi xabarlarga bog‘langan — tarixni qo‘lda tahrirlasangiz `400` keladi. Shuning uchun faqat rasmiy compaction, muhim holat esa alohida faylda.
6. Uzoq agent qanday qilib ishonchli ishga tushiriladi (holat, navbat, idempotentlik)?
   = HTTP so‘rov ichida emas — navbatdagi vazifa. Har qadamdan keyin holat (xabarlar, bajarilgan amallar, sarf) bazaga yoziladi: worker yiqilsa boshidan emas, o‘sha joydan davom etadi. O‘zgartiruvchi asboblar idempotency key bilan — takrorda ikkinchi xat ketmaydi. Foydalanuvchi progressni SSE yoki so‘rov orqali ko‘radi, istalgan payt to‘xtata oladi.
7. Ko‘p agentli tizimning foydasi va narxi.
   = Foyda: mustaqil qismlar parallel (10 ta manbani birdan o‘qish) va har biri toza kontekstda. Narx: tokenlar bir necha baravar, muvofiqlashtirish xatolari — ikki subagent bir ishni qiladi yoki bir-birining natijasini bilmaydi. Subagentga aniq topshiriq, chegara va qaytariladigan format bering; kod yozishda bitta agent ko‘pincha yaxshiroq. [Simulyatsiya](#lab-subagent)
8. Agent kuzatuvida nima saqlanadi?
   = Butun **trayektoriya**: prompt versiyasi, har qadamda model javobi, asbob nomi, argumentlari va natijasi, tokenlar, narx, vaqt, to‘xtash sababi — bitta trace ichida. Shunda “noto‘g‘ri javob” ning sababi — yomon asbob natijasimi yoki modelning qarorimi — ko‘rinadi, eval ham shu yo‘lni baholaydi. Shaxsiy ma’lumot saqlashdan oldin tozalanadi.
:::

::: src
- [Anthropic Engineering: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Anthropic Engineering: Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Claude Platform: Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)
- [Claude Platform: Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Claude Agent SDK](https://platform.claude.com/docs/agent-sdk/intro)
:::
