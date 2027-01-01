---
num: 11
title: Aniqlash va javob: hujum bo‘ldi, endi nima qilamiz
short: Aniqlash va javob
en: Detection, incident response, forensics, ransomware recovery, post-mortem
zone: teal
zonename: Himoya
roadmap: Istalgan paytda
time: 3–4 soat
lead: Hamma himoya bir kun ishlamay qolishi mumkin. Shu kuni ikki narsa hal qiladi: uni qancha tez sezasiz va birinchi soatda nima qilasiz. Ikkalasi ham tinch kunda tayyorlanadi.
---

::: oddiy server / Signal / g‘alati kirish | telefon / Siz / darhol bilasiz | qulf / Uzish / tarqalmaydi | javon / Tiklash / zaxiradan
Yong‘inda hech kim yo‘riqnoma yozib o‘tirmaydi: o‘t o‘chirgich devorda, chiqish yo‘li chizilgan, 101 yodda. Hammasi tinch kunda tayyorlangan. Hujumda ham birinchi soat hal qiladi. Kim nima qilishi oldindan yozilmagan bo‘lsa, o‘sha soat bahs bilan o‘tadi.
- Hujumni o‘zingiz birinchi sezadigan qilasiz
- Birinchi 60 daqiqa rejasini yozasiz
- Zaxiradan tiklashni oldindan sinab qo‘yasiz
:::

## Nega tayyorgarlik kerak

Hujumchi tizim ichida odatda **ikki hafta** sezilmay yuradi (Mandiant, 2026: yarmida 14 kundan ko‘p). Ba’zan esa teskarisi: kirgan odam yo‘lni boshqa guruhga 22 soniyada topshirgan. Ikkala holda ham “ko‘rib qolamiz” degan umid ishlamaydi.

Shuning uchun uch narsa oldindan tayyor turadi: **signal** (kim va qayerdan bildiradi), **tartib** (birinchi soatda kim nima qiladi) va **zaxira** (tiklab ko‘rilgan nusxa). Yiliga kamida bir marta uchalasini mashq qilib ko‘ring.

## Nimani kuzatish kerak

Hamma narsani yozish — hech narsani ko‘rmaslik bilan teng. Oltita signaldan boshlang:

| Signal | Nega shubhali | Misol |
|---|---|---|
| Admin yangi joydan kirdi | Hisob o‘g‘irlangan bo‘lishi mumkin | Odatda Toshkent, bugun boshqa davlat |
| Xatolar sakradi | Parol terish yoki skaner | 401 soni 20 barobar |
| Katta chiqish | Ma’lumot ketyapti | Kechasi 03:00 da 40 GB |
| Ruxsat o‘zgardi | O‘ziga yo‘l ochyapti | Yangi admin, yangi kalit |
| Jurnal to‘xtadi | Izni yo‘qotyapti | Server tirik, yozuv yo‘q |
| Tuzoqqa tegildi | Albatta begona | [Tuzoq simulyatsiyasi](#lab-tuzoq) |

Ikki qoida:

- **Jurnal boshqa joyda.** Serverga kirgan odam uni o‘chira olmasin.
- **Signal kam va aniq.** Kuniga 200 ta xabar kelsa, 201-chisi haqiqiy bo‘lganda hech kim o‘qimaydi. Har signalning yonida “nima qilaman?” yozilgan bo‘lsin.

Jurnal, metrika va kuzatuv asboblari — [3-tom, 12-bob](#t3-bob-12).

## Birinchi 60 daqiqa

::: sim hodisa-60 | Ikkala variantda ham Aziz yaxshi niyat bilan ishladi. Farqi faqat tartibda.
:::

Devorga osib qo‘yiladigan tartib:

1. **Tekshir (0–5 daqiqa).** Bu rostdan hujummi yoki kimdir yangi versiya chiqardimi? Ikkita mustaqil belgi bo‘lsa — hujum deb hisoblang. Sardorni uyg‘oting, vaqt bilan yozib borishni boshlang.
2. **Ajrat (5–15).** Serverni tarmoqdan uzing, **o‘chirmang**: xotiradagi izlar yo‘qoladi. Foydalanuvchi hisobi bo‘lsa — sessiyalarini yoping.
3. **Saqla (15–25).** Disk nusxasi, jurnallar, ishlab turgan dasturlar ro‘yxati. Xeshini yozib qo‘ying.
4. **Almashtir (25–45).** Shu server ko‘rgan **hamma** kalitlar. “Qaysi biri o‘g‘irlanganini aniqlab, keyin” — juda sekin.
5. **Ayt (45–60).** Rahbarga, kerak bo‘lsa mijozlarga va vakolatli organga.

Kim nima qiladi? Uch kishi yetadi: **sardor** (qaror va aloqa, klaviaturaga tegmaydi), **texnik** (bajaradi), **kotib** (vaqt bilan yozadi). Ikki kishi bo‘lsangiz, kotib vazifasi sardorda.

::: tip Aloqa kanali ham buzilgan bo‘lishi mumkin
Hujumchi pochtangizni o‘qiyotgan bo‘lsa, “bizni buzishdi” degan xatni ham o‘qiydi. Oldindan zaxira kanal kelishing: telefon va alohida guruh.
:::

## Tergov: izlardan javob topish

Uch savolga javob kerak: **qanday kirdi, nima qildi, nima oldi?** Hammasi jurnalda.

::: sim terminal-tergov | To‘qqizta buyruq. Oxirida sizda xronologiya va almashtiriladigan kalitlar ro‘yxati bo‘ladi.
:::

Foydali tartib: avval **nusxa** va xesh, keyin faqat nusxa bilan ishlash. Har topilmaga vaqtini yozing. Soat mintaqasini tekshiring: bitta server UTC’da, boshqasi Toshkent vaqtida yozsa, xronologiya aralashib ketadi.

## Fayllar shifrlangan bo‘lsa

::: sim ransomware | Hujumchi birinchi bo‘lib nimani yo‘q qildi? Ikkinchi zaxirani-chi?
:::

To‘lash masalasi: 2026-yilgi hisobotlarda qurbonlarning atigi uchdan biri to‘lagan. To‘lov ma’lumot qaytishiga kafolat bermaydi, sizni “to‘laydiganlar” ro‘yxatiga qo‘shadi va ayrim davlatlarda qonunga zid bo‘lishi mumkin. Qaror rahbariyat va yurist bilan qabul qilinadi.

Tiklash tartibi muhim:

1. Kirish yo‘lini **yoping**. Aks holda tiklangan tizim ham bir kunda shifrlanadi.
2. Yangi server oching, buzilganini tuzatmang.
3. Hamma kalitni almashtiring.
4. Hujumdan **oldingi** nusxadan tiklang. Hujumchi ikki hafta oldin kirgan bo‘lsa, kechagi nusxada uning “orqa eshigi” ham bor.
5. Avval asosiy xizmat, keyin qolgani.

## Kimga aytish kerak

Hujumni yashirish uni yomonlashtiradi: odamlar parolini almashtirolmay qoladi, jarima ham kattaroq bo‘ladi. Kimga va nima deyish oldindan yozib qo‘yiladi.

- **Mijozlarga.** Qisqa va rost: nima bo‘ldi, qaysi ma’lumot, nima qilyapmiz, **sizdan nima kerak** (parolni almashtiring, qo‘ng‘iroqlarga ishonmang). “Hammasi nazoratda” demang, taxmin qilmang.
- **Davlatga.** “Kiberxavfsizlik to‘g‘risida”gi qonunning 16-moddasi bunday hodisalar haqida vakolatli organga xabar berish va raqamli izlarni saqlashni talab qiladi. Kiberxavfsizlik markazining hodisalar raqami: **+998 (55) 502-10-10**, sayti — [csec.uz](https://csec.uz/en/contacts). Pul o‘g‘irlangan bo‘lsa — **102** va bank.
- **Hamkorlarga.** Ularning kaliti sizda bo‘lgan bo‘lsa, darhol.

Oldindan qoralama yozib qo‘ying. Kechasi soat uchda yaxshi matn chiqmaydi.

```text [xabar namunasi]
2-yanvar kuni soat 02:33 da begona shaxs serverlarimizdan biriga kirdi.
U mijozlarning ismi, telefoni va buyurtmalar ro‘yxatini ko‘chirib olgan.
Parollar va karta raqamlari olinmagan: ular bizda ochiq holda saqlanmaydi.
Server ajratildi, hamma kalitlar almashtirildi, tegishli organga xabar berildi.
Sizdan: bizning nomimizdan qo‘ng‘iroq qilib kod so‘rashsa, aytmang.
Savollar: xavfsizlik@app.uz. Keyingi yangilik: ertaga 12:00.
```

## Aybsiz tahlil

Bir hafta ichida hamma yig‘iladi. Savol “kim aybdor?” emas, “**qaysi himoya yo‘q edi?**” Odamlar jazodan qo‘rqsa, keyingi safar yashiradi va siz buni yangiliklardan bilib olasiz.

Natija bir sahifa: xronologiya, nima yaxshi ishladi, nima yetishmadi, **3–5 ta aniq ish** (egasi va sanasi bilan). Har hodisa kamida bitta yangi test yoki qoida bilan tugasin.

## Mashq qiling

Yiliga ikki marta bir soatlik o‘yin: boshlovchi “jurnalda g‘alati kirish ko‘rindi” deydi, jamoa nima qilishini gapirib beradi. Birinchi o‘yindayoq bilinadi: kimning telefoni yo‘q, kalitni kim almashtira oladi, zaxira paroli qayerda.

## Tipik xatolar

- **Serverni qayta yoqish.** Xotiradagi dalil yo‘qoladi.
- **Shubhali faylni o‘chirib, “tuzatdim” deyish.** Kirish yo‘li va kalitlar o‘z joyida qoladi.
- **Jim turish.** Mijoz buni boshqa joydan bilsa, ishonch ikki marta yo‘qoladi.
- **Hujumchi bilan jamoaviy chatda gaplashish** yoki unga “seni topdik” deb bildirib qo‘yish.
- **Bitta odamga bog‘liqlik.** Navbatchi uxlab qolsa, ikkinchisi kim?

## Mashqlar

:::: ex qiyin | Muhim signalni topish
Kirish jurnali: `{ user, ip, country, ok, at }` (`at` — daqiqada). `alerts(rows)` yozing. Har signal: `{ type, user, at }`, vaqt tartibida:

- `'buzildi'` — bitta foydalanuvchiga oxirgi 10 daqiqada kamida 5 ta muvaffaqiyatsiz urinishdan keyin **muvaffaqiyatli** kirish (signal vaqti — kirish vaqti);
- `'yangi-davlat'` — muvaffaqiyatli kirish, shu foydalanuvchi oldin boshqa davlat(lar)dan kirgan va bu davlat birinchi marta. Birinchi kirishi signal emas;
- `'sayohat'` — ikki muvaffaqiyatli kirish orasi 60 daqiqadan kam, davlatlar boshqa (oldingi muvaffaqiyatli kirish bilan solishtiriladi). Bu holda `'yangi-davlat'` chiqarilmaydi.

Bitta kirishda `'buzildi'` boshqalari bilan birga chiqishi mumkin (u birinchi).
::: ans
```js
function alerts(rows) {
  const out = [], U = new Map()
  for (const r of [...rows].sort((a, b) => a.at - b.at)) {
    const u = U.get(r.user) ?? { fails: [], seen: new Set(), last: null }
    U.set(r.user, u)
    if (!r.ok) { u.fails.push(r.at); continue }
    if (u.fails.filter(t => r.at - t <= 10).length >= 5) out.push({ type: 'buzildi', user: r.user, at: r.at })
    if (u.last && u.last.country !== r.country && r.at - u.last.at < 60) out.push({ type: 'sayohat', user: r.user, at: r.at })
    else if (u.seen.size && !u.seen.has(r.country)) out.push({ type: 'yangi-davlat', user: r.user, at: r.at })
    u.fails = []; u.seen.add(r.country); u.last = r
  }
  return out
}
```
“Ko‘p xato” o‘zi signal emas: odam parolini unutadi. “Ko‘p xato, **keyin kirdi**” — mana bu signal. Ikki oddiy hodisani bog‘lash — aniqlashning asosiy usuli.
:::
::::

:::: ex o‘rta | Nima yo‘qoldi, qancha to‘xtadik?
`outcome({ backups, attackAt, entryAt, restoreHours })` yozing. `backups = [{ at, ok, locked }]`: vaqt (soatda), butunligi tekshirilganmi, o‘chirib bo‘lmaydimi. Hujumchi `entryAt` da kirgan, `attackAt` da shifrlagan va **qulflanmagan** nusxalarni o‘chirgan.

- Foydalanish mumkin nusxa: `ok`, `locked` va `at` **entryAt dan oldin**;
- eng yangisi tanlanadi: `{ from, lostHours: attackAt - from, downHours: restoreHours }`;
- bunday nusxa yo‘q, lekin `entryAt` bilan `attackAt` orasida `ok` va `locked` nusxa bo‘lsa: eng yangisi olinadi va `{ …, risky: true }` qo‘shiladi, `downHours` ikki barobar (tozalash kerak);
- hech biri bo‘lmasa — `null`.
::: ans
```js
function outcome({ backups, attackAt, entryAt, restoreHours }) {
  const good = backups.filter(b => b.ok && b.locked && b.at <= attackAt).sort((a, b) => b.at - a.at)
  const clean = good.find(b => b.at < entryAt)
  if (clean) return { from: clean.at, lostHours: attackAt - clean.at, downHours: restoreHours }
  if (good.length) return { from: good[0].at, lostHours: attackAt - good[0].at, downHours: restoreHours * 2, risky: true }
  return null
}
```
Shuning uchun nusxalar **30 kun va undan ko‘p** saqlanadi: hujumchi ikki hafta ichkarida yurgan bo‘lsa, oxirgi 14 ta nusxaning hammasida u bor.
:::
::::

:::: ex o‘rta | Birinchi soat tartibi
Kechasi 02:14. Tuzoqqa tegildi. Harakatlarni to‘g‘ri tartibga qo‘ying va ikkita xavfli harakatni ajrating.
::: ans
Tekshir → ajrat → saqla → almashtir → ayt → tahlil. Xavflisi: serverni qayta yoqish (xotiradagi iz yo‘qoladi) va shubhali faylni o‘chirish (dalil yo‘qoladi, kirish yo‘li qoladi).
:::
::::

:::: ex oson | Mijozga nima yozamiz?
To‘rtta xabar variantidan eng to‘g‘risini va har bir xatoni toping.
::: ans
Yaxshi xabar: fakt, nima olingan va nima **olinmagan**, qilingan ish, mijozdan kutilgan aniq harakat, keyingi xabar vaqti. Yomoni: aybni boshqaga ag‘darish, “kichik texnik nosozlik” deyish, asossiz kafolat.
:::
::::

::: q
1. Nega serverni o‘chirmasdan, ajratamiz?
   = Xotiradagi izlar (ishlab turgan dastur, ulanish) o‘chirilganda yo‘qoladi. Ajratilsa, hujumchi boshqara olmaydi, dalil esa qoladi. [Simulyatsiya](#lab-hodisa-60)
2. “Qaysi kalit o‘g‘irlanganini aniqlab, keyin almashtiramiz”. Nimasi xato?
   = Aniqlash soatlab cho‘ziladi, kalit daqiqada ishlatiladi. Shu server ko‘rgan hammasi almashtiriladi.
3. Jurnal nega boshqa joyda saqlanadi?
   = Serverga kirgan odam birinchi bo‘lib izlarini o‘chiradi.
4. Kechagi zaxiradan tiklash qachon xavfli?
   = Hujumchi undan oldin kirgan bo‘lsa: nusxada uning orqa eshigi ham bor. Kirishdan oldingi nusxa olinadi. [Simulyatsiya](#lab-ransomware)
5. Hodisa haqida kimga xabar beriladi?
   = Rahbar, mijozlar, hamkorlar va qonun bo‘yicha vakolatli organ. Pul ketgan bo‘lsa — 102 va bank.
6. Aybsiz tahlil nega aybdorni qidirmaydi?
   = Jazodan qo‘rqqan odam yashiradi. Maqsad — qaysi himoya yo‘qligini topish va qo‘shish.
:::

::: src
- [Help Net Security: M-Trends 2026](https://www.helpnetsecurity.com/2026/03/24/mandiant-m-trends-2026/)
- [NIST SP 800-61r3: Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [CISA: #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
- [Lex.uz: “Kiberxavfsizlik to‘g‘risida”gi qonun](https://lex.uz/uz/docs/-5960604)
- [Kiberxavfsizlik markazi: aloqa](https://csec.uz/en/contacts)
- [Google SRE: Postmortem culture](https://sre.google/sre-book/postmortem-culture/)
:::
