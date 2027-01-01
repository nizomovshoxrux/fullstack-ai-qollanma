---
num: 2
title: Hisobni egallash: parol, fishing, soxta ilova va ovoz
short: Hisoblar va aldov
en: Account takeover, phishing, AitM, malicious APK, deepfakes, passkeys
zone: amber
zonename: Hujumlar
roadmap: Istalgan paytda
time: 4–5 soat
versions: NIST SP 800-63B-4 · passkey (WebAuthn) · Chrome 146 DBSC
lead: Hujumchiga devorni buzish shart emas, agar eshik kaliti qo‘lga tushsa. Kalit — bu sizning parolingiz, kodingiz, telefoningizdagi ruxsat yoki shunchaki ishonchingiz. Bu bobda har birini qanday olishadi va nima to‘xtatadi.
---

::: oddiy telefon / Xabar / “to‘yga taklif” | odam / Siz / ishonib bosasiz | laptop:evil / Firibgar / hisobga kiradi | qulf / Passkey / baribir ochilmaydi
Kimdir qo‘ng‘iroq qilib: “Bankdanman, kodni ayting” dedi. Ovozi muloyim, ismingizni biladi. Siz kodni aytsangiz, o‘zingiz eshik ochib bergan bo‘lasiz. Qulf buzilmaydi, kalit so‘rab olinadi. Shuning uchun eng yaxshi kalit — birovga aytib bo‘lmaydigan kalit.
- Soxta xabar, sahifa va ilovani taniysiz
- Parol o‘rniga passkey va ikkinchi omil qo‘yasiz
- Aldangan odam birinchi daqiqada nima qilishini bilasiz
:::

## Parolni qanday topishadi

**Bu nima.** Parolga hujum uch xil bo‘ladi. Ular tashqaridan o‘xshash, lekin himoyasi har xil:

| Tur | Nima qiladi | Oddiy misol | Nima to‘xtatadi |
|---|---|---|---|
| **Terish** (brute force) | Bitta odamga ko‘p parol | Qulfga ming kalit solib ko‘rish | Hisob bo‘yicha chegara |
| **Ro‘yxat** (credential stuffing) | Boshqa saytdan chiqqan parolni sinash | Ko‘chada topilgan kalitni hamma eshikka solish | Takrorlanmas parol, ikkinchi qadam |
| **Purkash** (password spraying) | Bitta oddiy parolni hammaga | “1234” ni har bir eshikda terish | Butun sayt bo‘yicha chegara |

::: sim parol-hujumi | To‘rtala variantni ko‘ring. Ikkinchisida nega “5 ta xatodan keyin bloklash” ishlamadi?
:::

Ikkinchi tur hozir eng ko‘p uchraydi. Siz parolni bitta saytda o‘ylab topdingiz, yana beshtasida ishlatdingiz. O‘sha beshtadan bittasi buzilsa, qolgan to‘rttasi ham ochiq.

### Yaxshi parol qanday bo‘ladi

Eski maslahat: “katta harf, raqam va belgi bo‘lsin, har uch oyda almashtiring”. U **bekor qilingan**. Odamlar `Parol2026!` ni `Parol2027!` ga o‘zgartirar edi, xolos.

2025-yilda chiqqan NIST qoidalari (AQSH standart idorasi, ko‘p davlat shunga qaraydi):

- **Uzunlik muhim:** parol yagona himoya bo‘lsa, kamida **15 belgi**. Ikkinchi qadam bo‘lsa, kamida 8.
- **Tarkib talab qilinmaydi:** “bitta katta harf” kabi qoidalar taqiqlangan.
- **Muddatli almashtirish yo‘q:** faqat sizib chiqqani bilinsa almashtiriladi.
- **Sizib chiqqanlar ro‘yxati bilan solishtirish shart.**
- **Parol menejeri va “joylash” (paste) ruxsat etilsin.**

Oddiy odam uchun: to‘rt-besh tasodifiy so‘z (`olma-qaldirg‘och-temir-22-daryo`) yoki parol menejeri o‘ylab topgan parol. Eslab qoladigan bitta parolingiz — menejerniki.

Dasturchi uchun parolni **saqlash** qoidasi alohida: ochiq matn ham, oddiy xesh ham emas, faqat Argon2id kabi ataylab sekin usul. Nega sekin bo‘lishi kerakligini [xesh simulyatsiyasida](#lab-xesh) “Parol” bo‘limida ko‘ring, kodi — [2-tom, 8-bob](#t2-bob-8).

### Parol sizib chiqqanmi: uni yubormasdan so‘rash

Sizib chiqqan parollar bazasi bor (Have I Been Pwned). Parolni unga yuborish xavfli tuyuladi. Yechim chiroyli: parolning xeshidan faqat **birinchi 5 belgi** yuboriladi. Javobda shu besh belgi bilan boshlanadigan yuzlab xesh keladi, qolganini o‘zingiz solishtirasiz. Xizmat sizning parolingizni **bila olmaydi**.

```js [ro‘yxatdan o‘tishda]
export async function isLeaked(password) {
  const hash = await sha1Hex(password)            // '21BD12DC183F740EE76F27B78EB39C8AD972A757'
  const head = hash.slice(0, 5), tail = hash.slice(5)
  const res = await fetch(`https://api.pwnedpasswords.com/range/${head}`)
  const lines = (await res.text()).split('\n')
  return lines.some(line => line.split(':')[0].trim() === tail)
}
```
::: izoh
`hash.slice(0, 5)` :: faqat shu besh belgi tashqariga chiqadi
`lines.some(` :: javobdagi har qator: xeshning qolgan qismi va necha marta uchragani
= `true` bo‘lsa, “bu parol sizib chiqqanlar ro‘yxatida bor, boshqasini tanlang” deb ayting
:::

SHA-1 bu yerda parolni **saqlash** uchun emas, faqat ro‘yxatdan qidirish uchun. Saqlashda u yaramaydi.

## Ikkinchi qadam: hammasi bir xil emas

**Bu nima.** Paroldan tashqari yana bitta isbot: telefondagi kod, ilova, kalit. MFA deyiladi.

| Usul | Parol terishdan | Soxta saytdan | SIM almashtirishdan |
|---|---|---|---|
| SMS-kod | ✓ | ✗ | ✗ |
| Ilovadagi 6 xonali kod | ✓ | ✗ | ✓ |
| “Siz kiryapsizmi?” tugmasi | ✓ | ✗ | ✓ |
| **Passkey** yoki kalit-qurilma | ✓ | **✓** | ✓ |

SMS-kod hech narsadan yaxshi. Lekin jadvalning uchinchi ustuniga qarang: soxta saytdan faqat bittasi saqlaydi.

::: sim fishing-aitm | Parol ham, kod ham to‘g‘ri edi. Kirgan odam esa siz emas. Keyin xuddi shu hujumni passkey bilan ko‘ring.
:::

**Passkey nima.** Telefon yoki noutbukda yaratiladigan kalit. Siz barmoq yoki yuz bilan tasdiqlaysiz, qurilma saytga **imzo** yuboradi. Kalitning o‘zi hech qayerga chiqmaydi, saytda ham saqlanmaydi. Eng muhimi: kalit `app.uz` uchun yaratilgan bo‘lsa, `app-uz.com` da umuman ishlamaydi. Manzilni odam emas, brauzer solishtiradi.

**Bo‘lmasa.** Himoya odamning diqqatiga bog‘lanib qoladi, diqqat esa kechasi soat ikkida yo‘q.

“Siz kiryapsizmi?” tugmasiga alohida hujum bor: odam charchab “Ha” deb yuborguncha 50 marta so‘raladi. Himoya — tugma o‘rniga ekrandagi raqamni kiritish yoki passkey.

### Kirilgan holat ham o‘g‘irlanadi

Siz kirgach, brauzerda **sessiya cookie** qoladi. Kompyuterga tushgan virus shu faylni nusxalasa, hujumchi parol ham, kod ham kerak bo‘lmay **kirgan holatda** davom etadi.

2026-yil aprelda Chrome (Windows, 146-versiyadan) **DBSC** ni yoqdi: sessiya qurilmaning o‘ziga bog‘lanadi. Cookie bir necha daqiqalik bo‘ladi, yangisini olish uchun kompyuter ichidagi kalit bilan imzo kerak. O‘g‘irlangan nusxa tez eskiradi. Saytingiz tomonida buning uchun ikkita qo‘shimcha manzil yoziladi. Hozircha esa: sessiya muddatini qisqa qiling, muhim amal oldidan qaytadan so‘rang, foydalanuvchiga “Qurilmalar” ro‘yxatini va “hammasidan chiqish” tugmasini bering.

## Ishonchni o‘g‘irlash

Eng ko‘p ishlaydigan hujum texnik emas. Odamni **o‘zi** berib yuborishga undashadi. Usullar har xil, lekin uch belgi doim bir xil:

1. **Shoshilinch:** “24 soat ichida”, “hozir, kech bo‘ladi”.
2. **Sir:** “hech kimga aytmang”.
3. **Odatdagi yo‘ldan chetga:** boshqa havola, boshqa raqam, boshqa ilova.

::: sim ishonamanmi | To‘qqizta xabar. Ikkitasi haqiqiy. Hammasini topa olasizmi?
:::

### Manzilni qanday o‘qish kerak

Havolada eng muhimi — **birinchi `/` belgisidan oldingi oxirgi ikki bo‘lak**. Saytning egasi o‘sha:

| Manzil | Egasi | Xulosa |
|---|---|---|
| `https://namunabank.uz/kirish` | namunabank.uz | Haqiqiy |
| `https://namunabank.uz.tasdiq-id.com/kirish` | tasdiq-id.com | Soxta: oldingi qism bezak |
| `https://namunabank-uz.com` | namunabank-uz.com | Soxta: boshqa domen |
| `https://tasdiq-id.com/namunabank.uz` | tasdiq-id.com | Soxta: bank nomi sahifa nomida |

Qulf belgisi yordam bermaydi: u “yo‘lda hech kim o‘qimaydi” degani, “bu sayt halol” degani emas. Soxta saytda ham bor.

### “To‘yga taklifnoma.apk”

O‘zbekistonda eng ko‘p uchraydigan hujum. Ichki ishlar organlarining 2026-yil oktabrdagi ma’lumotiga ko‘ra, kiberjinoyatlarning yarmiga yaqini shu yo‘l bilan sodir bo‘ladi.

::: sim apk-taklifnoma | Uchinchi variantni albatta ko‘ring: o‘rnatib qo‘ygan bo‘lsangiz, birinchi daqiqalarda nima qilish kerak.
:::

Qisqacha: fayl nomi `.apk` bilan tugasa, bu **dastur**. Taklifnoma, rasm, sud xati dastur bo‘lmaydi. Ilova vazifasiga to‘g‘ri kelmaydigan ruxsat (ayniqsa **SMS** va **maxsus imkoniyatlar**) so‘rasa — to‘xtang.

::: warn O‘rnatib qo‘ygan bo‘lsangiz
1) Samolyot rejimi. 2) Boshqa telefondan bankka: kartani bloklash. 3) Boshqa qurilmadan Telegram seanslarini yopish. 4) Pul ketgan bo‘lsa — **102**. 5) Telefonni zavod holatiga qaytarish. Birinchi ikki qadamni besh daqiqada qiling.
:::

### Direktorning ovozi

Bir daqiqalik ovoz yozuvidan istalgan gapni o‘sha ovozda aytadigan dastur bor. Videoda ham shunday. “O‘z ko‘zim bilan ko‘rdim” endi isbot emas.

::: sim deepfake | Malika tortishmadi ham, ovozni tekshirmadi ham. Nima qildi?
:::

Kompaniya uchun ikki qoida yetadi va ular bepul:

- **Qaytib qo‘ng‘iroq:** pul, parol yoki kirish huquqi so‘ralsa, o‘zingizdagi raqamga o‘zingiz terasiz.
- **Ikki kishi:** kelishilgan summadan katta o‘tkazmani ikki xodim tasdiqlaydi.

Oilada ham foydali: “men telefon buzildi, yangi raqamdan yozyapman, pul tashla” degan xabarga javoban faqat oila biladigan savol bering.

## Kirish sahifasini himoyalash

Endi dasturchi tomoni. Yaxshi kirish sahifasi:

```js [uch tomonlama chegara]
const LIMITS = [
  { key: r => `hisob:${r.login}`, max: 5,   per: 15 * 60 },   // terish
  { key: r => `ip:${r.ip}`,       max: 20,  per: 60 },        // bitta manbadan ko‘p
  { key: () => 'hamma',           max: 300, per: 60 },        // purkash: butun sayt
]

export async function allowed(r, store) {
  for (const l of LIMITS) {
    const n = await store.failures(l.key(r), l.per)
    if (n >= l.max) return { ok: false, wait: l.per }
  }
  return { ok: true }
}
```
::: izoh
`hisob:${r.login}` :: bitta odamga 15 daqiqada beshta xato
`ip:${r.ip}` :: bitta manzildan daqiqasiga yigirmata. Ofisda 30 kishi bo‘lishi mumkin, shuning uchun juda past qo‘ymang
`'hamma'` :: butun saytda xatolar odatdagidan ko‘paysa — purkash belgisi
= Faqat **xato** urinishlar sanaladi: to‘g‘ri kirganlar chegaraga tushmaydi
:::

Yana to‘rt narsa:

- **Javob bir xil bo‘lsin.** “Bunday foydalanuvchi yo‘q” va “parol noto‘g‘ri” deb ikki xil yozsangiz, hujumchi kim ro‘yxatdan o‘tganini bilib oladi. “Login yoki parol xato” — ikkalasiga.
- **Butunlay bloklamang.** Aks holda hujumchi xohlagan odamni saytdan haydab chiqaradi. Kutish vaqtini oshiring.
- **Yangi qurilmadan kirilsa, egasiga xabar.** “Bu sizmi?” va bir bosishda hammasidan chiqish.
- **Parolni tiklash — eng zaif joy.** Havola bir martalik, 15 daqiqalik bo‘lsin, tiklangach hamma sessiya yopilsin. “Onangizning ismi?” kabi savollar himoya emas.

## Tipik xatolar

- **“Bizda SMS-kod bor, demak tugadi”.** Soxta sayt kodni ham so‘raydi. Muhim hisoblar uchun passkey.
- **Parol talablari.** “Katta harf, raqam, belgi” — bekor qilingan. Uzunlik va sizib chiqqanlar ro‘yxati.
- **Admin hisobi boshqalar bilan bir xil himoyalangan.** Adminda passkey majburiy bo‘lsin.
- **Xodimni yomonlash.** “Nega bosding?” deb urishilgan odam keyingi safar **yashiradi**. Xabar berganga rahmat ayting.

## Mashqlar

:::: ex o‘rta | Havolaning egasi kim?
`owner(url)` yozing: havoladagi saytning **egasini** qaytarsin, ya’ni domenning oxirgi ikki bo‘lagini (`app.uz`). Keyin `check(url, trusted)` yozing:

- egasi `trusted` ro‘yxatida va `https:` bo‘lsa — `'ok'`;
- egasi ro‘yxatda yo‘q, lekin havolaning **boshqa joyida** ishonchli nom uchrasa (ichki domen, yo‘l yoki `@` dan oldin) — `'aldov'`;
- egasi ishonchli nomga bitta belgi farqi bilan o‘xshasa (`narnunabank.uz`, `namunabonk.uz`) — `'aldov'`;
- qolgani yoki o‘qib bo‘lmaydigan manzil — `'notanish'`.

`.com.uz` kabi uch bo‘lakli domenlarni hisobga olmang.
::: ans
```js
function owner(url) {
  try { return new URL(url).hostname.toLowerCase().split('.').slice(-2).join('.') } catch { return null }
}
function near(a, b) {                       // tahrirlash masofasi: 1 yoki 2 (rn ↔ m)
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]))
  return d[a.length][b.length]
}
function check(url, trusted) {
  const o = owner(url)
  if (!o) return 'notanish'
  if (trusted.includes(o)) return new URL(url).protocol === 'https:' ? 'ok' : 'notanish'
  const low = url.toLowerCase()
  const bait = trusted.some(t => low.includes(t) || near(o.replace(/rn/g, 'm'), t) <= 1)
  return bait ? 'aldov' : 'notanish'
}
```
`new URL()` ishlatilgani muhim: `https://app.uz@evil.com` da saytning egasi `evil.com`, `app.uz` esa “foydalanuvchi nomi”. Qo‘lda kesib olingan kod shu yerda aldanadi.
:::
::::

:::: ex qiyin | Uch tomonlama chegara
`LoginGuard` klassini yozing. `new LoginGuard({ perLogin: 5, perIp: 20, total: 100, windowMs: 900000 })`.

- `check({ login, ip }, now)` — `'ok'`, `'kutish'` (login yoki IP chegarasi) yoki `'hujum'` (butun sayt chegarasi);
- `fail({ login, ip }, now)` — xato urinishni yozib qo‘yadi;
- `success({ login, ip }, now)` — shu **login** hisobini nolga tushiradi, IP va umumiy hisob qoladi;
- faqat oxirgi `windowMs` ichidagi xatolar sanaladi;
- login katta-kichik harf va chetdagi bo‘sh joylarga bog‘liq bo‘lmasin;
- bir nechtasi birdan oshsa, `'hujum'` ustun.
::: ans
```js
class LoginGuard {
  constructor({ perLogin, perIp, total, windowMs }) { Object.assign(this, { perLogin, perIp, total, windowMs }); this.log = [] }
  #fresh(now) { return (this.log = this.log.filter(e => now - e.at < this.windowMs)) }
  check({ login, ip }, now) {
    const l = login.trim().toLowerCase(), log = this.#fresh(now)
    if (log.length >= this.total) return 'hujum'
    if (log.filter(e => e.login === l && !e.cleared).length >= this.perLogin) return 'kutish'
    if (log.filter(e => e.ip === ip).length >= this.perIp) return 'kutish'
    return 'ok'
  }
  fail({ login, ip }, now) { this.log.push({ login: login.trim().toLowerCase(), ip, at: now }) }
  success({ login }, now) {
    const l = login.trim().toLowerCase()
    for (const e of this.#fresh(now)) if (e.login === l) e.cleared = true
  }
}
```
Nega muvaffaqiyatdan keyin IP hisobi nolga tushmaydi? Hujumchi o‘z hisobiga kirib turib, har to‘rtinchi urinishdan keyin hisoblagichni tozalab olardi.

Haqiqiy tizimda bu Redis’da bo‘ladi ([3-tom, 7-bob](#t3-bob-7)): serverlar bir nechta.
:::
::::

:::: ex o‘rta | Sizib chiqqan parol
`isLeaked(password, { sha1, range })` yozing. `sha1(text)` — katta harfli HEX qaytaradi, `range(head)` — besh belgiga mos qatorlarni matn qilib qaytaradi: `QOLGAN_QISM:soni`, qatorlar `\r\n` bilan ajratilgan.

- Faqat birinchi **5 belgi** yuborilsin;
- soni `0` bo‘lgan qatorlar soxta (xizmat javob hajmini yashirish uchun qo‘shadi), ular hisobga olinmaydi;
- xizmat ishlamasa (`range` xato bersa), ro‘yxatdan o‘tish to‘xtab qolmasin: `null` qaytaring.
::: ans
```js
async function isLeaked(password, { sha1, range }) {
  const hash = await sha1(password)
  const head = hash.slice(0, 5), tail = hash.slice(5)
  try {
    const text = await range(head)
    return text.split(/\r?\n/).some(l => { const [t, n] = l.split(':'); return t === tail && Number(n) > 0 })
  } catch { return null }
}
```
Bu yerda “xavfsiz holatda yiqilsin” qoidasidan chekinildi: parol tekshiruvi yordamchi himoya, u ishlamaganda hech kim ro‘yxatdan o‘ta olmay qolishi yomonroq. Lekin `null` jurnalga yozilsin va keyinroq qayta tekshirilsin.
:::
::::

:::: ex oson | Kim haq?
Beshta vaziyat: har birida to‘g‘ri qarorni tanlang.
::: ans
Asosiy xulosalar: kodni hech kimga aytmaslik, kelgan raqamga emas, o‘zingizdagi raqamga qaytib qo‘ng‘iroq qilish, parol menejeri jim turgan saytga ishonmaslik va adashgan xodimni jazolamaslik.
:::
::::

::: q
1. Credential stuffing nima va “5 xatodan keyin bloklash” nega uni to‘xtatmaydi?
   = Boshqa saytdan chiqqan login-parol juftliklarini sinash. Har hisobga bitta urinish bo‘ladi, chegara ishga tushmaydi. [Simulyatsiya](#lab-parol-hujumi)
2. SMS-kod bor hisobni soxta sayt qanday egallaydi?
   = U siz bilan haqiqiy sayt orasida turib, parol va kodni darhol uzatadi, oxirida sessiya cookie’ni o‘zida olib qoladi. [Simulyatsiya](#lab-fishing-aitm)
3. Passkey nega soxta saytda ishlamaydi?
   = Kalit aniq domen uchun yaratilgan, brauzer manzil boshqa bo‘lsa uni taklif qilmaydi.
4. NIST parol qoidalarida nima o‘zgardi?
   = Uzunlik (yagona himoya bo‘lsa 15+), sizib chiqqanlar bilan solishtirish; tarkib talabi va muddatli almashtirish olib tashlangan.
5. `https://app.uz.kirish.net/login` saytining egasi kim?
   = `kirish.net`. Birinchi `/` dan oldingi oxirgi ikki bo‘lak.
6. Kirish xatosida nega ikki xil xabar yozilmaydi?
   = “Bunday foydalanuvchi yo‘q” degan javob hujumchiga kim ro‘yxatdan o‘tganini aytib beradi.
7. Tanishingizdan `.apk` keldi. Uch qadam?
   = O‘rnatmaslik, unga telefon qilib so‘rash, boshqalarni ogohlantirish. O‘rnatilgan bo‘lsa: aloqani uzish, bank, 102. [Simulyatsiya](#lab-apk-taklifnoma)
8. “Ovozi direktorniki edi” nega isbot emas?
   = Ovoz va video yasaladi. Isbot — o‘zingizdagi raqamga qaytib qo‘ng‘iroq va ikkinchi tasdiq.
:::

::: src
- [NIST SP 800-63B-4: parol va autentifikatorlar](https://pages.nist.gov/800-63-4/sp800-63b/authenticators)
- [Google: Device Bound Session Credentials](https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/)
- [Spot: to‘qqiz oylik kiberjinoyat ko‘rsatkichlari](https://www.spot.uz/oz/2026/10/12/cybercrime/)
- [Group-IB: O‘zbekistondagi Android zararli dasturlari](https://www.group-ib.com/blog/mobile-malware-uzbekistan)
- [OWASP: Credential Stuffing Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
- [Have I Been Pwned: Pwned Passwords API](https://haveibeenpwned.com/API/v3#PwnedPasswords)
- [Kiberxavfsizlik markazi: aloqa](https://csec.uz/en/contacts)
:::
