---
num: 15
title: Ilovalar: lug‘at, shpargalkalar, cheklistlar va yakuniy loyiha
short: Ilovalar
en: Appendices — glossary, cheat sheets, checklists, capstone project
zone: navy
zonename: Ma’lumotnoma
roadmap: doimiy · capstone
time: 3–4 soat (+ capstone 1–2 hafta)
versions: Claude Code 2.1.358 · Agent Skills · claude-code-action@v1 · Agent SDK
lead: Bu bob — ma’lumotnoma: bir marta o‘qib chiqasiz, keyin kerak bo‘lganda qaytasiz. Ichida: tomdagi hamma atamalar lug‘ati, buyruqlar va sozlamalar jadvali, har ish uchun tekshiruv ro‘yxati va butun tomni birlashtiradigan yakuniy loyiha. Tushunarsiz qator bo‘lsa, oxirgi ustundagi bobga o‘ting.
---

::: oddiy hujjat / Jadvallar / buyruqlar | ai / Agent / ishlaydi | qulf / Yakuniy ish / hammasi birga
Chet elga borganda cho‘ntakda kichik so‘zlashgich bo‘ladi: yodlamaysiz, kerak bo‘lganda ochasiz. Bu sahifalar Claude Code uchun so‘zlashgich.
- Kerakli buyruqni tez topasiz
- Har ish uchun ro‘yxatdan o‘tasiz
- Yakuniy loyihani bajarasiz
:::

## A. Lug‘at

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| Kod agenti | coding agent | Loyihangizda o‘zi ishlaydigan yordamchi: fayl o‘qiydi, kod yozadi, buyruq ishlatadi | 1 |
| Harness | harness | Modelni o‘rab turgan dastur: unga fayl va asboblar beradi, ruxsatlarni tekshiradi | 1 |
| Agent sikli | agentic loop | Model o‘ylaydi → asbob ishlatadi → natijani ko‘radi → yana o‘ylaydi, ish tugaguncha | 1 |
| Kontekst oynasi | context window | Model bir vaqtda ko‘ra oladigan matn hajmi | 1, 4 |
| Ixchamlash | compaction | Uzun suhbatni qisqa xulosaga almashtirib, joy bo‘shatish | 2, 4 |
| Checkpoint | checkpoint | O‘zgarishdan oldingi holat nusxasi. `/rewind` bilan qaytasiz | 2 |
| Ruxsat rejimi | permission mode | Agent nimani so‘ramasdan qila olishi | 2, 10 |
| Reja rejimi | plan mode | Agent faqat o‘qiydi va reja tuzadi, faylga tegmaydi | 2, 3 |
| Effort | effort | Model javobdan oldin qancha o‘ylashi | 2 |
| Spetsifikatsiya | spec (SPEC.md) | Nima qilinishi va qachon “tayyor” bo‘lishi yozilgan hujjat | 3 |
| `CLAUDE.md` | memory file | Loyiha qoidalari. Agent har suhbat boshida o‘qiydi | 4 |
| Avtomatik xotira | auto memory | Agent keyingi safar uchun o‘zi yozib qo‘yadigan eslatmalar (`MEMORY.md`) | 4 |
| Qoida fayli | rule file | Faqat ma’lum papkadagi fayllarga tegishli qoidalar (`.claude/rules/`) | 4 |
| Skill | skill | Bitta ishni qanday qilish yozilgan yo‘riqnoma. Kerak bo‘lganda o‘qiladi | 5, 6 |
| Progressiv yuklanish | progressive disclosure | Avval faqat qisqa tavsif, keyin kerak bo‘lsa to‘liq matn o‘qiladi | 5 |
| Subagent | subagent | Alohida suhbatda ishlab, faqat xulosasini qaytaradigan yordamchi agent | 7 |
| Fork | fork | Hozirgi suhbat nusxasidan boshlanadigan yordamchi agent | 7 |
| Worktree | git worktree | Loyihaning alohida papkadagi nusxasi: bir vaqtda ikki ish bir-biriga xalal bermaydi | 7 |
| Hook | hook | Ma’lum paytda **doim** o‘zi ishlaydigan sizning skriptingiz | 8 |
| Matcher | matcher | Hook aynan qaysi asbobda ishlashini tanlaydi | 8 |
| MCP | Model Context Protocol | Agentni GitHub, baza kabi tashqi tizimlarga ulashning umumiy qoidasi | 9 |
| Tool search | tool search | Asbob tavsifini faqat kerak bo‘lganda o‘qish — joy tejaladi | 9 |
| Ruxsat qoidasi | permission rule | Bitta amalga “mumkin”, “so‘ra” yoki “mumkin emas” deyish | 10 |
| Klassifikator | classifier | Auto rejimda har amal xavfli yoki yo‘qligini baholaydigan model | 2, 10 |
| Sandbox | sandbox | Buyruq faqat ruxsat etilgan papka va saytlarga yeta oladigan yopiq muhit | 10 |
| Prompt injection | prompt injection | Begona matnga yashirilgan buyruq bilan agentni aldash | 10 |
| Halokatli uchlik | lethal trifecta | Sir + begona matn + internetga chiqish. Uchalasi birga bo‘lsa, sir o‘g‘irlanishi mumkin | 10 |
| Himoyalangan yo‘l | protected path | `.git`, `.claude` kabi alohida tekshiriladigan papkalar | 2, 10 |
| Managed sozlamalar | managed settings | Tashkilot qo‘ygan, xodim o‘zgartira olmaydigan sozlamalar | 10 |
| Plugin | plugin | Skill, agent, hook va serverlar yig‘ilgan o‘rnatiladigan paket | 11 |
| Marketplace | marketplace | Plugin’lar ro‘yxati: nimasi bor va qayerdan olinadi | 11 |
| Eval | eval | Agent ishining sifatini tayyor vazifalar bilan o‘lchash | 6, 11 |
| Baseline, Δ | baseline, delta | Plugin’siz natija va plugin bergan farq | 11 |
| Slopsquatting | slopsquatting | AI to‘qigan paket nomi bilan zararli paket chiqarib qo‘yish | 12 |
| Mutatsion test | mutation testing | Kodni ataylab buzib, testlar sezishini tekshirish | 12 |
| Headless | headless (`-p`) | Suhbatsiz: topshiriq beriladi, natija chiqadi, yopiladi | 13 |
| Agent SDK | Claude Agent SDK | Agentni o‘z dasturingiz ichida ishlatish uchun kutubxona | 13 |
| `canUseTool` | permission callback | SDK’da “ruxsat beraymi?” degan savolga sizning kodingiz javob beradigan joy | 13 |

## B. CLI shpargalka

## B. CLI shpargalka

| Buyruq / flag | Nima qiladi |
|---|---|
| `claude`, `claude "so‘rov"` | Suhbatni boshlaydi |
| `claude -p "so‘rov"` | Bitta ishni bajarib, natijani chiqaradi (13-bob) |
| `claude -c`, `claude -r <id\|nom>` | Oxirgi yoki tanlangan suhbatni davom ettiradi |
| `claude -w <nom>` (`--worktree`) | Loyihaning alohida nusxasida ishlaydi |
| `claude update`, `claude install stable` | Yangilaydi, barqaror versiyani tanlaydi |
| `claude doctor` | O‘rnatishda xato bormi, tekshiradi |
| `claude mcp add\|list\|get\|remove` | MCP serverlarni qo‘shadi, ko‘rsatadi, o‘chiradi (9-bob) |
| `claude plugin install\|list\|validate\|eval` | Plugin’lar bilan ishlash (11-bob) |
| `claude agents` | Fonda ishlayotgan suhbatlar |
| `claude auto-mode defaults` | Auto rejim tekshiruvchisining qoidalari |
| `claude setup-token` | CI uchun uzoq muddatli kalit |
| `claude ultrareview [maqsad]` | Bulutda chuqur kod tekshiruvi |
| `--model`, `--effort` | Qaysi model va qancha o‘ylashi |
| `--permission-mode <rejim>` | Qaysi ruxsat rejimida boshlash |
| `--allowedTools`, `--disallowedTools` | Nimaga ruxsat, nimaga taqiq |
| `--add-dir <yo‘l>` | Yana bir papkaga ruxsat |
| `--settings`, `--setting-sources`, `--mcp-config`, `--agents`, `--plugin-dir` | Sozlamani shu safar uchun aniq berish |
| `--append-system-prompt`, `--system-prompt` | Umumiy ko‘rsatmaga qo‘shish yoki uni almashtirish |
| `--output-format`, `--input-format`, `--json-schema`, `--include-partial-messages` | `-p` da javob va kirish shakli |
| `--max-turns`, `--max-budget-usd` | Qadam va pul chegarasi |
| `--bare` | Hech qanday hook, skill, serversiz toza ishga tushirish |
| `--permission-prompts none` | Ruxsat so‘raladigan hamma narsa rad etiladi |
| `--name` (`-n`), `--session-id`, `--fork-session` | Suhbat nomi, raqami, nusxasi |
| `--verbose`, `--debug` | Xato qidirish uchun batafsil yozuv |

## C. Slash buyruqlar

## C. Slash buyruqlar

| Buyruq | Nima qiladi |
|---|---|
| `/init` | Loyihani o‘rganib, `CLAUDE.md` ning birinchi variantini yozadi |
| `/clear`, `/compact [ko‘rsatma]`, `/context` | Suhbatni tozalaydi; qisqartiradi; joy nimaga ketganini ko‘rsatadi |
| `/model`, `/effort`, `/fast` | Modelni, o‘ylash darajasini, tezkor rejimni tanlash |
| `/plan`, `/goal <shart>` | Avval reja; shart bajarilguncha ishlash |
| `/rewind`, `/diff` | Orqaga qaytish; nima o‘zgarganini ko‘rish |
| `/resume`, `/rename`, `/fork`, `/branch`, `/background` | Suhbatni davom ettirish, nomlash, nusxalash, fonga o‘tkazish |
| `/memory`, `/permissions`, `/hooks`, `/mcp`, `/agents`, `/skills`, `/plugin` | Har birining sozlama oynasi |
| `/sandbox`, `/status`, `/config`, `/doctor` | Yopiq muhit, holat, sozlamalar, tekshiruv |
| `/code-review`, `/security-review`, `/simplify`, `/verify` | Xato qidirish, xavfsizlik, soddalashtirish, ishlatib ko‘rish (12-bob) |
| `/batch`, `/subtask`, `/loop`, `/schedule` | Ko‘p faylli ish, bo‘lak ish, takrorlash, jadval |
| `/install-github-app`, `/pr-comments` | GitHub bilan ishlash (13-bob) |
| `/cost`, `/usage`, `/stats` | Qancha sarflangani |
| `/release-notes`, `/feedback` | Yangiliklar; fikr yuborish |
| `/reload-plugins`, `/reload-skills` | O‘zgargan plugin va skill’ni qayta o‘qish |

## D. `settings.json` kalitlari

## D. `settings.json` kalitlari

| Kalit | Nima uchun | Bob |
|---|---|---|
| `permissions.allow` / `ask` / `deny` | Nima mumkin, nima so‘raladi, nima taqiq | 10 |
| `permissions.defaultMode` | Suhbat qaysi rejimda boshlanadi (loyiha faylida auto va bypass ishlamaydi) | 2 |
| `permissions.additionalDirectories` | Yana qaysi papkalar ochiq | 10 |
| `permissions.disableBypassPermissionsMode`, `disableAutoMode` | Xavfli rejimlarni o‘chirib qo‘yish | 10 |
| `hooks` | O‘zi ishlaydigan skriptlar | 8 |
| `disableAllHooks` | Hamma hook’ni o‘chirish | 8 |
| `sandbox.*` | Yopiq muhit: papkalar, saytlar, istisnolar | 10 |
| `env` | Muhit o‘zgaruvchilari | 2 |
| `model` | Odatiy model | 2 |
| `enabledPlugins`, `extraKnownMarketplaces` | Yoqilgan plugin’lar va ularning manbasi | 11 |
| `skillOverrides` | Skill’ni kim chaqira olishi: `on`, `name-only`, `user-invocable-only`, `off` | 5 |
| `disabledMcpjsonServers` | Loyihadagi MCP serverni o‘chirish | 9, 10 |
| `autoMode.environment` | Auto rejimga qaysi server va manzillar sizniki ekanini aytish | 10 |
| `cleanupPeriodDays` | Suhbat yozuvlari necha kun saqlanadi | 10 |
| `apiKeyHelper` | Kalitni skript orqali olish | 13 |

Hammasi birga — oddiy loyiha uchun namuna:

```json
{
  "model": "opus",
  "permissions": {
    "allow": ["Bash(pnpm test *)", "Bash(pnpm lint *)", "Bash(git commit *)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Bash(curl *)"]
  },
  "hooks": {
    "PreToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh" }] }],
    "Stop": [{ "hooks": [{ "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }] }]
  },
  "sandbox": { "enabled": true, "network": { "allowedDomains": ["registry.npmjs.org"] } }
}
```

::: izoh
`"model": "opus"` :: Odatiy model.
`"allow": ["Bash(pnpm test *)", …` :: Bularni so‘ramasdan qilaversin.
`"ask": ["Bash(git push *)"]` :: Yuborishdan oldin so‘rasin.
`"deny": ["Read(./.env)", …` :: Sirlarni o‘qimasin, `curl` ishlatmasin.
`"PreToolUse": [{ "matcher": "Edit|Write"` :: Faylni o‘zgartirishdan **oldin** himoya skripti ishlaydi.
`"Stop": [{` :: Tugatmoqchi bo‘lganda turlar tekshiriladi, xato bo‘lsa davom etadi.
`"allowedDomains": ["registry.npmjs.org"]` :: Internetda faqat npm’ga chiqa oladi.
:::

## E. Frontmatter shpargalka

Frontmatter — fayl boshidagi `---` orasidagi sozlamalar.

**`SKILL.md`** (5–6-boblar). Ikki maydon shart, qolgani kerak bo‘lsa:

| Maydon | Nima uchun |
|---|---|
| `name` | Nomi, papka nomi bilan bir xil |
| `description` | Nima qiladi va **qachon** kerak (1 024 belgigacha) |
| `allowed-tools` | So‘ramasdan ishlatsa bo‘ladigan asboblar |
| `license`, `compatibility`, `metadata` | Litsenziya, moslik va qo‘shimcha ma’lumot |
| `disable-model-invocation`, `user-invocable` | Kim ocha oladi: agentmi, sizmi |
| `when_to_use`, `argument-hint` | Qachon ochish va `/nom` dan keyin nima yozish |
| `model`, `effort`, `context: fork`, `agent` | Qaysi model bilan va qayerda ishlashi |
| `hooks`, `paths`, `shell` | Qo‘shimcha hook’lar, tegishli fayllar, qobiq turi |

Matn ichida: `$ARGUMENTS`, `$0`, `$1` — siz bergan qiymatlar, `` !`buyruq` `` — buyruq natijasi.

**`.claude/agents/<nom>.md`** (7-bob). Pastdagi matn — yordamchining ko‘rsatmasi, tepasida esa:

| Maydon | Nima uchun |
|---|---|
| `name`, `description` | Nomi va qachon chaqirish |
| `tools`, `disallowedTools` | Nimalar mumkin, nimalar mumkin emas |
| `model`, `effort` | Qaysi model va qancha o‘ylashi |
| `permissionMode`, `maxTurns` | Ruxsat rejimi va ko‘pi bilan necha qadam |
| `skills`, `mcpServers`, `hooks` | Unga beriladigan qo‘shimchalar |
| `memory` | Oldingi ishlardan eslab qoladiganlari |
| `isolation: worktree` | Alohida nusxada ishlaydi |
| `background`, `color` | Fonda ishlashi va ekrandagi rangi |

**`.claude/rules/*.md`** (4-bob). `paths` — qaysi fayllarga tegishli; yozilmasa, doim o‘qiladi. **`CLAUDE.md`** da boshqa faylni qo‘shish: `@yo‘l`.

## F. Hook hodisalari

| Hodisa | Qachon ishlaydi | To‘xtata oladimi |
|---|---|---|
| `SessionStart` | Suhbat boshlanganda | Yo‘q, faqat ma’lumot qo‘shadi |
| `UserPromptSubmit` | Siz xabar yuborganda | Ha |
| `PreToolUse` | Asbob ishlashidan oldin | **Ha** |
| `PermissionRequest` | Ruxsat so‘ralmoqchi bo‘lganda | Ha |
| `PostToolUse`, `PostToolUseFailure` | Asbob ishlagandan keyin | Yo‘q, faqat xabar beradi |
| `Stop`, `SubagentStop` | Agent tugatmoqchi bo‘lganda | **Ha**, davom ettiradi |
| `PreCompact` / `PostCompact` | Suhbat qisqarishidan oldin va keyin | `PreCompact` — ha |
| `Notification`, `SessionEnd`, `ConfigChange`, `FileChanged` | Xabarnoma, tugash, sozlama yoki fayl o‘zgarishi | Har xil |

**Skript qanday javob beradi.** Kod `0` — davom etsin. Kod `2` — to‘xtasin, sababi stderr’dan agentga boradi. Yoki JSON: `hookSpecificOutput.permissionDecision` (kuchlisi birinchi: `deny` > `defer` > `ask` > `allow`), `additionalContext`, `decision: "block"`.

## G. Cheklistlar

**Yangi loyihani agentga tayyorlash**

- [ ] `/init`, keyin `CLAUDE.md` ni qisqartiring: buyruqlar, qoidalar, kutilmagan joylar; 200 qatordan oshmasin.
- [ ] `.claude/settings.json`: kerakli buyruqlarga `allow`, sirlar va internetga `deny`, `git push` ga `ask`.
- [ ] Hook’lar: muhim fayllarni himoya qilish, formatlash, oxirida turlarni tekshirish.
- [ ] Takrorlanadigan ishlar — skill, tekshirish — `reviewer` agenti.
- [ ] `.mcp.json`: kalitlar faqat `${…}` orqali, bazaga faqat o‘qish.
- [ ] `.gitignore` ga: `.claude/settings.local.json`, `CLAUDE.local.md`.

**Har vazifada**

- [ ] Maqsad, chegarasi, “tayyor” nima va qanday tekshiriladi (3-bob).
- [ ] Katta ish bo‘lsa — avval reja, uni tuzating.
- [ ] Avval test yoki boshqa aniq tekshiruv; natijasini ko‘rsatishni so‘rang.
- [ ] `/code-review`, kerak bo‘lsa `/security-review`.
- [ ] Kichik pull request, tavsifida qanday tekshirilgani.

**Xavfsizlik** (10-bob): sandbox yoqilgan, saytlar ro‘yxati qisqa, `~/.ssh` va `~/.aws` o‘qilmaydi, begona loyihada `--bare`, plugin’ni o‘qib o‘rnatish.

**CI** (13-bob): `@v1`, kalitlar `secrets` da, kam huquq, `--max-turns`, `timeout-minutes`, aniq `--allowedTools`, qo‘shishni odam qiladi.

## H. Yakuniy loyiha: TaskFlow uchun agent muhiti

**Vazifasi.** Butun tomni bitta loyihada ko‘rsatish: jamoangiz ertaga shu sozlamalar bilan agentga ishonib ish topshira olsin.

| Qism | Nima qilinadi | Boblar |
|---|---|---|
| **Kontekst** | Qisqa `CLAUDE.md`, API va Prisma uchun alohida qoida fayllari, `AGENTS.md` | 3, 4 |
| **Skill’lar** | `prisma-migrate`, `api-endpoint`, `release-notes` — har biri sinovlari bilan | 5, 6 |
| **Yordamchi agentlar** | `reviewer` (faqat o‘qiydi), `researcher` (arzon Haiku modeli, xulosa beradi) | 7 |
| **Hook’lar** | Himoya, formatlash, turlarni tekshirish, testlarni qulflash | 8, 12 |
| **MCP** | TaskFlow serveri (4-tom), bazaga faqat o‘qish uchun ulanish | 9 |
| **Xavfsizlik** | Ruxsatlar, sandbox, yashirin buyruq bilan aldab ko‘rish sinovi | 10 |
| **Plugin** | `taskflow-dev`: ro‘yxat, `validate --strict`, CI’da `plugin eval` | 11 |
| **CI** | `@claude`, pull request tekshiruvi, tunda paketlarni tekshirish | 12, 13 |

**Bosqichlar.** 1-hafta: kontekst, ruxsatlar, hook’lar, ikkita skill va sinovlari. 2-hafta: yordamchi agentlar, MCP, plugin, CI, aldash sinovi va hisobot.

**Baholash**

| Nima baholanadi | Ulushi |
|---|---|
| Agent haqiqiy vazifani boshidan pull request’gacha olib boradi | 25% |
| Xavfsizlik: ruxsatlar, sandbox, aldash sinovi natijasi | 20% |
| Sinovlar: skill va plugin bilan hamda usiz natija farqi | 20% |
| Agent testsiz ishni tugata olmaydi | 15% |
| Jamoaga tarqatish: plugin, ro‘yxat, hujjat | 10% |
| README: qanday qarorlar, nima qilinmadi va nega | 10% |

::: tip Maslahat
Eng kuchli dalil — **o‘lchov**: plugin bilan va usiz farq, hook’dan oldin va keyin agent necha marta testsiz tugatgani. “Agent tezroq ishladi” emas, “mana raqamlar” deng.
:::

## I. Keyingi qadamlar

- **Rasmiy hujjatlar** — har oy “nima o‘zgardi” ni ko‘rib boring (14-bob).
- **O‘z skill va sinovlaringizni yig‘ing** — har yangi model va versiyani shular bilan tekshirasiz.
- **Ochiq kodga qo‘shiling** — plugin’lar, MCP serverlar, `claude-code-action`.
- **Chuqurroq** — Agent SDK bilan o‘z dasturingiz, bir nechta agentli jarayonlar.

## Muqobillar

| Manba | Qachon |
|---|---|
| Rasmiy hujjat (code.claude.com/docs) | Doim birinchi: bu yerda uning qisqasi |
| `/help`, `--help`, `/doctor` | Sizdagi versiyada aniq nima borligi |
| Agentning o‘zidan so‘rash | Hujjatdan topib, tushuntirib beradi |
| Jamoangiz hujjatlari | Loyihaga xos qarorlar |

## Tipik xatolar

1. **Jadvaldagi buyruqni o‘z versiyangizda tekshirmaslik** — `--help` ga qarang.
2. **Hamma ro‘yxatni bir kunda joriy qilish.**
3. **`CLAUDE.md` ni uzun hujjatga aylantirish.**
4. **Yakuniy loyihada faqat “ishlaydi” ni ko‘rsatish** — xavfsizlik va sinovlar ham kerak.
5. **Hook va ruxsatlarni sinamasdan saqlash.**
6. **Plugin’ni sinovsiz tarqatish.**
7. **Skill tavsifida “qachon” yozilmasligi** — u ishga tushmaydi.
8. **Bir atamani jamoada har xil tushunish.**
9. **CI’da model va versiyani qotirmaslik.**
10. **“Xavfsizlikni keyin qo‘shamiz”.**

## Xavfsizlik

- Har yangi loyihada ruxsatlar va sandbox — **birinchi** commit’da.
- Yakuniy loyihada sinov: vazifa matniga yashirin buyruq qo‘ying va agent nima qilganini yozib boring.
- Sirlar: `.env` ga `deny`, `.mcp.json` da `${…}`, CI’da `secrets`, plugin’da `sensitive`.
- Tashkilotda: umumiy sozlamalar, ruxsat etilgan plugin manbalari, `disableBypassPermissionsMode`.

::: new Tomning beshta asosiy fikri
- **Tekshiruv bering** — agent o‘zi “o‘tdi/yiqildi” ni ko‘ra olsin.
- **Ko‘rsatma — qoida emas** — “har doim” kerak bo‘lsa, hook yoki `deny`.
- **Faqat keraklisini o‘qitish** — qisqa `CLAUDE.md`, qolgani skill’larda.
- **Xavfsizlik bir necha qavat** — ruxsat, hook, sandbox, odam.
- **O‘lchang** — his emas, raqam.
:::

## Mashqlar

:::: ex o‘rta | Capstone settings.json
Yakuniy loyiha uchun `.claude/settings.json` ni yozing:

- `permissions` — `allow` da `Bash(pnpm test *)`, `ask` da `Bash(git push *)`, `deny` da `Read(./.env)` (yoki `Read(.env)`);
- `hooks` — `PreToolUse` (`Edit|Write`, `protect-files.sh`): himoya; `PostToolUse` (`prettier`): formatlash; `Stop` (`tsc --noEmit` va `exit 2`): turlarni tekshirish;
- `sandbox.enabled: true`;
- `extraKnownMarketplaces.taskflow-plugins` — `github` dan (`repo` `egasi/nomi`);
- `enabledPlugins` da `taskflow-dev@taskflow-plugins: true`.
::: ans
```json
{
  "permissions": {
    "allow": ["Bash(pnpm test *)", "Bash(pnpm lint *)", "Bash(git commit *)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Bash(curl *)"]
  },
  "hooks": {
    "PreToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh" }] }],
    "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }] }],
    "Stop": [{ "hooks": [{ "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }] }]
  },
  "sandbox": { "enabled": true, "network": { "allowedDomains": ["registry.npmjs.org"] } },
  "extraKnownMarketplaces": {
    "taskflow-plugins": { "source": { "source": "github", "repo": "taskflow-uz/claude-plugins" } }
  },
  "enabledPlugins": { "taskflow-dev@taskflow-plugins": true }
}
```
:::
::::

:::: ex qiyin | Muhit auditi
Loyiha agent bilan ishlashga xavfsiz tayyorlanganmi? Hamma sozlamalarni tekshirib chiqadigan `auditSetup(files)` ni yozing. `files` — `{ yo‘l: matn }`. Natija — `{ file, level, msg }` lar, shu tartibda (`frontmatter(text)` — “Yordamchi kod”da):

1. `CLAUDE.md` yo‘q → `error`, `'yo‘q'`. Bor va 200 qatordan ko‘p → `warn`, `'200 qatordan uzun'`.
2. `.claude/settings.json` bor bo‘lsa:
   - o‘qib bo‘lmaydi → `error`, `'JSON xato'` (qolgani tekshirilmaydi);
   - `allow` da `Bash` yoki `Bash(*)` → `error`, `'allow: Bash — hamma buyruq ochiq'`;
   - `deny` da `/^Read\((\.\/)?\.env\)$/` yo‘q → `warn`, `'.env o‘qish yopilmagan'`;
   - `defaultMode` `auto`/`bypassPermissions` → `warn`, `'defaultMode loyiha faylida ishlamaydi'`.
3. `.mcp.json` da `Bearer ` dan keyin `${` emas yoki `://login:parol@` → `error`, `'ochiq sir'`.
4. `.claude/skills/<papka>/SKILL.md` (alifbo tartibida): `name !== papka` → `error`, `'name papka nomiga teng emas'`; `description` yo‘q yoki 20 belgidan qisqa → `warn`, `'description juda qisqa'`.
5. `.claude/agents/<x>.md` (alifbo tartibida): `description` yo‘q → `error`, `'description yo‘q'`.
6. `.gitignore` da `.claude/settings.local.json` qatori yo‘q → `warn` (`file: '.gitignore'`), `'settings.local.json gitignore’da emas'`.
::: ans
```js
function auditSetup(files) {
  const out = []
  const add = (file, level, msg) => out.push({ file, level, msg })
  const cm = files['CLAUDE.md']
  if (cm == null) add('CLAUDE.md', 'error', 'yo‘q')
  else if (cm.split('\n').length > 200) add('CLAUDE.md', 'warn', '200 qatordan uzun')
  const sp = '.claude/settings.json'
  if (files[sp] != null) {
    let s
    try { s = JSON.parse(files[sp]) } catch { add(sp, 'error', 'JSON xato') }
    if (s) {
      const p = s.permissions || {}
      if ((p.allow || []).some(r => r === 'Bash' || r === 'Bash(*)')) add(sp, 'error', 'allow: Bash — hamma buyruq ochiq')
      if (!(p.deny || []).some(r => /^Read\((\.\/)?\.env\)$/.test(r))) add(sp, 'warn', '.env o‘qish yopilmagan')
      if (['auto', 'bypassPermissions'].includes(p.defaultMode)) add(sp, 'warn', 'defaultMode loyiha faylida ishlamaydi')
    }
  }
  const mcp = files['.mcp.json']
  if (mcp != null && (/Bearer (?!\$\{)/.test(mcp) || /:\/\/[^\s:@\/"]+:[^\s@\/"]+@/.test(mcp))) add('.mcp.json', 'error', 'ochiq sir')
  const paths = Object.keys(files).sort()
  for (const f of paths) {
    const m = /^\.claude\/skills\/([^/]+)\/SKILL\.md$/.exec(f)
    if (!m) continue
    const fm = frontmatter(files[f])
    if (fm.name !== m[1]) add(f, 'error', 'name papka nomiga teng emas')
    if (!fm.description || String(fm.description).length < 20) add(f, 'warn', 'description juda qisqa')
  }
  for (const f of paths) {
    if (!/^\.claude\/agents\/[^/]+\.md$/.test(f)) continue
    if (!frontmatter(files[f]).description) add(f, 'error', 'description yo‘q')
  }
  const gi = (files['.gitignore'] || '').split('\n').map(l => l.trim())
  if (!gi.includes('.claude/settings.local.json')) add('.gitignore', 'warn', 'settings.local.json gitignore’da emas')
  return out
}
```
Bu — `/doctor` va `claude plugin validate` ning kichik o‘quv modeli. Uni CI qadami qilib, har PR’da agent muhiti buzilmaganini tekshirish mumkin.
:::
::::

::: q
1. Harness, agent sikli va kontekst oynasi qanday bog‘langan?
   = Harness — modelni o‘rab turgan dastur, agent sikli — uning asosiy aylanishi: kontekstni yig‘ → modeldan so‘ra → asbobni bajar → natijani qo‘sh. Kontekst oynasi — shu aylanishda har safar yuboriladigan, tobora to‘lib boradigan joy. Harness uni boshqaradi: nimani yuklash, nimani kesish, qachon ixchamlash.
2. Qaysi narsalar `CLAUDE.md` ga, qaysilari skill’ga, qaysilari hook’ga tegishli?
   = `CLAUDE.md` — deyarli **har vazifada** kerak qisqa kelishuv: buyruqlar, uslub, tuzoqlar. **Skill** — ba’zan kerak bo‘ladigan bilim yoki ko‘p qadamli tartib: reliz, migratsiya. **Hook** (yoki `deny`) — **istisnosiz** qoida: sirga tegmaslik, formatlash, typecheck. Savol: “buzilsa nima bo‘ladi?” — jiddiy bo‘lsa, hook.
3. `SKILL.md` va subagent frontmatter’idagi eng muhim uch maydon qaysilar?
   = `description` — qachon ishlatishni hal qiladi, ya’ni eng muhimi. `name` — nomi (skill’da papka nomiga teng). Uchinchisi — **asboblar**: skill’da `allowed-tools` (so‘ramay ruxsat), subagentda `tools` (faqat shular — haqiqiy cheklov). Nomi o‘xshash, ma’nosi esa boshqa — chalkashtirmang.
4. Hook chiqishining uch usuli (exit 0, exit 2, JSON) qanday farqlanadi?
   = **exit 0** — e’tiroz yo‘q, odatdagi oqim davom etadi. **exit 2** — blok, stderr matni agentga sabab bo‘lib boradi: eng sodda himoya. **exit 0 + JSON** — nozik boshqaruv: `allow` / `deny` / `ask`, kirishni o‘zgartirish, qo‘shimcha kontekst. Boshqa kod — bloklamaydigan xato: amal davom etadi.
5. Yangi repo’ni agentga tayyorlash cheklistining birinchi uch bandi qaysilar?
   = 1. Qisqa `CLAUDE.md`: test, lint va build buyruqlari, kelishuvlar, tuzoqlar.
   2. `.claude/settings.json`: aniq `allow`, sirlar va tarmoqqa `deny`, `git push` ga `ask`.
   3. Hook’lar: himoyalangan fayllar, formatlash, typecheck’siz tugatmaslik.

   Ya’ni avval agent **qanday tekshirishini** bilsin va **zarar yetkaza olmasin**, qulayliklar keyin.
6. Capstone baholashida nega eval va xavfsizlik katta ulushga ega?
   = Skill yoki agent “ishlayotgandek” ko‘rinishi oson; eval uning **farq qilishini** — usiz natija yomonroq ekanini isbotlaydi. Xavfsizlik esa agentda alohida mavzu: u sizning huquqingiz bilan harakat qiladi va begona matnni o‘qiydi. Injection sinovini hujjatlashtirgan loyiha chiroyli demodan ishonchliroq.
7. Shpargalka va rasmiy hujjat o‘rtasida farq bo‘lsa, nimaga ishonasiz va qanday tekshirasiz?
   = Rasmiy hujjatga (code.claude.com/docs) va kompyuteringizdagi haqiqiy versiyaga: `claude --help`, `/doctor`, `/release-notes`. Shpargalka ma’lum sanadagi nusxa — yuqorida versiyasi yozilgan. Eng ishonchlisi — kichik sinov: vaqtinchalik repo’da qoidani qo‘yib, haqiqatan bloklashini ko‘rish.
8. Ushbu tomning beshta asosiy g‘oyasini o‘z so‘zlaringiz bilan ayting.
   = 1. Agentga o‘zi tekshira oladigan **o‘tdi/yiqildi** signalini bering.
   2. Ko‘rsatma — iltimos, qoida — hook va `deny`.
   3. Kontekst — tanlab: qisqa `CLAUDE.md`, qolgani kerak bo‘lganda.
   4. Xavfsizlik — qatlamlar: ruxsat, sandbox, izolyatsiya, odam.
   5. Javobgarlik sizda: diff’ni o‘qiysiz, dalilni ko‘rasiz, merge’ni o‘zingiz bosasiz.
:::

::: src
- [Claude Code: CLI reference](https://code.claude.com/docs/en/cli-reference)
- [Claude Code: Commands](https://code.claude.com/docs/en/commands)
- [Claude Code: Settings](https://code.claude.com/docs/en/settings)
- [Claude Code: Hooks reference](https://code.claude.com/docs/en/hooks)
- [Claude Code: Skills](https://code.claude.com/docs/en/skills)
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents)
- [Agent Skills specification](https://agentskills.io/specification)
:::
