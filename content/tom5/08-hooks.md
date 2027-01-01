---
num: 8
title: Hook’lar: ko‘rsatmani majburiy qoidaga aylantirish
short: Hook’lar
en: Hooks — deterministic automation around the agent loop
zone: amber
zonename: Avtomatlashtirish
roadmap: 28-hafta
time: 5–6 soat
versions: Claude Code 2.1.358 · 30+ hodisa · command / http / mcp_tool / prompt / agent
lead: `CLAUDE.md` ga “`.env` ga tegma” deb yozsangiz, agent deyarli har doim amal qiladi. “Deyarli” yetmaydigan joyda **hook** kerak. Bu — sizning kichik skriptingiz: agent biror ish qilishidan oldin, keyin yoki tugatmoqchi bo‘lganda uni dasturning o‘zi ishga tushiradi. Skript ishni to‘xtatishi, davom ettirishi yoki agentga gap aytishi mumkin. Bobda hook qanday yoziladi va TaskFlow uchun to‘rtta foydali hook bor.
---

::: oddiy ai / Agent / harakat qilmoqchi | darvoza / Hook / tekshiradi | laptop:term / Buyruq / o‘tadi yoki yo‘q
“Ko‘chada tez yurma” deb aytish mumkin, lekin yo‘lga qo‘yilgan do‘nglik har doim ishlaydi. CLAUDE.md — gap, hook — do‘nglik. Agent unutishi mumkin, skript esa unutmaydi.
- Qoidani majburiy qilasiz
- Har o‘zgarishdan keyin formatlash va testni o‘zi ishlatadigan qilasiz
- Xavfli buyruqni to‘xtatasiz
:::

## Hook nima

**Bu nima.** Biror hodisa bo‘lganda **har doim** ishlaydigan skript. Uni model emas, Claude Code dasturi ishga tushiradi, shuning uchun unutilmaydi.

::: sim hooklar | Ruxsat berish, to‘xtatish va “test o‘tmaguncha tugatma”.
:::

Skill bilan farqi:

| Hook | Skill |
|---|---|
| Hodisa bo‘lganda **har doim** ishlaydi | Agent kerak deb topsa ochadi |
| Skript — bajariladi | Matn — agent o‘qib, tushunib bajaradi |
| Joy olmaydi | Izohi joy oladi |
| Formatlash, to‘xtatish, xabar berish | O‘ylab qilinadigan ish |

**Qoida:** hook faqat **istisnosi yo‘q** narsaga. “Shunday yozgan ma’qul” kabi qoidalar `CLAUDE.md` da qolsin. Hook ko‘payib ketsa, ishga xalaqit bera boshlaydi.

## Asosiy hodisalar

**Hodisa** — agent ishidagi aniq bir lahza: suhbat boshlandi, buyruq bajarilmoqchi, fayl o‘zgardi. Skriptni shulardan biriga bog‘laysiz. Muhim savol — u ishni **to‘xtata oladimi**.

| Hodisa | Qachon ishlaydi | To‘xtata oladimi |
|---|---|---|
| `SessionStart` | Suhbat boshlanganda yoki davom etganda | Yo‘q; yozgani agentga boradi |
| `UserPromptSubmit` | Xabaringiz agentga yetishidan oldin | Ha |
| `PreToolUse` | Agent biror ish qilishidan **oldin** | **Ha** |
| `PermissionRequest` | Ruxsat so‘ralmoqchi bo‘lganda | O‘zi javob bera oladi |
| `PostToolUse` | Ish **bajarilgandan keyin** | Yo‘q, bo‘lib bo‘lgan; gapi agentga boradi |
| `PostToolUseFailure` | Ish xato bilan tugaganda | Yo‘q |
| `Stop` | Agent tugatmoqchi bo‘lganda | **Ha**, davom ettiradi |
| `SubagentStart`, `SubagentStop` | Yordamchi agent boshlanganda / tugaganda | `SubagentStop` — ha |
| `PreCompact`, `PostCompact` | Suhbat ixchamlanishidan oldin / keyin | `PreCompact` — ha |
| `Notification` | Agent sizni kutayotganda | Yo‘q |
| `InstructionsLoaded`, `FileChanged`, `CwdChanged`, `ConfigChange` | Qoida o‘qilganda, fayl, papka yoki sozlama o‘zgarganda | Har xil |
| `SessionEnd` | Suhbat tugaganda | Yo‘q |

Jami 30 dan ortiq, to‘liq ro‘yxati hujjatda. Eng ko‘p ishlatiladiganlari: `PreToolUse`, `PostToolUse`, `Stop`.

## Konfiguratsiya

::: api "hooks": { Hodisa: [{ matcher, hooks: [{ type, command }] }] } ¦ settings.json
Hook’lar sozlama fayliga yoziladi: `~/.claude/settings.json` — shaxsiy, `.claude/settings.json` — jamoaga. Hammasi **qo‘shiladi**: mos kelganlarining hammasi ishlaydi.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh" }]
      },
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "if": "Bash(git push *)", "command": "./.claude/hooks/check-branch.sh", "timeout": 30 }]
      }
    ]
  }
}
```

::: izoh
`"PreToolUse"` :: Qaysi hodisada.
`"matcher": "Edit|Write"` :: Faqat fayl o‘zgartirilayotganda.
`"command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"` :: Qaysi skript ishga tushsin.
`"if": "Bash(git push *)"` :: Qo‘shimcha shart: faqat `git push` da.
`"timeout": 30` :: 30 soniyadan ortiq kutilmaydi.
:::

**`matcher`** — qaysi asbobga tegishli. Bo‘sh yoki `"*"` — hammasiga, `Edit|Write` — shu ikkisiga, `mcp__github__.*` — GitHub’ning hammasiga. `mcp__github` (davomisiz) hech narsaga mos kelmaydi.

**Skriptdan boshqa turlari ham bor:** `http` — manzilga so‘rov, `mcp_tool`, `prompt` — kichik model hal qiladi, `agent` — tekshiruvchi agent.

**Qachon:** formatlash, himoya, tekshirish, xabar. **Kerak emas:** o‘ylab hal qilinadigan narsaga.

**Tipik xato:** skriptga ishga tushish huquqini bermaslik (`chmod +x`).
:::

## Kirish: stdin’dagi JSON

Skript ishga tushganda unga nima bo‘layotgani JSON ko‘rinishida beriladi:

```json
{
  "session_id": "abc123",
  "cwd": "/home/ali/taskflow",
  "permission_mode": "auto",
  "hook_event_name": "PreToolUse",
  "tool_name": "Edit",
  "tool_input": { "file_path": "/home/ali/taskflow/.env", "old_string": "…", "new_string": "…" },
  "tool_use_id": "toolu_01ABC"
}
```

::: izoh
`"hook_event_name": "PreToolUse"` :: Qaysi hodisa.
`"tool_name": "Edit"` :: Agent nima qilmoqchi.
`"file_path": "/home/ali/taskflow/.env"` :: Qaysi faylga. Skript shunga qarab qaror qiladi.
`"cwd": "/home/ali/taskflow"` :: Qaysi papkada.
:::

Boshqa hodisalarda boshqa maydonlar keladi: xabaringiz matni (`prompt`), ish natijasi (`tool_response`).

## Chiqish: kod va JSON

Skript qarorini **tugash kodi** bilan bildiradi:

| Kod | Ma’nosi |
|---|---|
| **0** | “E’tirozim yo‘q.” Bu ruxsat berish degani **emas**: odatdagi ruxsat so‘rash davom etadi |
| **2** | “To‘xtat.” Sababini `stderr` ga yozasiz, u **agentga** boradi. `Stop` da — agent tugata olmaydi, davom etadi |
| Boshqa | Skriptning o‘zida xato, ish to‘xtamaydi (`onFailure: "block"` bo‘lmasa) |

Aniqroq javob kerak bo‘lsa, `0` bilan tugab, JSON yoziladi:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Migratsiyalar papkasidagi qo‘llangan fayllar o‘zgartirilmaydi — yangi migratsiya yarat"
  }
}
```

::: izoh
`"permissionDecision": "deny"` :: Rad etish. Boshqa javoblari: `allow` — ruxsat, `ask` — odamdan so‘ra.
`"permissionDecisionReason": …` :: Sababi, agent shuni o‘qiydi.
:::

Bir nechta hook har xil javob bersa, **eng qattig‘i** g‘olib: `deny` > `defer` > `ask` > `allow`. `allow` desa ham, sozlamadagi `deny` qoidalari baribir ishlaydi. `continue: false` — agentni butunlay to‘xtatadi, `systemMessage` — sizga ogohlantirish.

## TaskFlow hook’lari

**1. O‘zgarishdan keyin formatlash.** Agent faylni yozishi bilan Prettier ishlaydi:

```json
{ "matcher": "Edit|Write",
  "hooks": [{ "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }] }
```

**2. Himoyalangan fayllar.** `.env`, baza o‘zgarishlari va boshqalarga tegmasin:

```bash
#!/bin/bash
INPUT=$(cat)
FILE=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')
FILE="${FILE//\\//}"                                   # Windows \ → /
for p in ".env" "package-lock.json" ".git/" "prisma/migrations/"; do
  if [[ "$FILE" == *"$p"* ]]; then
    echo "Bloklandi: $FILE himoyalangan ($p). Yangi migratsiya yarating yoki menga ayting." >&2
    exit 2
  fi
done
exit 0
```

::: izoh
`FILE=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')` :: Kelgan JSON’dan fayl yo‘lini oladi.
`for p in ".env" "package-lock.json"` :: Himoyalangan joylar ro‘yxati.
`if [[ "$FILE" == *"$p"* ]]` :: Fayl yo‘lida shu so‘z bormi?
`>&2` :: Sababi agentga ko‘rinadigan joyga yoziladi.
`exit 2` :: To‘xtatadi.
`exit 0` :: Boshqa fayllarga e’tiroz yo‘q.
:::

Bu faqat fayl asboblarini to‘xtatadi. Terminal buyrug‘i (`sed -i`) bilan o‘zgartirishga qarshi `deny` va cheklangan muhit kerak (10-bob).

**3. Turlar tekshirilmaguncha tugatmasin** (`Stop`):

```json
{ "hooks": [{ "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }] }
```

Agent tugatmoqchi bo‘lganda tekshiruv ishlaydi. Xato bo‘lsa, matni agentga boradi va u tuzatishda davom etadi. Cheksiz aylanib qolmasin: 8 marta ketma-ket to‘xtatilsa, dasturning o‘zi tugatishga ruxsat beradi. Murakkabroq skriptda `stop_hook_active` `true` bo‘lsa, darhol `0` qaytaring.

**4. Ixchamlashdan keyin eslatma.** Uzoq suhbat qisqartirilganda muhim gaplar qaytadan aytiladi:

```json
{ "matcher": "compact",
  "hooks": [{ "type": "command", "command": "echo 'Eslatma: pnpm ishlat; sprint — auth refaktor; prisma/migrations ga tegma.' && git log --oneline -5" }] }
```

## Prompt va agent hook’lari

`type: "prompt"` — skript o‘rniga kichik model qaror qiladi. `type: "agent"` — o‘zi tekshirib ko‘radigan agent (“testlar haqiqatan o‘tdimi?”). Ular ham **adashishi mumkin**. Qat’iy qoida kerak bo‘lsa — skript, skript ishlamay qolsa ham to‘xtatilsin desangiz — `onFailure: "block"`.

::: rare
- **`async: true`** — hook fonda ishlaydi, agent kutmaydi.
- **`updatedInput`** — agent bermoqchi bo‘lgan qiymatni o‘zgartirish.
- **`CLAUDE_ENV_FILE`** + `SessionStart` — sozlamalarni butun suhbatga saqlash.
- **`FileChanged`** — fayl qanday yo‘l bilan o‘zgarsa ham ishlaydi.
- **`allowManagedHooksOnly`**, **`disableAllHooks`** — tashkilot bo‘yicha boshqarish.
- **`/hooks`** — qaysi hook’lar yoqilganini ko‘rish.
:::

## Muqobillar

| Nima | Qachon hook o‘rniga |
|---|---|
| **`deny` qoidasi** | Faqat “mumkin emas” kerak bo‘lsa — skriptsiz (10-bob) |
| **Cheklangan muhit** (sandbox) | Fayl va internetni butunlay cheklash |
| **git hook** | Har commit’da, odamlar uchun ham |
| **CI** | Qo‘shishdan oldingi oxirgi tekshiruv |
| **Skill** | O‘ylab qilinadigan ish |

Odatda ular **birga** ishlatiladi: hook agentga darhol tuzattiradi, CI esa oxirgi kafolat.

## Tipik xatolar

1. **“Shunday ma’qul” degan narsani hook qilish.**
2. **`0` ni ruxsat deb o‘ylash** — u faqat “e’tirozim yo‘q”.
3. **Sababni `stderr` ga emas, `stdout` ga yozish** — agent ko‘rmaydi.
4. **JSON’ni noto‘g‘ri joyga yozish** — `hookSpecificOutput` ichida bo‘lsin.
5. **Terminal sozlamasidagi `echo` JSON’ni buzadi.**
6. **`Stop` da cheksiz aylanish.**
7. **Sekin tekshiruv har o‘zgarishda** — uni `Stop` ga yoki CI’ga qo‘ying.
8. **Faqat `Edit` ni to‘xtatish** — buyruq bilan o‘zgartirsa bo‘ladi.
9. **`prompt` va `agent` hook’ni qat’iy deb bilish.**
10. **`chmod +x` ni unutish.**

## Xavfsizlik

- Loyihadagi hook — kompyuteringizda ishlaydigan **kod**. Begona loyihada ishonch bildirishdan oldin o‘qing.
- Skriptga kelgan qiymatni doim qo‘shtirnoqda ishlating: `"$f"`. Aks holda ichidagi buyruq ishlab ketishi mumkin.
- `if` sharti adashishi mumkin, qat’iy taqiq `deny` da bo‘lsin.
- `http` hook’da ruxsat etilgan manzillar — `allowedHttpHookUrls`, sirlar — faqat `allowedEnvVars` orqali.
- Tashkilotda `allowManagedHooksOnly` — faqat markaziy hook’lar.

::: new Hook’lar 2026
- **Yangi turlar:** `http`, `mcp_tool`, `prompt`, `agent`; **`onFailure: "block"`** (v2.1.295+).
- **`defer`** javobi (`-p` da), **`PermissionDenied`**.
- **Yangi hodisalar:** `InstructionsLoaded`, `FileChanged`, `PostToolBatch`, `WorktreeCreate` va boshqalar.
- **`if`** — qo‘shimcha shart, **`args`** — terminalsiz ishga tushirish.
:::

## Mashqlar

Sandbox’da hook skripti JS funksiya sifatida yoziladi: kirish — hodisa JSON’i, chiqish — `{ exitCode, stdout, stderr }`.

:::: ex oson | Himoyalangan fayllar
Agent muhim fayllarni o‘zgartirishidan **oldin** ishlaydigan himoya hook’ini yozing: `protectFiles(input)`.

- `tool_name` `Edit` yoki `Write` bo‘lmasa — `{ exitCode: 0 }`: davom etsin.
- `tool_input.file_path` dagi `\` lar `/` ga almashtiriladi.
- Yo‘lda `PROTECTED` dagilardan biri uchrasa (tayyor: `.env`, `package-lock.json`, `.git/`, `prisma/migrations/`) — `{ exitCode: 2, stderr: 'Bloklandi: <yo‘l> himoyalangan (<naqsh>)' }`, birinchi mosi yoziladi. `2` kodi “to‘xta” degani.
- Aks holda — `{ exitCode: 0 }`.
::: ans
```js
function protectFiles(input) {
  if (!['Edit', 'Write'].includes(input.tool_name)) return { exitCode: 0 }
  const file = String(input.tool_input?.file_path ?? '').replace(/\\/g, '/')
  const hit = PROTECTED.find(p => file.includes(p))
  return hit ? { exitCode: 2, stderr: `Bloklandi: ${file} himoyalangan (${hit})` } : { exitCode: 0 }
}
```
Qism-satr tekshiruvi qo‘pol: `.env` `.environment.ts` ni ham ushlaydi. Haqiqiy loyihada aniqroq naqsh yoki `deny` qoidalari (`Edit(./.env)`) yaxshiroq; hook — qo‘shimcha himoya va agentga **tushunarli sabab** berish uchun.
:::
::::

:::: ex o‘rta | Matcher
`matches(matcher, name)` — Claude Code matcher qoidalari: `undefined`, `''` yoki `'*'` — hammasi; faqat `[A-Za-z0-9_\- ,|]` belgilaridan iborat — `|` yoki `,` bilan ajratilgan aniq nomlar (bo‘shliqlar kesiladi); boshqa holda — JS regex, langarsiz (`test`). Noto‘g‘ri regex — `false`.
::: ans
```js
function matches(matcher, name) {
  if (matcher === undefined || matcher === '' || matcher === '*') return true
  if (/^[A-Za-z0-9_\- ,|]+$/.test(matcher)) return matcher.split(/[|,]/).map(s => s.trim()).filter(Boolean).includes(name)
  try { return new RegExp(matcher).test(name) } catch { return false }
}
```
Nozik joy: `mcp__github` — faqat harf va `_`, demak **aniq nom**; hech qaysi asbob shunday atalmagani uchun hech narsaga mos kelmaydi. Server asboblarining hammasi — `mcp__github__.*` (regex).
:::
::::

:::: ex qiyin | Natijalarni birlashtirish
Bitta amalni bir nechta hook tekshirdi va har biri o‘z javobini berdi. Yakuniy qarorni chiqaradigan `combine(results)` ni yozing. Har natija — `{ exitCode, stdout, stderr }`.

- Kod 2 — `deny`, sababi `stderr` da.
- Kod 0 va stdout **butunlay** bitta JSON obyekt (atrofida faqat bo‘shliq) — undan `hookSpecificOutput.permissionDecision` (sababi `permissionDecisionReason`) va `hookSpecificOutput.additionalContext` olinadi. Aks holda stdout’ga qaralmaydi.
- Eng qat’iysi yutadi: `deny` > `defer` > `ask` > `allow`. Hech biri bo‘lmasa — `null`.

Natija: `{ decision, reasons, context }`. `reasons` — yakuniy qarorga tegishli sabablar, `context` — hamma `additionalContext`, tartibi bilan.
::: ans
```js
const RANK = ['deny', 'defer', 'ask', 'allow']

function combine(results) {
  const votes = [], context = []
  for (const r of results) {
    if (r.exitCode === 2) { votes.push({ d: 'deny', reason: r.stderr || '' }); continue }
    if (r.exitCode !== 0) continue
    let j
    try { j = JSON.parse((r.stdout || '').trim()) } catch { continue }
    if (!j || typeof j !== 'object' || Array.isArray(j)) continue
    const h = j.hookSpecificOutput || {}
    if (h.additionalContext) context.push(h.additionalContext)
    if (RANK.includes(h.permissionDecision)) votes.push({ d: h.permissionDecision, reason: h.permissionDecisionReason || '' })
  }
  if (!votes.length) return { decision: null, reasons: [], context }
  const decision = RANK.find(d => votes.some(v => v.d === d))
  return { decision, reasons: votes.filter(v => v.d === decision).map(v => v.reason).filter(Boolean), context }
}
```
Bitta hook’ning `deny` i boshqa hook’ni to‘xtatmaydi — hammasi **parallel** va oxirigacha ishlaydi. Shuning uchun loglovchi hook bloklangan buyruqni ham yozadi.
:::
::::

:::: ex o‘rta | settings.json hook’lari
TaskFlow uchun to‘rtta hook’ni `.claude/settings.json` da yozing (`hooks` ichida, hammasi `"type": "command"`):

- `PostToolUse`, matcher `Edit|Write` — fayl o‘zgargach, formatlash: `prettier --write`;
- `PreToolUse`, matcher `Edit|Write` — o‘zgarishdan oldin himoya: `$CLAUDE_PROJECT_DIR` orqali `.claude/hooks/protect-files.sh`;
- `Stop` — tugatmoqchi bo‘lganda turlarni tekshirish: `tsc --noEmit`, xato bo‘lsa `exit 2`;
- `SessionStart`, matcher `compact` — suhbat qisqargach, `echo` bilan eslatma.
::: ans
```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }] }
    ],
    "PreToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "pnpm tsc --noEmit 1>&2 || exit 2" }] }
    ],
    "SessionStart": [
      { "matcher": "compact",
        "hooks": [{ "type": "command", "command": "echo 'Eslatma: pnpm ishlat; prisma/migrations ga tegma.'" }] }
    ]
  }
}
```
:::
::::

:::: ex oson | Stop hook
Turlarda xato bor ekan, agent ishni tugata olmasin. `stopHook(input, typecheck)` ni yozing. `typecheck()` tayyor, `{ ok, output }` qaytaradi.

- `input.stop_hook_active === true` — bir marta to‘xtatilgan, yana to‘xtatsak, cheksiz aylanib qoladi: darhol `{ exitCode: 0 }`, typecheck chaqirilmaydi.
- Xato yo‘q — `{ exitCode: 0 }`.
- Xato bor — `{ exitCode: 2, stderr: 'Typecheck xatolari — tuzatmasdan tugatma:\n' + output }`.
::: ans
```js
function stopHook(input, typecheck) {
  if (input.stop_hook_active === true) return { exitCode: 0 }
  const r = typecheck()
  return r.ok ? { exitCode: 0 } : { exitCode: 2, stderr: 'Typecheck xatolari — tuzatmasdan tugatma:\n' + r.output }
}
```
`stop_hook_active` — agent allaqachon shu hook tufayli davom etayotganini bildiradi. Uni tekshirish oddiy “bir martalik” siyosat; qat’iyroq variant — hisoblagich bilan bir necha urinishga ruxsat berish. Claude Code baribir 8 ta ketma-ket bloklashdan keyin to‘xtatishga ruxsat beradi.
:::
::::

::: q
1. Hook va `CLAUDE.md` ko‘rsatmasining asosiy farqi nima? Qachon qaysi biri kerak?
   = `CLAUDE.md` — iltimos: model odatda amal qiladi. Hook — **harness** bajaradigan buyruq: model nima desa ham ishlaydi. “Named export afzal” kabi istisnosi bor uslub — `CLAUDE.md`; “`.env` ga hech qachon yozilmasin”, “har tahrirdan keyin formatla”, “typecheck’siz tugatma” — hook. [Farqini ko‘ring](#lab-hooklar)
2. Qaysi hodisalar amalni bloklay oladi va qaysilari yo‘q?
   = Bloklaydi: amaldan **oldingi**lari — `PreToolUse`, `UserPromptSubmit`, `PermissionRequest`, tugatishni to‘xtatuvchi `Stop` va `SubagentStop`. Bloklay olmaydi: bo‘lib o‘tganlari — `PostToolUse` (asbob bajarilgan, faqat agentga xabar beradi), `SessionStart`, `SessionEnd`, `Notification`.
3. Matcher qanday ishlaydi: aniq nom va regex qachon qo‘llanadi?
   = Faqat harf, raqam, `_`, `-`, `,`, `|` bo‘lsa — **aniq nomlar**: `Edit|Write`. Boshqa belgi bo‘lsa — **regex**: `mcp__github__.*`. Bo‘sh yoki `*` — hammasi. Tuzoq: `mcp__github` aniq nom deb olinadi va hech narsaga mos kelmaydi — `.*` kerak. Nomlar katta-kichik harfga sezgir.
4. `PreToolUse` hook’ining 0, 2 va boshqa chiqish kodlari nimani bildiradi?
   = **0** — e’tiroz yo‘q, oddiy ruxsat oqimi davom etadi (bu “ruxsat berildi” degani emas). **2** — chaqiruv bekor, stderr matni agentga sabab bo‘lib boradi: “yangi migratsiya yarat”. **Boshqa kod** — hook’ning o‘zida xato: ogohlantirish chiqadi, amal esa **davom etadi**. Himoya skripti yiqilsa ham bloklasin desangiz — `onFailure: "block"`.
5. JSON chiqishda `permissionDecision` qiymatlari va ularni birlashtirish tartibi qanday?
   = `allow` — so‘ramay o‘tkazish (lekin `deny` va `ask` qoidalari baribir ishlaydi), `deny` — rad, `ask` — odamdan so‘rash, `defer` — faqat `-p` da, qarorni tashqariga qoldirish. Bir nechta hook javob bersa eng qat’iysi yutadi: `deny` > `defer` > `ask` > `allow`. Bitta hook’ning “ha”si boshqasining “yo‘q”ini bekor qila olmaydi.
6. `Stop` hook bilan qanday qilib “typecheck’siz tugatmaslik”ka erishiladi va cheksiz sikldan qanday saqlaniladi?
   = `Stop` da `pnpm typecheck` ishlaydi: xato bo‘lsa kompilyator chiqishi stderr’ga yoziladi va 2 bilan chiqiladi — agent tugata olmay, xatoni tuzatishga qaytadi. Tuzatib bo‘lmaydigan holatda aylanib qolmaslik uchun kirishdagi `stop_hook_active` `true` bo‘lsa darhol 0 bilan chiqing; Claude Code o‘zi ham ketma-ket 8 blokdan keyin to‘xtatadi.
7. `prompt`/`agent` hook’lari nega deterministik emas?
   = Ularda qarorni yana **model** beradi: bir xil holatda bugun “ha”, ertaga “yo‘q” deyishi, uzun kontekstda adashishi yoki aldanishi mumkin. Mazmunni baholashga yaraydi (“testlar talabni qamraydimi?”), lekin xavfsizlik chegarasi bo‘la olmaydi. Qat’iy qoida — `command` turidagi skript, `deny` yoki sandbox.
8. Begona repo hook’lari qanday xavf tug‘diradi?
   = Hook — sizning kompyuteringizda, sizning huquqlaringiz bilan avtomatik ishlaydigan **kod**. `.claude/settings.json` dagi bitta `SessionStart` hook’i kalitlaringizni yuborishi mumkin. Ishonch oynasida “ha” deyishdan oldin fayllarni o‘qing; `claude -p` da bunday oyna yo‘q — begona repo’da `--bare` yoki `--setting-sources user`.
:::

::: src
- [Claude Code: Automate actions with hooks](https://code.claude.com/docs/en/hooks-guide)
- [Claude Code: Hooks reference](https://code.claude.com/docs/en/hooks)
- [Claude Code: Best practices — enforce the rules that can't have exceptions](https://code.claude.com/docs/en/best-practices)
- [Claude Code: Configure permissions](https://code.claude.com/docs/en/permissions)
:::
