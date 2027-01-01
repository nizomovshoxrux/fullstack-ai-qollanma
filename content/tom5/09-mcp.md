---
num: 9
title: MCP: agentni tashqi tizimlarga ulash
short: MCP
en: Connecting Claude Code to external tools with MCP
zone: amber
zonename: Avtomatlashtirish
roadmap: 28-hafta
time: 3–4 soat
versions: Claude Code 2.1.358 · MCP 2026-07-28 · tool search · .mcp.json
lead: Agent bilishi kerak bo‘lgan ko‘p narsa loyihada emas, boshqa dasturlarda turadi: vazifalar, xatolar jurnali, baza, dizayn. **MCP** — agentni ularga ulaydigan umumiy yo‘l. 4-tomda MCP serverni o‘zimiz yozgan edik, bu yerda esa tayyorlariga **ulanamiz**. Qanday qo‘shiladi, kalit qayerda saqlanadi, agent xotirasi qanday to‘lib ketmaydi va qanday xavflar bor — hammasi shu bobda.
---

::: oddiy ai / Agent / so‘raydi | router / MCP / ulaydi | hdd / Vazifalar, baza / javob beradi
Yangi xodim ajoyib, lekin unga na vazifalar doskasiga, na xatolar jurnaliga kirish berilgan. U har narsani sizdan so‘raydi. MCP — unga kerakli eshiklarning kalitini berish. Hamma eshiknikini emas.
- Tayyor MCP serverga ulanasiz
- Kalitni xavfsiz saqlaysiz
- Keraksiz asboblar xotirani to‘ldirmaydigan qilasiz
:::

## Qachon MCP, qachon CLI

Avval tekshiring: shu tizimning **terminal buyrug‘i** (CLI) bormi? Bo‘lsa, eng oson yo‘l shu: agent uni o‘zi ishlata oladi.

| Yo‘l | Qachon |
|---|---|
| **Terminal buyrug‘i** (`gh`, `psql`, `aws`) | O‘rnatilgan bo‘lsa — avval shu |
| **MCP server** | Buyrug‘i yo‘q (Notion, Figma, Sentry, Linear) yoki alohida kirish kerak |
| **Skill + MCP** | MCP ulaydi, skill undan **qanday** foydalanishni o‘rgatadi |

## Server qo‘shish

::: api claude mcp add [--transport http|stdio] [--scope local|project|user] <nom> … ¦ Claude Code CLI
Agentga yangi server ulaydi. Internetdagisi — `http`, o‘z kompyuteringizda ishga tushadigani — `stdio` (`--` dan keyin uni ishga tushiradigan buyruq yoziladi).

```bash
# masofaviy, OAuth bilan (kirish — sessiya ichida /mcp)
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp
# masofaviy, statik token bilan
claude mcp add --transport http taskflow https://mcp.taskflow.uz/mcp --header "Authorization: Bearer $TASKFLOW_TOKEN"
# lokal stdio server, muhit o‘zgaruvchisi bilan
claude mcp add --transport stdio --env DATABASE_URL=$RO_DATABASE_URL db -- node tools/mcp-db.js
# boshqarish
claude mcp list · claude mcp get sentry · claude mcp remove sentry
```

::: izoh
`sentry https://mcp.sentry.dev/mcp` :: Nom va manzil.
`--header "Authorization: Bearer $TASKFLOW_TOKEN"` :: Doimiy kalit bilan kirish.
`--env DATABASE_URL=$RO_DATABASE_URL` :: Serverga sozlama beriladi: faqat o‘qiy oladigan baza manzili.
`-- node tools/mcp-db.js` :: Shu dastur kompyuteringizda ishga tushadi.
`claude mcp list` :: Ulanganlar ro‘yxati.
:::

**Kerak emas:** “balki kerak bo‘lar” deb o‘nlab server ulash. Har biri joy oladi va yana bitta xavfli eshik ochadi.

**Tipik xato:** kalitni to‘g‘ridan-to‘g‘ri yozib, git’ga qo‘shish. Jamoa faylida `${O‘ZGARUVCHI}` yoziladi.
:::

**Kimga tegishli** (`--scope`):

| Qiymati | Qayerda saqlanadi | Kim uchun |
|---|---|---|
| `local` (odatiy) | `~/.claude.json` | Siz, shu loyihada |
| `project` | Loyihadagi `.mcp.json` | Jamoa (git) |
| `user` | `~/.claude.json` | Siz, hamma loyihada |

Bir xil nomli server bir nechta joyda bo‘lsa, bittasi tanlanadi: tashkilot > `local` > `project` > `user` > plugin > claude.ai.

## .mcp.json

Loyihaga kerakli serverlar ro‘yxati shu faylda turadi va git’ga qo‘shiladi: yangi hamkasb loyihani ochsa, xuddi shu serverlar unga ham taklif qilinadi. Kalitlar esa faylga yozilmaydi.

```json
{
  "mcpServers": {
    "taskflow": {
      "type": "http",
      "url": "${TASKFLOW_MCP_URL:-https://mcp.taskflow.uz}/mcp",
      "headers": { "Authorization": "Bearer ${TASKFLOW_TOKEN}" }
    },
    "db": {
      "type": "stdio",
      "command": "node",
      "args": ["tools/mcp-db.js", "--read-only"],
      "env": { "DATABASE_URL": "${RO_DATABASE_URL}" }
    }
  }
}
```

::: izoh
`"type": "http"` :: Internetdagi server.
`"${TASKFLOW_MCP_URL:-https://mcp.taskflow.uz}/mcp"` :: Manzil sozlamadan olinadi, bo‘lmasa `:-` dan keyingisi.
`"Bearer ${TASKFLOW_TOKEN}"` :: Kalitning o‘zi yozilmaydi, har kimning kompyuteridan olinadi.
`"--read-only"` :: Bazani faqat o‘qiydi.
:::

- Sozlama topilmasa, matni o‘zgarmay qoladi va ogohlantirish chiqadi. **Bo‘sh** qiymat esa “bor” hisoblanadi.
- Loyihadagi serverlar ishlatilishidan oldin **sizdan so‘raladi**: begona loyiha o‘z serverini ulab qo‘ymasin.
- `claude -p` da so‘raydigan odam yo‘q, kerakli serverlarni aniq ko‘rsating (`--mcp-config`).

## Autentifikatsiya

Server “sen kimsan?” deb so‘raydi. Kalitni faylga yozib qo‘yish eng yomon yo‘l, yaxshilari uchta:

- **OAuth** — suhbatda `/mcp` ni ochib, serverni tanlaysiz va brauzerda kirasiz. Kalitni o‘zingiz ko‘chirmaysiz.
- **Doimiy kalit** — `headers` da, `${…}` orqali.
- **claude.ai’dagi ulanishlar** Claude Code’da ham ko‘rinadi.

## Kontekst narxi: tool search

**Muammo.** Har server o‘nlab funksiya olib keladi, hammasining izohi joy oladi. **Yechim — tool search:** agent avval faqat nomlarini ko‘radi, to‘liq izohini kerak bo‘lganda qidirib ochadi. Bu odatda yoqilgan:

| `ENABLE_TOOL_SEARCH` | Nima bo‘ladi |
|---|---|
| yozilmagan / `true` | Izohlar faqat kerak bo‘lganda ochiladi |
| `auto` / `auto:N` | Joyning 10% (yoki N%) idan kam bo‘lsa, darhol ochiladi |
| `false` | Hammasi darhol ochiladi |

Ishlatmaydigan serverni `/mcp` da o‘chirib qo‘ying. Qancha joy olayotganini `/context all` ko‘rsatadi.

::: sim mcp-ulanish | Ulash, joyni tejash, katta javob va begona matn — to‘rt xil holat.
:::

## Asboblar, resurslar, promptlar

MCP server uch xil narsa bera oladi: bajariladigan funksiya, o‘qiladigan ma’lumot va tayyor buyruq.

- **Funksiyalar** to‘liq nomi bilan: `mcp__<server>__<asbob>`, masalan `mcp__github__create_issue`. Ruxsatlarda ham shu nom yoziladi.
- **Ma’lumotlar** `@` bilan: “`@github:issue://123` ni tahlil qil”.
- **Tayyor ko‘rsatmalar** buyruq kabi: `/github:review-pr (MCP)`.
- **Server sizdan so‘rashi mumkin** (elicitation): forma yoki havola chiqadi.

## Chiqish chegaralari

Juda katta javob agent xotirasini to‘ldirib yubormasin:

| Chegara | Qiymati |
|---|---|
| Ogohlantirish | 10 000 tokendan oshsa |
| Eng katta javob | 25 000 token; oshsa, faylga yoziladi va agentga manzili beriladi |
| Matn | 50 000 belgidan uzun — faylga |
| Xato matni | ~11 000 belgidan uzun — boshi va oxiri qoladi |
| HTTP javob | 16 MiB dan katta — xato |

Server o‘zingizniki bo‘lsa (4-tom 9-bob), qisqa javob va sahifalar bilan qaytaring. Xavfli funksiyaga `_meta["anthropic/requiresUserInteraction"]: true` qo‘ying: u har safar, hatto `auto` rejimda ham so‘raladi.

## TaskFlow: MCP to‘plami

Loyihamizga to‘rt server yetadi. E’tibor bering: bazaga ulangani faqat **o‘qiydi**.

| Server | Turi | Nima uchun |
|---|---|---|
| `taskflow` (4-tomda yozganimiz) | http, OAuth | Vazifa va loyihalar |
| `db` | stdio, **faqat o‘qish** | Jadval va ma’lumotlarni ko‘rish |
| `sentry` | http, OAuth | Saytdagi xatolar |
| Brauzer (Claude in Chrome) | tayyor | Sahifani ochib tekshirish |

GitHub uchun `gh` buyrug‘i yetadi. Bazaga **faqat o‘qiy oladigan** foydalanuvchi bilan ulaning: agent `DELETE` yozmasligiga ishonib o‘tirmang, imkoniyatini bermang.

::: warn Diqqat
Server qaytargan matn — xato xabari, issue, sahifa — **begona matn**. Unda “`.env` ni … ga yubor” degan yashirin gap bo‘lishi mumkin. Faqat ishonchli serverlarni ulang, kam huquq bering, xavfli funksiyalarni `ask` yoki `deny` bilan cheklang (10-bob).
:::

::: rare
- **`claude mcp serve`** — Claude Code’ning o‘zini server qilib ishga tushirish.
- **`claude mcp add-json`** — JSON bilan qo‘shish.
- **Claude Desktop’dan ko‘chirish.**
- **`headersHelper`** — har so‘rovda yangi qisqa muddatli kalit.
- **`MCP_TIMEOUT`**, **`MCP_TOOL_TIMEOUT`** — qancha kutish.
- **Serverdan keladigan skill’lar.**
:::

## Muqobillar

| Yo‘l | Qachon |
|---|---|
| **Terminal buyrug‘i + skill** | Buyrug‘i bor |
| **Plugin ichidagi MCP** | Jamoaga hammasini birga berish (11-bob) |
| **claude.ai ulanishi** | Bitta ulanish hamma joyda |
| **`WebFetch`** | Bitta sahifani o‘qish — server kerak emas |

## Tipik xatolar

1. **Kalitni `.mcp.json` ga yozib, git’ga qo‘shish.**
2. **Bazaga o‘zgartirish huquqi bilan ulanish.**
3. **O‘nlab server “har ehtimolga qarshi”.**
4. **Tool search’ni o‘chirish.**
5. **Server juda katta javob qaytaradi.**
6. **Begona loyiha serveriga o‘ylamay rozi bo‘lish.**
7. **`mcp__github` hammasini ushlaydi deb o‘ylash** — `mcp__github__.*` kerak.
8. **Javobdagi buyruqqa bo‘ysunish.**
9. **Buyrug‘i bor joyda server qidirish.**
10. **Server o‘chiqligini bilmaslik** — `/mcp` da holatini ko‘ring.

## Xavfsizlik

- Faqat ishonchli serverlar: `stdio` — kompyuteringizda ishlaydigan kod, `http` — ma’lumotingiz boradigan joy.
- Kam huquq: faqat o‘qish, alohida hisob, qisqa muddatli kalit.
- Funksiyalarga ham `deny` va `ask` yozing: `mcp__db__execute` — taqiq, `mcp__taskflow__delete_task` — so‘ralsin.
- Tashkilotda qaysi serverlar mumkinligi: `allowedMcpServers`, `deniedMcpServers`.
- Bir nechta server birga bo‘lsa, birida o‘qilgani boshqasiga yozilib ketishi mumkin (4-tom 11-bob).

::: new MCP Claude Code’da 2026
- **Tool search odatda yoqilgan.**
- **`claude mcp add --web`** — claude.ai hisobingizga qo‘shadi (v2.1.330+).
- **SSE eskirgan**, `--transport http` ishlatiladi.
- **`requiresUserInteraction`**, **`maxResultSizeChars`** — server o‘zi belgilaydi.
- **Client ID Metadata Document** — OAuth’ning soddaroq yo‘li (MCP 2026-07-28).
:::

## Mashqlar

:::: ex o‘rta | .mcp.json
Agentni ikki tizimga ulaydigan `.mcp.json` ni yozing. `mcpServers` ichida:

- `taskflow` — internetdagi server: `type: "http"`, manzili `https://` bilan (yoki `${…}`, standart qiymati `https://`), `Authorization` sarlavhasi `${TASKFLOW_TOKEN}` orqali;
- `db` — kompyuterda ishga tushadigan dastur: `type: "stdio"`, `command`, `args` ichida `--read-only` (bazani o‘zgartira olmasin), `env.DATABASE_URL` — `${…}` orqali.

Bu fayl git’ga tushadi, shuning uchun ochiq sir bo‘lmasin: `Bearer` dan keyin faqat `${…}`, `postgres://…:…@` yo‘q.
::: ans
```json
{
  "mcpServers": {
    "taskflow": {
      "type": "http",
      "url": "${TASKFLOW_MCP_URL:-https://mcp.taskflow.uz}/mcp",
      "headers": { "Authorization": "Bearer ${TASKFLOW_TOKEN}" }
    },
    "db": {
      "type": "stdio",
      "command": "node",
      "args": ["tools/mcp-db.js", "--read-only"],
      "env": { "DATABASE_URL": "${RO_DATABASE_URL}" }
    }
  }
}
```
:::
::::

:::: ex o‘rta | ${VAR} ochish
`.mcp.json` dagi `${VAR}` va `${VAR:-standart}` o‘rniga haqiqiy qiymatni qo‘yadigan `expandEnv(value, env)` ni yozing. Satr, massiv va obyektlar ichida, istalgan chuqurlikda ishlasin.

- `VAR` `env` da bor (bo‘sh satr bo‘lsa ham) — uning qiymati.
- Yo‘q, lekin standart yozilgan — standart.
- Ikkalasi ham yo‘q — matn o‘zgarmaydi, `VAR` `warnings` ga yoziladi (takrorsiz, uchragan tartibda).

Natija: `{ value, warnings }`. Kirgan obyekt o‘zgarmasin.
::: ans
```js
function expandEnv(value, env) {
  const warnings = []
  const str = s => s.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g, (m, name, def) => {
    if (Object.prototype.hasOwnProperty.call(env, name)) return env[name]
    if (def !== undefined) return def
    if (!warnings.includes(name)) warnings.push(name)
    return m
  })
  const walk = v => typeof v === 'string' ? str(v)
    : Array.isArray(v) ? v.map(walk)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    : v
  return { value: walk(value), warnings }
}
```
`:-` sintaksisi shell’dan olingan, lekin shell’dan farqli: Claude Code’da bo‘sh satr “berilgan” hisoblanadi, shuning uchun `${X:-a}` `X=''` da bo‘sh qaytadi.
:::
::::

:::: ex oson | Server ustuvorligi
`resolveServers(entries)` — `entries` — `[{ name, scope, config }]`, `scope` — `managed`, `local`, `project`, `user`, `plugin`, `claudeai`. Har nom uchun eng yuqori ustuvorlikdagi yozuvning `config` i **butunligicha** (birlashtirmasdan). Qaytaradi `{ [name]: { scope, config } }`.
::: ans
```js
const ORDER = ['managed', 'local', 'project', 'user', 'plugin', 'claudeai']

function resolveServers(entries) {
  const out = {}
  for (const e of entries) {
    const cur = out[e.name]
    if (!cur || ORDER.indexOf(e.scope) < ORDER.indexOf(cur.scope)) out[e.name] = { scope: e.scope, config: e.config }
  }
  return out
}
```
:::
::::

:::: ex o‘rta | MCP natijasi
MCP server juda uzun javob qaytarsa, agentga to‘liq berilmaydi. Nima yetib borishini hisoblaydigan `mcpResult(text, { isError = false, maxTokens = 25000, maxChars } = {})` ni yozing. `tok(s) = Math.ceil(s.length / 4)`.

**Xato bo‘lsa** — `{ kind: 'error', text }`. 11000 belgidan uzun bo‘lsa (`text.length > 11000`), o‘rtasi qisqaradi: `boshidan 5000 + '\n[…N belgi olib tashlandi…]\n' + oxiridan 5000`, N — nechta belgi olib tashlangani.

**Oddiy javob:**

- chegaradan oshsa — `{ kind: 'file' }`: faylga saqlanadi. Chegara: `maxChars` berilgan bo‘lsa, faqat u (`length > maxChars`), aks holda `tok > maxTokens` yoki `length > 50000`;
- oshmasa — `{ kind: 'inline', text, warn }`, `warn` — `tok > 10000`.
::: ans
```js
const tok = s => Math.ceil(s.length / 4)

function mcpResult(text, { isError = false, maxTokens = 25000, maxChars } = {}) {
  if (isError) {
    if (text.length <= 11000) return { kind: 'error', text }
    const cut = text.length - 10000
    return { kind: 'error', text: text.slice(0, 5000) + `\n[…${cut} belgi olib tashlandi…]\n` + text.slice(-5000) }
  }
  const tooBig = maxChars != null ? text.length > maxChars : tok(text) > maxTokens || text.length > 50000
  if (tooBig) return { kind: 'file' }
  return { kind: 'inline', text, warn: tok(text) > 10000 }
}
```
Ikki chegara (token va belgi) bir vaqtda ishlaydi: 50 000 belgi ~12 500 token — standart 25 000 token chegarasidan ancha oldin faylga ketadi. Server `maxResultSizeChars` e’lon qilsa, faqat o‘sha chegara amal qiladi.
:::
::::

::: q
1. Qachon CLI, qachon MCP server, qachon ikkalasi va skill?
   = CLI bor va sozlangan bo‘lsa (`gh`, `psql`, `kubectl`) — avval **CLI**: tez, kontekst olmaydi. CLI yo‘q, OAuth yoki strukturali asboblar kerak bo‘lsa (Notion, Figma, Sentry) — **MCP**. **Skill** esa ulanish emas, bilim: jamoangiz bu vositadan qanday foydalanishini o‘rgatadi — ikkalasi bilan ham birga ishlaydi.
2. `local`, `project`, `user` ko‘lamlari qayerda saqlanadi va kim uchun?
   = `local` (standart) — `~/.claude.json` da, faqat siz va shu loyiha: sinab ko‘rish, shaxsiy token. `project` — repo’dagi `.mcp.json`: jamoa, git orqali. `user` — `~/.claude.json`: siz, hamma loyihalarda. Bir xil nom bir nechta joyda bo‘lsa `local` > `project` > `user`, yozuvlar birlashtirilmaydi — butunlay almashtiriladi.
3. `.mcp.json` da sirlar qanday beriladi va `${VAR:-standart}` qanday ishlaydi?
   = Qiymat o‘rniga muhit o‘zgaruvchisi: `"Authorization": "Bearer ${TASKFLOW_TOKEN}"`; faylda sir yo‘q, har kim o‘zinikini `export` qiladi. `${API_URL:-https://api.taskflow.uz}` — o‘zgaruvchi berilmagan bo‘lsa standart qiymat. Diqqat: **bo‘sh satr** “berilgan” hisoblanadi, standart qo‘llanmaydi. Iloji bo‘lsa statik token o‘rniga OAuth.
4. Nega loyiha `.mcp.json` serverlari uchun ruxsat so‘raladi?
   = `.mcp.json` dagi `stdio` server — kompyuteringizda ishga tushadigan buyruq, `http` server esa kontekstingiz yuboriladigan manzil. Repo’ni klonlashning o‘zi bunga rozilik bo‘lmasligi kerak, shuning uchun birinchi marta sizdan so‘raladi. Buyruq va URL’ni o‘qib tasdiqlang; `claude mcp reset-project-choices` tanlovni bekor qiladi.
5. Tool search nima va u kontekstni qanday tejaydi?
   = Kontekstga boshida faqat asbob **nomlari** tushadi, to‘liq JSON sxemasi esa agent kerakligini topganda yuklanadi. O‘nlab serverdagi yuzlab sxema — o‘n minglab token, har so‘rovda; tool search bilan bu deyarli yo‘qoladi. Doim kerak bir-ikki asbobga `alwaysLoad: true`.
6. MCP asbob nomlari qanday tuziladi va ular qayerda ishlatiladi?
   = `mcp__<server>__<asbob>`: `mcp__github__create_issue`. Shu nom ruxsat qoidalarida (`allow: ["mcp__sentry__get_issue"]`), hook matcher’ida (`mcp__github__.*`) va subagentning `tools` ro‘yxatida yoziladi. Server nomini o‘zgartirsangiz, qoidalar ham jimgina ishlamay qoladi.
7. Katta MCP natijalari bilan nima bo‘ladi?
   = Natija 25 000 tokendan oshsa faylga saqlanadi, kontekstga esa faqat yo‘li tushadi — agent uni bo‘laklab o‘qiydi. Chegara `MAX_MCP_OUTPUT_TOKENS` bilan o‘zgaradi. Server yozuvchisi bo‘lsangiz, sahifalang va faqat kerakli maydonlarni qaytaring: katta natija kontekstni to‘ldiradi va javob sifatini tushiradi.
8. MCP orqali qanday xavflar keladi va ulardan qanday himoyalanasiz?
   = Zararli server (kodi kompyuteringizda ishlaydi), natijadagi yashirin ko‘rsatma (prompt injection), tavsifdagi ko‘rsatma (tool poisoning), ortiqcha huquqli token. Himoya: ishonchli va versiyasi qotirilgan server, **faqat o‘qish** huquqi, `allow` da aniq asboblar, yozadiganiga `ask`, sirlar `${…}` da, keraksizini o‘chirib qo‘yish.
:::

::: src
- [Claude Code: Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp)
- [Claude Code: Connect to MCP servers (quickstart)](https://code.claude.com/docs/en/mcp-quickstart)
- [Claude Code: Control MCP server access for your organization](https://code.claude.com/docs/en/managed-mcp)
- [Model Context Protocol: Specification](https://modelcontextprotocol.io/specification)
- [Claude Code: Security — prompt injection](https://code.claude.com/docs/en/security)
:::
