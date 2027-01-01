---
num: 12
title: To‘liq reja: loyihangizni bir kundan bir yilgacha himoyalash
short: To‘liq reja va audit
en: Security program, secure SDLC, audits, pentest, bug bounty, compliance, capstone
zone: teal
zonename: Himoya
roadmap: Istalgan paytda
time: 4–6 soat
lead: Bilim ko‘p, vaqt esa bir xil. Bu bobda hamma oldingi boblar bitta rejaga yig‘iladi: avval o‘zingizni baholaysiz, keyin nimani bugun, nimani shu hafta, nimani shu chorakda qilishni aniq bilib olasiz.
---

::: oddiy hujjat / Baho / hozir qayerdasiz | konveyer / Reja / bugun, hafta, chorak | qulf / Natija / o‘lchasa bo‘ladi
Shifokor “sog‘lom bo‘ling” demaydi: avval o‘lchaydi, keyin “bugun shuni, bir hafta buni, uch oydan keyin qaytib keling” deydi. Bu bob sizning loyihangizga shunday qabul: 40 savol, ball va tartibli ro‘yxat.
- Loyihangizni 40 savol bilan baholaysiz
- Bugun bajariladigan o‘nta ishni olasiz
- Yillik tartibni kalendarga qo‘yasiz
:::

## Hozir qayerdasiz

::: sim audit | 40 savol, 10 daqiqa. Natijada eng muhimidan boshlangan ishlar ro‘yxati chiqadi, uni nusxalab, vazifalar doskasiga qo‘ying.
:::

Past ball — yomon odam degani emas. Ko‘p loyiha birinchi marta 30–40 foizdan boshlaydi. Muhimi — uch oydan keyingi ball.

## Rejaning to‘rt bosqichi

### Bir kun: eng katta teshiklar

- [ ] Admin, GitHub, bulut, domen va pochtada passkey.
- [ ] Internetdan faqat 80 va 443 ko‘rinadi, panellar VPN ortida.
- [ ] AI va bulut xizmatlarida oylik pul chegarasi va ogohlantirish.
- [ ] GitHub’da secret scanning va push protection.
- [ ] Zaxira boshqa hisobda bormi? Yo‘q bo‘lsa — bugun.

### Bir hafta: poydevor

- [ ] Hamma SQL parametr bilan; `Unsafe` chaqiruvlar ro‘yxati.
- [ ] Har obyekt uchun egalik testi: “begona so‘rasa — 404”.
- [ ] Kirishda uch tomonlama chegara, sizib chiqqan parol tekshiruvi.
- [ ] Avtomatik yangilanish: tizim, image, paketlar.
- [ ] SSH’da parol o‘chiq, konteynerlar root emas.
- [ ] “Birinchi 60 daqiqa” sahifasi, uch rol va telefonlar.

### Bir oy: qatlamlar

- [ ] Muddatsiz kalitlar almashtirilgan, CI kalitsiz (OIDC).
- [ ] Tarmoq uch zonaga bo‘lingan, chiqish ro‘yxat bilan.
- [ ] Oltita signal va bitta avtomatik javob, ikkita tuzoq.
- [ ] Zaxiradan tiklab ko‘rilgan, vaqti yozilgan.
- [ ] SPF, DKIM, DMARC (`p=none` → `reject`).
- [ ] CSP avval kuzatuv rejimida, keyin haqiqiy.

### Har chorak: ushlab turish

- [ ] Audit qaytadan to‘ldirilgan.
- [ ] Hodisa o‘yini (bir soat).
- [ ] Ruxsatlar ko‘rigi: kim ketdi, kimga keraksiz?
- [ ] Zaxiradan tiklash mashqi.
- [ ] Bitta tashqi ko‘z: hamkasb, mutaxassis yoki bug bounty.

## Xavfsizlik kundalik ishda

Alohida “xavfsizlik haftaligi” ishlamaydi. U odatdagi ish ichida bo‘ladi:

| Qachon | Nima qilinadi | Necha daqiqa |
|---|---|---|
| Yangi g‘oya | To‘rt savolli xavf modeli | 15–30 |
| Kod yozish | Sxema, parametr, egalik sharti | 0: odat |
| PR | Avtomatik tekshiruvlar + 5 savol (pastda) | 5 |
| Chiqarish | Asta-sekin, kuzatuv bilan | 0 |
| Har hafta | Dependabot PR’lari, signallar ko‘rigi | 30 |

**PR’dagi besh savol** (har biriga javob bo‘lmasa, qo‘shilmaydi):

1. Yangi ma’lumot qayerdan kiryapti va qayerda tekshirildi?
2. “Bu narsa unikimi?” tekshiruvi bormi, testi-chi?
3. Xato bo‘lsa, qaysi tomonga yiqiladi?
4. Jurnalga yoki javobga maxfiy narsa tushmayaptimi?
5. Yangi paket, yangi ruxsat yoki yangi tashqi manzil qo‘shildimi? Nega?

AI yozgan kodga ham xuddi shu savollar beriladi. Hisobotlarga ko‘ra, AI yordamida yozilgan commit’larda sir sizishi ikki barobar ko‘p uchraydi.

## Tashqi tekshiruv

**Zaiflik skaneri** — avtomatik, arzon, ma’lum xatolarni topadi. Har hafta.

**Pentest** — ruxsat bilan odam hujum qilib ko‘radi. Biznes mantiqdagi xatolarni ham topadi. Yiliga bir marta yoki katta o‘zgarishdan keyin. Shartnomada: qaysi manzillar, qaysi kunlar, nimaga tegilmaydi, topilgan narsa kimga beriladi.

**Bug bounty** — kim topsa, mukofot. Bunga tayyor bo‘ling: birinchi haftada o‘nlab xabar keladi. Oldin o‘zingiz bilganlaringizni tuzating.

**Hech bo‘lmasa manzil bering.** Xato topgan odam kimga yozishni bilsin:

```text [/.well-known/security.txt]
Contact: mailto:xavfsizlik@app.uz
Expires: 2027-12-31T00:00:00Z
Preferred-Languages: uz, ru, en
Policy: https://app.uz/xavfsizlik-siyosati
```
::: izoh
`Contact:` :: kamida bitta manzil, shart
`Expires:` :: shart. Muddati o‘tsa, fayl eskirgan hisoblanadi
`Policy:` :: nimani tekshirish mumkin, nimani mumkin emas, sudga bermaslik va’dasi
:::

Xabar kelganda: bir kunda “oldik” deb javob bering, tuzatilgach rahmat ayting.

## Talablar va standartlar

Mijoz yoki qonun so‘rab qolishi mumkin. Qisqa lug‘at:

| Nomi | Kimga kerak | Bir gapda |
|---|---|---|
| “Shaxsga doir ma’lumotlar to‘g‘risida”gi qonun | O‘zbekistonda ma’lumot yig‘adigan hammaga | Rozilik, maqsad, saqlash va o‘chirish |
| “Kiberxavfsizlik to‘g‘risida”gi qonun | Ayniqsa muhim tizimlarga | Hodisa haqida xabar, izlarni saqlash |
| PCI DSS | Karta raqami bilan ishlasangiz | Eng yaxshisi — raqam sizga umuman kelmasin |
| ISO 27001 | Katta mijozlar bilan ishlasangiz | Jarayonlar yozilgan va bajariladi |
| SOC 2 | Chet el mijozlari | Mustaqil tekshiruvchi xulosasi |
| GDPR | Yevropadagi odamlar ma’lumoti | O‘chirish huquqi, 72 soatda xabar |

Qog‘oz himoya qilmaydi, lekin tartibga soladi. Yuqoridagi rejani bajarsangiz, bu ro‘yxatlarning yarmi allaqachon tayyor bo‘ladi.

## Yakuniy ish: TaskFlow auditi

O‘zingizni sinang. TaskFlow loyihasini (yoki o‘zingiznikini) **hujumchi ko‘zi bilan** ko‘rib chiqing va hisobot yozing:

1. Tashqi yuza ro‘yxati (kamida 8 qator).
2. Xavf modeli: 6–8 xavf, har biriga javob.
3. Topilgan xatolar: har biriga **isbot** (qaysi so‘rov), **zarar**, **tuzatish**, **test**.
4. Birinchi 60 daqiqa sahifasi.
5. Bir oylik reja, egasi va sanasi bilan.

Hisobotning har xatosi shunday ko‘rinadi:

```markdown
### 3. Begona fakturani ochish (A01)
**Isbot.** Ali tokeni bilan `GET /invoices/1042` → 200, egasi Bekzod.
**Zarar.** Hamma mijozlarning ismi, telefoni, summasi. Jiddiy.
**Tuzatish.** So‘rovga `orgId` sharti. PR #231.
**Test.** `invoices.idor.test.ts`: begona — 404.
```

::: warn Faqat o‘z tizimingizda
Begona saytda shu ishni qilish uchun yozma ruxsat kerak ([kirish bobi](#t7-bob-0)).
:::

## Tipik xatolar

- **Hammasini birdan boshlash.** Bir oyda 40 ta ish ochiladi, hech biri tugamaydi. Haftasiga uchta.
- **Xavfsizlik “bitta odamning ishi”.** U kod yozmaydi, kod yozganlar esa o‘ylamaydi.
- **Hisobot tortmada.** Har topilmaning egasi va sanasi bo‘lsin.
- **Ball uchun yashash.** 100 foiz audit — maqsad emas, haqiqiy mashqda tiklay olasizmi — maqsad.

## Mashqlar

:::: ex qiyin | Ishlar navbati
Audit natijasi berilgan: `{ id, risk, effort, needs }` (`risk` 1–5, `effort` — kun, `needs` — oldin bajarilishi kerak bo‘lgan ishlar). `schedule(items, daysPerWeek)` yozing:

- har hafta `daysPerWeek` kundan oshmasin, bitta ish bo‘linmaydi (undan katta ish bo‘lsa — `throw`);
- ish faqat hamma `needs` **oldingi haftalarda yoki shu haftada undan oldin** bajarilgan bo‘lsa olinadi;
- har safar mumkin bo‘lganlardan `risk / effort` eng kattasi olinadi, tengida — `risk` katta, keyin `id` alifbo tartibida; sig‘masa — keyingisi sinab ko‘riladi;
- natija: haftalar massivi, har biri `id` lar ro‘yxati. Aylanma bog‘liqlik bo‘lsa — `throw`.
::: ans
```js
function schedule(items, perWeek) {
  if (items.some(i => i.effort > perWeek)) throw new Error('bitta ish haftaga sig‘maydi')
  const left = new Map(items.map(i => [i.id, i])), done = new Set(), weeks = []
  const better = (a, b) => b.risk / b.effort - a.risk / a.effort || b.risk - a.risk || a.id.localeCompare(b.id)
  while (left.size) {
    const week = []
    let free = perWeek
    for (;;) {
      const next = [...left.values()].filter(i => i.effort <= free && (i.needs ?? []).every(n => done.has(n))).sort(better)[0]
      if (!next) break
      week.push(next.id); done.add(next.id); left.delete(next.id); free -= next.effort
    }
    if (!week.length) throw new Error('aylanma bog‘liqlik')
    weeks.push(week)
  }
  return weeks
}
```
Foyda/kuch nisbati bo‘yicha saralash — oddiy, lekin juda yaxshi ishlaydigan usul: birinchi haftada ko‘p arzon himoya bajariladi va xavf tez pasayadi.
:::
::::

:::: ex o‘rta | security.txt tekshiruvi
`checkSecurityTxt(text, now)` yozing: muammolar ro‘yxatini qaytarsin (bo‘sh — hammasi joyida).

- `Contact` yo‘q — `'contact'`; `Contact` `mailto:`, `https:` yoki `tel:` bilan boshlanmasa — `'contact-format'`;
- `Expires` yo‘q yoki o‘qib bo‘lmasa — `'expires'`; ikki marta yozilgan — `'expires-dup'`; o‘tib ketgan — `'expired'`; bir yildan uzoq — `'expires-far'`;
- maydon nomlari katta-kichik harfga bog‘liq emas, `#` bilan boshlangan qator — izoh;
- tartib: shu ro‘yxatdagi tartib, takrorsiz.
::: ans
```js
function checkSecurityTxt(text, now) {
  const f = text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    .map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()] })
  const all = n => f.filter(([k]) => k === n).map(([, v]) => v), out = []
  const contact = all('contact'), exp = all('expires')
  if (!contact.length) out.push('contact')
  else if (contact.some(c => !/^(mailto:|https:|tel:)/i.test(c))) out.push('contact-format')
  const at = Date.parse(exp[0])
  if (!exp.length || Number.isNaN(at)) out.push('expires')
  if (exp.length > 1) out.push('expires-dup')
  if (at < now) out.push('expired')
  if (at - now > 366 * 86400000) out.push('expires-far')
  return out
}
```
`indexOf(':')` bilan birinchi ikki nuqta olinadi: `Contact: https://…` ichida yana ikki nuqta bor.
:::
::::

:::: ex qiyin | Kod auditi: yetti xato
Yetti kod bo‘lagi, har birida bitta xavfli qator. Toping va nomini ayting.
::: ans
| Kod | Xato | Tuzatish |
|---|---|---|
| Faktura | Egalik tekshirilmagan | `orgId` sharti |
| Qidiruv | SQL’ga matn qo‘shilgan | Parametr |
| Profil | Hamma maydon yoziladi | Ruxsat etilgan ro‘yxat |
| Eksport | Xato bo‘lsa ruxsat beriladi | Yopiq yiqilish |
| Webhook | Imzo oddiy `===` bilan va kech tekshirilgan | Avval imzo, `timingSafeEqual` |
| AI javobi | HTML qilib chiqarilgan | Tozalash yoki oddiy matn |
| Rasm | Foydalanuvchi havolasi serverda ochilgan | Manzil ro‘yxati |
:::
::::

:::: ex o‘rta | O‘z loyihangiz hisoboti
Avval to‘rt savolga javob bering: yaxshi topilma qanday yoziladi? Keyin yuqoridagi “Yakuniy ish” bo‘yicha o‘z hisobotingizni yozing. Unda kamida uchta haqiqiy topilma bo‘lsin.
::: ans
O‘zingizni tekshiring:

- har topilmada **isbot** bormi: boshqa odam xuddi shu so‘rovni takrorlay oladimi?
- zarar “jiddiy” degan so‘z bilan emas, **nima yo‘qolishi** bilan yozilganmi?
- tuzatishdan keyin o‘sha so‘rov sinab ko‘rilganmi, testi bormi?
- rejada sana va ism bormi?

Topilma yo‘q bo‘lsa, odatda uchta joyga qaralmagan bo‘ladi: egalik testlari, eski muhitlar va zaxiradan tiklash.
:::
::::

::: q
1. Birinchi kuni qaysi besh ishni qilasiz va nega aynan ular?
   = Passkey, ochiq eshiklarni yopish, pul chegarasi, sir tekshiruvi, zaxira. Arzon, tez va eng ko‘p uchraydigan hujumlarni to‘xtatadi.
2. Pentest va zaiflik skaneri farqi?
   = Skaner ma’lum xatolarni avtomatik qidiradi. Pentestda odam qoidalardagi xatolarni ham topadi, ruxsat va chegara bilan.
3. `security.txt` nima uchun kerak?
   = Xato topgan odam kimga yozishni biladi. `Contact` va `Expires` majburiy.
4. PR’dagi besh savoldan uchtasini ayting.
   = Ma’lumot qayerda tekshirildi; egalik testi bormi; xato bo‘lsa qaysi tomonga yiqiladi; maxfiy narsa sizmayaptimi; yangi paket yoki ruxsat nega.
5. Ishlarni qanday tartiblaysiz?
   = Xavf kamayishi / kuch nisbati bo‘yicha. Ko‘p arzon himoya birinchi haftada.
6. Nega “100 foiz audit” yetarli emas?
   = Qog‘ozdagi himoya sinalmagan bo‘lishi mumkin. Tiklash va hodisa mashqi haqiqatni ko‘rsatadi. [Audit](#lab-audit)
:::

::: src
- [OWASP: Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)
- [RFC 9116: security.txt](https://www.rfc-editor.org/rfc/rfc9116)
- [NIST: Secure Software Development Framework](https://csrc.nist.gov/projects/ssdf)
- [CISA: Cross-Sector Cybersecurity Performance Goals](https://www.cisa.gov/cross-sector-cybersecurity-performance-goals)
- [GitGuardian: State of Secrets Sprawl 2026](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/)
- [Lex.uz: “Shaxsga doir ma’lumotlar to‘g‘risida”gi qonun](https://lex.uz/docs/-4396419)
:::
