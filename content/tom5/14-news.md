---
num: 14
title: Yangiliklar: Claude Code 2025–2026 — xronologiya va migratsiya
short: Yangiliklar
en: What changed in Claude Code 2025–2026 — timeline, migrations, staying current
zone: navy
zonename: Ma’lumotnoma
roadmap: doimiy · har oy
time: 2–3 soat
versions: Claude Code 2.1.358 · claude-code-action@v1 · Agent SDK · Agent Skills standarti
lead: Claude Code juda tez o‘zgaradi: har hafta yangi versiya chiqadi, sozlamalarning boshlang‘ich qiymati almashadi, kechagi maslahat bugun kerak bo‘lmay qoladi. Bobda uch narsa bor: qanday voqealar bo‘lgani va ular **nimani o‘zgartirgani**, eski sozlama va buyruqlarni yangisiga almashtirish ro‘yxati, yangiliklarni qanday kuzatib borish. Holat — **2026-yil dekabr**.
---

::: oddiy globus / Yangiliklar / har hafta | hujjat / Xronologiya / nima o‘zgardi | laptop:term / Sozlama / yangilanadi
Telefon yangilangach, tugma boshqa joyga o‘tib qolgani tanish holat. Claude Code’da bu har hafta bo‘ladi. Bob qaysi o‘zgarish sizga tegishli va eski odatni nimaga almashtirishni ko‘rsatadi.
- Eskirgan buyruq va sozlamani almashtirasiz
- Yangi imkoniyatdan foydalanasiz
- Kuzatish uchun bitta manbani tanlaysiz
:::

## Xronologiya

::: sim yangilik-cc | O‘n besh voqea: terminaldagi sinovdan jamoa platformasigacha.
:::

## 2025: terminaldan platformagacha

Bir yilda sinov dasturidan jamoalar ishlatadigan vositaga aylandi. Qaysi imkoniyat qachon paydo bo‘lganini bilsangiz, eski maqolalarni o‘qish osonlashadi.

| Oy | Nima chiqdi | Sizga nima berdi |
|---|---|---|
| Fevral | Birinchi **sinov versiyasi** (Claude 3.7 Sonnet bilan) | Terminalda fayl o‘qiydigan, o‘zgartiradigan va buyruq ishlatadigan agent |
| May | **Hamma uchun ochildi**; Claude 4 | Kod muharririda, GitHub’da ishlash va SDK |
| Iyun | **Hook’lar**; internetdagi MCP serverlar | Doim bajariladigan qoidalar (8-bob), tashqi xizmatlar (9-bob) |
| Iyul | **Yordamchi agentlar** (`/agents`) | Alohida ishni alohida agentga berish (7-bob) |
| Sentyabr | **Claude Code 2.0**, Sonnet 4.5; SDK nomi **Claude Agent SDK** bo‘ldi | O‘zgarishni orqaga qaytarish (2-bob), VS Code kengaytmasi |
| Oktyabr | **Plugin’lar**, **Agent Skills**, bulutdagi Claude Code, **sandbox** | Sozlamani tarqatish (11-bob), yo‘riqnomalar (5–6-boblar), xavfsiz muhit (10-bob) |
| Noyabr | Opus 4.5 | Uzoq ishlarda sifat ancha oshdi |
| Dekabr | **Agent Skills ochiq standart** bo‘ldi (agentskills.io); Slack’da Claude Code | Bitta skill boshqa vositalarda ham ishlaydi |

## 2026: ko‘proq mustaqillik, xavfsizlik va jamoa

## 2026: avtonomiya, xavfsizlik va jamoa

Agent uzoqroq o‘zi ishlaydigan bo‘ldi, shunga yarasha ruxsat va himoya ham kuchaydi.

| Oy | Nima chiqdi |
|---|---|
| Fevral | Opus 4.6; agent jamoalari (sinov); **avtomatik xotira** — agent eslab qolishi kerak narsani o‘zi yozadi (4-bob) |
| Mart | **Auto rejim** (sinov): har amalni odam emas, alohida model tekshiradi |
| Aprel | Opus 4.7; desktop ilovaning yangi ko‘rinishi; **routines** — bulutda jadval bo‘yicha ish |
| May | Opus 4.8; hamma suhbatlar ro‘yxati (`claude agents`); **`/goal`** — maqsadga yetguncha ishlash |
| Iyun | Fable 5 va Mythos 5 (9-iyun); Sonnet 5; dinamik jarayonlar (sinov) |
| Iyul | **Auto rejim** hamma uchun ochildi; Opus 5 |
| Avgust | Suhbat nusxasi bilan yordamchi agent (fork) odatiy bo‘ldi (v2.1.232); o‘z serveringizdagi muhit (beta); `--restricted` |
| Sentyabr | Fable 5.1; **`claude plugin eval`** (v2.1.269); claude.ai’dagi skill va plugin’lar o‘zi keladi; **`AGENTS.md`** o‘qiladi (v2.1.277); Opus/Sonnet/Haiku 5.5; suhbatda **auto rejim odatiy** bo‘ldi (v2.1.283) |
| Oktyabr | Mod’lar (v2.1.287); hook xato bersa to‘xtatish — `onFailure: "block"` (v2.1.295); **Code Review** Team/Enterprise uchun; **`-p` va SDK ruxsat so‘raydigan rejimda** boshlanadi (v2.1.302); `blockWritesOutsideWorkingDirectories` (v2.1.314) |
| Noyabr | Fable 5.2; plugin uchun `engines` (v2.1.323); `claude mcp add --web` (v2.1.330) |
| Dekabr | **Opus 5.6 va Sonnet 5.6** odatiy modellar (v2.1.354, 21-dekabr); `/code-review --stack` va MCP qiymati bo‘yicha taqiq (v2.1.352); bir vaqtda ishlaydigan yordamchi agentlar chegarasi 20 dan 64 ga; loyiha ildiziga ishonch berilmagan bo‘lsa, `git status`/`diff`/`log` ham avval so‘raydi (v2.1.349); uy papkasi yoki butun diskni `rm` qilish to‘siladi, `Bash(rm *)` ruxsati `xargs rm` ga yetmaydi (v2.1.347). Bu tom v2.1.358 holatiga mos |

Uchta katta o‘zgarish:

1. **Har narsani so‘rashdan — tekshiruvchi modelga.** Avval xavfsizlik “har amalni so‘rash” edi. Endi oddiy ishlarni model o‘zi tekshiradi, sizdan faqat xavflisi so‘raladi.
2. **Suhbatdan — mustaqil ishga.** Agent siz yo‘g‘ingizda ham ishlaydi, natija pull request bo‘lib keladi.
3. **Shaxsiy sozlamadan — jamoanikiga.** Plugin’lar bilan butun jamoa bir xil, tekshirilgan to‘plamni ishlatadi.

## Eski sozlamalarni yangilash

Loyihangizda chap ustundagilardan biri bo‘lsa, o‘ngdagisiga almashtiring:

## Eski konfiguratsiyani yangilash

Sozlama fayllaringizda chapdagi yozuvlar bo‘lsa, o‘ngdagisiga almashtiring:

| Eski | Yangi | Sababi |
|---|---|---|
| `npm i -g @anthropic-ai/claude-code` | `curl -fsSL https://claude.ai/install.sh \| bash` yoki paket menejeri | O‘zi yangilanadi, Node kerak emas |
| `@anthropic-ai/claude-code` SDK | `@anthropic-ai/claude-agent-sdk` | Nomi o‘zgargan |
| `.claude/commands/*.md` | `.claude/skills/<nom>/SKILL.md` | Skill faqat kerak bo‘lganda o‘qiladi (5-bob) |
| `Bash(git:*)` | `Bash(git *)` | Yangi yozilish shakli (10-bob) |
| `.claudeignore` | `permissions.deny: ["Read(./…)"]` | Bunday fayl hech qachon ishlamagan |
| Loyiha faylida `defaultMode: "auto"` | `~/.claude/settings.json` da | Loyiha o‘zi bu rejimni yoqa olmaydi |
| `claude-code-action@beta` | `@v1`: `prompt`, `claude_args` | Rejimni o‘zi aniqlaydi (13-bob) |
| Xato qidirish uchun `/simplify` | `/code-review --fix` | `/simplify` endi faqat soddalashtiradi (12-bob) |
| MCP’da SSE | `--transport http` | SSE eskirgan |
| “`-p` hech narsa so‘ramaydi” degan taxmin | `--allowedTools` va `dontAsk` | v2.1.302 dan ruxsatsiz ish rad etiladi |
| “think harder”, “ultrathink” | `/effort` sozlamasi | Qancha o‘ylashni shu boshqaradi (2-bob) |
| TaskOutput, eski Todo asboblari | Suhbatlar ro‘yxati, `/goal` | Olib tashlangan yoki cheklangan |

## Eskirgan maslahatlar

Bular bir paytlar to‘g‘ri edi. Modellar kuchaygach, keragi qolmadi:

| Eski maslahat | Hozir |
|---|---|
| “Kontekst juda kam, uni qattiq tejang” | Ko‘p modelda 1M token joy bor va eskisi o‘zi qisqartiriladi. Vazifa almashganda `/clear` hali ham foydali |
| “Muhim qoidani KATTA HARF bilan yozing” | Oddiy yozilgani yetadi, ortiqcha urg‘u qoidani keraksiz joyda ham qo‘llatadi. Majburiy bo‘lsa — hook yoki `deny` |
| “Joy tejash uchun yordamchi agent” | U parallel ish va mustaqil tekshiruv uchun; har biri qo‘shimcha pul |
| “Yaxshiroq javob uchun yordamchi agentga ber” | Topshirishning o‘zi javobni yaxshilamaydi. Yordam beradigani — kodni **ko‘rmagan** tekshiruvchi |
| “think hard”, “be thorough” | Oddiy so‘zlar. Boshqaruv — `/effort` |
| “Davom et, dangasa bo‘lma” | Model ishni o‘zi oxirigacha olib boradi. Unga tekshiruv bering |
| “Loyiha tuzilishini `CLAUDE.md` ga yoz” | Agent kodni o‘zi o‘qiydi. Kodda yo‘q narsani yozing |

## Yangiliklarni kuzatish

| Manba | Nima uchun | Qachon |
|---|---|---|
| `/release-notes` va rasmiy **changelog** | Yangi buyruqlar, o‘zgargan qiymatlar | Har hafta |
| `claude --version`, `claude update` | Qaysi versiyadasiz | Yangilaganda |
| **claude-code-action** relizlari | GitHub workflow sozlamalari | Katta versiyada |
| **Agent SDK** changelog’i | Kod yozganda nima o‘zgargani | Har versiyada |
| Plugin ro‘yxatlari | Plugin yangilanishlari | Rasmiysi — o‘zi |

**Jamoada.** Oyiga bir marta changelog’ni birga ko‘ring: nima o‘zgardi, bizga ta’siri bormi, nima qilamiz. Eng kichik ruxsat etilgan versiyani CI’da tekshiring (14.3-mashq), eski workflow’larni skript bilan yangilang (14.2-mashq), har yangilanishdan keyin `claude plugin validate --strict` va `plugin eval` ni ishlating.

::: tip Maslahat
Yangi imkoniyatni darhol hammaga yoqmang: avval bitta loyihada, kichik vazifada sinang. Odatiy qiymatning o‘zgarishi skriptingizni **bildirmasdan** buzishi mumkin, shuning uchun CI’da `--permission-mode` ni har doim aniq yozing.
:::

::: rare
- **`/doctor`** — o‘rnatish va sozlamalarda xato bormi, tekshiradi.
- **`claude auto-mode defaults`** — auto rejim tekshiruvchisining hozirgi qoidalari.
- **“Research preview”** belgisi — hali sinovdagi imkoniyat, o‘zgarib ketishi mumkin.
- **`--system-prompt-snapshot`**, **`--restricted`** — sinovlar uchun bir xil sharoit yaratish.
:::

## Muqobillar

| Vosita | Farqi |
|---|---|
| **OpenAI Codex CLI** | O‘z ruxsat tizimi, `AGENTS.md` ni o‘qiydi |
| **Gemini CLI** | Ochiq kodli, `GEMINI.md` |
| **Cursor, Windsurf** | Kod muharriri ichidagi agent |
| **GitHub Copilot coding agent** | GitHub’ning o‘zida: vazifadan pull request’gacha |

**Hamma joyda ishlaydigani:** `AGENTS.md`, Agent Skills, MCP serverlar. **Faqat Claude Code’niki:** ruxsatlar, hook’lar, plugin’lar.

## Tipik xatolar

1. **Eski maqoladagi buyruqni tekshirmay ishlatish.**
2. **`@beta` workflow’ni yangilamaslik.**
3. **Odatiy qiymat o‘zgarganini sezmaslik** — skript birdan rad eta boshlaydi.
4. **`.claude/commands/` va skill’da bir xil nom.**
5. **Jamoada har kimda har xil versiya** — birida ishlaydi, boshqasida yo‘q.
6. **Sinovdagi imkoniyatga muhim ishni bog‘lash.**
7. **Muhim jarayonda `opus` deb yozish** — model o‘zgarsa, natija ham o‘zgaradi. To‘liq nomini yozing.
8. **CI’da versiyani qotirmaslik.**
9. **Eski “MUHIM!!!” uslubidagi ko‘rsatmalarni saqlab qolish.**
10. **Bitta blog yoki videoga ishonish** — asosiysi rasmiy hujjat.

## Xavfsizlik

- Yangilanishlarda ko‘pincha **xavfsizlik tuzatishlari** bor, eski versiyada qolib ketmang.
- Yangi imkoniyat — yangi xavf: tashkilotda avval cheklab, keyin oching.
- Plugin’larni aniq versiyaga (`sha`) bog‘lang, yangilash pull request orqali bo‘lsin (11-bob).

::: new 2026-yil dekabrdagi eng muhim beshta o‘zgarish
- **Opus 5.6** odatiy model, `medium` effort bilan; suhbatda **auto rejim** odatiy.
- **`-p` va Agent SDK ruxsatsiz ishni rad etadi** — kerakli ruxsatlarni aniq yozing.
- **Code Review** va daraja tanlanadigan `/code-review`.
- **`claude plugin eval`** — plugin foydasini o‘lchash.
- **`AGENTS.md`** va Agent Skills — boshqa vositalarda ham ishlaydigan sozlama.
:::

## Mashqlar

:::: ex o‘rta | Sozlamalarni yangilash
Eski Claude Code sozlamalarini yangi ko‘rinishga o‘tkazadigan `migrateSettings(settings, { scope, claudeignore = '' })` ni yozing. Natija: `{ settings, warnings }`, kirgan obyekt o‘zgarmaydi.

- `permissions.allow/ask/deny` dagi `Bash(x:*)` → `Bash(x *)` (faqat oxiridagi `:*`).
- `scope === 'project'` va `permissions.defaultMode` `auto` yoki `bypassPermissions` — o‘chiriladi, ogohlantirish: `` `defaultMode "${v}" loyiha faylida ishlamaydi` ``.
- `claudeignore` — eski fayl matni. Bo‘sh bo‘lmagan, `#` bilan boshlanmaydigan har qatori `deny` ga `Read(./<qator>)` bo‘lib qo‘shiladi (`./` bilan boshlansa, takrorlanmaydi; bori qayta qo‘shilmaydi). Qo‘shilsa, ogohlantirish: `'.claudeignore → Read deny qoidalari'`.
::: ans
```js
function migrateSettings(settings, { scope, claudeignore = '' } = {}) {
  const s = JSON.parse(JSON.stringify(settings))
  const warnings = []
  const p = s.permissions || (s.permissions = {})
  for (const k of ['allow', 'ask', 'deny']) if (p[k]) p[k] = p[k].map(r => r.replace(/^Bash\((.*):\*\)$/s, 'Bash($1 *)'))
  if (scope === 'project' && ['auto', 'bypassPermissions'].includes(p.defaultMode)) {
    warnings.push(`defaultMode "${p.defaultMode}" loyiha faylida ishlamaydi`)
    delete p.defaultMode
  }
  const lines = claudeignore.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
  if (lines.length) {
    p.deny = p.deny || []
    for (const l of lines) {
      const r = `Read(${l.startsWith('./') ? l : './' + l})`
      if (!p.deny.includes(r)) p.deny.push(r)
    }
    warnings.push('.claudeignore → Read deny qoidalari')
  }
  return { settings: s, warnings }
}
```
:::
::::

:::: ex o‘rta | Workflow’ni v1 ga
Eski GitHub workflow’ini yangi versiyaga o‘tkazadigan `migrateWorkflow(wf)` ni yozing: `anthropics/claude-code-action@beta` → `@v1`. Kirgan obyekt o‘zgarmaydi, yangisi qaytadi. Har shunday qadamning `with` ida:

- `mode` o‘chiriladi;
- `direct_prompt` → `prompt`;
- eski kalitlar `claude_args` ga ko‘chadi, shu tartibda: `model` → `--model <v>`, `max_turns` → `--max-turns <v>`, `allowed_tools` → `--allowedTools "<v>"`, `custom_instructions` → `--append-system-prompt "<v>"`;
- `claude_args` oldin bor bo‘lsa, yangilari **oxiriga** bo‘sh joy bilan qo‘shiladi. Hech narsa bo‘lmasa, u qo‘shilmaydi.

Boshqa qadamlar va `@v1` dagilar o‘zgarmaydi.
::: ans
```js
function migrateWorkflow(wf) {
  const out = JSON.parse(JSON.stringify(wf))
  for (const job of Object.values(out.jobs || {})) for (const st of job.steps || []) {
    if (st.uses !== 'anthropics/claude-code-action@beta') continue
    st.uses = 'anthropics/claude-code-action@v1'
    const w = st.with || (st.with = {})
    delete w.mode
    if ('direct_prompt' in w) { w.prompt = w.direct_prompt; delete w.direct_prompt }
    const parts = []
    if (w.model != null) parts.push(`--model ${w.model}`)
    if (w.max_turns != null) parts.push(`--max-turns ${w.max_turns}`)
    if (w.allowed_tools != null) parts.push(`--allowedTools "${w.allowed_tools}"`)
    if (w.custom_instructions != null) parts.push(`--append-system-prompt "${w.custom_instructions}"`)
    for (const k of ['model', 'max_turns', 'allowed_tools', 'custom_instructions']) delete w[k]
    if (parts.length) w.claude_args = [w.claude_args, ...parts].filter(Boolean).join(' ')
  }
  return out
}
```
:::
::::

:::: ex o‘rta | Versiya diapazoni
Plugin “faqat shu versiyalarda ishlayman” deb yozadi (`engines`). Versiya mos kelishini tekshiradigan `satisfies(version, range)` ni yozing. Versiya — `X.Y.Z`.

- `||` — “yoki”: bittasi yetadi. Bo‘sh joy — “va”: hammasi bajarilsin.
- `>=`, `>`, `<=`, `<`, `=` yoki belgisiz (aynan shu).
- `^X.Y.Z` — `X > 0` da `>=X.Y.Z <(X+1).0.0`, `X === 0` da `>=0.Y.Z <0.(Y+1).0`.
- `~X.Y.Z` — `>=X.Y.Z <X.(Y+1).0`. `*` — hammasi.

Raqamlar son sifatida solishtiriladi: `2.10` `2.9` dan katta.
::: ans
```js
const parse = v => v.split('.').map(Number)
const cmp = (a, b) => { const x = parse(a), y = parse(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0 }

function test1(v, c) {
  if (c === '*' || c === '') return true
  let m
  if ((m = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(c))) {
    const [M, mi] = [+m[1], +m[2]]
    const hi = M > 0 ? `${M + 1}.0.0` : `0.${mi + 1}.0`
    return cmp(v, c.slice(1)) >= 0 && cmp(v, hi) < 0
  }
  if ((m = /^~(\d+)\.(\d+)\.(\d+)$/.exec(c))) return cmp(v, c.slice(1)) >= 0 && cmp(v, `${m[1]}.${+m[2] + 1}.0`) < 0
  m = /^(>=|<=|>|<|=)?(\d+\.\d+\.\d+)$/.exec(c)
  if (!m) return false
  const d = cmp(v, m[2])
  return { '>=': d >= 0, '<=': d <= 0, '>': d > 0, '<': d < 0, '=': d === 0, undefined: d === 0 }[m[1]]
}

function satisfies(version, range) {
  return range.split('||').some(alt => alt.trim().split(/\s+/).every(c => test1(version, c)))
}
```
`2.1.336` va `2.1.40` ni satr sifatida solishtirish xato beradi (`"336" < "40"`) — versiyalar doim son bo‘lib solishtiriladi.
:::
::::

::: q
1. 2025-yilda Claude Code’ning qaysi besh funksiyasi bugungi ish usulini belgiladi?
   = **Hook’lar** (iyun) — majburiy qoidalar; **subagentlar** (iyul) — alohida kontekst va mustaqil review; **checkpoint’lar** (2.0, sentyabr) — jasoratli sinab, orqaga qaytish; **Agent Skills** va **plugin’lar** (oktyabr) — bilimni qayta ishlatish va tarqatish. Bugungi ish shu beshtasining birikmasi: qoida, ajratish, qaytish, bilim, tarqatish.
2. 2026-yildagi uchta asosiy yo‘nalish qaysilar?
   = **So‘rovdan klassifikatorga** — har amalni so‘rash o‘rniga auto rejim, sandbox va siyosat. **Suhbatdan ish oqimiga** — fon sessiyalari, worktree, `/batch`, Actions: agent siz yo‘q paytda ham ishlaydi. **Shaxsiydan tashkilotga** — plugin’lar, marketplace, managed sozlamalar, eval: agent muhiti ham kod kabi boshqariladi.
3. Auto rejim va `-p` ning standart rejimi qanday o‘zgardi va bu skriptlarga qanday ta’sir qiladi?
   = Interaktiv sessiyada standart — auto: klassifikator tekshiradi, odam kamroq so‘raladi. `claude -p` va Agent SDK esa Manual rejimda boshlanadi: ruxsat berilmagan chaqiruv rad etiladi. Eski skript xato bermasdan “hech narsa qilmay” tugashi mumkin — CI’da `--permission-mode` va `--allowedTools` ni aniq yozing, `permission_denials` ni tekshiring.
4. `.claude/commands/` dan skill’larga o‘tishning foydasi nima?
   = Bosqichma-bosqich yuklanish: matn faqat kerak bo‘lganda kontekstga tushadi; yoniga skript va shablon fayllarini qo‘yish mumkin; agent uni o‘zi ham topib ishlatadi; ochiq standart — boshqa vositalarda ham ishlaydi; `allowed-tools`, `context: fork` kabi sozlamalar. Eski buyruqlar ham ishlayveradi, lekin yangisini skill qilib yozing.
5. `claude-code-action@beta` dan `@v1` ga o‘tishda nimalar o‘zgaradi?
   = `direct_prompt` → `prompt`; `mode` yo‘q — `prompt` bor-yo‘qligiga qarab o‘zi aniqlanadi; `max_turns`, `model`, `allowed_tools` kabi alohida kiritmalar bitta `claude_args: "--max-turns 5 --model …"` ga yig‘iladi. Almashtirgach `permissions:` blokini va sinov PR’ida ishlashini tekshiring.
6. Qaysi eski prompt maslahatlari endi zararli va nega?
   = “MUHIM!!!” va KATTA HARF — qoidani o‘rinsiz joyda ham qo‘llatadi. “Har doim test yoz, har doim subagent ishlat” — keraksiz ish va token. “Javobni uch marta tekshir” — model o‘zi ham tekshiradi, ortiqcha aylanadi. Umumiy sabab: ular zaif modellarni turtish uchun yozilgan, joriysi esa ularni **so‘zma-so‘z** bajaradi.
7. Yangiliklarni qaysi manbalardan va qanchalik tez-tez kuzatasiz?
   = Har hafta — `/release-notes` yoki rasmiy changelog; har yangilanishda — `claude --version` va standart qiymatlar o‘zgarganmi; reliz chiqqanda — `claude-code-action` va Agent SDK sahifalari. Blog va video — faqat yo‘llanma, tasdiq rasmiy hujjatda. Yangilikni avval bitta repo’da sinab ko‘ring.
8. Nega versiyalarni satr sifatida solishtirib bo‘lmaydi?
   = Satr belgilab solishtiriladi: `'2.1.9' > '2.1.10'`, chunki `9` belgisi `1` dan katta — eski versiya “yangi” chiqadi. Nuqta bo‘yicha bo‘lib, **sonlarni** ketma-ket solishtiring yoki `semver` kutubxonasini ishlating (u `-beta` kabi qo‘shimchalarni ham to‘g‘ri tushunadi).
:::

::: src
- [Claude Code changelog](https://code.claude.com/docs/en/changelog)
- [Claude Code: Best practices — what you can stop doing](https://code.claude.com/docs/en/best-practices)
- [Claude Code: GitHub Actions — upgrade from beta](https://code.claude.com/docs/en/github-actions)
- [Claude Code: Permission modes](https://code.claude.com/docs/en/permission-modes)
- [ScriptByAI: Claude Code timeline](https://www.scriptbyai.com/claude-code-timeline/)
- [Agent Skills standarti](https://agentskills.io)
:::
