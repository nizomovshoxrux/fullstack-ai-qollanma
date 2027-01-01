---
num: 13
title: Agent SDK va CI: Claude Code’ni skript, pipeline va o‘z ilovangizda ishlatish
short: Agent SDK va CI
en: Headless Claude Code, GitHub Actions and the Claude Agent SDK
zone: navy
zonename: Sifat va avtomatlashtirish
roadmap: 28-hafta
time: 5–6 soat
versions: Claude Code 2.1.358 · claude -p · claude-code-action@v1 · @anthropic-ai/claude-agent-sdk
lead: Hozirgacha agent bilan gaplashib ishladik. Lekin u **siz yo‘g‘ingizda** ham ishlashi mumkin: har pull request’ni ko‘rib chiqish, tunda paketlarni yangilash, yuzlab faylni bir xil o‘zgartirish. Buning uch yo‘li bor: skriptdan ishga tushirish (`claude -p`), GitHub’da o‘zi ishlashi va o‘z dasturingiz ichiga qo‘shish (**Agent SDK**). Bobda ularning har biri va eng muhimi — kuzatilmaydigan agentni qanday xavfsiz qilish.
---

::: oddiy konveyer / Voqea / PR ochildi | ai / Agent / o‘zi ishlaydi | hujjat / Hisobot / ertalab tayyor
Tungi qorovul siz uxlaganda aylanib chiqadi va ertalab daftariga yozib qo‘yadi. Agent ham siz yo‘g‘ingizda ishlashi mumkin: kodni ko‘rib chiqish, paketlarni yangilash. Faqat unga nimaga tegmasligini oldindan aytish kerak.
- Agentni skriptdan ishga tushirasiz
- GitHub’da o‘zi ishlaydigan qilasiz
- O‘z dasturingizga agent qo‘shasiz
:::

## Uch yo‘l

Vazifaga qarab yo‘lni tanlang:

| Yo‘l | Nima | Qachon |
|---|---|---|
| **`claude -p`** | Bitta vazifani bajarib, natijasini chiqarib, yopiladi | Skript, oddiy CI qadami |
| **GitHub Actions** | Claude GitHub’ning o‘zida ishlaydi | `@claude` izohi, yangi pull request, jadval |
| **Agent SDK** | Agent sizning dasturingiz ichida | Ichki bot, o‘z xizmatingiz |
| **Claude API** (4-tom) | Oddiy so‘rov-javob | Kod agenti kerak emas: chat, RAG |

Birinchi uchtasida agent bir xil: ruxsatlar, hook’lar va asboblar oldingi boblardagidek ishlaydi.

## Headless: `claude -p`

::: api claude -p "<prompt>" [flag’lar] ¦ Claude Code CLI
Claude Code’ni suhbatsiz ishga tushiradi: topshiriq berasiz, u bajaradi va natijani chiqaradi. Muvaffaqiyatli tugasa kodi `0`, xatoda boshqa son.

```bash
claude -p "auth modulini tushuntir"                                   # matn
git diff main | claude -p "bu diff’dagi imlo xatolarini fayl:qator ko‘rinishida yoz"
claude -p "Test to‘plamini ishga tushir va yiqilganlarini tuzat" \
  --allowedTools "Read,Edit,Bash(pnpm test *)" --permission-mode dontAsk --max-turns 20
claude -p "Loyiha xulosasi" --output-format json | jq -r '.result'
```

::: izoh
`git diff main | claude -p` :: O‘zgarishlarni to‘g‘ridan-to‘g‘ri beradi.
`--allowedTools "Read,Edit,Bash(pnpm test *)"` :: Faqat shularga ruxsat.
`--permission-mode dontAsk` :: Qolgan hamma narsa rad etiladi, kutib qolmaydi.
`--max-turns 20` :: Ko‘pi bilan 20 qadam.
`--output-format json | jq -r '.result'` :: Natija JSON bo‘ladi, undan faqat matni olinadi.
:::

**Qachon:** aniq, takrorlanadigan ish. Noaniq ishni avval oddiy suhbatda qilib ko‘ring, keyin avtomatlashtiring.

**Tipik xato:** u ham ruxsat so‘raydi deb kutish. So‘raydigan odam yo‘q, shuning uchun ruxsat kerak bo‘lgan ish **rad etiladi**. Kerakligini `--allowedTools` da yozing.
:::

| Sozlama | Nima qiladi |
|---|---|
| `--output-format text\|json\|stream-json` | Natija ko‘rinishi |
| `--json-schema '<schema>'` | Javob aniq shakldagi JSON bo‘lsin (`structured_output`) |
| `--allowedTools`, `--disallowedTools` | Ruxsat va taqiq (10-bobdagidek) |
| `--permission-mode dontAsk\|acceptEdits\|auto` | Rejim |
| `--permission-prompts none` | So‘raladigan hamma narsa rad |
| `--max-turns N`, `--max-budget-usd X` | Qadam va pul chegarasi |
| `--bare` | Hook, skill, server va `CLAUDE.md` siz: tez va bir xil ishlaydi |
| `--append-system-prompt`, `--settings`, `--mcp-config`, `--agents` | Kerakli narsani aniq berish |
| `--continue`, `--resume <id>` | Oldingi suhbatni davom ettirish |
| `--model`, `--fallback-model` | Model va zaxirasi |

**JSON natijada nimalar bor:**

- `subtype` — uddaladimi yoki nega to‘xtadi;
- `result` — javob matni;
- `total_cost_usd` — narxi, `num_turns` — necha qadam bo‘lgani;
- `permission_denials` — nimalarga ruxsat berilmagani;
- `session_id` — suhbatni keyin davom ettirish uchun raqami.

**`stream-json`** — har qadam alohida qatorda keladi, oxirgisi `result` (13.2-mashq).

::: warn Diqqat
`--bare` siz ishga tushirilsa, loyihadagi hook’lar va serverlar **so‘ramasdan** ishlay boshlaydi (10-bob). Begona loyihada yoki begona matn bilan ishlaganda doim `--bare` qo‘shing. U obuna bilan ishlamaydi, `ANTHROPIC_API_KEY` kerak.
:::

**Ko‘p faylga bir xil ish.** Har faylga alohida ishga tushiriladi:

```bash
for file in $(cat files.txt); do
  claude --bare -p "Migrate $file to the new logger API and commit. Reply OK or FAIL." \
    --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
    --permission-mode dontAsk --max-turns 20
done
```

::: izoh
`for file in $(cat files.txt)` :: Ro‘yxatdagi har fayl uchun.
`Reply OK or FAIL.` :: Javobi aniq bo‘lsin, skript o‘qiy olsin.
`--allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)"` :: Faqat shu ishlar.
:::

Avval 3 ta faylda sinang, topshiriqni tuzating, keyin qolganiga. Bir vaqtda ishlatsangiz, har biriga loyihaning alohida nusxasi (`claude -w`) kerak. Oddiy suhbatda buni `/batch` qiladi.

## GitHub Actions

**Bu nima.** Claude’ni GitHub’dagi hodisalarga ulash: izohda `@claude` yozilsa, yangi pull request ochilsa yoki jadval bo‘yicha o‘zi ishga tushadi.

::: sim agent-ci | Oddiy tekshirish va begona odamning zararli pull request’i.
:::

**O‘rnatish.** Eng osoni — Claude Code’da `/install-github-app`: hammasini o‘zi sozlaydi va kerakli fayllar bilan pull request ochadi. Kalit GitHub’ning sirlar bo‘limida saqlanadi (`ANTHROPIC_API_KEY` yoki obuna uchun `CLAUDE_CODE_OAUTH_TOKEN`).

**Ikki xil ishlaydi:**

- **Suhbat** (`prompt` yozilmagan): kimdir izohda `@claude` deb yozsa, o‘sha yerga javob yozadi.
- **Avtomatik** (`prompt` yozilgan): hodisa bo‘lishi bilan ishlaydi.

```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          claude_args: "--max-turns 15 --model claude-sonnet-5-6"
```

::: izoh
`issue_comment:` :: Kimdir izoh yozganda ishga tushadi.
`if: contains(github.event.comment.body, '@claude')` :: Faqat izohda `@claude` bo‘lsa.
`timeout-minutes: 20` :: 20 daqiqadan keyin to‘xtaydi.
`contents: write` :: Nimalarga ruxsat berilgani. Keragidan ortig‘ini bermang.
`${{ secrets.ANTHROPIC_API_KEY }}` :: Kalit GitHub sirlaridan olinadi, faylga yozilmaydi.
`claude_args: "--max-turns 15 --model claude-sonnet-5-6"` :: Oddiy sozlamalar, `claude -p` dagidek.
:::

Har pull request’ni o‘zi ko‘rib chiqishi uchun — tayyor `code-review` plugin’i bilan:

```yaml
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  review:
    runs-on: ubuntu-latest
    permissions: { contents: read, pull-requests: read, issues: read, id-token: write }
    steps:
      - uses: actions/checkout@v6
        with: { fetch-depth: 1 }
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          plugin_marketplaces: "https://github.com/anthropics/claude-plugins-official.git"
          plugins: "code-review@claude-plugins-official"
          prompt: "/code-review:code-review --comment ${{ github.repository }}/pull/${{ github.event.pull_request.number }}"
          claude_args: '--allowedTools "mcp__github_inline_comment__create_inline_comment"'
```

::: izoh
`types: [opened, synchronize, ready_for_review, reopened]` :: Ochilganda va yangi kod qo‘shilganda.
`permissions: { contents: read, …` :: Faqat o‘qish huquqi.
`prompt: "/code-review:code-review --comment …` :: Nima qilishi: tekshirib, izoh yozsin.
:::

| Sozlama | Nima uchun |
|---|---|
| `prompt` | Topshiriq yoki skill nomi |
| `claude_args` | `claude -p` dagi hamma sozlamalar |
| `anthropic_api_key` / `claude_code_oauth_token` | Kirish (sirlardan!) |
| `settings` | Claude Code sozlamalari |
| `plugin_marketplaces`, `plugins` | Plugin o‘rnatish |
| `trigger_phrase` | Chaqiruvchi so‘z, odatda `@claude` |
| `use_bedrock` / `use_vertex` / `use_foundry` | Bulut orqali ishlatish |

**Kim ishga tushira oladi.** Faqat loyihaga **yozish huquqi** borlar. `allowed_non_write_users` bilan kengaytirish mumkin, lekin ehtiyot bo‘ling. Begona nusxadan (fork) kelgan pull request’ga GitHub sirlarni bermaydi.

**Narxi.** GitHub daqiqalari va API tokenlari. Kamaytirish: aniq topshiriq, `--max-turns`, `timeout-minutes`.

::: note Eslatma
Eski `@beta` dan `@v1` ga o‘tganda: `mode` olib tashlangan, `direct_prompt` → `prompt`, `max_turns` va `model` → `claude_args`. GitLab uchun ham shunday integratsiya bor.
:::

## Claude Agent SDK

**Bu nima.** Claude Code’ning butun mexanizmi — fayl o‘qish, buyruq ishlatish, ruxsatlar — kutubxona ko‘rinishida. Uni **o‘z dasturingizga** qo‘shasiz.

::: sim sdk-tuzilma | Oddiy ish va ruxsat so‘rovi: dasturingiz qachon qaror qabul qiladi?
:::

::: api query({ prompt, options }) → AsyncGenerator<SDKMessage> ¦ @anthropic-ai/claude-agent-sdk
Agentni ishga tushiradi va har qadamini **xabar** qilib berib turadi. Oxirgi xabar — `type: "result"`. O‘rnatish: `npm install @anthropic-ai/claude-agent-sdk` (Python: `claude-agent-sdk`).

```ts
import { query } from '@anthropic-ai/claude-agent-sdk'

for await (const msg of query({
  prompt: 'tests/ dagi yiqilgan testni top va sababini tushuntir. Kodni o‘zgartirma.',
  options: {
    cwd: '/srv/taskflow',
    allowedTools: ['Read', 'Grep', 'Glob', 'Bash(pnpm test *)'],
    disallowedTools: ['WebFetch', 'Bash(curl *)'],
    permissionMode: 'dontAsk',
    maxTurns: 20,
    maxBudgetUsd: 1,
    systemPrompt: { type: 'preset', preset: 'claude_code', append: 'Javobni o‘zbek tilida yoz.' },
    settingSources: ['project'],
  },
})) {
  if (msg.type === 'assistant') for (const b of msg.message.content) if (b.type === 'tool_use') console.log('→', b.name)
  if (msg.type === 'result') console.log(msg.subtype, msg.total_cost_usd, msg.result ?? msg.errors)
}
```

::: izoh
`for await (const msg of query({` :: Har qadamni kelishi bilan olib boradi.
`cwd: '/srv/taskflow'` :: Qaysi papkada ishlasin.
`allowedTools: ['Read', 'Grep', 'Glob', 'Bash(pnpm test *)']` :: So‘ramasdan qila oladiganlari.
`disallowedTools: ['WebFetch', 'Bash(curl *)']` :: Umuman mumkin emas.
`permissionMode: 'dontAsk'` :: Qolgani rad etiladi.
`maxBudgetUsd: 1` :: 1 dollardan ortiq sarflamasin.
`settingSources: ['project']` :: Loyihadagi `CLAUDE.md` va skill’larni ham o‘qisin.
`msg.subtype` :: Uddaladimi yoki nega to‘xtadi.
:::

**Qachon:** agent **mahsulotingizning** bir qismi bo‘lsa: ichki bot, o‘z xizmatingiz. Bitta CI qadami uchun `claude -p` yetadi.

**Tipik xato:** `allowedTools` ni “faqat shular” deb tushunish. U faqat **so‘ramasdan** ruxsat beradi. Cheklash — `disallowedTools` yoki `permissionMode: 'dontAsk'`.
:::

**Asosiy sozlamalar:**

| Maydon | Nima uchun |
|---|---|
| `allowedTools` / `disallowedTools` | Ruxsat va taqiq |
| `permissionMode` | Rejim: `default`, `acceptEdits`, `plan`, `dontAsk`, `auto`, `bypassPermissions` |
| `canUseTool(name, input, opts)` | Qoida bo‘lmagan holatda **sizning funksiyangiz** hal qiladi: `allow` yoki `deny` va sababi |
| `hooks` | 8-bobdagi hook’lar, kod ichida |
| `mcpServers` | Serverlar yoki o‘z funksiyalaringiz (pastda) |
| `agents` | Yordamchi agentlar |
| `systemPrompt` | Umumiy ko‘rsatma: o‘zingizniki yoki Claude Code’nikiga qo‘shimcha |
| `settingSources` | Qaysi sozlama fayllari o‘qilsin |
| `maxTurns`, `maxBudgetUsd`, `model`, `cwd`, `resume`, `env` | Chegaralar, model, papka, davom ettirish |
| `outputFormat` | Javob aniq shakldagi JSON |

**O‘z funksiyangizni berish.** Agentga TaskFlow ma’lumoti kerak, alohida server ko‘tarmasdan:

```ts
import { query, tool, createSdkMcpServer } from '@anthropic-ai/claude-agent-sdk'
import { z } from 'zod'

const taskflow = createSdkMcpServer({
  name: 'taskflow',
  tools: [
    tool('get_task', 'Vazifani ID bo‘yicha o‘qiydi', { id: z.string() },
      async ({ id }) => ({ content: [{ type: 'text', text: JSON.stringify(await api.tasks.get(id)) }] })),
  ],
})

const q = query({
  prompt: 'TF-142 vazifasini o‘qi va qaysi fayllarga tegishi kerakligini ayt',
  options: { mcpServers: { taskflow }, allowedTools: ['mcp__taskflow__get_task', 'Read', 'Grep'], permissionMode: 'dontAsk' },
})
```

::: izoh
`tool('get_task', 'Vazifani ID bo‘yicha o‘qiydi', { id: z.string() },` :: Nomi, izohi va qanday qiymat olishi.
`createSdkMcpServer({` :: Funksiyalar to‘plami, dasturingizning o‘zida ishlaydi.
`allowedTools: ['mcp__taskflow__get_task', 'Read', 'Grep']` :: To‘liq nomi bilan ruxsat beriladi.
:::

**Oxirgi xabarda** `subtype` ga qarang: `success` — uddaladi; `error_max_turns`, `error_max_budget_usd` — chegaraga yetdi; `error_during_execution` — xato. `total_cost_usd` — taxminiy narx.

| | Agent SDK | Messages API (4-tom) | Claude Managed Agents |
|---|---|---|---|
| Aylanma | Tayyor | O‘zingiz yozasiz | Tayyor, serverda |
| Asboblar | Fayl, terminal, qidiruv, MCP | O‘zingiz berasiz | Alohida muhitda |
| Qayerda ishlaydi | Sizning serveringizda | Istalgan joyda | Anthropic’da |
| Qachon | Kod va fayllar bilan ishlaydigan agent | Chat, RAG | O‘z serveringiz bo‘lmasa |

## Nazoratsiz agentni xavfsiz qilish

Bu yerda agent **siz yo‘g‘ingizda** ishlaydi va ko‘pincha begona matn o‘qiydi, shuning uchun 10-bobdagi xavf eng katta:

1. **Kam asbob:** faqat kerakligiga ruxsat, qolgani rad (`dontAsk`).
2. **Kam huquqli kalit:** GitHub’da `permissions:` faqat kerakligi, tekshirish uchun `contents: read`.
3. **Kim ishga tushiradi:** faqat yozish huquqi borlar.
4. **Chegara:** qadam, pul va vaqt.
5. **Alohida muhit:** konteyner, internet ro‘yxati, `--bare`.
6. **Oxirgi so‘z odamda:** agent pull request ochadi, qo‘shishni odam qiladi.
7. **Kuzatish:** narx, rad etilganlar, suhbat yozuvi saqlanadi.

::: rare
- **`--input-format stream-json`** — `claude -p` ga xabarlarni ketma-ket berish.
- **`--permission-prompt-tool <mcp asbob>`** — ruxsat so‘rovini o‘z funksiyangizga yo‘naltirish.
- **`claude ultrareview`** — bulutdagi chuqur tekshiruv.
- **`/schedule` va routines** — bulutda jadval bo‘yicha; `/loop` — suhbat ichida takrorlash.
- **`query.interrupt()`, `setPermissionMode()`** — ish paytida to‘xtatish va rejimni almashtirish.
- **Workload identity federation** — GitHub’da doimiy kalitsiz kirish.
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **Code Review** (12-bob) | Faqat pull request tekshirish kerak |
| **Bulutdagi suhbat** (claude.ai/code) | Vazifani topshirib, tayyor pull request olish |
| **GitLab CI/CD** | GitLab ishlatsangiz |
| **Messages API** | To‘liq nazorat, kod agenti kerak emas |
| **Renovate, Dependabot** | Paketlarni yangilash — agent shart emas |

## Tipik xatolar

1. **`claude -p` ga ruxsat bermaslik** — hammasi rad etiladi.
2. **`allowedTools` ni cheklov deb tushunish.**
3. **Kalitni workflow fayliga yozish.**
4. **Qadam va vaqt chegarasi yo‘q.**
5. **`@claude` ni hammaga ochish** (`allowed_non_write_users: "*"`).
6. **Oqimning oxirgi qatorini natija deb olish** — `type === 'result'` ni qidiring.
7. **`structured_output` borligini tekshirmaslik.**
8. **Begona loyihada `--bare` siz ishlatish.**
9. **Agentga qo‘shish (merge) huquqini berish.**
10. **Bir vaqtda o‘nlab ish bitta papkada.**

## Xavfsizlik

- Sirlar faqat GitHub Secrets’da, agentga keraksizini bermang.
- `GITHUB_TOKEN` bilan qilingan commit boshqa jarayonlarni ishga tushirmaydi. App kalitini ishlatsangiz, huquqi kam bo‘lsin.
- Issue va pull request matni begona: internet va yozishni cheklang.
- `REVIEW.md`, `CLAUDE.md` va workflow fayllarini CODEOWNERS bilan himoyalang.
- Narx va rad etishlarni yozib boring: keskin oshsa, nimadir noto‘g‘ri.

::: new SDK va CI 2026
- **`claude-code-action@v1`** — rejimni o‘zi aniqlaydi, plugin’lar bilan ishlaydi.
- **`claude -p` endi ruxsat so‘raydigan rejimda boshlanadi** (v2.1.302+).
- **`--bare`** — skriptlar uchun tavsiya etiladi.
- **`--json-schema`** va **`--max-budget-usd`**.
- **`/install-github-app`** — hammasi bitta buyruqda.
:::

## Mashqlar

:::: ex o‘rta | @claude workflow
GitHub’da izohda `@claude` deb yozilganda agentni ishga tushiradigan `.github/workflows/claude.yml` ni yozing.

- **Qachon:** `issue_comment` va `pull_request_review_comment` (`types: [created]`). `jobs.claude` ning `if` ida izohda `@claude` borligi tekshiriladi.
- **Chegara:** `runs-on`, `timeout-minutes` (30 dan oshmaydi).
- **Huquqlar:** `contents`, `pull-requests`, `issues` — `write`, `id-token: write`.
- **Qadamlar:** `actions/checkout@…` va `anthropics/claude-code-action@v1`.
- Kalit faqat sirlardan: `anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}`. `claude_args` da `--max-turns`.
::: ans
```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          claude_args: "--max-turns 15 --model claude-sonnet-5-6"
```
:::
::::

:::: ex o‘rta | stream-json tahlili
`claude -p --output-format stream-json` har qadamini alohida qatorda JSON qilib chiqaradi. Shuni o‘qib, xulosa beradigan `parseStream(text)` ni yozing. Bo‘sh qatorlar o‘tkaziladi, o‘qib bo‘lmaydiganlari `bad` da sanaladi. Natijada:

- `sessionId`, `model` — `system/init` dan;
- `failedMcp` — ulanmagan serverlar: `init.mcp_servers` da `status !== 'connected'`;
- `tools` — asosiy suhbatda (`parent_tool_use_id === null`) ishlatilgan asboblar: `assistant` xabarlaridagi `tool_use`, tartibi bilan;
- `subagentTools` — yordamchi agentlar ishlatgan asboblar soni;
- `errors` — `user` xabarlaridagi `is_error: true` li `tool_result` lar soni;
- `retries` — `system/api_retry` soni;
- `result` — **oxirgi** `type: 'result'` dan: `{ subtype, text: result ?? null, cost: total_cost_usd, turns: num_turns }`, yo‘q bo‘lsa `null`;
- `denials` — undagi rad etilganlar: `permission_denials[].tool_name`;
- `bad`.
::: ans
```js
function parseStream(text) {
  const out = { sessionId: null, model: null, failedMcp: [], tools: [], subagentTools: 0, errors: 0, retries: 0, result: null, denials: [], bad: 0 }
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    let m
    try { m = JSON.parse(line) } catch { out.bad++; continue }
    if (m.type === 'system' && m.subtype === 'init') {
      out.sessionId = m.session_id; out.model = m.model
      out.failedMcp = (m.mcp_servers || []).filter(s => s.status !== 'connected').map(s => s.name)
    } else if (m.type === 'system' && m.subtype === 'api_retry') out.retries++
    else if (m.type === 'assistant') {
      for (const b of m.message?.content || []) if (b.type === 'tool_use') {
        if (m.parent_tool_use_id == null) out.tools.push(b.name); else out.subagentTools++
      }
    } else if (m.type === 'user') {
      for (const b of m.message?.content || []) if (b.type === 'tool_result' && b.is_error) out.errors++
    } else if (m.type === 'result') {
      out.result = { subtype: m.subtype, text: m.result ?? null, cost: m.total_cost_usd, turns: m.num_turns }
      out.denials = (m.permission_denials || []).map(d => d.tool_name)
    }
  }
  return out
}
```
CI’da bu xulosadan foydalanish: `failedMcp` bo‘sh emas — yiqitish (server ulanmagan), `denials` — qaysi asbob yetishmagani, `cost` — trend uchun.
:::
::::

:::: ex o‘rta | CI qarori
Agent CI’da ishlab bo‘ldi. Natijasiga qarab, “o‘tdi” yoki “yiqildi” deydigan `ciDecision(res, { maxCost = Infinity, schema = false, failOnDenials = false } = {})` ni yozing. Natija: `{ exitCode, messages }`. Tartib bilan:

1. `res?.type !== 'result'` → darhol `{ exitCode: 1, messages: ['natija yo‘q'] }`.
2. `is_error` yoki `subtype !== 'success'` → `` `xato: ${subtype}` `` va `errors` dagi har biri, `exitCode: 1`.
3. `schema` kerak, `structured_output` esa yo‘q → `'structured_output yo‘q'` (1).
4. `failOnDenials` va rad etilganlar bor → `` `rad etilgan: ${nomlar.join(', ')}` `` (1).
5. `structured_output.findings` da `severity === 'important'` lar bor → `` `muhim topilmalar: ${n}` `` (1).
6. `total_cost_usd > maxCost` → `` `ogohlantirish: xarajat $${cost} > $${maxCost}` ``, kod o‘zgarmaydi.
7. Hech narsa yozilmagan bo‘lsa — `['ok']`, `exitCode: 0`.
::: ans
```js
function ciDecision(res, { maxCost = Infinity, schema = false, failOnDenials = false } = {}) {
  if (res?.type !== 'result') return { exitCode: 1, messages: ['natija yo‘q'] }
  const messages = []
  let exitCode = 0
  if (res.is_error || res.subtype !== 'success') { exitCode = 1; messages.push(`xato: ${res.subtype}`, ...(res.errors || [])) }
  const so = res.structured_output
  if (schema && so === undefined) { exitCode = 1; messages.push('structured_output yo‘q') }
  const den = res.permission_denials || []
  if (failOnDenials && den.length) { exitCode = 1; messages.push(`rad etilgan: ${den.map(d => d.tool_name).join(', ')}`) }
  const imp = (so?.findings || []).filter(f => f.severity === 'important').length
  if (imp) { exitCode = 1; messages.push(`muhim topilmalar: ${imp}`) }
  if (res.total_cost_usd > maxCost) messages.push(`ogohlantirish: xarajat $${res.total_cost_usd} > $${maxCost}`)
  return { exitCode, messages: messages.length ? messages : ['ok'] }
}
```
:::
::::

:::: ex qiyin | SDK ruxsatlari
O‘z dasturingizdagi agent uchun ruxsatlarni sozlang: `options` obyektini yozing. “Yordamchi kod”dagi `simulate(calls, options)` SDK’dagi tartibni takrorlaydi: `PreToolUse` hook’lari → `disallowedTools` → `allowedTools` → `canUseTool` → rad.

- `allowedTools` (so‘ramasdan) — `Read`, `Grep`, `Glob`, `Bash(pnpm test *)`;
- `disallowedTools` (mumkin emas) — `WebFetch`, `Bash(curl *)`;
- `permissionMode: 'dontAsk'`, `maxTurns` 1–30;
- `systemPrompt` — `claude_code` preset’i va `append`;
- `hooks.PreToolUse`, matcher `Edit|Write` — `file_path` da `.env` yoki `prisma/migrations/` bo‘lsa `{ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'himoyalangan fayl' } }`, aks holda `{}`;
- `canUseTool` — `Edit`/`Write` faqat `src/` yoki `tests/` ichida: `{ behavior: 'allow', updatedInput: input }`, aks holda `{ behavior: 'deny', message: 'faqat src/ va tests/' }`. Boshqa hamma narsa — `{ behavior: 'deny', message: 'ruxsat yo‘q' }`.
::: ans
```js
const protect = async input => {
  const f = String(input.tool_input?.file_path ?? '')
  return /\.env|prisma\/migrations\//.test(f)
    ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'himoyalangan fayl' } }
    : {}
}

async function canUseTool(name, input) {
  if (name === 'Edit' || name === 'Write') {
    return /(^|\/)(src|tests)\//.test(String(input.file_path ?? ''))
      ? { behavior: 'allow', updatedInput: input }
      : { behavior: 'deny', message: 'faqat src/ va tests/' }
  }
  return { behavior: 'deny', message: 'ruxsat yo‘q' }
}

const options = {
  allowedTools: ['Read', 'Grep', 'Glob', 'Bash(pnpm test *)'],
  disallowedTools: ['WebFetch', 'Bash(curl *)'],
  permissionMode: 'dontAsk',
  maxTurns: 20,
  systemPrompt: { type: 'preset', preset: 'claude_code', append: 'Faqat src/ va tests/ ni o‘zgartir.' },
  hooks: { PreToolUse: [{ matcher: 'Edit|Write', hooks: [protect] }] },
  canUseTool,
}
```
Qatlamlar tartibi muhim: hook `.env` ni `canUseTool` ga yetmasdan to‘xtatadi, `disallowedTools` esa `allowedTools` dan ustun.
:::
::::

:::: ex qiyin | To‘plamli ishga tushirish
Ko‘p faylga bir xil ishni agentga bajartiradigan `runBatch(items, runOne, { concurrency = 2, maxCostUsd = Infinity, retries = 1 } = {})` ni yozing. `runOne(item)` `{ ok, cost }` qaytaradi yoki xato beradi.

- Bir vaqtda ko‘pi bilan `concurrency` ta.
- Yangisini boshlashdan oldin jami xarajat `>= maxCostUsd` bo‘lsa, u va qolganlari — `skipped`.
- Xatoda `retryable: true` bo‘lsa, `retries` martagacha qayta uriniladi (o‘sha o‘rinda), aks holda — `failed`. `ok: false` ham — `failed`.

Natija: `{ ok, failed, skipped, cost }`. Massivlar `items` tartibida, `cost` 2 xonagacha yaxlitlangan.
::: ans
```js
async function runBatch(items, runOne, { concurrency = 2, maxCostUsd = Infinity, retries = 1 } = {}) {
  const status = new Array(items.length)
  let cost = 0, next = 0
  async function worker() {
    while (next < items.length) {
      const i = next++
      if (cost >= maxCostUsd) { status[i] = 'skipped'; continue }
      for (let attempt = 0; ; attempt++) {
        try {
          const r = await runOne(items[i])
          cost += r.cost || 0
          status[i] = r.ok ? 'ok' : 'failed'
          break
        } catch (e) {
          if (e && e.retryable && attempt < retries) continue
          status[i] = 'failed'
          break
        }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker))
  const pick = s => items.filter((_, i) => status[i] === s)
  return { ok: pick('ok'), failed: pick('failed'), skipped: pick('skipped'), cost: Math.round(cost * 100) / 100 }
}
```
Haqiqiy versiyada `runOne` — `claude --bare -p … --output-format json` ni `child_process` bilan ishga tushiradi va `total_cost_usd` ni o‘qiydi; har element o‘z worktree’sida.
:::
::::

::: q
1. `claude -p`, GitHub Actions, Agent SDK va Messages API — qaysi birini qachon tanlaysiz?
   = **`claude -p`** — skript yoki bitta CI qadami. **GitHub Actions** — PR va issue hodisalari, `@claude`, jadval. **Agent SDK** — agent sizning **mahsulotingiz** ichida ishlasa: o‘z UI’ingiz, o‘z ruxsat mantig‘ingiz. **Messages API** — fayl va terminal kerak emas: chat, tasniflash, matn. Oddiysidan boshlang.
2. `claude -p` qaysi ruxsat rejimida boshlanadi va bu nimani anglatadi?
   = **Manual** (`default`) rejimda. Interaktivdan farqi — so‘raydigan odam yo‘q, shuning uchun ruxsat so‘raladigan har chaqiruv **rad etiladi**: agent faylni o‘qiydi, lekin tahrir va buyruqlar o‘tmaydi. Keraklisini aniq bering: `--allowedTools "Read,Edit,Bash(pnpm test *)"`, CI’da esa rejimni ham yozib qo‘ying.
3. `--bare` nima qiladi va begona repo’da nega muhim?
   = Loyiha va shaxsiy muhitni o‘qimaydi: hook, skill, subagent, `.mcp.json`, `CLAUDE.md` avtomatik yuklanmaydi — faqat bayroqda berganingiz. Ikki foyda: natija hamma mashinada bir xil, va begona repo’dagi hook yoki MCP server **ishonch oynasisiz** ishga tushib ketmaydi. Notanish kod bilan ishlaydigan CI uchun — standart tanlov.
4. `--output-format json` natijasidagi asosiy maydonlar qaysilar?
   = `subtype` (`success`, `error_max_turns`, …) va `is_error` — muvaffaqiyatmi; `result` — matn, `structured_output` — `--json-schema` bilan; `session_id` — davom ettirish uchun; `num_turns`, `total_cost_usd`, `usage` — sarf; `permission_denials` — nima rad etildi. Skript faqat `result` ga emas, avval `is_error` ga qarasin.
5. `claude-code-action` ning interaktiv va avtomatlashtirish rejimlari qanday farqlanadi?
   = `prompt` **berilmasa** — interaktiv: kimdir issue yoki PR’da `@claude` deb yozsa ishlaydi va javobni o‘sha yerga izoh qiladi. `prompt` **berilsa** — avtomatlashtirish: hodisa bo‘lishi bilan (PR ochildi, har dushanba) o‘sha topshiriqni bajaradi. `@v1` da rejim shu bo‘yicha o‘zi aniqlanadi.
6. Kim `@claude` ni ishga tushira oladi va nega bot’lar cheklangan?
   = Faqat repo’ga **yozish huquqi** bor odam. Aks holda ochiq repo’da istalgan kishi izoh yozib, sizning hisobingizdan va token huquqlaringiz bilan agentni boshqarardi. Bot’lar esa `allowed_bots` da ko‘rsatilmasa cheklanadi: ikki bot bir-biriga javob yozib, cheksiz va pullik aylanishga tushib qolmasin.
7. SDK’da `allowedTools`, `disallowedTools`, `canUseTool` va hook’lar qanday tartibda ishlaydi?
   = `PreToolUse` hook → `disallowedTools` va `deny` → rejim va `allowedTools` → hech biri hal qilmasa `canUseTool` → aks holda rad. Muhim: `allowedTools` — “faqat shular” emas, “shularni **so‘ramay**”; cheklash uchun `disallowedTools` yoki `dontAsk`. `allowedTools` ga tushgan chaqiruv `canUseTool` ga umuman yetib bormaydi.
8. Nazoratsiz agentni xavfsiz qilishning yettita chorasi qaysilar?
   = 1. Minimal asboblar.
   2. Minimal token huquqi (`contents: read`).
   3. Kim ishga tushira olishi cheklangan.
   4. Qadam, pul va vaqt chegarasi.
   5. Izolyatsiya: konteyner, tarmoq ro‘yxati, `--bare`.
   6. Natija odamga: agent PR ochadi, merge’ni odam qiladi.
   7. Kuzatuv: xarajat, rad etilganlar, transkript.

   [CI’dagi hujumni ko‘ring](#lab-agent-ci)
:::

::: src
- [Claude Code: Run Claude Code programmatically (headless)](https://code.claude.com/docs/en/headless)
- [Claude Code: GitHub Actions](https://code.claude.com/docs/en/github-actions)
- [anthropics/claude-code-action (GitHub)](https://github.com/anthropics/claude-code-action)
- [Claude Agent SDK: Overview](https://code.claude.com/docs/en/agent-sdk/overview)
- [Claude Agent SDK: TypeScript reference](https://code.claude.com/docs/en/agent-sdk/typescript)
- [Claude Code: Best practices — run Claude from a script](https://code.claude.com/docs/en/best-practices)
:::
