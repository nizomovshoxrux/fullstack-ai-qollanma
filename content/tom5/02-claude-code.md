---
num: 2
title: Claude Code asoslari: o‘rnatish, buyruqlar, ruxsat rejimlari, sessiyalar
short: Claude Code asoslari
en: Claude Code basics — install, commands, permission modes, sessions
zone: blue
zonename: Poydevor
roadmap: 26-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · native installer · auto rejim · checkpoint’lar
lead: Bu bobda Claude Code’ni o‘rnatib, birinchi suhbatni ochamiz va har kuni kerak bo‘ladigan narsalarni o‘rganamiz: tugmalar va buyruqlar, qaysi modelni tanlash, agentga nimani so‘ramasdan qilishga ruxsat berish, ertaga davom ettirish va xato bo‘lsa orqaga qaytarish. Oxirida sozlamalar qaysi papkada turishini ko‘ramiz.
---

::: oddiy laptop:term / Terminal / ochasiz | ai / Claude Code / ishlaydi | darvoza / Ruxsat / siz berasiz
Yangi mashina oldingiz. Birinchi kuni rul, tormoz va ko‘zgularni bilish yetadi, qolganini yurib o‘rganasiz. Eng muhimi — tormoz: agentga nimani so‘ramasdan qilishni va qachon to‘xtashni aytish.
- O‘rnatib, birinchi vazifani berasiz
- Ruxsat rejimini tanlaysiz
- Xato bo‘lsa orqaga qaytarasiz
:::

## O‘rnatish

::: api curl -fsSL https://claude.ai/install.sh | bash ¦ native installer
Tavsiya etilgan o‘rnatish yo‘li: bitta buyruq. Node.js kerak emas, keyin **o‘zi yangilanib boradi**. `claude --version` versiyani, `claude doctor` hammasi joyidaligini ko‘rsatadi.

```bash
# macOS, Linux, WSL
curl -fsSL https://claude.ai/install.sh | bash
# Windows PowerShell
irm https://claude.ai/install.ps1 | iex
# Muqobillar (avtomatik yangilanmaydi)
brew install --cask claude-code          # stable kanal; claude-code@latest — latest
winget install Anthropic.ClaudeCode
npm install -g @anthropic-ai/claude-code@latest   # Node.js 22+; sudo’siz!
```

**Nima kerak:** macOS 13+, Windows 10 1809+ yoki yangi Linux, 4 GB xotira, internet. Windows’da Git for Windows ham o‘rnating. Kirish uchun Claude obunasi (**Pro, Max, Ultra, Team, Enterprise**) yoki Console’dagi API kaliti; bepul reja bilan ishlamaydi.

**Tipik xato:** `sudo npm install -g` — keyin o‘zi yangilana olmaydi. Yoki ikki xil usulda o‘rnatib, eskisi qolib ketishi: `claude doctor` buni ko‘rsatadi.
:::

**Yangilanish.** `autoUpdatesChannel` sozlamasi: `"latest"` — yangisi darhol, `"stable"` — bir hafta sinalgani. Qo‘lda: `claude update`.

## Qayerda ishlaydi

Claude Code bitta dastur, lekin unga kiradigan eshiklari bir nechta. Farqi — kod sizning kompyuteringizda ishlaydimi yoki bulutda.

| Qayerda | Kod qayerda ishlaydi | Qachon |
|---|---|---|
| **Terminal** (`claude`) | Kompyuteringizda | Asosiysi, hamma imkoniyat bor |
| **VS Code, JetBrains** | Kompyuteringizda | O‘zgarishlarni muharrirda ko‘rish |
| **Desktop ilova** | Kompyuteringizda yoki bulutda | Bir nechta suhbat yonma-yon |
| **Bulut** (claude.ai/code) | Anthropic serverida | Uzoq vazifa, telefondan kuzatish |
| **Remote Control** | Kompyuteringizda, brauzerdan boshqarasiz | Uzoqdan davom ettirish |
| **CI** (GitHub Actions, GitLab) | GitHub serverida | Kodni o‘zi ko‘rib chiqishi (13-bob) |

Agentning ishlashi hammasida bir xil.

## Birinchi sessiya

Loyiha papkasiga kirib, bitta buyruq yozasiz — suhbat ochiladi. Birinchi vazifa kichik bo‘lsin: agent nima qilishini kuzatib, unga ko‘nikasiz.

```bash
cd ~/code/taskflow
claude
```

Birinchi marta papkaga **ishonasizmi** deb so‘raydi. Bu muhim: rozi bo‘lsangiz, loyihadagi tayyor buyruqlar (hook’lar) kompyuteringizda ishlay boshlaydi (10-bob). Keyin:

1. `/init` — agent loyihani o‘qib, boshlang‘ich `CLAUDE.md` yozadi (4-bobda qisqartiramiz).
2. Savol bering: “Bu loyihada saytga kirish qanday ishlaydi? Asosiy fayllarni ko‘rsat.”
3. Kichik vazifa bering: “`tasks.service.spec.ts` dagi yiqilgan testni tuzat va qayta ishga tushir.”

**Xabar yozishdagi belgilar:**

| Belgi | Nima qiladi |
|---|---|
| `/` | Buyruq yoki skill: `/init` |
| `!` | Terminal buyrug‘ini o‘zingiz ishlatasiz, natijasini agent ham ko‘radi |
| `@` | Faylni tanlab, xabarga qo‘shish |
| `Ctrl+V` (`Alt+V` Windows’da) | Rasmni qo‘yish: ekran surati, dizayn |
| `Shift+Enter`, `Ctrl+J`, `\` + `Enter` | Yangi qator |
| `?` | Tugmalar bo‘yicha yordam |

**Eng kerakli tugmalar:**

| Tugma | Nima qiladi |
|---|---|
| `Esc` | Agentni darhol to‘xtatadi, qilgani saqlanadi |
| `Esc` `Esc` | Orqaga qaytarish (`/rewind`) |
| `Shift+Tab` | Rejimni almashtirish |
| `Ctrl+G` | Xabar yoki rejani muharrirda ochish |
| `Ctrl+O` | Batafsil ko‘rish: agent nimalar qildi |
| `Ctrl+B` | Ishlayotgan buyruqni fonga o‘tkazish |
| `Ctrl+T` | Agentning vazifalar ro‘yxati |
| `Ctrl+R` | Oldingi xabarlarni qidirish |
| `Alt+P` / `Option+P` | Modelni almashtirish |
| `Ctrl+C` ×2, `Ctrl+D` ×2 | Chiqish |

## Buyruqlar

Buyruqlar qachon kerak bo‘lishiga qarab:

| Qachon | Buyruqlar |
|---|---|
| **Loyihada birinchi marta** | `/init` — qoidalar fayli, `/memory`, `/mcp` — ulangan serverlar, `/permissions` — ruxsatlar |
| **Ish davomida** | `/plan` — avval reja, `/model`, `/effort`, `/context` — xotira nimaga ketgan, `/compact` — qisqartirish, `/btw` — chetki savol |
| **Bir nechta ish birga** | `/tasks` — fondagi ishlar, `/background`, `/batch` — katta ishni bo‘lib bajarish |
| **Topshirishdan oldin** | `/diff` — nima o‘zgardi, `/code-review` — yangi ko‘z bilan tekshirish, `/security-review`, `/verify` — ishga tushirib ko‘rish |
| **Suhbatlar orasida** | `/clear` — toza boshlash, `/resume` — davom ettirish, `/rename`, `/branch` — ikkiga ajratish, `/fork` |
| **Muammo bo‘lsa** | `/rewind` — orqaga, `/doctor` — tekshiruv, `/debug`, `/feedback` |
| **Narx** | `/usage` (`/cost`) |

Ba’zilari aslida tayyor **skill** (`/code-review`, `/batch`, `/verify`, `/loop`, `/debug`) — siz yozadiganlaringiz ham shunday ishlaydi (5-bob). Hammasi: `/help`.

## Model va effort

Odatda **Opus 5.6, `medium` effort** ishlaydi. `/model sonnet` — oddiy ishda arzonroq, `/model haiku` — mayda ishlar, `/model fable` — eng kuchlisi. **Effort** — model qancha o‘ylab ishlashi:

| Effort | Qachon |
|---|---|
| `low` | Tez va oddiy: eskiz, nom almashtirish |
| `medium` | Kundalik ish (odatiy) |
| `high`, `xhigh` | Notanish koddagi xato, baza o‘zgarishi |
| `max` | Juda qiyin tahlil; oddiy ishda ortiqcha o‘ylaydi |

Faqat bitta xabarda chuqurroq o‘ylasin desangiz, `ultrathink` so‘zini qo‘shing. “Yaxshilab o‘yla” degan gap esa oddiy matn, hech narsani yoqmaydi. `/fast` — tezroq, lekin qimmatroq.

## Ruxsat rejimlari

**Bu nima.** **Rejim** — agent sizdan **so‘ramasdan** nimalar qila olishi. Kam ruxsat — xavfsiz, lekin sekin; ko‘p ruxsat — aksincha.

::: sim rejimlar | Rejimni almashtiring: qaysi ish o‘zi bajariladi, qaysisi so‘raladi, qaysisi rad etiladi?
:::

| Rejim | So‘ramasdan qiladi | Qachon |
|---|---|---|
| `default` (Manual) | Faqat o‘qish | Notanish loyiha |
| `acceptEdits` | O‘qish, faylni o‘zgartirish, `mkdir`, `mv`, `cp` | O‘zgarishni keyin ko‘raman, buyruqni so‘rasin |
| `plan` | Faqat o‘qish, **o‘zgartirmaydi** | Katta ishdan oldin reja |
| `auto` | Hammasini, fonda alohida tekshiruvchi bilan | Odatiy rejim |
| `dontAsk` | Faqat oldindan ruxsat berilganini, qolgani rad | Skript, CI |
| `bypassPermissions` | Hammasini (`deny` dan tashqari) | Faqat alohida konteynerda |

::: api --permission-mode <rejim> · permissions.defaultMode ¦ CLI · settings.json
Suhbat qaysi rejimda boshlanishi. Avval buyruqda yozilganiga qaraladi, keyin sozlamaga, bo‘lmasa odatiysiga: terminalda `auto`, `claude -p` da `default`. Loyiha faylidagi `"auto"` va `"bypassPermissions"` **hisobga olinmaydi**: begona loyiha o‘ziga ruxsat bera olmasin.

```bash
claude --permission-mode plan        # avval reja
claude -p "…" --permission-mode dontAsk --allowedTools "Read,Bash(npm test)"
```

`Shift+Tab` rejimlarni navbat bilan almashtiradi. `dontAsk` unda yo‘q.

**Ishlatmang:** `bypassPermissions` ni o‘z kompyuteringizda. `sudo` bilan u umuman ishlamaydi.

**Tipik xato:** loyihadagi `.claude/settings.json` ga `"defaultMode": "auto"` yozib, hammada ishlaydi deb kutish. Bu faqat shaxsiy sozlamada (`~/.claude/settings.json`) ishlaydi.
:::

**Reja rejimi.** Agent o‘qiydi va **reja** taklif qiladi, faylga tegmaydi. Rejani tasdiqlaysiz, davom ettirasiz yoki `Ctrl+G` bilan o‘zingiz tuzatasiz. Diqqat: tasdiqlash oynasida `Shift+Tab` rejani **tasdiqlaydi**, chiqish uchun `Esc` bosing.

**Auto rejim.** O‘qish va loyiha ichidagi o‘zgarishlar o‘zi o‘tadi, qolganini alohida model baholaydi. Quyidagilarni to‘xtatadi: internetdan skript yuklab ishlatish (`curl | bash`), majburiy push, `git reset --hard`, `terraform destroy`, haqiqiy saytga chiqarish, sirni tashqariga yuborish, tasdiqlanmagan pull request’ni qo‘shish. Ketma-ket 3 ta shunday holatdan keyin yana sizdan so‘ray boshlaydi.

**Himoyalangan joylar.** `.git`, `.vscode`, `.husky`, `.claude` papkalari va `.bashrc`, `.npmrc`, `.gitconfig`, `.mcp.json` kabi fayllarga yozish alohida so‘raladi. Sababi: ular orqali keyin o‘zi ishga tushadigan kod qo‘yib ketish mumkin.

## Sessiyalar

Har suhbat kompyuteringizga yoziladi (`~/.claude/projects/`) va shu papkaga bog‘langan. Yangi suhbat **toza** boshlanadi, oldingisini eslamaydi. Doimiy narsalar `CLAUDE.md` ga yoziladi.

| Nima qilmoqchisiz | Qanday | Natija |
|---|---|---|
| Oxirgisini davom ettirish | `claude --continue` (`-c`) | O‘sha suhbat |
| Tanlab davom ettirish | `claude --resume [nom]`, `/resume` | Ro‘yxatdan tanlaysiz |
| Nom berish | `/rename oauth-migration` | Keyin nomi bilan topasiz |
| Ikkiga ajratish | `/branch`, `--fork-session` | Nusxasi, asli o‘zgarmaydi |
| Toza boshlash | `/clear [nom]` | Bo‘sh, eskisi saqlanadi |
| Yonma-yon ish | `claude -w feature-auth` | Loyihaning alohida nusxasida (worktree) |

::: sim sessiya | `/clear`, `/rewind` va `--resume` nimani saqlaydi, nimani o‘chiradi?
:::

## Checkpoint’lar va orqaga qaytish

**Bu nima.** Agent faylni o‘zgartirishdan oldin nusxasi saqlab qo‘yiladi (**checkpoint**). `Esc` `Esc` yoki `/rewind` bosib, **kodni**, **suhbatni** yoki **ikkalasini** oldingi holatiga qaytarasiz. Shuning uchun dadil sinab ko‘rsa bo‘ladi.

::: warn Diqqat
Faqat agent **o‘zi** (`Edit`, `Write`) o‘zgartirgan fayllar qaytadi. Buyruq o‘zgartirgani (`npm run format`, `sed -i`), baza va saytga chiqarish — qaytmaydi. Bu git’ning o‘rnini bosmaydi: muhim joyda commit qiling.
:::

## `.claude/` papkasi

Sozlamalar ikki joyda: **shaxsiy** (`~/.claude/`, hamma loyihangizga) va **loyihaniki** (git’da, butun jamoaga):

```text
~/.claude/                     # shaxsiy, hamma loyihalar uchun
├── settings.json              # shaxsiy sozlamalar (auto rejim, model, ruxsatlar)
├── CLAUDE.md                  # shaxsiy ko‘rsatmalar
├── skills/<nom>/SKILL.md      # shaxsiy skill’lar
├── agents/<nom>.md            # shaxsiy subagentlar
└── projects/…                 # sessiya transkriptlari (JSONL)

taskflow/                      # loyiha — git’ga commit qilinadi
├── CLAUDE.md                  # jamoa uchun loyiha ko‘rsatmalari
├── CLAUDE.local.md            # shaxsiy, .gitignore’da
├── .mcp.json                  # loyiha MCP serverlari
├── .worktreeinclude           # worktree’ga ko‘chiriladigan gitignore fayllar
└── .claude/
    ├── settings.json          # jamoa ruxsatlari va hook’lari
    ├── settings.local.json    # shaxsiy, .gitignore’da
    ├── rules/*.md             # yo‘lga bog‘liq qoidalar (4-bob)
    ├── skills/<nom>/SKILL.md  # loyiha skill’lari (5–6-boblar)
    └── agents/<nom>.md        # loyiha subagentlari (7-bob)
```
::: rare
- **`/btw`** — ishga aralashmaydigan tez savol.
- **`/tui fullscreen`**, **`/focus`** — ekran ko‘rinishi.
- **`/remote-control`**, **`/teleport`**, **`/desktop`** — suhbatni boshqa qurilmada davom ettirish.
- **`/statusline`**, **`/keybindings`**, **`/theme`** — ko‘rinishni sozlash.
- **`/voice`** — ovoz bilan yozish.
:::

## Muqobillar

| Qayerda ishlash | Qachon |
|---|---|
| **Terminal** | Hamma imkoniyat, skriptlar |
| **Muharrir kengaytmasi** | O‘zgarishni muharrirda ko‘rish muhim |
| **Desktop ilova** | Bir nechta suhbat birga, terminalsiz |
| **Bulut** | Uzoq vazifa, telefondan kuzatish |

## Tipik xatolar

1. **`sudo` bilan o‘rnatish.**
2. **“Ishonasizmi?” ga o‘ylamay rozi bo‘lish** — begona loyihaning buyruqlari ishga tushadi.
3. **Hammasini `bypassPermissions` da qilish.**
4. **O‘qimasdan “Ha” bosaverish** — auto rejim yoki aniq ruxsatlar yaxshiroq.
5. **Katta ishni rejasiz boshlash.**
6. **Bitta suhbatda kunlab ishlash.**
7. **Orqaga qaytarishni git o‘rnida ko‘rish.**
8. **Doim `max` effort** — sekin va qimmat.
9. **`Esc` o‘rniga `Ctrl+C`** — dasturdan chiqib ketasiz.
10. **Shaxsiy fayllarni (`settings.local.json`, `CLAUDE.local.md`) git’ga qo‘shish.**

## Xavfsizlik

- Begona loyihani ochganda o‘ylab rozi bo‘ling: undagi hook — kompyuteringizda ishlaydigan kod.
- `bypassPermissions` faqat alohida konteynerda, internet ham cheklangan holda.
- Auto rejim — modelning bahosi, kafolat emas. “Hech qachon” degan qoida `deny` yoki hook’ga yoziladi (10-bob).
- Suhbat yozuvlarida agent ko‘rgan hamma narsa bor, sir ham. Umumiy kompyuterda ehtiyot bo‘ling.

::: new Claude Code 2026
- **Auto rejim** odatiy bo‘ldi; rejadan keyin “auto bilan davom et”.
- **Linux’da apt, dnf, apk** orqali o‘rnatish.
- **`/branch`, `/fork`, `/background`, `claude agents`** — bir nechta ish birga.
- **`/verify`, `/code-review`, `/batch`, `/goal`** — tayyor buyruqlar.
- **`ultrathink`** — bitta xabar uchun chuqur o‘ylash.
:::

## Mashqlar

Claude Code’ning ruxsat va sessiya qoidalarini kodda modellashtiramiz.

:::: ex oson | Shift+Tab aylanishi
`nextMode(current, { bypassEnabled = false, autoAvailable = true } = {})` — `Shift+Tab` dan keyingi rejim. Aylanish: `default` → `acceptEdits` → `plan` → `bypassPermissions` (faqat `bypassEnabled`) → `auto` (faqat `autoAvailable`) → `default`. `dontAsk` yoki noma’lum qiymat → `default`.
::: ans
```js
function nextMode(current, { bypassEnabled = false, autoAvailable = true } = {}) {
  const cycle = ['default', 'acceptEdits', 'plan']
  if (bypassEnabled) cycle.push('bypassPermissions')
  if (autoAvailable) cycle.push('auto')
  const i = cycle.indexOf(current)
  return i < 0 ? 'default' : cycle[(i + 1) % cycle.length]
}
```
:::
::::

:::: ex o‘rta | Sessiya qaysi rejimda boshlanadi
Claude Code qaysi ruxsat rejimida boshlanishini aniqlaydigan `startMode({ flag, skipPermissions, settings, surface, version })` ni yozing.

- `settings` — `{ managed, local, project, user }`: tashkilot, shaxsiy, loyiha va foydalanuvchi sozlamalari, har birida `defaultMode` bo‘lishi mumkin;
- `surface` — qayerda ishlayapti: `'terminal'`, `'vscode'`, `'print'` (`-p`) yoki `'sdk'`;
- `version` — `'2.1.300'` kabi.

Qoidalar, tartib bilan:

1. `skipPermissions` → `bypassPermissions`; `flag` berilgan → `flag`.
2. Sozlamalar `managed`, `local`, `project`, `user` tartibida ko‘riladi, birinchi topilgan `defaultMode` olinadi. Lekin `local` va `project` dagi `auto` va `bypassPermissions` o‘tkazib yuboriladi: loyiha o‘ziga ruxsat bera olmasin.
3. Hech narsa yozilmagan: `terminal`/`vscode` va versiya ≥ `2.1.283` → `auto`, aks holda `default`.
::: ans
```js
const cmpVer = (a, b) => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  return 0
}

function startMode({ flag, skipPermissions, settings = {}, surface, version }) {
  if (skipPermissions) return 'bypassPermissions'
  if (flag) return flag
  for (const scope of ['managed', 'local', 'project', 'user']) {
    const m = settings[scope]?.defaultMode
    if (!m) continue
    if ((scope === 'local' || scope === 'project') && (m === 'auto' || m === 'bypassPermissions')) continue
    return m
  }
  if ((surface === 'terminal' || surface === 'vscode') && cmpVer(version, '2.1.283') >= 0) return 'auto'
  return 'default'
}
```
Versiyalarni satr sifatida solishtirmang: `'2.1.300' < '2.1.99'` — `true`, chunki satrlar belgi-belgi solishtiriladi.
:::
::::

:::: ex o‘rta | Himoyalangan yo‘llar
Ba’zi papka va fayllar (`.git` kabi) alohida himoyalangan. Shunday joyga yozmoqchi bo‘lsa, nima bo‘lishini aytadigan `protectedWrite(path, mode)` ni yozing.

- Himoyalanmagan — `null` (oddiy qoidalar ishlaydi).
- Himoyalangan — rejimga qarab: `default`/`acceptEdits`/`plan` → `'ask'`, `auto` → `'classifier'`, `dontAsk` → `'deny'`, `bypassPermissions` → `'allow'`.

Himoyalangan deb hisoblanadi: yo‘ldagi **papkalardan** biri `PROTECTED_DIRS` da yoki fayl nomi `PROTECTED_FILES` da (ikkalasi tayyor). Istisno — `.claude/worktrees/` ichidagi hamma narsa. Yo‘l `./` bilan boshlanishi mumkin.
::: ans
```js
function protectedWrite(path, mode) {
  const p = path.replace(/^\.\//, '')
  if (p.startsWith('.claude/worktrees/')) return null
  const parts = p.split('/')
  const name = parts.pop()
  const hit = parts.some(d => PROTECTED_DIRS.includes(d)) || PROTECTED_FILES.includes(name)
  if (!hit) return null
  return { default: 'ask', acceptEdits: 'ask', plan: 'ask', auto: 'classifier', dontAsk: 'deny', bypassPermissions: 'allow' }[mode]
}
```
:::
::::

:::: ex oson | Skript uchun buyruq
Skriptdan Claude Code’ni ishga tushirish uchun buyruqni yig‘adigan `headless({ prompt, tools = [], mode, maxTurns, json = false, bare = false, budget })` ni yozing. Natija — so‘zlar massivi, shu tartibda:

- `'claude'`;
- `bare` bo‘lsa — `'--bare'`;
- `'-p'`, `prompt`;
- `tools` bo‘sh bo‘lmasa — `'--allowedTools'` va vergul bilan qo‘shilgan ro‘yxat;
- `mode` bo‘lsa — `'--permission-mode'` va qiymati;
- `maxTurns` bo‘lsa — `'--max-turns'` va son (satr qilib);
- `budget` bo‘lsa — `'--max-budget-usd'` va son (satr qilib);
- `json` bo‘lsa — `'--output-format'`, `'json'`.
::: ans
```js
function headless({ prompt, tools = [], mode, maxTurns, json = false, bare = false, budget }) {
  const a = ['claude']
  if (bare) a.push('--bare')
  a.push('-p', prompt)
  if (tools.length) a.push('--allowedTools', tools.join(','))
  if (mode) a.push('--permission-mode', mode)
  if (maxTurns != null) a.push('--max-turns', String(maxTurns))
  if (budget != null) a.push('--max-budget-usd', String(budget))
  if (json) a.push('--output-format', 'json')
  return a
}
```
Massiv sifatida qaytarish — shell’ga satr yig‘ishdan xavfsizroq: `prompt` ichidagi qo‘shtirnoq yoki `$()` buyruqqa aylanib ketmaydi (`execFile`/`spawn` bilan ishlating).
:::
::::

::: q
1. Native installer’ning Homebrew va npm’dan asosiy farqi nima?
   = Native installer bitta mustaqil binar o‘rnatadi: Node.js kerak emas va **fonda o‘zi yangilanadi**. Homebrew, WinGet va npm versiyalari o‘z-o‘zidan yangilanmaydi — qo‘lda yangilaysiz (npm uchun Node 22+ ham kerak, `sudo` siz). Shuning uchun standart tanlov — native.
2. `latest` va `stable` kanallari qachon kerak?
   = `latest` — yangiliklar chiqishi bilan; shaxsiy kompyuter uchun. `stable` — taxminan bir hafta eski, jiddiy regressiyalar chiqib ketgan versiya; jamoa va CI uchun qulay, `minimumVersion` bilan birga hamma bir xil versiyada bo‘ladi. `autoUpdatesChannel` sozlamasi bilan tanlanadi.
3. `/init`, `/context`, `/compact`, `/clear` va `/rewind` nima qiladi?
   = - `/init` — repo’ni o‘qib boshlang‘ich `CLAUDE.md` yozadi (keyin qisqartiring).
   - `/context` — kontekst nimadan to‘lganini ko‘rsatadi.
   - `/compact` — suhbatni xulosaga almashtiradi, fokus berish mumkin.
   - `/clear` — suhbatni tozalab, noldan boshlaydi.
   - `/rewind` — kod va/yoki suhbatni oldingi nuqtaga qaytaradi.
4. Ruxsat rejimlarining farqi nimada va qaysi biri qachon to‘g‘ri?
   = - `default` — har tahrir va buyruqni so‘raydi: notanish repo.
   - `acceptEdits` — tahrirlar o‘zi, buyruqlar so‘rab.
   - `plan` — faqat o‘qish va reja.
   - `auto` — hammasi, fonda klassifikator tekshiruvi bilan: kundalik ish.
   - `dontAsk` — faqat oldindan ruxsat berilganlar: CI va skriptlar.
   - `bypassPermissions` — tekshiruvsiz: faqat izolyatsiyalangan konteynerda.

   [Har rejimda qaror qanday chiqishini sinang](#lab-ruxsatlar)
5. Nega loyiha sozlamalaridagi `"defaultMode": "auto"` e’tiborsiz qoldiriladi?
   = Aks holda begona repo’ni klonlab ochgan zahotingiz u o‘zi uchun kengroq ruxsat tanlab olgan bo‘lardi: fayl ichidagi bitta qator himoyangizni o‘chirardi. Rejimni faqat **siz** tanlaysiz — shaxsiy sozlama, tashkilot siyosati yoki bayroq bilan. Shuning uchun jamoaga auto rejimni loyiha faylidan “tarqatib” bo‘lmaydi.
6. Reja rejimi qanday ishlaydi va undan qanday chiqiladi?
   = Agent o‘qiydi, savol beradi va reja yozadi, fayllarga tegmaydi (`Shift+Tab` yoki `/plan`). Reja chiqqach: auto rejimda davom etish, tahrirlarni qo‘lda tasdiqlash yoki rejalashtirishda qolish; `Ctrl+G` bilan rejani o‘zingiz tahrirlaysiz. Chiqish uchun avval `Esc`: tasdiq oynasida `Shift+Tab` rejani **tasdiqlab** yuboradi.
7. Checkpoint nimani qaytaradi va nimani qaytara olmaydi?
   = Qaytaradi: agentning o‘z fayl asboblari (`Edit`, `Write`) qilgan o‘zgarishlar va suhbat. Qaytarmaydi: `Bash` orqali o‘zgargan fayllar (`sed -i`, formatlash, generator), bazadagi o‘zgarish, yuborilgan so‘rov, deploy. Git o‘rnini bosmaydi — muhim nuqtada commit qiling.
8. `.claude/` papkasidagi qaysi fayllar commit qilinadi, qaysilari yo‘q?
   = Commit: `CLAUDE.md`, `.mcp.json`, `.claude/settings.json`, `rules/`, `skills/`, `agents/` — jamoaniki. Commit qilinmaydi: `.claude/settings.local.json`, `CLAUDE.local.md` — shaxsiy; sirlar esa hech qaysi birida emas. Agent fayllari ham kod kabi review qilinadi.
:::

::: src
- [Claude Code: Advanced setup](https://code.claude.com/docs/en/setup)
- [Claude Code: Commands](https://code.claude.com/docs/en/commands)
- [Claude Code: Interactive mode](https://code.claude.com/docs/en/interactive-mode)
- [Claude Code: Choose a permission mode](https://code.claude.com/docs/en/permission-modes)
- [Claude Code: Checkpointing](https://code.claude.com/docs/en/checkpointing)
- [Claude Code: Manage sessions](https://code.claude.com/docs/en/sessions)
:::
