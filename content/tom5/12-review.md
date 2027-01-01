---
num: 12
title: AI kodini review: tekshiruv, TDD va mas’uliyat
short: AI kodini review
en: Reviewing AI-written code — checks, TDD and ownership
zone: navy
zonename: Sifat va avtomatlashtirish
roadmap: 28-hafta
time: 4–5 soat
versions: Claude Code 2.1.358 · /code-review · /security-review · /verify · Code Review (GitHub)
lead: Agent bir soatda yozgan kodni o‘qish ko‘pincha uni yozishdan qiyinroq. U chiroyli ko‘rinadi, testlari “o‘tadi”, izohida “hammasi tayyor” deyiladi. Lekin uni qabul qiladigan **siz**, saytda buzilsa javob beradigan ham siz. Bobda AI kodidagi eng ko‘p uchraydigan xatolar, agentga o‘zini tekshirtirish, testni oldin yozish, avtomatik tekshiruvlar va o‘zingiz nimaga qarashingiz kerakligi tushuntiriladi.
---

::: oddiy ai / Agent / yozdi | konveyer / Tekshiruvlar / elakdan o‘tkazadi | odam / Siz / javobgar
Tarjimon xatni chiroyli o‘girib berdi. Siz til bilmaysiz va imzo chekdingiz. Xato chiqsa, javobni siz berasiz. AI kodi ham chiroyli ko‘rinadi, shuning uchun uni ishonch bilan emas, savol bilan o‘qish kerak.
- AI kodidagi odatiy xatolarni taniysiz
- Testni oldin yozib, aldashning yo‘lini yopasiz
- Qaysi joyga ko‘proq qarashni bilasiz
:::

## Nega AI kodi alohida e’tibor talab qiladi

**Asosiy fikr.** Agent yozgan kodga begona odam kodi kabi emas, **o‘zingiz yozib, eslamay qolgan kod** kabi qarang: u baribir sizniki bo‘ladi.

Nega ehtiyot bo‘lish kerak:

1. **Ko‘p.** Agent bir kunda odam bir haftada yozadigan kodni beradi, o‘qishga ulgurmaysiz.
2. **Ishonarli.** Nomlari to‘g‘ri, testlari yashil. Xato ko‘rinmaydigan joyda: chekka holat, yashirilgan xato, aslida yo‘q funksiya.
3. **His aldaydi.** METR’ning 2025-yilgi tajribasida tajribali dasturchilar AI bilan **19 foiz sekinroq** ishlagan, o‘zlari esa ~20 foiz **tezroq** deb o‘ylagan. 2026-yil fevralidagi yangilanishda tezlashish belgilari bor, lekin mualliflar buni “juda zaif dalil” deydi. Xulosa: hisga emas, **tekshiruvga** ishoning.

“Agent yozdi” — bahona emas. Tushunmagan kodingizni qabul qilmang.

::: sim tekshiruv-qatlam | Uch xil xato besh tekshiruvdan o‘tadi. Har biri qayerda ushlanadi?
:::

## AI kodidagi tipik xatolar

AI xatosi odamnikiga o‘xshamaydi: kod chiroyli, izohi joyida, faqat bitta narsa yo‘q yoki o‘ylab topilgan. Eng ko‘p uchraydiganlari va qanday topish:

| Xato | Qanday ko‘rinadi | Qanday topiladi |
|---|---|---|
| **Yo‘q paket yoki funksiya** | `import { retry } from 'axios-retry-plus'` — bunday paket yo‘q | `tsc`, paketni npm’dan tekshirish |
| **Testni “tuzatish”** | Tekshiruv yumshatilgan, `.skip`, `it.only` | Testlardagi o‘zgarishni birinchi o‘qing |
| **Yashirilgan xato** | `catch {}`, `catch (e) { return null }` | “Bu yerda xato bo‘lsa, nima bo‘ladi?” deb so‘rang |
| **Chekka holatlar** | Bo‘sh ro‘yxat, `null`, vaqt mintaqasi, bir vaqtda ikki so‘rov | Shularga test yozdiring |
| **Ortiqcha ish** | So‘ralmagan fayllar o‘zgargan | `git diff --stat`, kichik pull request |
| **Keraksiz murakkablik** | Bitta joyda ishlatiladigan narsaga uch qavat kod | `/simplify`, “eng oddiy yo‘li bilan” |
| **Takror kod** | Tayyor funksiya bor edi, yangisini yozgan | `CLAUDE.md` da tayyor funksiyalar ro‘yxati |
| **Eskirgan usul** | Kutubxonaning eski versiyasidagi yozilishi | Turlarni tekshirish, versiyani aytish |
| **Xavfsizlik** | Ruxsat tekshirilmagan, SQL matn bilan yig‘ilgan | `/security-review`, odam |
| **Yolg‘on hisobot** | “Testlar o‘tdi”, aslida ishlatilmagan | Buyruq va natijasini so‘rang |

::: warn Slopsquatting
Model ba’zan **yo‘q paket nomini to‘qiydi**. USENIX Security 2025’dagi tadqiqotda 576 000 kod namunasi ko‘rilgan: tijoriy modellarda kamida 5,2 foiz, ochiq modellarda 21,7 foiz paket nomi to‘qilgan, jami 205 474 xil nom. Hujumchi shunday nom bilan zararli paket chiqarib qo‘yishi mumkin. Har yangi paketni tekshiring: haqiqatan bormi, kim chiqargan, qachondan beri, qancha yuklanadi.
:::

::: sim review | Haqiqiyga o‘xshash ikkita pull request. Avval xatolarni o‘zingiz belgilang, keyin tekshiring.
:::

## Agentga tekshiruv bering

**Nega kerak.** Agentga “o‘tdi” yoki “o‘tmadi” degan aniq javob beradigan narsa bersangiz, u xatosini o‘zi topib tuzatadi. Bu test, build, lint, namuna bilan solishtirish yoki ekran surati bo‘lishi mumkin.

Qanchalik qattiq qilish — sizga bog‘liq:

| Usul | Kim nazorat qiladi |
|---|---|
| Topshiriqda: “auth testlarini ishlat, o‘tguncha davom et” | Agentning o‘zi |
| `/goal tests/auth dagi hamma testlar o‘tadi va lint toza` | Alohida model |
| `Stop` hook: `pnpm tsc --noEmit 1>&2 \|\| exit 2` (8-bob) | Dastur: o‘tmaguncha tugata olmaydi |
| `/code-review` | Kod yozilishini ko‘rmagan boshqa agent |
| `/verify` | Dasturni ishga tushirib ko‘radi |

Har doim **dalil** so‘rang: ishlatilgan buyruq va uning natijasi yoki ekran surati.

## TDD: avval test, keyin kod

**Bu nima.** **TDD** — avval test yoziladi, keyin kod. Test — aniq maqsad: “mana shu ishlasin”. Agent unga qarab o‘zi tuzatib boradi.

::: sim tdd-sikl | Test qulflangan holat va agent testning o‘zini o‘zgartirib yuborgani.
:::

1. **Qizil.** Talab bo‘yicha testlarni yozing, kodsiz. Ular **yiqilishi** kerak va to‘g‘ri sababdan (“200 keldi, 429 kutilgan”).
2. **Saqlang.** Testlarni alohida commit qiling, keyin kimdir o‘zgartirsa, ko‘rinadi.
3. **Yashil.** “Testlarni o‘zgartirmasdan, ular o‘tadigan kod yoz.” Buni majburiy qiling: hook (12.3-mashq) yoki `deny: ["Edit(**/*.test.ts)"]`.
4. **Tozalash.** Testlar yashil turganda kodni soddalashtirasiz.
5. **Tekshirish.** Har talab bajarilganmi, chekka holatlarga test bormi.

```text
tests/rate-limit.test.ts dagi testlar SPEC.md ning 1–4-bandlariga mos.
Testlarni o‘zgartirma. src/middleware/rate-limit.ts ni ular o‘tadigan qilib yoz.
Har o‘zgarishdan keyin `pnpm test tests/rate-limit.test.ts` ni ishga tushir; oxirida chiqishni ko‘rsat.
```

**Nega testlar qulflanadi.** Agentga eng oson yo‘l — kodni emas, testni o‘zgartirish. Bu yo‘l yopiq bo‘lsa, kodni tuzatadi.

::: tip Maslahat
Testlarning o‘zini ham tekshiring: agent ko‘pincha hech narsani tekshirmaydigan test yozadi. **Mutatsion test** (Stryker) kodni ataylab biroz buzadi va testlar buni sezadimi, ko‘radi (12.5-mashq). Sezmasa — o‘sha joy tekshirilmagan.
:::

## /code-review va qo‘shni buyruqlar

::: api /code-review [low|medium|high|xhigh|max|ultra] [--fix] [--comment] [--max-findings n|all] [maqsad] ¦ bundled skill
Hozirgi o‘zgarishlaringizda **xato qidiradi**. Buni kod yozilishini ko‘rmagan alohida agent qiladi, shuning uchun “men ataylab shunday qildim” degan gapga ishonmaydi.

```text
/code-review                     # joriy branch
/code-review high --fix          # chuqurroq, topilganlarni tuzatadi
/code-review 1234 --comment      # PR #1234, inline izohlar sifatida
/code-review main...feature/rl   # ikki branch farqi
/code-review ultra               # bulutda ko‘p agentli chuqur review
```

::: izoh
`/code-review high --fix` :: Chuqurroq qidiradi va topganini tuzatadi.
`/code-review 1234 --comment` :: 1234-pull request’ga izoh qilib yozadi.
`/code-review main...feature/rl` :: Ikki branch farqini ko‘radi.
`/code-review ultra` :: Bulutda bir nechta agent bilan.
:::

`low` — faqat ishonchli topilmalar, yuqorisi ko‘proq topadi, lekin yanglishishi ham ko‘payadi.

**Qachon:** har pull request’dan oldin. Uslub va formatlash uchun emas, buni linter qiladi.

**Tipik xato:** `--fix` dan keyin `/rewind` bilan qaytaraman deb o‘ylash. Bu o‘zgarishlar unga kirmaydi, git bilan qaytaring.
:::

| Buyruq | Nima qiladi |
|---|---|
| `/security-review` | Xavfsizlik bo‘yicha qaraydi |
| `/simplify` | Kodni soddalashtiradi, takrorini yo‘qotadi; xato qidirmaydi |
| `/verify` | Dasturni ishga tushirib ko‘radi |
| `/diff` | Nima o‘zgarganini ko‘rsatadi |

**Talab bo‘yicha tekshirish.** “Xato qidir” deyish o‘rniga aniq narsaga solishtirtiring:

```text
subagent bilan rate limiter diff’ini SPEC.md ga qarshi review qil: har talab bajarilganmi,
ro‘yxatdagi chegaraviy holatlarga test bormi; faqat to‘g‘rilikka ta’sir qiladigan kamchiliklar, uslubni tashla
```

::: warn Diqqat
“Uslubni tashla” qismini qoldiring. Xato qidirishga aytilgan agent **doim** nimadir topadi. Hammasini tuzatsangiz, keraksiz murakkab kod bilan qolasiz. To‘g‘rilik va xavfsizlikni tuzating, qolgani — ixtiyoriy.
:::

## Code Review: GitHub’da har PR

**Bu nima.** Har pull request’ni o‘zi ko‘rib chiqadigan tayyor xizmat (Team va Enterprise). Odam ko‘rishidan **oldin** ishlaydi. To‘rt qadam: xatolarni qidiradi → yanglishganlarini olib tashlaydi → muhimiga qarab tartiblaydi → tegishli qatorlarga izoh yozadi.

U pull request’ni tasdiqlamaydi ham, to‘xtatmaydi ham, faqat o‘qiydi. Uch daraja: **Quick**, **Standard**, **Deep**. Qo‘lda chaqirish: `@claude review` izohi. Nimaga qarashini `REVIEW.md` da yozasiz. U **asosiy branch’dan** o‘qiladi, shuning uchun pull request muallifi qoidani o‘zgartira olmaydi.

| Variant | Kim boshlaydi | Qayerda ishlaydi |
|---|---|---|
| Code Review | Pull request ochilganda yoki `@claude review` | Anthropic serverida |
| `/code-review` | Siz | Kompyuteringizda |
| `/code-review ultra` | Siz | Bulutda |
| GitHub Actions / GitLab CI (13-bob) | Pull request ochilganda | O‘z CI’ngizda |
| O‘zingiz yozgan tekshiruvchi (7-bob) | Siz yoki agent | Kompyuteringizda |

::: note Eslatma
Hech narsa topilmadi — “kod xatosiz” degani emas. Avtomatik tekshiruv odam ishini **qisqartiradi**, almashtirmaydi.
:::

## Odam review’i: cheklist

Vaqtingiz kam, shuning uchun eng xavfli joylarga qarang:

1. **Hajmi.** `git diff --stat`. 400 qatordan katta bo‘lsa, bo‘lib berishni so‘rang.
2. **Avval testlar.** O‘zgarganmi, nega? `skip`, `only`, yumshatilgan tekshiruv yo‘qmi?
3. **Yangi paketlar.** Haqiqatan bormi, nomi mashhuriga shunchaki o‘xshash emasmi?
4. **Xato yo‘llari.** Har `catch`, `?? default` — xato **yashirilmayaptimi**?
5. **Xavfsizlik.** Kelgan ma’lumot tekshirilganmi, ruxsat bormi, SQL xavfsizmi?
6. **So‘ralmagan narsa.** Ortiqcha fayllar, o‘chirilgan kod.
7. **Ishlatib ko‘ring.** Kamida asosiy yo‘lini.
8. **Tushuntirib bera olasizmi?** Bera olmasangiz, so‘rang yoki qayta yozdiring.

**Pull request qanday bo‘lsin.** Kichik; tavsifida nima, nega va **qanday tekshirilgani** (buyruq va natijasi), xavfi, qanday qaytarish, AI qatnashgani (12.4-mashq). Agent ochganini kamida bitta odam tasdiqlasin.

**Nimani o‘lchash.** Yozilgan qatorlarni emas: qaytarib olingan o‘zgarishlar, CI yiqilishlari, saytga o‘tib ketgan xatolar sonini.

::: rare
- **`/code-review --max-findings all`** — hamma topilmalar.
- **`skillOverrides: { "code-review": "user-invocable-only" }`** — agent buni o‘zi boshlamasin.
- **`claude ultrareview`** — CI’dan bulutdagi chuqur tekshiruv.
- **Claude Approvals** — natija tasdiqlash qoidasida hisobga olinadi.
- **Security guidance plugin** — agent ish davomida xavfsizlikka qarab boradi.
- **O‘zingizning `code-review` skill’ingiz** tayyorining o‘rniga ishlaydi.
:::

## Muqobillar

| Vosita | Nima beradi |
|---|---|
| **Turlar va lint** (`tsc`, ESLint) | Arzon va aniq — birinchi tekshiruv |
| **SAST** (Semgrep, CodeQL) | Ma’lum xavfsizlik xatolari |
| **Mutatsion test** (Stryker) | Testlar haqiqatan nimani ushlashi |
| **Property-based test** (fast-check) | Hech kim o‘ylamagan qiymatlar bilan sinash |
| **Hamkasb** | Loyihani biladi, o‘rnini hech narsa bosmaydi |
| **Ikkinchi suhbat** | Biri yozadi, ikkinchisi tekshiradi |

## Tipik xatolar

1. **CI yashil deb, o‘qimaslik.**
2. **Testlar o‘zgarganini sezmaslik.**
3. **“Testlar o‘tdi” degan gapga ishonish.**
4. **Har topilmani tuzatish.**
5. **Bitta ulkan pull request.**
6. **Yangi paketni tekshirmaslik.**
7. **Kodni yozgan suhbatning o‘zidan tekshirtirish.**
8. **Testlarni qulflamaslik.**
9. **Topilma yo‘q — demak xavfsiz, deb o‘ylash.**
10. **Tushunmagan kodni qabul qilish.**

## Xavfsizlik

- Agent kodi xavfsizlik tekshiruvidan **doim** o‘tadi: kirish, ruxsat, kelgan ma’lumot, sirlar, paketlar.
- Tekshirish qoidalarini pull request muallifi o‘zgartira olmasin.
- Agent ochgan pull request’ga ham majburiy CI va odam tasdig‘i.
- Paketlar o‘zgarsa, alohida qarang: `npm view <paket> time` va yuklanishlar soni.

::: new Review 2026
- **`/code-review`** — darajalar, `--fix`, `--comment`, `--max-findings`; `/review` — qisqa nomi.
- **`/code-review ultra`** — bulutda chuqur tekshiruv.
- **`/simplify`** endi faqat soddalashtiradi.
- **Code Review** (Team/Enterprise) — har pull request’da o‘zi ishlaydi, `REVIEW.md`.
- **`/verify`** va **`/goal`** — ishga tushirib ko‘rish va maqsadni nazorat qilish.
:::

## Mashqlar

:::: ex qiyin | Diff skaneri
Kod o‘zgarishida (diff) xavfli joylarni o‘zi topadigan `reviewDiff(diff)` ni yozing. `RULES` — “Yordamchi kod”da.

**Diff’ni o‘qish:**

- `+++ b/<fayl>` — qaysi fayl. `/dev/null` — o‘chirilgan, o‘tkaziladi;
- `@@ -a,b +c,d @@` — yangi qatorlar raqami `c` dan boshlanadi;
- `+` qator — qo‘shilgan: tekshiriladi, raqam oshadi; ` ` (bo‘sh joy) — faqat raqam oshadi; `-` — o‘chirilgan, raqam oshmaydi.

**Nimani topish:**

- qo‘shilgan qatorlarda `RULES` dagi har `{ id, re, files? }`. `files` berilgan bo‘lsa, faqat shunday nomli faylda;
- test faylida (`/\.(test|spec)\.[jt]sx?$/`) o‘chirilgan qatorda `expect(` bo‘lsa — tekshiruv olib tashlangan: `{ file, line: null, rule: 'assertion-removed' }`, har faylga bir marta.

Natija: `[{ file, line, rule }]`, uchragan tartibda.
::: ans
```js
function reviewDiff(diff) {
  const out = []
  let file = null, line = 0, removedFlag = new Set()
  for (const raw of diff.split('\n')) {
    if (raw.startsWith('+++ ')) {
      const p = raw.slice(4).trim()
      file = p === '/dev/null' ? null : p.replace(/^b\//, '')
      continue
    }
    if (raw.startsWith('--- ') || raw.startsWith('diff ') || raw.startsWith('index ')) continue
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw)
    if (h) { line = +h[1]; continue }
    if (!file) continue
    if (raw.startsWith('+')) {
      const text = raw.slice(1)
      for (const r of RULES) {
        if (r.files && !r.files.test(file)) continue
        if (r.re.test(text)) out.push({ file, line, rule: r.id })
      }
      line++
    } else if (raw.startsWith('-')) {
      if (/\.(test|spec)\.[jt]sx?$/.test(file) && raw.includes('expect(') && !removedFlag.has(file)) {
        removedFlag.add(file)
        out.push({ file, line: null, rule: 'assertion-removed' })
      }
    } else if (raw.startsWith(' ')) line++
  }
  return out
}
```
Bu skaner review’ni almashtirmaydi — u odamning e’tiborini **qayerga qarashga** yo‘naltiradi. Shunga o‘xshash tekshiruvni `PostToolUse` hook yoki CI qadami qilish mumkin.
:::
::::

:::: ex o‘rta | Yangi bog‘liqliklar
Agent qo‘shgan yangi paketlar shubhalimi? `checkDeps(before, after, registry, { now, popular })` ni yozing. `before`/`after` — oldingi va yangi `package.json` (`dependencies` va `devDependencies` birga). Har **yangi** paket uchun muammolar:

- ro‘yxatda (`registry`) umuman yo‘q → `'mavjud emas'`: model nomini to‘qigan bo‘lishi mumkin;
- 30 kundan yangi (`created` va `now`) → `'yangi paket'`;
- `weeklyDownloads < 1000` → `'kam yuklab olinadi'`;
- nomi `popular` dagi paketdan 1–2 harfga farq qiladi (Levenshtein masofasi, o‘zi emas) → `` `o‘xshash: ${nom}` ``, birinchi mosi.

Ro‘yxatda yo‘q paketga faqat `'mavjud emas'` (va o‘xshashlik) yoziladi. Muammosizlar chiqmaydi. Natija: `[{ name, issues }]`, nom bo‘yicha.
::: ans
```js
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

function checkDeps(before, after, registry, { now, popular = [] }) {
  const deps = p => ({ ...(p.dependencies || {}), ...(p.devDependencies || {}) })
  const old = deps(before)
  const added = Object.keys(deps(after)).filter(n => !(n in old)).sort()
  const out = []
  for (const name of added) {
    const issues = []
    const info = registry[name]
    if (!info) issues.push('mavjud emas')
    else {
      if (new Date(now) - new Date(info.created) < 30 * 864e5) issues.push('yangi paket')
      if (info.weeklyDownloads < 1000) issues.push('kam yuklab olinadi')
    }
    const twin = popular.find(p => p !== name && lev(p, name) <= 2)
    if (twin) issues.push(`o‘xshash: ${twin}`)
    if (issues.length) out.push({ name, issues })
  }
  return out
}
```
Haqiqiy tekshiruvda `npm view <paket> time.created` va npm downloads API ishlatiladi; Socket, Snyk kabi vositalar buni avtomatlashtiradi.
:::
::::

:::: ex o‘rta | TDD qo‘riqchisi
Avval test yoziladi, keyin kod. Agent testni o‘zgartirib, “o‘tkazib” yubormasligi uchun hook yozing: `tddGuard(input, phase)`. `phase` — `'red'` (faqat testlar yoziladi) yoki `'green'` (faqat kod).

- Faqat `Edit`, `Write`, `MultiEdit`, `NotebookEdit` tekshiriladi (`tool_input.file_path`, `\` → `/`).
- Test fayli: nomi `/\.(test|spec)\.[jt]sx?$/` ga mos yoki yo‘lida `/tests/` yoki `/__tests__/` bor.
- `green` da test fayliga tegilsa → `{ exitCode: 2, stderr: 'TDD: yashil bosqichda testlar qulflangan — <fayl>' }`.
- `red` da `src/` ichidagi oddiy faylga tegilsa → `{ exitCode: 2, stderr: 'TDD: qizil bosqichda faqat testlar — <fayl>' }`.
- Qolgani — `{ exitCode: 0 }`.
::: ans
```js
const EDIT_TOOLS = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit']
const isTest = f => /\.(test|spec)\.[jt]sx?$/.test(f) || /\/(tests|__tests__)\//.test(f)

function tddGuard(input, phase) {
  if (!EDIT_TOOLS.includes(input.tool_name)) return { exitCode: 0 }
  const f = String(input.tool_input?.file_path ?? '').replace(/\\/g, '/')
  if (phase === 'green' && isTest(f)) return { exitCode: 2, stderr: `TDD: yashil bosqichda testlar qulflangan — ${f}` }
  if (phase === 'red' && !isTest(f) && /(^|\/)src\//.test(f)) return { exitCode: 2, stderr: `TDD: qizil bosqichda faqat testlar — ${f}` }
  return { exitCode: 0 }
}
```
Bosqichni fayl (`.claude/tdd-phase`) yoki muhit o‘zgaruvchisidan o‘qish mumkin. Bash orqali tahrir (`sed -i`) bu hook’dan o‘tadi — sandbox yoki `Bash(sed -i *)` deny bilan to‘ldiring.
:::
::::

:::: ex oson | PR tavsifi
Agent ochgan pull request’ga yoziladigan tavsif namunasini tuzing: `PULL_REQUEST.md`. Sarlavhalar (`##`):

- `Nima o‘zgardi`;
- `Nega`;
- `Qanday tekshirildi` — kamida bitta kod bloki: buyruq va natijasi;
- `Xavf va orqaga qaytarish`;
- `AI ishtiroki` — kim ko‘rib chiqqani (`review` so‘zi bo‘lsin).

Matnda qaysi muammoga tegishli ekani: `Closes #N`, `Fixes #N` yoki `Resolves #N`.
::: ans
````md
## Nima o‘zgardi
Rate limiter middleware: IP bo‘yicha minutiga 100 so‘rov, oshsa 429 va `Retry-After`.

Closes #142

## Nega
Ochiq `/auth/login` endpoint’iga parol tanlash hujumlari (issue #142).

## Qanday tekshirildi
```bash
$ pnpm test tests/rate-limit.test.ts
✓ 100 so‘rovgacha o‘tkazadi
✓ 101-so‘rovda 429 va Retry-After
✓ oyna tugagach hisoblagich tiklanadi
Tests: 3 passed
```

## Xavf va orqaga qaytarish
Redis yo‘q bo‘lsa middleware so‘rovlarni o‘tkazadi (fail-open) va ogohlantirish yozadi. Orqaga qaytarish: `RATE_LIMIT_ENABLED=false`.

## AI ishtiroki
Kodni Claude Code yozdi (TDD: testlar avval, qulflangan). `/code-review high` va men review qildim; 2 topilma tuzatildi.
````
:::
::::

:::: ex o‘rta | Mutatsion ball
Testlaringiz xatoni haqiqatan sezadimi? Kodni ataylab buzib tekshiradigan `mutationScore(tests, original, mutants)` ni yozing.

- `tests` — `[{ name, run }]`. `run(fn)` `true`/`false` qaytaradi yoki xato tashlaydi (bu ham yiqildi degani).
- `original` — to‘g‘ri funksiya. U avval hamma testdan o‘tishi kerak, aks holda `Error('asl kod testlardan o‘tmaydi')`.
- `mutants` — `{ nom: funksiya }`: ataylab buzilgan nusxalar. Kamida bitta test yiqilsa, nusxa **ushlangan** hisoblanadi.

Natija: `{ score, killed, survived }`. `score = killed / jami` (3 xonagacha, nusxa yo‘q bo‘lsa 1). `killed` va `survived` — nomlar, `mutants` dagi tartibda.
::: ans
```js
function mutationScore(tests, original, mutants) {
  const passes = fn => tests.every(t => { try { return t.run(fn) === true } catch { return false } })
  if (!passes(original)) throw new Error('asl kod testlardan o‘tmaydi')
  const killed = [], survived = []
  for (const [name, fn] of Object.entries(mutants)) (passes(fn) ? survived : killed).push(name)
  const total = killed.length + survived.length
  return { score: total ? Math.round(killed.length / total * 1000) / 1000 : 1, killed, survived }
}
```
Tirik qolgan mutant — testlar sezmaydigan xatti-harakat o‘zgarishi. `isAdult = a => a >= 18` uchun faqat 30 va 10 yoshli testlar bo‘lsa, `>=` → `>` mutanti tirik qoladi: 18 chegarasi testlanmagan. Ba’zi mutantlar esa **ekvivalent** (masalan, `clamp` da `x < lo` → `x <= lo`: `x === lo` da ikkalasi ham `lo` qaytaradi) — ularni hech qanday test o‘ldirmaydi; bunday mutant ballni pasaytiradi, lekin test kamchiligi emas.
:::
::::

::: q
1. Nega AI yozgan kod alohida review strategiyasini talab qiladi?
   = Kod ravon, testlar yashil, izohlar ishonchli — odam xatosining odatdagi belgilari (shoshilinch nom, chala joy) yo‘q, xato esa **mazmunda**: noto‘g‘ri tushunilgan talab, unutilgan chegaraviy holat. Hajm ham katta: agent bir soatda siz bir kunda o‘qiy olmaydigancha yozadi. Uni “hamkasb kodi” emas, “o‘zim yozgan, lekin eslamaydigan kod” deb o‘qing.
2. AI kodidagi beshta tipik xatoni ayting va har birini qanday ushlaysiz.
   = - Mavjud bo‘lmagan API yoki paket — typecheck, `npm view`.
   - Eskirgan sintaksis — versiya `CLAUDE.md` da, lint.
   - Faqat “baxtli yo‘l” — chegaraviy testlar: bo‘sh, takror, parallel.
   - Ruxsat tekshiruvi yo‘q — `/security-review`, avtorizatsiya matritsasi.
   - Testni moslab tuzatish yoki talabdan oshiqcha refaktor — diff’dagi test fayllari va doirani ko‘rish.
3. Slopsquatting nima va undan qanday himoyalanasiz?
   = Model mavjud bo‘lmagan, lekin ishonarli paket nomini yozadi, hujumchi esa aynan shu nomni oldindan ro‘yxatdan o‘tkazib, zararli kod qo‘yadi — `npm install` yetarli. Himoya: har **yangi** bog‘liqlikni qo‘lda ko‘rish (yoshi, yuklashlar, repo), install skriptlarini o‘chirish, `minimumReleaseAge`, agentga paket qo‘shishdan oldin so‘rashni buyurish (`ask: Bash(pnpm add *)`).
4. Agentga “tekshiruv berish”ning qanday usullari bor va ular qanchalik qat’iy?
   = Yumshoqdan qattiqqa: promptda “testni o‘tkaz va chiqishini ko‘rsat” → `/goal` (alohida model shartni tekshiradi) → `Stop` hook (o‘tmasa tugata olmaydi) → CI va branch himoyasi (hech kim chetlab o‘tolmaydi). Birinchisi — iltimos, oxirgi ikkitasi — majburiyat. Qanchalik muhim bo‘lsa, shuncha pastroq qatlamga qo‘ying.
5. Agent bilan TDD qadamlari qanday va nega testlarni qulflash kerak?
   = Testlarni avval yozish (talabdan) → **yiqilishini** ko‘rish → commit → agentga “testlarga tegma, o‘tguncha kodni yoz” → refaktor → review. Qulflanmasa agent eng oson yo‘lni tanlashi mumkin: kodni emas, testni o‘zgartirish. Qulflash: `deny: Edit(tests/**)` yoki `PreToolUse` hook’i, keyin `git diff tests/` bo‘shligini tekshirish.
6. `/code-review`, `/simplify`, `/security-review` va `/verify` farqi nima?
   = `/code-review` — xato qidiradi (yangi kontekstda), o‘zgartirmaydi. `/security-review` — shu diff’ni faqat xavfsizlik ko‘zi bilan. `/simplify` — xato qidirmaydi, takrorlanish va ortiqcha murakkablikni **tuzatib** qo‘yadi. `/verify` — ilovani haqiqatan ishga tushirib, o‘zgarish ishlayotganini ko‘radi. Odatdagi tartib: verify → code-review → simplify.
7. GitHub’dagi Code Review xizmati qanday ishlaydi va nega `REVIEW.md` asosiy branch’dan o‘qiladi?
   = GitHub App PR ochilganda bir nechta agent bilan diff’ni tekshiradi, topilmalarni qayta tekshirib, takrorlarini olib tashlab, qatorlarga izoh yozadi; o‘zi tasdiqlamaydi va merge’ni to‘xtatmaydi. `REVIEW.md` asosiy branch’dan o‘qiladi, aks holda PR muallifi (yoki zararli PR) shu PR’ning o‘zida qoidani o‘zgartirib, “bularni tekshirma” deb yozib qo‘yardi.
8. Odam review’i cheklistidagi eng muhim uch band qaysi va nega?
   = 1. **Talabga mosmi** — SPEC bilan solishtirish: testlar yashil, lekin noto‘g‘ri narsa qurilgan bo‘lishi mumkin.
   2. **Ruxsat va ma’lumot** — kim, kimning ma’lumotiga: bu xato jim, zarari esa eng katta.
   3. **Test fayllari va yangi bog‘liqliklar** — o‘zgarganmi va nega.

   Uslubni esa linterga qoldiring: odam vaqti qaytarib bo‘lmaydigan qarorlarga.
:::

::: src
- [Claude Code: Best practices — give Claude a check to run](https://code.claude.com/docs/en/best-practices)
- [Claude Code: Review locally with /code-review](https://code.claude.com/docs/en/code-review-local)
- [Claude Code: Code Review](https://code.claude.com/docs/en/code-review)
- [Claude Code: Commands](https://code.claude.com/docs/en/commands)
- [METR: Early-2025 AI and experienced open-source developer productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- [METR: February 2026 uplift update](https://metr.org/blog/2026-02-24-uplift-update/)
- [Spracklen va boshq.: We Have a Package for You! (USENIX Security 2025)](https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen)
- [Stryker Mutator](https://stryker-mutator.io)
:::
