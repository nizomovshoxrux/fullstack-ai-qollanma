---
num: 10
title: Himoya arxitekturasi: kam kuch bilan ko‘p foyda
short: Himoya arxitekturasi
en: Security architecture, threat modelling, least privilege, encryption, backups, audit logs
zone: teal
zonename: Himoya
roadmap: Istalgan paytda
time: 3–4 soat
versions: Node.js 26 (WebCrypto) · PostgreSQL 19
lead: Shu paytgacha hujumlarni bittalab ko‘rdik. Endi savol boshqa: vaqt va pul kam, nimadan boshlaymiz va qatlamlarni qanday joylashtiramiz? Bu bobda poligonda sinab ko‘rasiz, keyin qog‘ozda reja tuzasiz.
---

::: oddiy darvoza / Birinchi qavat / to‘xtatadi | qulf / Ikkinchi qavat / o‘tsa ham yopiq | javon / Zaxira / eng yomon kunda
Qadimgi qal’ada xandaq, devor, darvoza va ichki minora bo‘lgan. Xandaqdan o‘tgan odam devorga duch kelgan. Hech bir qavat mukammal emas, lekin hammasi bir kunda yiqilmaydi. Pul kam bo‘lsa, qaysi qavatni birinchi qurish kerak — bobdagi poligonda o‘zingiz sinaysiz.
- Cheklangan vaqtda eng foydali himoyalarni tanlaysiz
- Bitta himoya yiqilganda nima bo‘lishini sinaysiz
- Himoya rejasini bitta varaqqa chizasiz
:::

## Avval o‘zingiz quring

::: sim poligon | Byudjet — besh ish kuni. Yetti hujumdan nechtasini to‘xtata olasiz? 10 balldan oshiring.
:::

O‘ynab ko‘rgach, uch narsa seziladi:

- **Bir necha arzon himoya ko‘p hujumni to‘xtatadi.** CDN, passkey, parametrlar va egalik tekshiruvi birga yetti hujumning ko‘pini yopadi.
- **Hech qaysi himoya yolg‘iz yetmaydi.** Passkey SQL injeksiyaga, WAF begona raqamga yordam bermaydi.
- **Eshik bitta kun ochiq qolishi mumkin.** Poligondagi “ertaga bitta himoya ishlamay qolsa” raqamiga qarang. Ichkaridagi qatlamlar (kuzatuv, tuzoq, bo‘lingan tarmoq, zaxira) aynan shu kun uchun.

## Xavf modeli: 30 daqiqada

**Bu nima.** Kod yozishdan oldin “nima noto‘g‘ri ketishi mumkin?” deb tartib bilan o‘ylash. Inglizcha *threat model*. Maxsus dastur kerak emas: doska va to‘rt savol.

1. **Nima quryapmiz?** To‘rt-besh quti va ular orasidagi chiziqlar: brauzer, API, baza, to‘lov tizimi. Begona ma’lumot qayerdan kiradi?
2. **Nima noto‘g‘ri ketishi mumkin?** Har chiziqqa qarab so‘rang: kimdir **o‘zini boshqa** ko‘rsatsa? Ma’lumotni **o‘zgartirsa**? Qilganini **tan olmasa**? **Ko‘rib** qolsa? **To‘xtatib** qo‘ysa? O‘ziga **ko‘proq ruxsat** olsa?
3. **Nima qilamiz?** Har xavfga bitta javob: kamaytiramiz, olib tashlaymiz, boshqaga topshiramiz yoki ongli ravishda qabul qilamiz.
4. **Yaxshi qildikmi?** Bir haftadan keyin ro‘yxatga qaytamiz.

Ikkinchi savoldagi olti so‘z — **STRIDE** usuli. Natija uzun hujjat emas, 5–8 qatorli jadval bo‘lsin:

| Xavf | Ehtimol | Zarar | Javob | Kim |
|---|---|---|---|---|
| Begona faktura raqamini so‘rash | Yuqori | Katta | Egalik sharti + test | Aziz, juma |
| Kupon ikki marta ishlatilishi | O‘rta | O‘rta | Bitta `UPDATE` | Dilnoza, dushanba |
| To‘lov tizimi yiqilishi | O‘rta | O‘rta | Navbat va qayta urinish | Keyingi oy |
| Ofisga o‘g‘ri kirishi | Past | Kichik | Disk shifrlangan. Qabul qilamiz | — |

## Kam ruxsat

**Bu nima.** Har kim va har narsa faqat ishiga kerakli narsani qila oladi. Ruxsat berishni “yo‘q” dan boshlang.

Dastur uchun amalda:

```sql
CREATE ROLE app_api LOGIN PASSWORD '…' NOSUPERUSER NOBYPASSRLS;
GRANT SELECT, INSERT, UPDATE ON tasks, projects TO app_api;
GRANT INSERT ON audit_log TO app_api;
-- DELETE yo‘q, audit_log’ni o‘qish va o‘zgartirish yo‘q
```
::: izoh
`NOSUPERUSER NOBYPASSRLS` :: cheklovlarni chetlab o‘tolmaydi
`SELECT, INSERT, UPDATE` :: o‘chirish huquqi yo‘q: “o‘chirish” — bu `deleted_at` ni yozish
`GRANT INSERT ON audit_log` :: jurnalga faqat qo‘sha oladi. Dastur buzilsa ham, izlarni o‘chira olmaydi
:::

Odamlar uchun: admin huquqi **doimiy emas, vaqtinchalik**. Kerak bo‘lganda bir soatga olinadi, sababi yoziladi, keyin o‘zi tugaydi.

## Shifrlash: qayerda nimani saqlaydi

Shifrlash sehrli so‘z emas, har turi bitta aniq vaziyatdan saqlaydi:

| Tur | Nimadan saqlaydi | Nimadan saqlamaydi |
|---|---|---|
| **Yo‘lda** (TLS) | Yo‘lda o‘qish va o‘zgartirish | Serverdagi buzilish |
| **Diskda** | O‘g‘irlangan disk, tashlab yuborilgan server | Ishlab turgan dastur orqali o‘qish |
| **Maydon darajasida** | Baza nusxasi sizib chiqishi | Dastur kaliti ham ketsa |
| **Uchidan uchigacha** | Serverning o‘zi ham o‘qiy olmaydi | Foydalanuvchining telefoni buzilsa |

Ko‘p kompaniya “bizda hammasi shifrlangan” deydi va diskni nazarda tutadi. SQL injeksiya bo‘lsa, baza hamma narsani **ochib** beradi: diskdagi shifr bu yerda yordam bermaydi.

Pasport raqami, tibbiy ma’lumot kabi maydonlarni alohida shifrlash:

```js
const enc = new TextEncoder(), dec = new TextDecoder()

export async function seal(key, text, context) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(context) }, key, enc.encode(text))
  return Buffer.concat([iv, new Uint8Array(data)]).toString('base64')
}
```
::: izoh
`getRandomValues(new Uint8Array(12))` :: har safar **yangi** tasodifiy son. Takrorlansa, shifr buziladi
`AES-GCM` :: shifrlaydi **va** o‘zgartirilganini sezadi
`additionalData: enc.encode(context)` :: masalan, `users:42:passport`. Shifrlangan qiymatni boshqa qatorga ko‘chirib qo‘yishsa, ochilmaydi
= Kalit bazada emas, kalit xizmatida (KMS) turadi, aks holda ikkalasi birga ketadi
:::

Eng yaxshi shifrlash — **saqlamaslik**. Yuz rasmi kerakmi yoki “18 yoshdan katta” degan belgi yetadimi?

Ba’zi ma’lumotlar uchun joylashuv ham muhim: biometrik va genetik ma’lumotlar O‘zbekiston ichida saqlanadi ([6-tom, 11-bob](#t6-bob-11)).

## Zaxira: 3-2-1-1-0

**Bu nima.** Eski qoidaning yangi ko‘rinishi:

- **3** nusxa (asli bilan);
- **2** xil joyda;
- **1** tasi boshqa hisobda yoki shaharda;
- **1** tasini ma’lum muddat **hech kim o‘chira olmaydi** (object lock);
- **0** xato: tiklash sinab ko‘rilgan.

Oxirgi ikkitasi keyin qo‘shilgan, sababi bitta: hujumchilar endi avval zaxirani o‘chiradi. [Ransomware simulyatsiyasida](#lab-ransomware) farqini ko‘rasiz, qancha yo‘qolishi mumkinligini esa [bu yerda](#lab-tiklanish) hisoblaysiz.

## O‘chirib bo‘lmaydigan jurnal

**Bu nima.** Kim, qachon, nima qilgani yoziladigan va keyin o‘zgartirib bo‘lmaydigan yozuvlar. Hodisadan keyin “nima bo‘ldi?” degan savolga yagona javob.

Yozilishi shart: kirish va chiqish, rol o‘zgarishi, katta yuklab olish, pul harakati, sozlama o‘zgarishi, admin amallari. Yozilmasin: parol, token, karta raqami.

O‘zgartirilmaganini qanday bilamiz? Har yozuvga **oldingisining xeshi** qo‘shiladi. O‘rtadagi bitta qator o‘zgarsa, keyingi hamma xeshlar to‘g‘ri kelmay qoladi. Mashqda o‘zingiz yozasiz. Undan tashqari jurnal darhol **boshqa hisobga** ko‘chiriladi: serverga kirgan odam uni o‘chira olmasin.

## Xato bo‘lganda qaysi tomonga yiqilamiz

Ruxsat xizmati javob bermadi. Ikki yo‘l:

- **Ochiq yiqilish:** “javob yo‘q, mayli, o‘taversin”. Hujumchi xizmatni yiqitib, hamma eshikni ochadi.
- **Yopiq yiqilish:** “javob yo‘q, demak yo‘q”. Odam kutadi, lekin xavfsiz.

Ruxsat, to‘lov, kirish — doim **yopiq**. Yordamchi narsalar (sizib chiqqan parol tekshiruvi, tavsiyalar) — ochiq bo‘lishi mumkin. Qaysi biri qaysi tomonga yiqilishini oldindan yozib qo‘ying.

## Nimani o‘zingiz qilmaysiz

Xavfsizlikda o‘zingiz ixtiro qilgan narsa deyarli har doim zaifroq chiqadi. Quyidagilarning sinalgan tayyorini oling:

- **Kriptografiya.** O‘z algoritmingizni o‘ylab topmang, tayyor kutubxonani standart sozlama bilan oling.
- **Kirish tizimi.** Tayyor xizmat yoki sinalgan kutubxona. Parol tiklash, sessiya, passkey — har birida o‘nlab nozik joy bor.
- **To‘lov kartasi.** Karta raqami sizning serveringizga umuman kelmasin: to‘lov tizimi o‘z sahifasida oladi.

## Tipik xatolar

- **Qalin eshik, ochiq deraza.** Butun kuch saytga ketgan, zaxira esa ochiq omborda.
- **“Ichki tarmoq, tekshirmasa ham bo‘ladi”.** Bitta buzilgan kompyuter shu ishonchdan foydalanadi.
- **Himoya hujjatda bor, hayotda yo‘q.** Har qoidaning yonida uni tekshiradigan buyruq yoki test bo‘lsin.
- **Hammasi bitta odamning boshida.** U ta’tilga chiqsa, hech kim hech narsani qila olmaydi.

## Mashqlar

:::: ex qiyin | Maydonni shifrlash
WebCrypto (`crypto.subtle`) tayyor. Ikki funksiya yozing:

- `seal(key, text, context)` — AES-GCM bilan shifrlab, base64 matn qaytaradi. Har safar yangi 12 baytli tasodifiy `iv`, u natijaning boshida; `context` qo‘shimcha ma’lumot (`additionalData`) bo‘lib kiradi;
- `open(key, sealed, context)` — ochilgan matn yoki `null` (kalit, kontekst noto‘g‘ri yoki matn buzilgan bo‘lsa).

Brauzerda `btoa` / `atob` ishlating, `Buffer` yo‘q.
::: ans
```js
const enc = new TextEncoder(), dec = new TextDecoder()
const b64 = bytes => btoa(String.fromCharCode(...bytes))
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))

async function seal(key, text, context) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(context) }, key, enc.encode(text)))
  const out = new Uint8Array(12 + data.length)
  out.set(iv); out.set(data, 12)
  return b64(out)
}
async function open(key, sealed, context) {
  try {
    const all = un64(sealed)
    const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12), additionalData: enc.encode(context) }, key, all.slice(12))
    return dec.decode(data)
  } catch { return null }
}
```
Kontekst bejiz emas: bazaga kira olgan, lekin kalitni olmagan hujumchi Alining shifrlangan maoshini o‘z qatoriga **ko‘chirib** qo‘yishi mumkin edi. Kontekst boshqa bo‘lgani uchun u ochilmaydi.
:::
::::

:::: ex o‘rta | Buzilmas jurnal
`append(log, entry)` va `verify(log)` yozing. `hash(text)` tayyor.

- Har yozuv: `{ ...entry, prev, hash }`. `prev` — oldingi yozuvning `hash` i (birinchisida `0`), `hash` — `prev` va yozuv mazmunidan;
- mazmun xeshga **barqaror** tartibda kirsin: kalitlar tartibi natijaga ta’sir qilmasin;
- `append` yangi massiv qaytaradi, eskisini o‘zgartirmaydi;
- `verify(log)` — hammasi joyida bo‘lsa `-1`, aks holda birinchi buzilgan yozuv raqami (0 dan).
::: ans
```js
const body = ({ hash: _, prev: __, ...e }) => JSON.stringify(Object.keys(e).sort().map(k => [k, e[k]]))
function append(log, entry) {
  const prev = log.length ? log[log.length - 1].hash : 0
  return [...log, { ...entry, prev, hash: hash(prev + body(entry)) }]
}
function verify(log) {
  let prev = 0
  for (let i = 0; i < log.length; i++) {
    if (log[i].prev !== prev || log[i].hash !== hash(prev + body(log[i]))) return i
    prev = log[i].hash
  }
  return -1
}
```
Zanjir **o‘zgartirilganini** ko‘rsatadi, lekin oxiridan o‘chirilganini emas: oxirgi uch yozuv yo‘qolsa, qolgani to‘g‘ri. Shuning uchun oxirgi xesh har soatda boshqa joyga yuboriladi.

Haqiqiy kodda `hash` o‘rniga SHA-256 bo‘ladi.
:::
::::

:::: ex o‘rta | Ortiqcha ruxsatlar
Bulutdagi rol qog‘ozda ko‘p narsaga haqli. Jurnalda esa u oxirgi 90 kunda nima ishlatgani bor. `shrink(policy, used)` yozing. `policy = [{ action, resource }]`, `used = [{ action, resource }]`. `action` da `*` bo‘lishi mumkin: `s3:*`.

Natija: faqat **ishlatilgan** ruxsatlar ro‘yxati (takrorsiz, `action` keyin `resource` bo‘yicha tartibda) va `removed` — butunlay ishlatilmagan `policy` qatorlari. Ishlatilgan, lekin `policy` ruxsat bermaydigan qatorlar hisobga olinmasin. Resurs ham `*` bilan tugashi mumkin: `rasmlar/*`.
::: ans
```js
const match = (p, v) => (p.endsWith('*') ? v.startsWith(p.slice(0, -1)) : p === v)
function shrink(policy, used) {
  const covers = (p, u) => match(p.action, u.action) && match(p.resource, u.resource)
  const ok = used.filter(u => policy.some(p => covers(p, u)))
  const uniq = [...new Map(ok.map(u => [u.action + ' ' + u.resource, { action: u.action, resource: u.resource }])).values()]
  return {
    allow: uniq.sort((a, b) => a.action.localeCompare(b.action) || a.resource.localeCompare(b.resource)),
    removed: policy.filter(p => !used.some(u => covers(p, u))),
  }
}
```
Yiliga bir marta kerak bo‘ladigan amal (masalan, falokatdan tiklash) jurnalda ko‘rinmaydi. Shuning uchun natijani odam ko‘rib chiqadi, avtomat o‘zi o‘chirmaydi.
:::
::::

:::: ex oson | Qaysi tomonga yiqilsin?
Oltita xizmat ishlamay qoldi. Har birida eshik ochiq qolsinmi yoki yopilsinmi?
::: ans
Savol: “noto‘g‘ri **ruxsat berilsa**, zarar kattami yoki noto‘g‘ri **rad etilsa**mi?” Pul va ruxsat — yopiq. Yordamchi va o‘qish uchun narsalar — ochiq, lekin jurnalga yozilsin.
:::
::::

::: q
1. Xavf modelidagi to‘rt savol?
   = Nima quryapmiz, nima noto‘g‘ri ketishi mumkin, nima qilamiz, yaxshi qildikmi.
2. Diskni shifrlash SQL injeksiyadan saqlaydimi?
   = Yo‘q. Ishlab turgan baza ma’lumotni ochib beradi. Disk shifri o‘g‘irlangan disk uchun.
3. AES-GCM’da `iv` nega har safar yangi bo‘lishi shart?
   = Bitta kalit bilan takrorlansa, ikki xabar orasidagi bog‘liqlik ochiladi va o‘zgartirishni sezish ham buziladi.
4. 3-2-1-1-0 dagi oxirgi “1” va “0” nima?
   = Bittasini ma’lum muddat hech kim o‘chira olmaydi; tiklash sinab ko‘rilgan, xato nol.
5. Ruxsat xizmati javob bermasa nima qilasiz?
   = Yopiq yiqilaman: ruxsat yo‘q. Aks holda uni yiqitish hamma eshikni ochish degani.
6. Poligonda eng arzon to‘rt himoya qaysi edi va ular nimani qoplamadi?
   = Masalan: CDN, passkey, parametr, egalik. Yangi chiqqan zaiflik va ichkarida yurishni qoplamaydi: unga yangilash, kuzatuv va zaxira kerak. [Poligon](#lab-poligon)
:::

::: src
- [OWASP: Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [OWASP: Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- [MDN: SubtleCrypto.encrypt()](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt)
- [CISA: #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
- [OWASP: Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [NIST: Zero Trust Architecture (SP 800-207)](https://csrc.nist.gov/pubs/sp/800/207/final)
:::
