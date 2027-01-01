---
num: 6
title: Sirlar, paketlar va CI/CD: kodingizga begona qo‘l qanday kiradi
short: Sirlar va paketlar
en: Secret leaks, supply chain, GitHub Actions hardening, secure pipeline
zone: amber
zonename: Hujumlar
roadmap: Istalgan paytda
time: 3–4 soat
versions: npm 12 · GitHub Actions · OWASP Top 10:2025 (A03)
lead: Loyihangizning 90 foizini siz yozmagansiz: begona paketlar, tayyor image’lar, CI qadamlari. Ularning har biri sizning kalitlaringiz yonida ishlaydi. Bu bobda kalitlarni qayerda saqlash, begona kodga qancha ishonish va yo‘lni qanday tekshirish haqida.
---

::: oddiy quti / Begona paket / ichida nima bor? | konveyer / CI / kalitlar yonida ochadi | qulf / Kalitlar / chiqib ketmasin
Oshxonangizga begona ustalar kirib-chiqadi, kalitlar esa muzlatkich ustida osilib turibdi. Ularning deyarli hammasi halol, lekin bitta yomoni yetarli. Loyihada ustalar — o‘rnatilgan paketlar: ular sizning kompyuteringizda va CI’da ishlaydi. Kalitni ko‘rinadigan joyda qoldirmang va kim kirganini biling.
- Kalitlarni kodda emas, seyfda saqlaysiz
- Paketni o‘rnatishdan oldin tekshirasiz
- CI’ga faqat kerakli ruxsatni berasiz
:::

## Sir nima va u qanday sizib chiqadi

**Bu nima.** **Sir** — bilgan odamga ruxsat beradigan qator: baza paroli, API kalit, token, imzo kaliti. Oddiy sozlamadan farqi: uni ko‘rgan odam sizning nomingizdan ish qila oladi.

**Misolda.** `PORT=3000` — sozlama. `S3_SECRET_KEY=…` — sir.

::: sim sir-sizishi | Birinchi variantda faylni o‘chirish nega yordam bermadi? Ikkinchisida kalitning o‘rniga nima keldi?
:::

2025-yilda ochiq GitHub’ga **28 milliondan ortiq** yangi sir tushgan. Yomonrog‘i: 2022-yilda topilgan haqiqiy kalitlarning 64 foizi 2026-yil boshida ham **hali ishlab turgan**. Ya’ni egasi bilgan, lekin almashtirmagan.

Kalitlar yana qayerdan chiqadi:

- `.env` fayli repoga, Docker image ichiga yoki sayt papkasiga tushib qolgan;
- CI jurnaliga `echo $TOKEN` chiqib ketgan;
- brauzer kodiga `VITE_` yoki `NEXT_PUBLIC_` bilan qo‘yilgan (bu **hammaga** ochiq);
- hamkasbga Telegram’dan yuborilgan;
- AI yordamchiga yoki MCP sozlamasiga yozib qo‘yilgan: shunday fayllarda 24 mingdan ortiq sir topilgan.

### To‘rt qoida

1. **Kodda sir bo‘lmasin.** Faqat nomi: `process.env.S3_KEY`. Qiymati — sirlar omborida (bulut xizmati, Vault, GitHub Secrets).
2. **Push paytida tekshirilsin.** GitHub’da *push protection*: kalitga o‘xshash matn bo‘lsa, push qabul qilinmaydi. Ochiq repolarda bepul.
3. **Har kalit bitta ishga va muddatli.** “Hamma narsaga, umrbod” kalit — eng qimmat xato.
4. **Almashtirish oson bo‘lsin.** Yo‘riqnoma oldindan yozilgan, 30 daqiqada bajariladi.

::: rule Sir sizib chiqsa
**Birinchi ish — bekor qilish** (revoke), tozalash emas. Tartib: yangi kalit yaratish → dasturga qo‘yish → eskisini o‘chirish → jurnaldan eskisi ishlatilganini tekshirish → keyin git tarixini tozalash. “Hech kim ko‘rmagandir” degan umid bilan qoldirmang: botlar daqiqalarda topadi.
:::

### Undan ham yaxshisi: kalitsiz

CI bulutga kirishi kerak. Eski yo‘l: uzoq muddatli kalitni GitHub Secrets’ga qo‘yish. Yangi yo‘l — **OIDC**: CI har safar “men shu repo’ning `main` branch’iman” degan imzoli guvohnoma ko‘rsatadi, bulut 15 daqiqalik ruxsat beradi. O‘g‘irlaydigan uzoq muddatli kalitning **o‘zi yo‘q**.

```yaml
permissions:
  id-token: write
  contents: read
steps:
  - uses: aws-actions/configure-aws-credentials@789683517d297d8e6dae7a179e3ab5483a61a739 # v6.3.3
    with:
      role-to-assume: arn:aws:iam::123456789012:role/deploy-main
      aws-region: eu-central-1
```
::: izoh
`id-token: write` :: shu ish guvohnoma so‘rashi mumkin
`role-to-assume:` :: bulutda oldindan sozlangan rol: faqat shu repo va shu branch uchun
= Kalit hech qayerda saqlanmaydi. Bulut tomonida shart aniq yozilsin: repo **va** branch, aks holda begona PR ham rolni ola oladi
:::

## Begona paketlar

**Bu nima.** `npm install` bosganingizda yuzlab notanish odam yozgan kod kompyuteringizga tushadi va **sizning huquqingiz bilan** ishlaydi. Bittasi buzilsa, hammasi buziladi. Bu **ta’minot zanjiri** hujumi, 2025-yilgi OWASP ro‘yxatiga alohida band bo‘lib kirdi.

Qanday bo‘ladi: muallifning hisobi o‘g‘irlanadi va mashhur paketning zararli versiyasi chiqadi; nomi o‘xshash paket (`expres`, `loadash`) yaratiladi; AI o‘ylab topgan, aslida yo‘q paket nomini firibgar egallab oladi. O‘zi tarqaladigan turi ham bor: [paket qurti simulyatsiyasi](#lab-paket-qurti).

Himoya, foydasi bo‘yicha tartibda:

| Ish | Nima beradi |
|---|---|
| `npm ci` va `package-lock.json` | Aynan tekshirilgan versiyalar o‘rnatiladi |
| `min-release-age=7` | Yangi versiya 7 kun kutadi: zararlisi odatda shu orada fosh bo‘ladi |
| O‘rnatish skriptlari o‘chiq | Paket o‘rnatilayotganda kod ishga tushmaydi |
| Yangi paketdan oldin savol | Kerakmi? Kim yozgan? Oxirgi yangilanish qachon? |
| `npm audit` / Dependabot | Ma’lum zaifliklar haqida xabar |

2026-yil iyulda chiqqan **npm 12** da o‘rnatish skriptlari, `git` va begona URL’dan o‘rnatish **o‘zi o‘chiq**. Kerak bo‘lgan paketga alohida ruxsat beriladi: `npm approve-scripts`. Eski npm’da buni o‘zingiz yoqing:

```ini [.npmrc]
ignore-scripts=true
min-release-age=7
save-exact=true
```
::: izoh
`ignore-scripts=true` :: `postinstall` va o‘xshashlar ishlamaydi
`min-release-age=7` :: chiqqaniga yetti kun bo‘lmagan versiya o‘rnatilmaydi
`save-exact=true` :: `^1.2.3` emas, `1.2.3`: versiya o‘zi sakrab ketmaydi
:::

PR’da `package-lock.json` o‘zgarsa, e’tibor bering: kim, nima uchun qo‘shdi? Ikki qatorlik kod uchun yangi paket kerakmi?

## CI ham nishon

CI’da haqiqiy serverning kalitlari bor, kodini esa ko‘p odam o‘zgartira oladi. Demak u eng qimmat joylardan biri.

```yaml [yaxshi boshlanish]
on:
  pull_request:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with: { persist-credentials: false }
      - run: npm ci
      - run: npm test
```
::: izoh
`contents: read` :: ishga faqat o‘qish huquqi. Standart huquq kengroq bo‘lishi mumkin
`@3d3c42e5aac5ba805825da76410c181273ba90b1` :: versiya nomi (`@v7`) emas, aniq commit. Nomni muallif (yoki uni buzgan odam) boshqa kodga ko‘chira oladi
`persist-credentials: false` :: repo tokeni diskda qolmasin
:::

Uch xavfli joy:

- **`pull_request_target`.** Begona odamning PR’i **sizning sirlaringiz** bilan ishga tushadi. 2026-yil 2-dekabrdan GitHub uni ochiq repolarda o‘zi bloklaydi, lekin qo‘lda yoqib qo‘ymang.
- **Matnni buyruqqa qo‘shish.** `run: echo "${{ github.event.pull_request.title }}"`: PR nomiga yozilgan buyruq bajariladi. Bu oddiy buyruq injeksiyasi ([3-bob](#t7-bob-3)). Yechim: avval `env:` ga oling, keyin `"$TITLE"`.
- **Tarqoq versiyalar.** 2026-yil oktabrdan GitHub’da Actions uchun ham lockfile bor: `gh actions-lock` hamma qadamni (ichki bog‘liqliklari bilan) aniq commitga qotiradi.

## Xavfsizlik — quvurning har bo‘g‘inida

Kod yozilgandan serverga chiqquncha bir necha bosqichdan o‘tadi. Har bosqichga bittadan avtomatik tekshiruv qo‘yilsa, xato qancha erta ushlansa, shuncha arzon tuzatiladi.

::: sim xavfsiz-quvur | Beshta tekshiruv. IDOR’ni ulardan qaysi biri topadi?
:::

| Bosqich | Nomi | Nimani topadi | Bepul boshlash |
|---|---|---|---|
| Push | Sir tekshiruvi | Kalit, parol | GitHub push protection, gitleaks |
| PR | SAST | Injeksiya, xavfli funksiya | CodeQL, Semgrep |
| PR | SCA | Zaif paketlar | Dependabot, `npm audit` |
| Sinov sayti | DAST | Sarlavha, ochiq sahifa, oddiy injeksiya | OWASP ZAP |
| Sinov sayti | **O‘z testlaringiz** | Ruxsat va qoidalar | Vitest, Playwright |
| Chiqqandan keyin | Kuzatuv | Yangi zaiflik, g‘ayrioddiy holat | Dependabot, jurnal |

Hammasini birinchi kuni yoqmang. 300 ta ogohlantirish chiqsa, jamoa ularni umuman o‘qimay qo‘yadi. Tartib: sir tekshiruvi → Dependabot → faqat **yangi** koddagi jiddiy xatolar uchun SAST.

### Nima chiqqanini isbotlash

Foydalanuvchi yuklab olgan narsa haqiqatan sizning kodingizdan yig‘ilganmi? **Provenance** — “bu paket falon repo’ning falon commitidan, falon workflow’da yig‘ilgan” degan imzoli yozuv. npm’da `--provenance`, image’larda `cosign`. **SBOM** — ichida qaysi paketlar borligi ro‘yxati. Yangi zaiflik e’lon qilinganda “bizda bormi?” savoliga bir daqiqada javob beradi.

## Tipik xatolar

- **`.gitignore` ga kech qo‘shish.** Fayl bir marta commit bo‘lsa, tarixda qoladi.
- **Bitta kalit hamma muhitga.** Sinov kaliti sizib chiqsa, haqiqiysi ham ketadi.
- **Brauzer kodidagi “sir”.** `NEXT_PUBLIC_` bilan boshlangan narsa sir emas.
- **Dependabot PR’lari 40 ta bo‘lib yotibdi.** Ularni guruhlang va haftada bir kun ajrating.
- **AI qo‘shgan paketni tekshirmaslik.** Nomi haqiqatan bormi, yuklab olinganlar soni qancha, qachon yaratilgan?

## Mashqlar

:::: ex qiyin | Sirlarni topadigan tekshiruvchi
`scan(files)` yozing: `files` — `{ 'yo‘l': 'matn' }`. Natija — topilganlar ro‘yxati `{ file, line, kind }`, fayl va qator bo‘yicha tartibda.

- `aws`: `AKIA` + 16 ta katta harf/raqam;
- `private-key`: `-----BEGIN … PRIVATE KEY-----`;
- `generic`: nomi `key`, `token`, `secret` yoki `password` bilan **tugagan** (katta-kichik farqsiz) o‘zgaruvchiga `=` yoki `:` orqali berilgan, kamida 16 belgili, tasodifiyga o‘xshash qiymat. “Tasodifiylik” uchun `entropy(s)` tayyor: 3.5 dan yuqori bo‘lsa — sir;
- hisobga olinmaydi: `process.env.…`, `${…}`, `<…>` kabi o‘rinbosarlar va oxirida `# ruxsat` izohi bor qatorlar;
- bitta qatorda bitta topilma yetadi (birinchi mos turi).
::: ans
```js
const RULES = [
  ['aws', /\bAKIA[0-9A-Z]{16}\b/],
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
]
const GENERIC = /(?:key|token|secret|password)["']?\s*[:=]\s*["'`]?([^\s"'`,;]{16,})/i
function scan(files) {
  const out = []
  for (const file of Object.keys(files).sort()) {
    files[file].split('\n').forEach((text, i) => {
      if (/#\s*ruxsat\s*$/.test(text)) return
      const hit = RULES.find(([, re]) => re.test(text))
      if (hit) return out.push({ file, line: i + 1, kind: hit[0] })
      const v = GENERIC.exec(text)?.[1]
      if (v && !/^(process\.env|import\.meta|\$\{|<)/.test(v) && entropy(v) > 3.5) out.push({ file, line: i + 1, kind: 'generic' })
    })
  }
  return out
}
```
Faqat naqsh bilan qidirsangiz, `password: "kamida-sakkiz-belgi"` kabi yuzlab yolg‘on topilma chiqadi. Tasodifiylik o‘lchovi ularni ancha kamaytiradi. Haqiqiy vositalar yana bir qadam qo‘shadi: kalit **ishlayaptimi** — xizmatning o‘zidan so‘raydi.
:::
::::

:::: ex o‘rta | Workflow’ni mustahkamlash
Berilgan workflow ishlaydi, lekin to‘rtta xavfli joyi bor. Tuzating:

- `pull_request_target` o‘rniga `pull_request`;
- eng kam huquq: butun workflow uchun `contents: read`;
- `actions/checkout` aniq commitga bog‘langan va `persist-credentials: false`;
- PR nomi buyruqqa to‘g‘ridan qo‘shilmasin: `env` orqali o‘tsin;
- `npm install` o‘rniga `npm ci --ignore-scripts`, ishga vaqt chegarasi (15 daqiqagacha).
::: ans
```yaml
name: PR
on:
  pull_request:
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: PR nomi
        env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "PR nomi — $TITLE"
      - run: npm ci --ignore-scripts
      - run: npm test
```
`env` orqali kelgan matn buyruq emas, **qiymat**: shell uni qayta o‘qimaydi. Xuddi SQL’dagi parametr kabi.
:::
::::

:::: ex o‘rta | Lockfile o‘zgarishini ko‘rish
PR’da `package-lock.json` o‘zgardi. `review(before, after, now)` yozing. Ikkalasi ham `{ nom: { version, published, hasInstallScript } }` (`published` — ISO sana). Natija — ogohlantirishlar ro‘yxati, nom bo‘yicha tartibda: `{ name, why }`:

- `'yangi'` — oldin yo‘q edi;
- `'juda-yangi'` — versiyasi o‘zgargan yoki yangi va chiqqaniga 7 kundan kam bo‘lgan;
- `'skript'` — oldin o‘rnatish skripti yo‘q edi (yoki paket yangi), endi bor.

Bitta paketda bir nechta sabab bo‘lsa, shu tartibda alohida qatorlar. O‘zgarmagan paketlar chiqmasin.
::: ans
```js
function review(before, after, now) {
  const out = [], WEEK = 7 * 86400000
  for (const name of Object.keys(after).sort()) {
    const a = after[name], b = before[name]
    if (b && b.version === a.version) continue
    if (!b) out.push({ name, why: 'yangi' })
    if (now - Date.parse(a.published) < WEEK) out.push({ name, why: 'juda-yangi' })
    if (a.hasInstallScript && !b?.hasInstallScript) out.push({ name, why: 'skript' })
  }
  return out
}
```
Uchala sabab birga kelsa (yangi, kecha chiqqan, o‘rnatish skripti bor) — bu deyarli har doim to‘xtatish uchun yetarli.
:::
::::

:::: ex oson | Kalit sizdi: tartib
Ochiq repoga haqiqiy baza paroli tushib qoldi. Ishlarni to‘g‘ri tartibga qo‘ying.
::: ans
Yangi parol → dasturga qo‘yish va tekshirish → eskisini bekor qilish → jurnaldan begona ulanishni qidirish → tarixni tozalash → sababini yopish (push protection). Tarixni tozalash oxirgilardan: u kalitni ishlamaydigan qilmaydi.
:::
::::

::: q
1. Kalit ochiq repoga tushdi, lekin besh daqiqada o‘chirdingiz. Yetarlimi?
   = Yo‘q. Tarixda va botlarda nusxasi bor. Birinchi ish — bekor qilish. [Simulyatsiya](#lab-sir-sizishi)
2. OIDC uzoq muddatli kalitdan nimasi bilan yaxshi?
   = Saqlanadigan kalitning o‘zi yo‘q: har safar qisqa muddatli ruxsat olinadi, u aniq repo va branch’ga bog‘langan.
3. `min-release-age` nimadan saqlaydi?
   = Yangi chiqqan zararli versiyadan: ular odatda bir necha soat yoki kunda topilib, o‘chiriladi.
4. Action’ni `@v7` emas, commit raqami bilan yozish nega kerak?
   = Versiya nomini boshqa kodga ko‘chirish mumkin, commit raqamini — yo‘q.
5. SAST va SCA farqi?
   = SAST siz yozgan kodni o‘qiydi, SCA begona paketlar versiyasini ma’lum zaifliklar bilan solishtiradi. [Simulyatsiya](#lab-xavfsiz-quvur)
6. SBOM qachon kerak bo‘ladi?
   = Yangi zaiflik e’lon qilinganda: “bizda shu paket bormi, qaysi versiyada?” degan savolga darhol javob.
7. Brauzer kodidagi `NEXT_PUBLIC_API_KEY` sirmi?
   = Yo‘q, uni har bir mehmon ko‘ra oladi. Haqiqiy kalit serverda qoladi.
:::

::: src
- [GitGuardian: State of Secrets Sprawl 2026](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/)
- [Socket: npm 12 da nima o‘zgardi](https://socket.dev/blog/npm-12)
- [InfoQ: GitHub Actions lockfiles](https://www.infoq.com/news/2026/11/github-actions-lockfiles-ga)
- [GitHub: pull_request_target uchun xavfsizroq standart](https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout)
- [GitHub: Security hardening for Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [npm: Trusted publishing](https://docs.npmjs.com/trusted-publishers)
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
:::
