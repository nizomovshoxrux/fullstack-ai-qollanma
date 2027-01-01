---
num: 11
title: Plugin’lar: skill, agent, hook va MCP’ni jamoaga tarqatish
short: Plugin’lar
en: Plugins and marketplaces — packaging and distributing Claude Code extensions
zone: coral
zonename: Xavfsizlik va jamoa
roadmap: 28-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · plugin.json · marketplace.json · claude plugin eval
lead: Oldingi boblarda skill, tekshiruvchi agent, hook va MCP sozlamalarini yozdik. Ular bitta loyihaning `.claude/` papkasida turibdi. Boshqa loyihada ham kerak bo‘lsa-chi? O‘n kishilik jamoaga bir xil versiyada yetkazish kerak bo‘lsa-chi? **Plugin** shularning hammasini bitta paketga yig‘adi: nomi va versiyasi bor, bitta buyruq bilan o‘rnatiladi. Bobda uning tuzilishi, tarqatish, yangilash va foydasini sinash tushuntiriladi.
---

::: oddiy quti / Plugin / hammasi ichida | router / Katalog / tarqatadi | laptop / Jamoa / bitta buyruq
Har yangi xodimga “bolg‘ani falonchidan, mixni pistonchidan ol” demaysiz: tayyor asboblar qutisini berasiz. Plugin — skill, hook va sozlamalar solingan shunday quti. Versiyasi bor, hamma bir xilini oladi.
- Sozlamalaringizni bitta paketga yig‘asiz
- Jamoaga bir xil versiyada tarqatasiz
- Begona plugin’ni tekshirib o‘rnatasiz
:::

## Plugin nima

**Bu nima.** Claude Code uchun qo‘shimchalar paketi: ichida skill, yordamchi agent, hook, MCP sozlamasi bo‘lishi mumkin.

| | `.claude/` papkasi | Plugin |
|---|---|---|
| Qayerda ishlaydi | Faqat shu loyihada | Istalgan loyihada |
| Nomi | `/deploy` | `/taskflow-dev:deploy` — plugin nomi bilan |
| Versiyasi | Loyiha bilan birga | O‘zining versiyasi va yangilanishi |
| Sozlash | Qo‘lda | O‘rnatishda so‘raydi, sirni himoyalangan joyda saqlaydi |
| Qachon | Bitta loyiha qoidalari | Bir nechta loyiha yoki jamoa |

**Tartibi:** avval `.claude/` da yozib sinang. Ikkinchi joyda kerak bo‘lganda plugin qiling.

::: sim plugin-ichi | Har fayl va papkani bosing: nima uchun va qanday xato qilinadi?
:::

## Tuzilma

Plugin — oddiy papka: ichida skill’lar, hook’lar, yordamchilar va bitta pasporti (`plugin.json`) bor.

```text
taskflow-dev/
├── .claude-plugin/
│   └── plugin.json          # manifest (ixtiyoriy, lekin tavsiya)
├── skills/
│   ├── prisma-migrate/SKILL.md
│   └── api-endpoint/SKILL.md
├── agents/
│   └── reviewer.md
├── hooks/
│   └── hooks.json           # { "hooks": { ... } } o‘rami bilan
├── scripts/
│   └── protect-files.sh
├── .mcp.json                # MCP serverlar
├── .lsp.json                # til serverlari (ixtiyoriy)
├── bin/                     # Bash PATH’iga qo‘shiladi
└── evals/                   # claude plugin eval holatlari
```
Eng muhim qoida: `.claude-plugin/` ichida faqat `plugin.json` turadi, qolgan hammasi **tashqarisida**. Plugin ichiga qo‘yilgan `CLAUDE.md` o‘qilmaydi, ko‘rsatmani skill’ga yozing.

## plugin.json

::: api .claude-plugin/plugin.json ¦ plugin manifest
Plugin’ning pasporti: nomi, versiyasi, kim yozgani va o‘rnatishda nima so‘ralishi. Faqat `name` shart.

```json
{
  "name": "taskflow-dev",
  "version": "1.2.0",
  "description": "TaskFlow: Prisma migratsiyalari, API endpoint skill’lari, reviewer va himoya hook’lari",
  "author": { "name": "TaskFlow jamoasi", "email": "dev@taskflow.uz" },
  "repository": "https://github.com/taskflow-uz/claude-plugins",
  "license": "MIT",
  "keywords": ["nestjs", "prisma", "review"],
  "agents": ["./agents/reviewer.md"],
  "mcpServers": {
    "taskflow": {
      "type": "http",
      "url": "https://mcp.taskflow.uz/mcp",
      "headers": { "Authorization": "Bearer ${user_config.taskflow_token}" }
    }
  },
  "userConfig": {
    "taskflow_token": { "type": "string", "title": "TaskFlow token", "description": "Faqat o‘qish huquqli API token", "sensitive": true }
  }
}
```

::: izoh
`"name": "taskflow-dev"` :: Nomi. Skill’lar shu nom bilan chaqiriladi.
`"version": "1.2.0"` :: Versiyasi. O‘zgartirmaguningizcha odamlarda shu turadi.
`"agents": ["./agents/reviewer.md"]` :: Qaysi yordamchi agentlar bor.
`"Bearer ${user_config.taskflow_token}"` :: Kalit fayldan emas, odam kiritganidan olinadi.
`"sensitive": true` :: Sir: yashirin kiritiladi va himoyalangan joyda saqlanadi.
:::

Faqat `skills/` dan iborat oddiy plugin bu faylsiz ham ishlaydi.

**Tipik xato:** yo‘lni `agents/reviewer.md` deb yozish. Hamma yo‘l `./` bilan boshlanishi shart, `..` bilan tashqariga chiqib bo‘lmaydi.
:::

**`name`** — kichik harf va chiziqcha. `claude-`, `anthropic-` bilan boshlanadigan nomlar band.

**`version`** — yozilmasa, har commit’da yangilanaveradi.

**Papka va sozlama birga yozilsa:**

- `commands`, `agents`, `outputStyles` — sozlamada yozilgani papkaning **o‘rniga** o‘tadi.
- `skills` — papkaga **qo‘shiladi**.
- `hooks`, `mcpServers`, `lspServers` — **birlashadi**.

**Yo‘llar.** Plugin har kompyuterda boshqa joyga o‘rnatiladi, shuning uchun yo‘l o‘rniga shular yoziladi:

| Yozilishi | Nima | Nima uchun |
|---|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | Plugin turgan papka | Ichidagi skriptlar. Yangilanganda **almashadi**, u yerga hech narsa saqlamang |
| `${CLAUDE_PLUGIN_DATA}` | Plugin’ning doimiy papkasi | Saqlanib qolishi kerak bo‘lgan narsa |
| `${CLAUDE_PROJECT_DIR}` | Siz ochgan loyiha | Loyiha fayllari |

Hook buyrug‘ida yo‘lni qo‘shtirnoqqa oling: `"\"${CLAUDE_PLUGIN_ROOT}\"/scripts/protect-files.sh"`, aks holda bo‘sh joyli papkada buziladi.

**`userConfig`** — o‘rnatishda odamdan so‘raladigan narsa: turi (`type`), nomi (`title`), izohi (`description`) — uchalasi shart. Keyin `${user_config.KEY}` deb ishlatiladi. Hook’da esa boshqacha: `CLAUDE_PLUGIN_OPTION_<KEY>` orqali. Buyruq matniga to‘g‘ridan-to‘g‘ri qo‘yib bo‘lmaydi, bu xavfli.

## Mahalliy ishlab chiqish

Plugin’ni tarqatishdan oldin o‘z kompyuteringizda sinab ko‘rasiz: o‘rnatmasdan, to‘g‘ridan-to‘g‘ri papkadan ochib.

```bash
claude plugin validate ./taskflow-dev --strict   # manifest, yo‘llar, MCP yozuvlari; ogohlantirish = xato
claude --plugin-dir ./taskflow-dev               # o‘rnatmasdan bitta sessiyaga yuklash
# sessiya ichida, fayllarni o‘zgartirgandan keyin:
/reload-plugins
claude plugin details taskflow-dev               # har sessiyaga qancha token qo‘shadi
```

`claude plugin validate` hammasi to‘g‘ri yozilganini tekshiradi. CI’da `--strict` bilan ishlating: ogohlantirish ham xato hisoblanadi.

## Marketplace

**Bu nima.** Plugin’lar ro‘yxati: qaysilari bor va har birini **qayerdan** olish kerak. Oddiy git loyiha.

::: api .claude-plugin/marketplace.json ¦ marketplace manifest
Ro‘yxat fayli. Shart maydonlar: `name`, egasi (`owner.name`) va `plugins` — har birida nomi va manbasi (`source`).

```json
{
  "name": "taskflow-plugins",
  "owner": { "name": "TaskFlow jamoasi", "email": "dev@taskflow.uz" },
  "description": "TaskFlow ishlab chiqish plugin’lari",
  "plugins": [
    { "name": "taskflow-dev", "source": "./plugins/taskflow-dev", "description": "Skill’lar, reviewer, hook’lar, MCP" },
    {
      "name": "formatter",
      "description": "Prettier va ESLint hook’lari",
      "source": { "source": "github", "repo": "taskflow-uz/formatter-plugin", "ref": "v2.0.0", "sha": "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0" }
    }
  ]
}
```

::: izoh
`"source": "./plugins/taskflow-dev"` :: Plugin shu loyihaning o‘zida turibdi.
`"source": "github", "repo": "taskflow-uz/formatter-plugin"` :: Boshqa GitHub loyihasidan olinadi.
`"ref": "v2.0.0"` :: Qaysi versiya.
`"sha": "a1b2c3d4…` :: Aniq commit: keyin kimdir o‘zgartirsa ham shu kod keladi.
:::

Bitta plugin’ni shunchaki sinash uchun ro‘yxat kerak emas, `--plugin-dir` yetadi.

**Tipik xato:** yo‘lni `./` siz yozish. Yoki ro‘yxat faylining faqat internet manzilini berib, ichidagi `./` yo‘llar ishlashini kutish.
:::

**Plugin qayerdan olinishi:**

| Turi | Nima yoziladi | Qachon |
|---|---|---|
| Shu yerdagi papka | `"./plugins/x"` | Ro‘yxat bilan bitta loyihada |
| `github` | `repo`, `ref`, `sha` | Alohida GitHub loyihasi |
| `url` | `url`, `ref`, `sha` | GitLab va boshqa git |
| `git-subdir` | `url`, `path` | Katta loyihaning bitta papkasi |
| `npm` | `package`, `version`, `registry` | npm paketi |
| `archive` | `url`, `sha256` | Zip fayl |

`claude-plugins-official` kabi rasmiyga o‘xshash nomlar band: soxtalashtirib bo‘lmasin.

## O‘rnatish va ko‘lamlar

Telefondagi do‘kon kabi: avval do‘kon qo‘shiladi, keyin undan kerakli dastur o‘rnatiladi. **Ko‘lam** — kimga o‘rnatilishi: faqat sizga, loyihaga yoki hammaga.

```bash
# sessiya ichida
/plugin                                              # Discover · Installed · Marketplaces · Errors
/plugin marketplace add taskflow-uz/claude-plugins   # GitHub owner/repo (#ref bilan mahkamlash mumkin)
/plugin install taskflow-dev@taskflow-plugins        # tafsilotlar → ko‘lamni tanlash
# shell’dan (skriptlar, CI)
claude plugin marketplace add taskflow-uz/claude-plugins
claude plugin install taskflow-dev@taskflow-plugins --scope project
claude plugin list · claude plugin disable … · claude plugin uninstall …
```

Avval ro‘yxat qo‘shiladi (`marketplace add`), keyin undan plugin o‘rnatiladi (`install`). O‘rnatishdan oldin ichida **nima borligi** ko‘rsatiladi: skill, agent, hook, serverlar. Uni o‘qing.

| Kimga (`--scope`) | Qayerga yoziladi | Kim uchun |
|---|---|---|
| `user` | `~/.claude/settings.json` | Siz, hamma loyihada |
| `project` | `.claude/settings.json` (git) | Butun jamoa |
| `local` | `.claude/settings.local.json` | Siz, shu loyihada |
| `managed` | Tashkilot sozlamasi | Hamma, o‘chirib bo‘lmaydi |

Jamoa uchun loyihadagi `settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "taskflow-plugins": { "source": { "source": "github", "repo": "taskflow-uz/claude-plugins" } }
  },
  "enabledPlugins": { "taskflow-dev@taskflow-plugins": true }
}
```

::: izoh
`"extraKnownMarketplaces"` :: Qaysi ro‘yxatdan olinishi.
`"enabledPlugins": { "taskflow-dev@taskflow-plugins": true }` :: Shu plugin yoqilsin.
:::

::: warn Diqqat
Bu sozlama plugin’ni hamkasblarda **yoqadi**, lekin kompyuteriga **yuklab bermaydi**. Har kim bir marta `claude plugin install taskflow-dev@taskflow-plugins --scope project` ni ishlatadi yoki chiqqan taklifga rozi bo‘ladi.
:::

::: sim plugin | O‘rnatish, hamkasbda, yangilash va shubhali plugin: nima qayerga yoziladi?
:::

## Versiyalar va yangilanishlar

Plugin o‘zgarsa, buni jamoa qachon va qanday oladi? Kutilmagan yangilanish ham, umuman yangilanmaslik ham muammo.

- **O‘zi yangilanishi:** rasmiy ro‘yxatlarda yoqilgan, jamoanikida **o‘chiq**. `/plugin` → Marketplaces’dan yoqsa bo‘ladi.
- Qo‘lda: `claude plugin update taskflow-dev@taskflow-plugins`, keyin suhbatda `/reload-plugins`.
- `dependencies` — boshqa plugin ham kerak bo‘lsa, birga o‘rnatiladi.
- Qotirish: ro‘yxatda `sha` yozing.

## Plugin’ni sinash: `claude plugin eval`

**Nega kerak.** Plugin haqiqatan foyda beryaptimi, yangi versiyasi buzib qo‘ymadimi — raqam bilan bilish. Bir xil vazifa plugin bilan va usiz bajarilib, solishtiriladi:

```text
taskflow-dev/evals/
├── migration-safe/
│   ├── prompt.md          # frontmatter: max_turns, allowed_tools; tana — foydalanuvchi so‘rovi
│   └── graders/
│       ├── criteria.md    # type: llm — PASS/FAIL mezonlari
│       └── skill-fired.md # type: tool_used — skill chaqirildimi
└── ignores-unrelated/ …
```

```markdown
---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?prisma-migrate"'
---
```

::: izoh
`tool: Skill` :: Tekshiramiz: skill ochildimi?
`input_match:` :: Aynan `prisma-migrate` skill’i ochilganmi.
:::

Har vazifa **3 marta** bajariladi, chunki agent har safar biroz boshqacha ishlaydi. Natijada uchta son: plugin bilan (`WITH`), usiz (`W/OUT`) va farqi (`Δ`) — foydasi.

| Tekshiruvchi | Nimani tekshiradi | Narxi |
|---|---|---|
| `regex` | Javobda yoki faylda shu matn bormi | Bepul |
| `tool_used` | Asbob necha marta ishlatildi | Bepul |
| `tool_order` | Biri ikkinchisidan oldin bo‘ldimi | Bepul |
| `file_exists` | Fayl yaratildimi | Bepul |
| `llm` | Boshqa model baholaydi | Pullik |
| `baseline` | Oldingi namunadan yomon emasmi | Pullik |

```bash
claude plugin eval init                   # Claude holatlarni taklif qiladi va yozadi
claude plugin eval . --trust-plugin --json results.json --threshold 0.8 \
  --model claude-sonnet-5-6 --judge-model claude-haiku-5-5 --no-publish --max-cost-usd 20
```

::: izoh
`--threshold 0.8` :: Kamida 80 foiz o‘tishi kerak, aks holda CI to‘xtaydi.
`--model claude-sonnet-5-6` :: Modelni qotiring: model yangilansa, plugin buzilgandek ko‘rinmasin.
`--max-cost-usd 20` :: Shundan ortiq pul sarflamasin.
:::

Tugash kodi: `0` — hammasi yaxshi, `1` — natija past, `2` — pul chegarasi tugadi.

## Tashkilot

Katta jamoada har kim xohlaganini o‘rnatmasin desangiz, bir necha umumiy sozlama bor:

| Tashkilot sozlamasi | Nima qiladi |
|---|---|
| `enabledPlugins` | Majburiy plugin’lar, o‘chirib bo‘lmaydi |
| `extraKnownMarketplaces` | Ro‘yxatni hammaga oldindan qo‘shib qo‘yish |
| `strictKnownMarketplaces` | Faqat shu manbalardan o‘rnatish mumkin |
| `blockedMarketplaces` | Taqiqlangan manbalar |
| `disableCommandPluginSources` | Buyruq bilan olinadigan manbalarni o‘chirish |

claude.ai’da tashkilot yoqqan plugin’lar Claude Code’da ham o‘zi paydo bo‘ladi (`<name>@synced`).

## TaskFlow: `taskflow-dev` plugin’i

Oldingi boblarda yozganlarimizni bitta plugin’ga yig‘amiz:

| Nima | Qaysi bobdan | Plugin’da qayerda |
|---|---|---|
| `prisma-migrate`, `api-endpoint` skill’lari | 6-bob | `skills/` |
| `reviewer` tekshiruvchisi | 7-bob | `agents/reviewer.md` → `taskflow-dev:reviewer` |
| Himoya va formatlash hook’lari | 8-bob | `hooks/hooks.json`, `scripts/` |
| `taskflow` MCP serveri | 9-bob | `plugin.json`, kaliti — `userConfig` |
| Sinovlar | shu bob | `evals/` |

Faqat shu loyihaga oid narsalar (`CLAUDE.md`, ruxsatlar) plugin’ga **kirmaydi**. Plugin — “umuman qanday ishlaymiz”, loyiha — “bu loyihaning alohida qoidalari”.

::: rare
- **LSP serverlari** (`.lsp.json`) — agent funksiya qayerda yozilganini tez topadi.
- **Monitors** (`experimental.monitors`) — fonda biror narsani kuzatib, xabar beradi.
- **`bin/`** — terminalda ishlatiladigan qo‘shimcha dasturlar.
- **Output styles, themes, workflows** — javob uslubi, ko‘rinish, tayyor jarayonlar.
- **Mod’lar** — Claude Code ichida ishlaydigan kod: eng kuchli va eng xavfli tur.
- **`channels`** — chat dasturidan xabarlarni suhbatga olib kelish.
:::

## Muqobillar

| Nima | Qachon plugin o‘rniga |
|---|---|
| Loyihadagi `.claude/` | Bitta loyiha |
| `~/.claude/skills/`, `~/.claude/agents/` | Faqat o‘zingiz uchun |
| claude.ai’ga skill yuklash | Claude ilovasida ham kerak bo‘lsa |
| `AGENTS.md` + skill’lar | Jamoada har xil vosita |
| Tashkilot sozlamasi | Faqat qoidalar kerak bo‘lsa |

## Tipik xatolar

1. **Hammasini `.claude-plugin/` ichiga qo‘yish.**
2. **Yo‘llar `./` siz.**
3. **`commands` ni sozlamada yozib, papkasi ham o‘qiladi deb kutish.**
4. **`${CLAUDE_PLUGIN_ROOT}` ga ma’lumot saqlash** — yangilanganda yo‘qoladi.
5. **Kalitni `plugin.json` ga yozish.**
6. **Versiyani o‘zgartirmasdan chiqarish** — odamlarda eskisi qoladi.
7. **Sozlama yozilsa, hamkasblarda o‘zi o‘rnatiladi deb o‘ylash.**
8. **Bitta loyiha qoidasini plugin’ga qo‘shish.**
9. **Sinamasdan “yaxshilash”.**
10. **Notanish manbadan o‘qimasdan o‘rnatish.**

## Xavfsizlik

- Plugin — sizning huquqingiz bilan ishlaydigan kod: hook, server, skriptlar. O‘rnatishdan oldin fayllarini o‘qing.
- Anthropic rasmiy ro‘yxatdagilarni ko‘rib chiqadi, lekin **har bir MCP serverni tekshirmaydi**. Boshqa manbalar — o‘z javobgarligingizda.
- Jamoa ro‘yxatida: `sha` bilan qotirish, yangilash faqat pull request orqali, CI’da tekshiruv.
- Tashkilotda: `strictKnownMarketplaces` va majburiy plugin’lar.
- npm’dan olinganda o‘rnatish skriptlari ishlamaydi, lekin plugin’ning hook’lari baribir ishlaydi.

::: new Plugin’lar 2026
- **`claude plugin eval`** (v2.1.269+) — foydasini plugin’siz holat bilan solishtiradi.
- **`userConfig`** da tanlov variantlari, sirlar himoyalangan joyda.
- **Yangi manbalar:** `archive`, `command`, `git-subdir`.
- **claude.ai bilan bog‘lanish** (`@synced`).
- **`claude plugin details`** — qancha joy olishi.
- **`engines`** — qaysi Claude Code versiyasida ishlashi (v2.1.323+).
:::

## Mashqlar

:::: ex o‘rta | plugin.json
`taskflow-dev` plugin’ining pasporti — `plugin.json` ni yozing.

- `name` — kichik harf va chiziqcha, `claude-`/`anthropic-` bilan boshlanmaydi; `version` — `X.Y.Z`; `description` va `author.name`;
- `userConfig.taskflow_token` — o‘rnatishda so‘raladigan kalit: `type: "string"`, `title`, `description`, `sensitive: true`;
- `mcpServers.taskflow` — `type: "http"`, `https://` manzil, `Authorization` — `Bearer ${user_config.taskflow_token}`;
- `hooks.PreToolUse` — matcher `Edit|Write`, buyruq `"${CLAUDE_PLUGIN_ROOT}"/…` (qo‘shtirnoq ichida);
- `agents` yo‘llari `./` bilan boshlanadi, `..` siz.
::: ans
```json
{
  "name": "taskflow-dev",
  "version": "1.2.0",
  "description": "TaskFlow: skill’lar, reviewer, himoya hook’lari va MCP",
  "author": { "name": "TaskFlow jamoasi" },
  "agents": ["./agents/reviewer.md"],
  "hooks": {
    "PreToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "\"${CLAUDE_PLUGIN_ROOT}\"/scripts/protect-files.sh" }] }
    ]
  },
  "mcpServers": {
    "taskflow": {
      "type": "http",
      "url": "https://mcp.taskflow.uz/mcp",
      "headers": { "Authorization": "Bearer ${user_config.taskflow_token}" }
    }
  },
  "userConfig": {
    "taskflow_token": { "type": "string", "title": "TaskFlow token", "description": "Faqat o‘qish huquqli API token", "sensitive": true }
  }
}
```
:::
::::

:::: ex qiyin | Manifest validatori
`plugin.json` dagi xatolarni topadigan `validateManifest(m)` → `{ errors, warnings }` ni yozing. `KNOWN`, `PATH_KEYS`, `UC_KEYS`, `UC_TYPES` — “Yordamchi kod”da.

**Xatolar:**

- `name` yo‘q → `'name: majburiy'`;
- nomda bo‘sh joy, `@`, `:`, `/`, `\` → `'name: noto‘g‘ri belgi'`;
- band nom → `'name: band nom'`: `claude-`, `anthropic-`, `anthropics-`, `cc-plugin-` bilan boshlanadi yoki `claude`, `anthropic`, `anthropics`, `claude-code`, `claude-mods` ga teng (katta-kichik harf farqsiz);
- `PATH_KEYS` dagi yo‘l (satr yoki massiv elementi) `./` bilan boshlanmaydi → `` `${key}: ./ kerak (${p})` ``. `skills` uchun `.`, `mcpServers` uchun `https://` ham mumkin. Ichida `..` bor → `` `${key}: .. taqiqlangan (${p})` ``;
- `userConfig` da noma’lum kalit → `` `userConfig.${o}.${k}: noma’lum kalit` ``; `type`/`title`/`description` yo‘q → `` `userConfig.${o}.${k}: majburiy` ``; `type` ro‘yxatda yo‘q → `` `userConfig.${o}.type: noto‘g‘ri` ``.

**Ogohlantirishlar:**

- `name` kichik harf va chiziqchada emas → `'name: kebab-case emas'`;
- `version`, `description`, `author` yo‘q → `'<kalit>: yo‘q'`;
- `KNOWN` da yo‘q kalit → `` `${k}: noma’lum maydon` ``.
::: ans
```js
const RESERVED_PREFIX = ['claude-', 'anthropic-', 'anthropics-', 'cc-plugin-']
const RESERVED = ['claude', 'anthropic', 'anthropics', 'claude-code', 'claude-mods']

function validateManifest(m) {
  const errors = [], warnings = []
  const n = m.name
  if (!n) errors.push('name: majburiy')
  else {
    if (/[\s@:/\\]/.test(n)) errors.push('name: noto‘g‘ri belgi')
    const l = n.toLowerCase()
    if (RESERVED.includes(l) || RESERVED_PREFIX.some(p => l.startsWith(p))) errors.push('name: band nom')
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)) warnings.push('name: kebab-case emas')
  }
  for (const k of ['version', 'description', 'author']) if (m[k] == null) warnings.push(`${k}: yo‘q`)
  for (const k of Object.keys(m)) if (!KNOWN.includes(k)) warnings.push(`${k}: noma’lum maydon`)
  for (const key of PATH_KEYS) {
    const v = m[key]
    const list = typeof v === 'string' ? [v] : Array.isArray(v) ? v.filter(x => typeof x === 'string') : []
    for (const p of list) {
      if (p.includes('..')) errors.push(`${key}: .. taqiqlangan (${p})`)
      else if (!p.startsWith('./') && !(key === 'skills' && p === '.') && !(key === 'mcpServers' && p.startsWith('https://'))) errors.push(`${key}: ./ kerak (${p})`)
    }
  }
  for (const [o, opt] of Object.entries(m.userConfig || {})) {
    for (const k of Object.keys(opt)) if (!UC_KEYS.includes(k)) errors.push(`userConfig.${o}.${k}: noma’lum kalit`)
    for (const k of ['type', 'title', 'description']) if (opt[k] == null) errors.push(`userConfig.${o}.${k}: majburiy`)
    if (opt.type != null && !UC_TYPES.includes(opt.type)) errors.push(`userConfig.${o}.type: noto‘g‘ri`)
  }
  return { errors, warnings }
}
```
Noma’lum **yuqori** maydon — faqat ogohlantirish (olib tashlanadi, plugin yuklanadi), `userConfig` ichidagisi esa xato (qat’iy obyekt): xato kalit sir saqlash yoki tekshiruvni jimgina o‘chirib qo‘ymasligi uchun.
:::
::::

:::: ex o‘rta | marketplace.json
Jamoangiz plugin’lari ro‘yxatini (`marketplace.json`) yozing, nomi `taskflow-plugins`.

- `name` — harf yoki raqam bilan boshlanadi, faqat harf, raqam, `.`, `_`, `-`. Band nomlar emas: `claude-plugins-official`, `claude-code-plugins`, `anthropic-plugins`, `agent-skills`, `claudeai-` bilan boshlanadiganlar;
- `owner.name` bor;
- kamida ikkita plugin, har birida `name` va `description`:
  - biri shu loyihaning ichidan: `./plugins/taskflow-dev`;
  - biri `github` dan: `repo` `egasi/nomi` ko‘rinishida va 40 belgili `sha` (kichik harf, hex) — aynan shu versiya kelsin.

Ichki yo‘llar `./` bilan boshlanadi, `..` siz.
::: ans
```json
{
  "name": "taskflow-plugins",
  "owner": { "name": "TaskFlow jamoasi" },
  "description": "TaskFlow ishlab chiqish plugin’lari",
  "plugins": [
    { "name": "taskflow-dev", "source": "./plugins/taskflow-dev", "description": "Skill’lar, reviewer, hook’lar, MCP" },
    { "name": "formatter", "description": "Prettier va ESLint hook’lari",
      "source": { "source": "github", "repo": "taskflow-uz/formatter-plugin", "sha": "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0" } }
  ]
}
```
:::
::::

:::: ex o‘rta | Qaysi plugin’lar yoqilgan
Plugin’ni foydalanuvchi, loyiha va tashkilot har xil sozlagan bo‘lishi mumkin. Yakunda qaysilari yoqilganini hisoblaydigan `resolveEnabled({ installed, user = {}, project = {}, local = {}, managed = {} })` ni yozing.

- `installed` — `[{ id, defaultEnabled?, dependencies? }]`, `id` — `nom@marketplace`. Sozlamalar — `{ id: true|false }`.
- Kim yutadi: `managed`, keyin `local` > `project` > `user`. Hech qayerda yozilmagan bo‘lsa — `defaultEnabled` (standart `true`).
- Yoqilgan plugin’ga boshqasi kerak bo‘lsa (`dependencies`) va uni hech kim aniq yoqib-o‘chirmagan bo‘lsa, u ham yoqiladi, `defaultEnabled: false` bo‘lsa ham.

Natija: `{ enabled, missing }`. `enabled` — yoqilgan va o‘rnatilganlar, `missing` — yakuniy qiymati `true`, lekin o‘rnatilmaganlar. Ikkalasi alifbo tartibida.
::: ans
```js
function resolveEnabled({ installed, user = {}, project = {}, local = {}, managed = {} }) {
  const order = [managed, local, project, user]
  const explicit = id => { for (const s of order) if (id in s) return s[id]; return undefined }
  const on = new Set()
  for (const p of installed) {
    const v = explicit(p.id)
    if (v === undefined ? p.defaultEnabled !== false : v) on.add(p.id)
  }
  for (const p of installed) if (on.has(p.id)) for (const d of p.dependencies || []) {
    if (explicit(d) === undefined && installed.some(x => x.id === d)) on.add(d)
  }
  const ids = new Set(order.flatMap(s => Object.keys(s)))
  const missing = [...ids].filter(id => explicit(id) === true && !installed.some(p => p.id === id))
  return { enabled: [...on].sort(), missing: missing.sort() }
}
```
`missing` — “project sozlamasida yoqilgan, lekin o‘rnatilmagan” holati: Claude Code buni ogohlantirish bilan ko‘rsatadi va o‘rnatishni taklif qiladi.
:::
::::

:::: ex o‘rta | Eval bahosi
Plugin bilan va usiz sinov natijalarini solishtiradigan `scoreCase({ with: runsW, without: runsWo }, { threshold = 1 } = {})` ni yozing. Har urinish — tekshiruvlar massivi: `{ passed, weight = 1, scored = true }`.

- **Urinish bali:** o‘tganlarning og‘irligi / jami og‘irlik. Faqat `scored !== false` lari hisoblanadi. **Hammasi** `scored: false` bo‘lsa — hammasi hisoblanadi. Tekshiruv umuman yo‘q — 0.
- **Umumiy ball** — urinishlar o‘rtachasi.

Natija: `{ with, without, delta, pass }`. `with` va `without` 3 xonagacha yaxlitlanadi (`Math.round(x * 1000) / 1000`), `delta` — ayirmasi (yana yaxlitlanadi). `without` berilmagan yoki bo‘sh bo‘lsa, `without` va `delta` — `null`. `pass` — `with >= threshold`.
::: ans
```js
const r3 = x => Math.round(x * 1000) / 1000

function runScore(graders) {
  if (!graders.length) return 0
  const scored = graders.filter(g => g.scored !== false)
  const use = scored.length ? scored : graders
  const total = use.reduce((s, g) => s + (g.weight ?? 1), 0)
  const got = use.filter(g => g.passed).reduce((s, g) => s + (g.weight ?? 1), 0)
  return total ? got / total : 0
}

function scoreCase({ with: runsW = [], without: runsWo } = {}, { threshold = 1 } = {}) {
  const mean = runs => runs.length ? runs.reduce((s, r) => s + runScore(r), 0) / runs.length : 0
  const w = r3(mean(runsW))
  const wo = runsWo && runsWo.length ? r3(mean(runsWo)) : null
  return { with: w, without: wo, delta: wo === null ? null : r3(w - wo), pass: w >= threshold }
}
```
`Δ` — eng foydali raqam: 1.0 ga 1.0 bo‘lsa, plugin hech narsa qo‘shmayapti; manfiy bo‘lsa — u agentni chalg‘ityapti (yoki hakam rubrikasi formatga haddan tashqari qattiq).
:::
::::

::: q
1. `.claude/` papkasi va plugin o‘rtasidagi asosiy farqlar nima va qachon plugin’ga o‘tasiz?
   = `.claude/` — bitta repo ichida, nomlari qisqa (`/release`), git bilan tarqaladi. Plugin — versiyali paket: ko‘p repo va odamga o‘rnatiladi, nomlari prefiksli (`/taskflow-dev:release`), yangilanadi, ichida skill, agent, hook va MCP birga. Avval `.claude/` da yozib sinang, **ikkinchi joyda** kerak bo‘lganda plugin’ga ko‘chiring.
2. Plugin papkasining tuzilmasi qanday va `.claude-plugin/` ichida nima turadi?
   = Ildizda: `skills/<nom>/SKILL.md`, `agents/*.md`, `hooks/hooks.json`, `scripts/`, `.mcp.json`. `.claude-plugin/` ichida esa **faqat** `plugin.json`: nom, versiya, tavsif. Eng ko‘p xato — `skills/` ni ham o‘sha papkaga qo‘yish: plugin o‘rnatiladi, lekin hech narsa ishlamaydi. Ildizdagi `CLAUDE.md` ham yuklanmaydi.
3. `${CLAUDE_PLUGIN_ROOT}` va `${CLAUDE_PLUGIN_DATA}` farqi nima?
   = `ROOT` — plugin **o‘rnatilgan** papka: skript va shablonlarga yo‘l; yangilanganda butunlay almashadi. `DATA` — plugin’ning **saqlanadigan** papkasi: kesh, o‘rnatilgan bog‘liqliklar, holat; yangilanishdan omon qoladi. Holatni `ROOT` ga yozsangiz, keyingi versiyada yo‘qoladi.
4. `userConfig` dagi `sensitive: true` nima qiladi va nega shell hook’da `${user_config.*}` rad etiladi?
   = Qiymat yashirin kiritiladi va `settings.json` ga emas, operatsion tizimning kalit omboriga saqlanadi. Shell buyrug‘iga `${user_config.token}` matn qilib qo‘yilsa, qiymat ichidagi `"; rm -rf …` bajarilib ketishi va kalit jarayonlar ro‘yxatida ko‘rinishi mumkin; shuning uchun u rad etiladi — qiymat muhit o‘zgaruvchisi (`CLAUDE_PLUGIN_OPTION_…`) orqali o‘qiladi.
5. Marketplace’da plugin manbasi turlari qaysilar va `sha` nima uchun?
   = Marketplace repo’sining o‘zidagi papka (`./plugins/x`), alohida GitHub repo, istalgan git URL, repo ichidagi ost-papka, npm paketi. `ref` — tag yoki branch, uni keyin boshqa commit’ga ko‘chirish mumkin. `sha` esa aynan **siz ko‘rib chiqqan kodni** mahkamlaydi: muallif hisobi buzilsa ham sizda o‘zgarmaydi.
6. `user`, `project`, `local` ko‘lamlari qayerga yoziladi va qaysi biri ustun?
   = `user` — `~/.claude/settings.json`: siz, hamma repo’larda. `project` — `.claude/settings.json`: repo’dagi hamma, git orqali. `local` — `settings.local.json`: siz, shu repo’da. Ustuvorlik: `local` > `project` > `user`, ya’ni jamoa yoqqan plugin’ni faqat o‘zingiz uchun o‘chirib qo‘ysangiz bo‘ladi. Tashkilot majburlagani esa o‘chmaydi.
7. `claude plugin eval` da `WITH`, `W/OUT` va `Δ` nimani anglatadi?
   = **WITH** — plugin yoqilgandagi baho, **W/OUT** — xuddi shu vazifa plugin’siz, **Δ** — farqi, ya’ni plugin haqiqatan qo‘shgan foyda. WITH 0,95 yaxshi ko‘rinadi, lekin W/OUT ham 0,93 bo‘lsa — plugin deyarli foydasiz, faqat token yeyapti. Har holat bir necha marta ishlatiladi, chunki natija tasodifiy.
8. Plugin o‘rnatishdan oldin nimalarni tekshirasiz va tashkilot buni qanday nazorat qiladi?
   = Muallif va manba; “Will install” ro‘yxatidagi hook, MCP server va `bin/` fayllari; skill va skriptlar matni; `sha` bilan mahkamlanganmi. Plugin sizning huquqingiz bilan ishlaydi. Tashkilot managed sozlamada `strictKnownMarketplaces` bilan faqat tasdiqlangan manbalarga ruxsat beradi, keraklisini `enabledPlugins` bilan majburlaydi.
:::

::: src
- [Claude Code: Plugins overview](https://code.claude.com/docs/en/plugins/overview)
- [Claude Code: Plugin manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference)
- [Claude Code: Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference)
- [Claude Code: Install and manage plugins](https://code.claude.com/docs/en/plugins/install)
- [Claude Code: Test plugins with evals](https://code.claude.com/docs/en/plugin-evals)
- [Anthropic: claude-plugins-official (GitHub)](https://github.com/anthropics/claude-plugins-official)
:::
