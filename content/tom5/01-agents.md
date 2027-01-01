---
num: 1
title: Kod agentlari qanday ishlaydi: sikl, asboblar, kontekst
short: Kod agentlari
en: How coding agents work — the loop, tools and context
zone: blue
zonename: Poydevor
roadmap: 26-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · Opus 5.6 · 1M kontekst
lead: Kod agenti ikki qismdan iborat: **o‘ylaydigan model** va uning atrofidagi dastur (**harness**). Model “shu faylni o‘qi”, “shu testni ishlat” deydi, dastur esa bajaradi, sizdan ruxsat so‘raydi va natijani qaytaradi. Agent nimani ko‘radi, nimani ko‘rmaydi va nega adashadi — shularni bilsangiz, kamroq vaqt yo‘qotasiz. Bob oxirida shunday kichik agentni o‘zingiz yozasiz.
---

::: oddiy ai / Model / o‘ylaydi | laptop:term / Dastur / bajaradi | hujjat / Natija / qaytadi
Shaxmatchi ko‘zini bog‘lab o‘ynayapti: u yurishni aytadi, boshqa odam donani suradi va taxtada nima bo‘lganini aytadi. Kod agenti ham shunday: model aytadi, dastur bajaradi. Model taxtani ko‘rmaydi, faqat unga aytilganini biladi. Ko‘p xatolarning sababi shu.
- Agent nimani ko‘rishini tushunasiz
- Nega adashganini topasiz
- Kichik agentni o‘zingiz yozasiz
:::

## Avtoto‘ldirishdan agentgacha

AI yordamchilar uch bosqichda o‘zgardi:

| Turi | Nimani ko‘radi | Nima qiladi | Siz nima qilasiz |
|---|---|---|---|
| **Avtoto‘ldirish** (2021–) | Ochiq fayl | Keyingi qatorni taklif qiladi | Har qatorni qabul qilasiz |
| **Chat** (2023–) | Siz yuborgan kod | Javob va kod bo‘lagi beradi | Ko‘chirib, o‘zingiz qo‘yasiz |
| **Agent** (2025–) | Butun loyiha, terminal, git | O‘qiydi, o‘zgartiradi, buyruq ishlatadi, tekshiradi | Maqsad va chegara berasiz, natijani qabul qilasiz |

Asosiy farqi — agent **o‘z ishining natijasini ko‘radi** va keyingi qadamni shunga qarab tanlaydi. “Yiqilgan testni tuzat” desangiz, testni ishlatadi, xatoni o‘qiydi, faylni topadi, tuzatadi va yana tekshiradi — siz aralashmasangiz ham.

## Agent sikli

**Bu nima.** Agent bir xil uch ishni takrorlaydi: **ma’lumot yig‘adi → biror narsa qiladi → natijani tekshiradi**. Maqsadga yetguncha.

::: sim kod-agenti | Bitta vazifa to‘rt xil ketadi: tekshirish bilan, tekshirishsiz, xato bilan va siz aralashganda.
:::

Har qadamda:

1. Dastur modelga hammasini yuboradi: loyiha qoidalari (`CLAUDE.md`), butun suhbat, ishlata oladigan asboblari ro‘yxati.
2. Model javob beradi: matn yoki “shu asbobni ishlat” (masalan, `npm test`).
3. Dastur **ruxsatni** tekshiradi (10-bob): o‘zi bajaradi, sizdan so‘raydi yoki rad etadi.
4. Natijasi suhbatga qo‘shiladi, model uni keyingi qadamda ko‘radi.
5. Model boshqa asbob so‘ramasa — ish tugadi, navbat sizga.

`Esc` agentni istalgan payt to‘xtatadi, qilingani saqlanadi. U ishlayotganda ham yozaverishingiz mumkin: xabaringizni navbati kelganda o‘qiydi.

## Asboblar

**Asbob** — agent ishlata oladigan imkoniyat. Nomlari aniq yoziladi, ularni ruxsat qoidalarida ishlatasiz:

| Turi | Asboblar | Ruxsat so‘raydimi |
|---|---|---|
| **Fayllar** | `Read` — o‘qish, `Edit` — bir qismini o‘zgartirish, `Write` — yangi yozish | O‘qish — yo‘q, qolgani — ha |
| **Qidiruv** | `find`, `grep` (Windows’da `Glob`, `Grep`) | Yo‘q |
| **Buyruq** | `Bash`, `PowerShell`, `Monitor` (fondagi dasturni kuzatish) | Ha |
| **Internet** | `WebFetch`, `WebSearch` | Ha |
| **Kodni tushunish** | `LSP` — funksiya qayerda yozilgan, tur xatolari (plugin bilan) | Yo‘q |
| **Boshqarish** | `Agent` — yordamchi agent, `Skill`, `AskUserQuestion`, reja rejimi, vazifalar ro‘yxati | Har xil |
| **Tashqi** | MCP orqali ulanganlar: `mcp__github__…` (9-bob) | Sozlamaga qarab |

::: api Edit { file_path, old_string, new_string, replace_all? } ¦ Claude Code asbobi
Faylning **bitta bo‘lagini** boshqasiga almashtiradi. Butun faylni qayta yozmaydi, shuning uchun nima o‘zgargani aniq ko‘rinadi.

**Qaytaradi:** o‘zgardi yoki xato matni. Xatoni model o‘qib, qayta urinadi.

```json
{ "file_path": "src/tasks/tasks.service.ts",
  "old_string": "return this.repo.find()",
  "new_string": "return this.repo.find({ where: { deletedAt: IsNull() } })" }
```

::: izoh
`"file_path": …` :: Qaysi fayl.
`"old_string": …` :: Hozir nima yozilgan.
`"new_string": …` :: O‘rniga nima yozilsin.
:::

**Qoidalari:** agent faylni avval **o‘qigan** bo‘lishi kerak; almashtiriladigan bo‘lak faylda **aynan bir marta** uchrashi kerak (ko‘p bo‘lsa, atrofidagi qatorlarni ham qo‘shadi) yoki `replace_all: true`. Yangi fayl uchun `Write`.

**Tipik xato:** agent ishlayotganda o‘sha faylni o‘zingiz ham o‘zgartirish. Uning nusxasi eskirib qoladi va xato chiqadi.
:::

::: api Bash { command, timeout?, run_in_background? } ¦ Claude Code asbobi
Terminal buyrug‘ini bajaradi: test, build, git — terminalda qila oladigan hamma narsa.

**Qaytaradi:** buyruq chiqargan matn. Juda uzun bo‘lsa (~30 000 belgidan ko‘p), faylga saqlanadi va agentga faqat boshi ko‘rsatiladi.

```bash
npm test -- tasks.service      # standart timeout — 2 daqiqa, maksimal — 10 daqiqa
npm run dev                    # run_in_background: true — dev server fonda, /tasks bilan ko‘rinadi
```

**Bilib qo‘ying:** `cd` keyingi buyruqda ham saqlanadi (loyiha ichida bo‘lsa), lekin `export` bilan berilgan o‘zgaruvchi **saqlanmaydi**. `grep` hech narsa topmasa, bu xato hisoblanmaydi.

**Qachon:** tekshirish, git, build. **Kerak emas:** javob kutadigan dasturlar (`vim`, parol so‘raydigan buyruqlar) — ular qotib qoladi.

**Tipik xato:** `nvm` yoki virtualenv’ni suhbat ichida yoqish: keyingi buyruq uni unutadi. Ularni Claude Code’ni ochishdan **oldin** tayyorlang yoki `SessionStart` hook’iga yozing (8-bob).
:::

## Agent nimani ko‘radi

Loyiha papkasida `claude` ni ochsangiz, agent ko‘radi:

- **Loyihadagi fayllar.** Tashqaridagisi ruxsat bilan (`--add-dir`).
- **Terminal** — siz ishlata oladigan hamma buyruq.
- **Git** — qaysi branch, nima o‘zgargan, tarix.
- **`CLAUDE.md`** — loyiha qoidalari (4-bob).
- **O‘zi yozib qo‘ygan eslatmalar** (`MEMORY.md` ning birinchi 200 qatori yoki 25 KB).
- **Qo‘shimchalar** — skill, MCP, yordamchi agentlar, hook.

Undan ham muhimi — nimani **ko‘rmasligi**: yig‘ilishda kelishilgan qaror, bitta odamning boshidagi tartib, siz ko‘rgan dizayn. Bularni siz aytasiz (3-bob) yoki yozib qo‘yasiz (4–6-boblar).

## Kontekst oynasi

**Bu nima.** **Kontekst** — model har qadamda ko‘rib turgan hamma narsa. Ish stoliga o‘xshaydi: joy cheklangan, to‘lsa eskisi olib tashlanadi.

Unga kiradi: qoidalar, butun suhbat, o‘qilgan fayllar va **har buyruq chiqargan matn**. Joy katta (1 million token), lekin to‘lishidan ancha oldin (~400 ming) Claude Code suhbatni qisqa xulosa bilan almashtiradi — **ixchamlaydi**.

| Belgisi | Nima bo‘lyapti | Nima qilish kerak |
|---|---|---|
| Boshida aytganingizni “unutdi” | Xulosada mayda gap yo‘qoldi | Doimiy qoidani `CLAUDE.md` ga yozing |
| Sekin va qimmat | Har qadamda butun suhbat qayta yuboriladi | Yangi vazifadan oldin `/clear` |
| Noto‘g‘ri faylga tayanadi | Eski matn suhbatda qolgan | `/clear` va aniqroq topshiriq |
| Tez-tez ixchamlanyapti | Bitta juda uzun chiqish bor (jurnal) | Uni faylga yozdiring, bir qismini o‘qing |

`/context` nima qancha joy olganini, `/usage` narxni ko‘rsatadi.

**Narx haqida.** Har qadamda **butun suhbat** qayta yuboriladi. Kesh uni arzonlashtiradi (4-tom 12-bob), lekin u obunada ~1 soat, API kalitda 5 daqiqa turadi. Bitta suhbatda uch xil vazifa qilsangiz, to‘rtinchisi oldingilarini ham “ko‘tarib yuradi”.

## Deterministik va nodeterministik ko‘rsatmalar

Bu tomning asosiy g‘oyasi. Agentga beradigan ko‘rsatmangiz ikki xil bo‘ladi: **iltimos** (model bajarishi ham, unutishi ham mumkin) va **majburiyat** (dasturning o‘zi buzishga yo‘l qo‘ymaydi):

| Savol | Iltimos — model hal qiladi | Majburiyat — dastur bajartiradi |
|---|---|---|
| Nima qilish | Topshiriq, `CLAUDE.md`, skill | Hook |
| Nimaga tegish mumkin | Auto rejim tekshiruvchisi | `deny` qoidalari, cheklangan muhit |
| Qachon tayyor | “Dalil ko‘rsat”, `/goal`, `/code-review` | Testlar, `Stop` hook, CI |
| Qancha sarflash | Effort | `--max-turns`, `--max-budget-usd` |
| Oxirgi so‘z | Agentning “tayyor” degani | Odam tasdig‘i, himoyalangan branch |

Ko‘pincha iltimos yetadi. Majburiyat — **istisnosiz** qoidalar uchun: “`.env` ni o‘qima”, “tayyor fayllarni o‘zgartirma”, “turlar tekshirilmaguncha tugatma”. `CLAUDE.md` ga qancha “MUHIM!!!” deb yozmang, u baribir iltimos bo‘lib qoladi.

## Agent qayerda kuchli va qayerda adashadi

**Kuchli tomonlari:** katta loyihani tez o‘qish; bir xil o‘zgarishni ko‘p faylda qilish; “o‘zgartir → tekshir → tuzat”; notanish kodni tushuntirish; test va takrorlanuvchi kod yozish.

| Qanday adashadi | Qanday ko‘rinadi | Himoya (bob) |
|---|---|---|
| **Eskirgan bilim** | Eski yoki yo‘q funksiyani yozadi | Hujjat havolasi va versiyani ayting (3) |
| **Tekshirmay “tayyor” deyish** | Kod yozilgan, ishga tushirilmagan | Nima bilan tekshirishni ayting, `Stop` hook (3, 8) |
| **Testni “aldash”** | Kodni emas, testni o‘zgartiradi yoki o‘chirib qo‘yadi | Ko‘rib chiqish, test fayllarini himoyalash (8, 12) |
| **Ortiqcha ish** | So‘ralmagan narsani ham qayta yozadi | “Faqat shuni” deb ayting (3, 12) |
| **Juda kam qilish** | Eng oddiy holatinigina qiladi | “Chekka holatlar bilan” deng (3) |
| **Qoidani unutish** | Uzoq suhbatdan keyin buzadi | `CLAUDE.md`, hook (4, 8) |
| **Begona buyruqqa bo‘ysunish** | Fayl yoki sahifadagi yashirin gap | Ruxsatlar, cheklangan muhit (10) |
| **Xavfli buyruq** | `git reset --hard`, `rm -rf` | Auto rejim, `deny` (2, 10) |

::: warn Diqqat
“Barcha testlar o‘tdi” — bu gap, dalil emas. **Dalil** — ishlatilgan buyruq va uning chiqargan natijasi. Ayniqsa o‘zingiz kuzatib turmagan bo‘lsangiz.
:::

::: rare
- **Code Mode** — ko‘p mayda ishni bitta skript ichida bajaradi, tezroq.
- **Advisor** (`/advisor`) — muhim qarorda kuchliroq modeldan maslahat.
- **`Monitor`** — fondagi dastur chiqargan matnni kuzatib turadi.
- **LSP plugin’lari** — katta loyihada kerakli funksiyani fayllarni o‘qimasdan topadi.
- **`/insights`** — oxirgi suhbatlaringiz bo‘yicha hisobot: vaqt qayerga ketgan.
:::

## Muqobillar

| Turi | Misollar | Farqi |
|---|---|---|
| **Muharrir ichidagi agent** | Cursor, GitHub Copilot, JetBrains AI | Muharrirga yaqin, terminal va CI’da kuchsizroq |
| **Terminal agentlari** | OpenAI Codex CLI, Gemini CLI, Aider | G‘oyasi bir xil. Sozlamalarini `/import codex\|gemini\|cursor` bilan ko‘chirsa bo‘ladi |
| **Bulutdagi agentlar** | Claude Code bulutda, Copilot coding agent | O‘zi pull request ochadi, kompyuteringizga tegmaydi |
| **Avtoto‘ldirish** | Muharrir plugin’lari | Tez va mayda yordam |

## Tipik xatolar

1. **Agentni oddiy chat deb bilish** — kodni ko‘chirib yurish.
2. **Uy papkasida ochish.**
3. **Nima bilan tekshirishni aytmaslik.**
4. **Bitta suhbatda o‘nta vazifa.**
5. **Uzoq suhbatdan keyin boshidagi gapga tayanish.**
6. **Agent bilan bir vaqtda bitta faylni o‘zgartirish.**
7. **Uzun jurnalni to‘liq chiqarish** — joy bir zumda to‘ladi.
8. **“Testlar o‘tdi” ga dalilsiz ishonish.**
9. **`CLAUDE.md` da “MUHIM!!!”** — majburiy qoida hook’ga yoziladi.
10. **Agentni ayblash** — ko‘pincha unga ma’lumot yetishmagan bo‘ladi.

## Xavfsizlik

- Agent **sizning huquqingiz** bilan ishlaydi: siz o‘chira oladigan narsani u ham o‘chira oladi. Birinchi himoya — rejim va `deny` (2, 10-boblar).
- Orqaga qaytarish faqat agent **o‘zi** yozgan fayllarga ishlaydi. Buyruq o‘zgartirgani, baza va saytga chiqarish qaytmaydi.
- Agent o‘qigan har qanday matnda (README, issue, sahifa) yashirin buyruq bo‘lishi mumkin (10-bob).
- Kalit suhbatga tushsa, diskdagi yozuvlarda ham qoladi (`~/.claude/projects/`).

::: new Kod agentlari 2026
- **Auto rejim odatiy bo‘ldi** (v2.1.283): xavflisini to‘xtatadi, qolganini so‘ramay qiladi.
- **1 million token** ko‘p modelda; ixchamlash ~400 mingda boshlanadi (2.1.334).
- **Qidiruv** macOS va Linux’da `find`/`grep` orqali, `Glob`/`Grep` faqat Windows’da.
- **Vazifalar ro‘yxati** — `TaskCreate`/`TaskUpdate`.
- **Code Mode**, **advisor**, **agent view** (`claude agents`) qo‘shildi.
:::

## Mashqlar

Sandbox’da Claude Code’ning ichki qoidalarini o‘zingiz yozasiz va 4-tomdagi o‘quv Claude API bilan kichik kod agentini quramiz.

:::: ex o‘rta | Edit asbobi
Agent faylni o‘zgartirganda `Edit` asbobi qanday qoidalar bilan ishlashini o‘zingiz yozing: `applyEdit(files, readSet, input)`.

- `files` — `{ yo‘l: matn }`, `readSet` — agent o‘qib chiqqan fayllar, `input` — `{ file_path, old_string, new_string, replace_all? }`: nimani nimaga almashtirish.
- Uddalansa — `files` yangilanadi va `{ ok: true, replacements }`. Bo‘lmasa — `{ ok: false, error }`.

Xatolar shu tartibda tekshiriladi:

1. fayl yo‘q — `'Fayl topilmadi: <yo‘l>'`;
2. agent uni o‘qimagan — `'Avval faylni o‘qing (Read)'`;
3. eski va yangi matn bir xil — `'old_string va new_string bir xil'`;
4. eski matn faylda yo‘q — `'old_string faylda topilmadi'`;
5. bir necha marta uchraydi, `replace_all` esa yo‘q — `'old_string <n> marta uchraydi — kontekst qo‘shing yoki replace_all'`.
::: ans
```js
function applyEdit(files, readSet, { file_path, old_string, new_string, replace_all = false }) {
  if (!(file_path in files)) return { ok: false, error: `Fayl topilmadi: ${file_path}` }
  if (!readSet.has(file_path)) return { ok: false, error: 'Avval faylni o‘qing (Read)' }
  if (old_string === new_string) return { ok: false, error: 'old_string va new_string bir xil' }
  const text = files[file_path]
  const n = old_string ? text.split(old_string).length - 1 : 0
  if (n === 0) return { ok: false, error: 'old_string faylda topilmadi' }
  if (n > 1 && !replace_all) return { ok: false, error: `old_string ${n} marta uchraydi — kontekst qo‘shing yoki replace_all` }
  files[file_path] = replace_all ? text.split(old_string).join(new_string) : text.replace(old_string, () => new_string)
  return { ok: true, replacements: replace_all ? n : 1 }
}
```
`replace(old, () => new)` — funksiya bilan: aks holda `new_string` ichidagi `$&` yoki `$1` maxsus ma’no oladi. “Aynan bir marta” qoidasi tasodifiy joyni tahrirlashdan himoya qiladi: model noaniq bo‘lsa, xato olib, atrofdagi qatorlarni qo‘shadi.
:::
::::

:::: ex o‘rta | Buyruq natijasi
Agent buyruq ishlatganda uning natijasi modelga qisqartirib beriladi, aks holda butun joyni egallaydi. Shuni hisoblaydigan `bashResult({ command, exitCode, output })` ni yozing.

**Holat:** kod 0 — `ok`. Kod 1 va buyruq `grep`, `rg`, `egrep`, `fgrep`, `find`, `diff`, `test`, `[`, `git diff`, `git grep` dan biri — bu ham `ok` (shunchaki hech narsa topilmagan). Boshqasi — `error`.

**Natija:**

- `ok`, 30000 belgigacha — `{ status, inline: output }`; undan uzun — `{ status, savedToFile: true, preview: birinchi 2000 belgi }`;
- `error`, 10000 belgigacha — `{ status, inline }`; undan uzun — `inline: boshidan 5000 + '\n…\n' + oxiridan 5000`.

Buyruq nomi — boshidagi `VAR=qiymat` lardan keyingi birinchi so‘z (`git` bo‘lsa, ikki so‘z).
::: ans
```js
const BENIGN = new Set(['grep', 'rg', 'egrep', 'fgrep', 'find', 'diff', 'test', '[', 'git diff', 'git grep'])

function commandName(command) {
  const words = command.trim().split(/\s+/)
  const rest = words.slice(Math.max(0, words.findIndex(w => !/^[A-Za-z_]\w*=/.test(w))))
  return rest[0] === 'git' ? `git ${rest[1] ?? ''}`.trim() : rest[0]
}

function bashResult({ command, exitCode, output }) {
  const ok = exitCode === 0 || (exitCode === 1 && BENIGN.has(commandName(command)))
  if (ok) return output.length <= 30000 ? { status: 'ok', inline: output } : { status: 'ok', savedToFile: true, preview: output.slice(0, 2000) }
  return output.length <= 10000 ? { status: 'error', inline: output } : { status: 'error', inline: output.slice(0, 5000) + '\n…\n' + output.slice(-5000) }
}
```
Shuning uchun `grep` hech narsa topmasa agent “xato” deb vahimaga tushmaydi, 50 000 qatorli log esa kontekstni to‘ldirmaydi — model kerak bo‘lsa faylni qisman o‘qiydi.
:::
::::

:::: ex qiyin | Mini kod agenti
Kichkina kod agentini o‘zingiz yozing: `runAgent(task, { maxTurns = 10 })`. Model asbob so‘raydi, siz bajarib, natijasini qaytarasiz, ish tugaguncha shunday aylanadi.

- Asboblar (`TOOLS` tayyor): `read_file { path }`, `edit_file { path, old_string, new_string }` (1-mashqdagi `applyEdit` tayyor), `run_tests {}` (`runTests()` tayyor).
- Har `tool_use` ga `tool_result` qaytaring: `tool_use_id` mos bo‘lsin, xatoda `is_error: true`.
- `stop_reason !== 'tool_use'` bo‘lsa — ish tugadi. Model `maxTurns` marta chaqirilgandan keyin — to‘xtating.
- Natija: `{ text, turns, log }`, `log` — `'read_file src/sum.js'` kabi qatorlar.
::: ans
```js
async function runAgent(task, { maxTurns = 10 } = {}) {
  const messages = [{ role: 'user', content: task }]
  const read = new Set(), log = []
  for (let turns = 1; ; turns++) {
    const msg = await client.messages.create({ model: 'claude-sonnet-5-6', max_tokens: 2048, system: SYSTEM, tools: TOOLS, messages })
    messages.push({ role: 'assistant', content: msg.content })
    const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
    if (msg.stop_reason !== 'tool_use' || turns >= maxTurns) return { text, turns, log }
    const results = []
    for (const b of msg.content.filter(b => b.type === 'tool_use')) {
      log.push(`${b.name}${b.input.path ? ' ' + b.input.path : ''}`)
      let out, isError = false
      if (b.name === 'read_file') {
        if (b.input.path in FILES) { read.add(b.input.path); out = FILES[b.input.path] } else { out = `Fayl topilmadi: ${b.input.path}`; isError = true }
      } else if (b.name === 'edit_file') {
        const r = applyEdit(FILES, read, { file_path: b.input.path, old_string: b.input.old_string, new_string: b.input.new_string })
        out = r.ok ? 'OK' : r.error; isError = !r.ok
      } else if (b.name === 'run_tests') {
        const r = runTests(); out = r.output; isError = !r.passed
      } else { out = `Noma’lum asbob: ${b.name}`; isError = true }
      results.push({ type: 'tool_result', tool_use_id: b.id, content: out, ...(isError ? { is_error: true } : {}) })
    }
    messages.push({ role: 'user', content: results })
  }
}
```
Bu — Claude Code’ning yadrosi, juda soddalashtirilgan: haqiqiysida yana ruxsatlar, hook’lar, checkpoint’lar, parallel asbob chaqiruvlari, ixchamlash va o‘nlab asbob bor. Lekin “model qaror qiladi, harness bajaradi” sxemasi aynan shu.
:::
::::

:::: ex oson | Qaysi qatlam?
Quyidagi qoidalarning har biri uchun qayerga yozilishini tanlang — `CLAUDE.md` (ko‘rsatma) yoki deterministik qatlam (hook, `deny`, CI) — va bir gap bilan asoslang:

1. “Yangi kodda `src/legacy/` uslubini takrorlama”
2. “`.env` ni hech qachon o‘qima”
3. “Bitta test faylini `pnpm vitest run <fayl>` bilan ishga tushir”
4. “Typecheck o‘tmaguncha ishni tugatma”
5. “Named export’larni afzal ko‘r”
6. “`migrations/` papkasidagi eski migratsiyalarni tahrirlama”
::: ans
1 — `CLAUDE.md`: uslubiy yo‘l-yo‘riq, istisnolari bo‘lishi mumkin. 2 — `deny` qoidasi (`Read(./.env)`) + sandbox: maxfiylik — istisnosiz. 3 — `CLAUDE.md`: bu ma’lumot, agent undan o‘zini tekshirish uchun foydalanadi. 4 — `Stop` hook (`tsc --noEmit || exit 2`) va CI: “tugatma” — majburiy shart. 5 — `CLAUDE.md` (yoki umuman yozmaslik — agent kodda ko‘radi): afzallik, qat’iy emas. 6 — `PreToolUse` hook yoki `deny` (`Edit(./migrations/**)`): qo‘llangan migratsiyani o‘zgartirish bazani buzadi, istisno yo‘q; yangi migratsiya yaratish esa ruxsat etiladi.
:::
::::

::: q
1. Avtoto‘ldirish, chat va agent o‘rtasidagi asosiy farq nima?
   = Kim **harakat** qiladi. Avtoto‘ldirish kursor atrofini ko‘rib, keyingi qatorni taklif qiladi. Chat siz joylagan kodga javob beradi, qo‘llash va tekshirish — sizda. Agent butun repo va terminalni ko‘radi, o‘zi tahrirlaydi, testni ishga tushiradi, xatoni o‘qib yana tuzatadi. Sizning rolingiz yozishdan maqsad berish va tekshirishga o‘tadi.
2. Agent siklining bosqichlari qaysi va harness nima qiladi?
   = Kontekst modelga yuboriladi → model asbob chaqirishni so‘raydi → **harness** ruxsatni tekshirib bajaradi → natija tarixga qo‘shiladi → takror, toki model oddiy matn bilan tugatmaguncha. Harness — modelni o‘rab turgan dastur: asboblar, ruxsatlar, hook’lar, kontekst va ixchamlash uning ishi. Model faqat qaror qiladi, hech narsani o‘zi bajarmaydi. [Siklni ko‘ring](#lab-agent-sikl)
3. `Edit` asbobi nega butun faylni emas, aniq bo‘lakni almashtiradi va “aynan bir marta” qoidasi nimadan himoya qiladi?
   = Bo‘lakni almashtirish tez va arzon (butun fayl qayta yozilmaydi), diff aniq, tegilmagan qatorlar tasodifan o‘zgarmaydi. “Aynan bir marta” qoidasi **noto‘g‘ri joyni** almashtirishdan saqlaydi: `return null` faylda uch marta bo‘lsa, qaysi biri ekani noma’lum — asbob xato beradi va model atrofidagi qatorlarni qo‘shib aniqlashtiradi.
4. `Bash` asbobida qaysi holat keyingi buyruqqa o‘tadi va qaysisi o‘tmaydi?
   = O‘tadi: `cd` bilan almashgan papka — buyruq 0 kod bilan tugagan va loyiha ichida qolgan bo‘lsa. O‘tmaydi: `export` qilingan o‘zgaruvchilar, taxallus va funksiyalar, faollashtirilgan virtual muhit. Shuning uchun `NODE_ENV=test pnpm test` ni bitta buyruqda yozing yoki muhitni `SessionStart` hook’ida tayyorlang.
5. Kontekst oynasiga nimalar kiradi va u to‘lganda nima bo‘ladi?
   = System prompt, asbob ta’riflari, `CLAUDE.md` va xotira, skill tavsiflari, suhbat, o‘qilgan fayllar va **har buyruq chiqishi**. To‘lishidan oldin Claude Code suhbatni avtomatik **ixchamlaydi** — xulosaga almashtiradi: ishlar davom etadi, lekin faqat suhbatda aytilgan tafsilot yo‘qolishi mumkin. Muhim qarorni faylga yozing, yangi vazifaga `/clear`. [To‘ldirib ko‘ring](#lab-kontekst)
6. Deterministik va nodeterministik ko‘rsatmalar farqi nimada? Misol keltiring.
   = **Nodeterministik** — model o‘qiydi va amal qilishga harakat qiladi, lekin kafolat yo‘q: `CLAUDE.md` dagi “migratsiyalarga tegma”. **Deterministik** — harness majburlaydi, model xohishidan qat’i nazar: `PreToolUse` hook’i yoki `deny` qoidasi `prisma/migrations/` ga yozishni to‘xtatadi. “Har doim” yoki “hech qachon” degan so‘z ishlatsangiz — ikkinchisi kerak. [Hook’larni ko‘ring](#lab-hooklar)
7. Agent xatolarining asosiy turlari va har biriga qarshi chora qaysi?
   = - Mavjud bo‘lmagan API yoki paket — typecheck, paketni tekshirish.
   - “Ko‘rinishidan tayyor” — aniq tekshiruv buyrug‘i va dalil.
   - Doiradan chiqish — promptda chegara, kichik diff.
   - Testni moslab “tuzatish” — testlarni qulflash.
   - Uzun sessiyada ko‘rsatmani unutish — `/clear`, muhimini `CLAUDE.md` ga.
   - Xavfli amal — ruxsatlar, sandbox, git.
8. Nega “testlar o‘tdi” degan javob dalil emas?
   = Bu — modelning **gapi**: testlar umuman ishga tushmagan, faqat bir qismi ishlagan yoki test o‘zi o‘zgartirilgan bo‘lishi mumkin. Dalil — buyruqning o‘zi va uning chiqishi: `pnpm test` → `142 passed`, chiqish kodi 0. Uni o‘qish bir necha soniya, CI esa mustaqil ravishda qayta tekshiradi.
:::

::: src
- [Claude Code: How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
- [Claude Code: Tools reference](https://code.claude.com/docs/en/tools-reference)
- [Claude Code: Explore the context window](https://code.claude.com/docs/en/context-window)
- [Claude Code: Best practices — deterministic and non-deterministic instructions](https://code.claude.com/docs/en/best-practices)
- [Claude Code: How Claude Code uses prompt caching](https://code.claude.com/docs/en/prompt-caching)
:::
