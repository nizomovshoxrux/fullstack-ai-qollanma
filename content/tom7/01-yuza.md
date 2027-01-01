---
num: 1
title: Hujum yuzasi: tashqaridan nima ko‘rinadi
short: Hujum yuzasi
en: Attack surface, asset inventory, exposure, headers
zone: coral
zonename: Boshlanish
roadmap: Istalgan paytda
time: 2–3 soat
lead: Himoya ro‘yxatdan boshlanadi. Internetga qaragan har bir manzil, port va sahifa — eshik. Ularning yarmini ko‘pincha egasining o‘zi ham bilmaydi: eski sinov sayti, unutilgan panel, ochiq qolgan baza. Yo‘q eshikni esa buzib bo‘lmaydi.
---

::: oddiy globus / Internet / hamma ko‘radi | laptop:evil / Skaner / eshiklarni sanaydi | javon / Serverlaringiz / nechta eshik bor?
Do‘kon egasi oldi eshikka qimmat qulf qo‘ydi. Orqada esa yuk tushiradigan eshik bor, uch yildan beri ochiq, uni unutgan. O‘g‘ri har kecha hamma eshikni bittadan tortib ko‘radi. Internetda buni dasturlar qiladi: bir soatda minglab manzilni tekshirib chiqadi.
- Internetdan ko‘rinadigan hamma manzilingizni topasiz
- Keraksiz eshiklarni yopasiz
- Yangi eshik ochilsa, darrov bilasiz
:::

## Hujum yuzasi nima

**Bu nima.** Begona odam tashqaridan **tegishi mumkin bo‘lgan** hamma narsa: domenlar, ochiq portlar, kirish sahifalari, API manzillari, ochiq papkalar, hatto xodimlarning pochta manzillari.

**Vazifasi.** Bu so‘z savolni to‘g‘ri qo‘yishga yordam beradi: “qanday himoyalansam?” emas, “**nima ochiq turibdi va u kerakmi?**”

**Misolda.** Onlayn do‘kon. Xaridorga bitta eshik kerak: sayt (443-port). Lekin server bazani ham (5432), boshqaruv panelini ham (8080), eski sinov nusxasini ham tashqariga ko‘rsatib turibdi.

**Bo‘lmasa.** Ro‘yxat tuzilmasa, unutilgan eshiklar yillab ochiq qoladi.

::: sim tashqi-yuza | Skaner nimani topadi? Keyin o‘sha serverda keraksizi yopilgan holatni ko‘ring.
:::

Yangi server internetga chiqqach, uni birinchi skaner **daqiqalar** ichida topadi. Bu sizga qiziqish emas: dasturlar hamma manzilni ketma-ket aylanadi.

## Ro‘yxat tuzish

Bir jadval oching. Har qator — bitta eshik:

| Nima | Manzil | Egasi | Kimga kerak | Oxirgi ko‘rik |
|---|---|---|---|---|
| Asosiy sayt | app.uz | Dilnoza | Hammaga | 2027-01 |
| Admin panel | admin.app.uz | Aziz | 3 xodimga → VPN | 2027-01 |
| Sinov sayti | test.app.uz | ? | Hech kimga → **o‘chirish** | — |
| Baza | 10.0.1.5:5432 | Aziz | Faqat API’ga | 2027-01 |

“Egasi” ustunida `?` turgan qatorlar — eng xavflisi: ularni hech kim yangilamaydi. Avval egasini toping, topilmasa — o‘chiring.

Unutilganlarni qayerdan topish mumkin:

- **DNS yozuvlari.** Domen ro‘yxatingizdagi har bir nom: u qayerga qarab turibdi?
- **Sertifikatlar ro‘yxati.** Har HTTPS sertifikat ochiq jurnalga yoziladi. [crt.sh](https://crt.sh) saytida **o‘z** domeningizni qidirsangiz, hamma ichki nomlar chiqadi. Hujumchi ham aynan shunday qiladi.
- **Bulut hisobi.** Serverlar, omborlar, funksiyalar ro‘yxati. To‘lov hisoboti ham yaxshi manba: pul ketyaptimi, demak ishlayapti.
- **Kod.** Eski muhit nomlari, `staging`, `demo`, `v1`.

### O‘z serveringizda nima ochiq

```bash [server ichida]
sudo ss -tlnp
```
::: izoh
`ss` :: server ichidagi tarmoq ulanishlarini ko‘rsatadi
`-tlnp` :: `t` — TCP, `l` — faqat kutib turganlar, `n` — raqamlar bilan, `p` — qaysi dastur
= Har qatorda “manzil:port” va dastur nomi chiqadi
:::

Javobdagi manzilga qarang, butun ma’no shu yerda:

| Manzil | Ma’nosi |
|---|---|
| `127.0.0.1:5432` | Faqat shu serverning o‘zi ulana oladi. Yaxshi |
| `10.0.1.5:5432` | Ichki tarmoqdagilar ulana oladi |
| `0.0.0.0:5432` yoki `[::]:5432` | **Hamma**, ya’ni firewall ruxsat bersa, butun internet |

Ichkaridan qarash yetmaydi: firewall nimani o‘tkazayotganini **tashqaridan** tekshiring. Buning uchun boshqa tarmoqdagi kompyuterdan o‘z manzilingizga ulanib ko‘ring. Begona manzilni skanerlash esa ruxsatsiz tekshiruv hisoblanadi.

::: tip Docker firewall’ni chetlab o‘tadi
`ports: "5432:5432"` deb yozsangiz, Docker portni `0.0.0.0` ga ochadi va `ufw` qoidasi **ishlamaydi**. `"127.0.0.1:5432:5432"` deb yozing yoki `ports` ni umuman olib tashlang: konteynerlar bir-birini ichki nom bilan topadi.
:::

## Yopish tartibi

Ro‘yxat tayyor, endi eshiklarni birma-bir yopamiz. Tartib muhim: avval hammasi yopiladi, keyin keragi ochiladi.

1. **Hammasini yoping, keyin keraklisini oching.** Teskarisi (“yomonini yopamiz”) ishlamaydi: yomonini bilmaysiz.
2. **Ichki narsalar ichkarida qolsin.** Baza, Redis, boshqaruv paneli, monitoring — VPN ortida yoki faqat `127.0.0.1` da.
3. **Kerak bo‘lmaganini o‘chiring.** Sinov sayti faqat ish kunlari kerakmi? Kechasi o‘chsin. Umuman kerak emasmi? O‘chiring.
4. **Har oy qaytaring.** Yangi eshiklar o‘zi ochilib qoladi: kimdir “bir kunga” ochadi va unutadi.

```nginx [admin.app.uz — faqat VPN’dan]
server {
    listen 443 ssl;
    server_name admin.app.uz;

    allow 10.8.0.0/24;
    deny  all;

    location / { proxy_pass http://127.0.0.1:8080; }
}
```
::: izoh
`allow 10.8.0.0/24;` :: VPN ichidagi manzillarga ruxsat
`deny  all;` :: qolgan hammaga — yo‘q. Tartib muhim: yuqoridan pastga o‘qiladi
`proxy_pass http://127.0.0.1:8080;` :: panelning o‘zi faqat shu serverga javob beradi
= Internetdan kirgan odam `403` ko‘radi. Undan ham yaxshisi — DNS’da bu nomni umuman tashqariga bermaslik
:::

## Ko‘rinmas, lekin gapiradigan narsalar

Eshik yopiq bo‘lsa ham, devordagi yozuv ko‘p narsani aytib qo‘yadi:

- **`/.git/` papkasi** saytda ochiq qolsa, butun kod tarixi yuklab olinadi, ichidagi eski kalitlari bilan.
- **`.env`, `backup.zip`, `dump.sql`** sayt papkasida. Skanerlar aynan shu nomlarni sinaydi.
- **Batafsil xato sahifasi**: fayl yo‘li, baza nomi, versiya. Foydalanuvchiga “Xatolik. Raqami: 7F3A” yetadi, qolgani jurnalga yoziladi.
- **`robots.txt`** himoya emas. `Disallow: /maxfiy-admin` yozuvi — “mana bu yerga qarang” degani.
- **Versiya sarlavhalari**: `Server: nginx/1.18.0`. Eski versiyani yashirish uni tuzatmaydi, lekin keraksiz ishorani kamaytiradi.

## Xavfsizlik sarlavhalari

**Bu nima.** Server javobiga qo‘shiladigan qisqa ko‘rsatmalar. Ular brauzerga “bu saytda mana bunday qil” deydi va bir necha hujumni brauzerning o‘zida to‘xtatadi.

| Sarlavha | Nima deydi | Nimadan saqlaydi |
|---|---|---|
| `Strict-Transport-Security` | Bu saytga doim HTTPS bilan kir | Yo‘lda o‘qish |
| `Content-Security-Policy` | Skriptni faqat shu manzillardan ol | XSS |
| `X-Content-Type-Options: nosniff` | Fayl turini o‘zing taxmin qilma | Rasm niqobidagi skript |
| `Referrer-Policy` | Boshqa saytga to‘liq manzilni aytma | Havoladagi maxfiy ma’lumot |
| `frame-ancestors` (CSP ichida) | Meni boshqa sayt ichida ochma | Ustiga yashirin tugma qo‘yish |

Kichkina, lekin foydali boshlanish:

```nginx [har bir server blokida]
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy-Report-Only "default-src 'self'; frame-ancestors 'none'; report-uri /csp" always;
```
::: izoh
`max-age=31536000; includeSubDomains` :: bir yil davomida hamma ichki domenlarda ham faqat HTTPS. Ichki domenlaringiz HTTPS’ga tayyorligini oldin tekshiring
`always` :: xato sahifalarida ham qo‘shilsin
`Content-Security-Policy-Report-Only` :: hozircha hech narsani to‘xtatmaydi, faqat nima to‘xtagan bo‘lishini xabar qiladi. Bir hafta kuzatib, keyin haqiqiysiga o‘tasiz
:::

CSP’ni to‘liq qurish — [1-tom, 9-bob](#bob-9).

## Xavfni qanday tartiblaymiz

Hammasini birdan tuzatib bo‘lmaydi. Har muammoga ikki savol bering:

- **Ehtimoli:** buni topish va ishlatish osonmi? Internetdan ko‘rinadimi, tayyor dastur bormi?
- **Zarari:** bo‘lsa, nima yo‘qoladi?

Ikkalasi yuqori — bugun. Biri yuqori — shu hafta. Ikkalasi past — ro‘yxatga. Masalan, internetga ochiq va paroli zaif baza — ehtimoli ham, zarari ham katta. Ichki tarmoqdagi eski printer — keyinroq.

Zaifliklar uchun tayyor ishora bor: **KEV** ro‘yxati (CISA yuritadi). Unda hozir haqiqiy hujumlarda ishlatilayotgan xatolar turadi. Sizda o‘shandan bo‘lsa va u internetga qaragan bo‘lsa, kutmang. 2026-yil iyunidan AQSH idoralariga bunday eng xavfli xatolarni **uch kunda** yopish majburiy qilingan.

## Tipik xatolar

- **“Bu manzilni hech kim bilmaydi”.** Biladi: sertifikatlar jurnali ochiq, skaner esa hamma raqamni sinaydi.
- **Sinov muhitida haqiqiy ma’lumot.** Sinov sayti yomon himoyalanadi, demak unda haqiqiy mijozlar bo‘lmasin.
- **Firewall bor, lekin bulutdagi qoida ochiq** (yoki aksincha). Ikkalasini ham tekshiring, natijani tashqaridan ko‘ring.
- **Ro‘yxat bir marta tuzilib, unutilgan.** Kalendarga har oyning birinchi dushanbasini yozing.

## Mashqlar

:::: ex o‘rta | Ochiq eshiklarni topish
`exposed(listeners, allowed)` yozing. `listeners` — `ss` natijasidan olingan ro‘yxat: `{ addr, port, proc }`. `allowed` — tashqariga ochiq bo‘lishi mumkin portlar (masalan `[80, 443]`).

- Manzili `0.0.0.0`, `::` yoki `*` bo‘lsa — port tashqariga qaragan;
- `127.0.0.1`, `::1` va ichki manzillar (`10.`, `192.168.`, `172.16.`–`172.31.`) — ichki;
- natija: tashqariga qaragan va `allowed` da **yo‘q** qatorlar, port bo‘yicha o‘sish tartibida, har biri `'5432 postgres'` ko‘rinishida;
- bitta port IPv4 va IPv6 da ikki marta chiqishi mumkin — natijada bir marta bo‘lsin.
::: ans
```js
const INNER = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$)/
function exposed(listeners, allowed) {
  const open = listeners.filter(l => !INNER.test(l.addr) && !allowed.includes(l.port))
  const uniq = new Map(open.map(l => [l.port, l]))
  return [...uniq.values()].sort((a, b) => a.port - b.port).map(l => `${l.port} ${l.proc}`)
}
```
Qoida teskari yozilgan: “tashqi” ro‘yxati emas, **ichki** ro‘yxati. Notanish manzil (masalan, serverning haqiqiy tashqi IP’si) o‘z-o‘zidan “tashqi” hisoblanadi: shubha bo‘lsa, ogohlantirgan ma’qul.
:::
::::

:::: ex o‘rta | Unutilgan saytlar
`forgotten(certNames, inventory)` yozing. `certNames` — sertifikatlar jurnalidan olingan nomlar: katta-kichik harf aralash, takrorlangan, ba’zilari `*.app.uz` ko‘rinishida. `inventory` — ro‘yxatingizdagi nomlar.

Natija: ro‘yxatda **yo‘q** nomlar, kichik harfda, takrorsiz, alifbo tartibida. `*.` bilan boshlanganlarini tashlab yuboring (bu aniq sayt emas). Nomida `test`, `dev`, `staging`, `old` yoki `demo` bo‘lagi bo‘lganlar ro‘yxat **boshida** tursin: eng xavflisi shular.
::: ans
```js
const RISKY = /(^|[.-])(test|dev|staging|old|demo)\d*([.-]|$)/
function forgotten(certNames, inventory) {
  const known = new Set(inventory.map(n => n.toLowerCase()))
  const extra = [...new Set(certNames.map(n => n.trim().toLowerCase()))].filter(n => n && !n.startsWith('*.') && !known.has(n))
  return extra.sort((a, b) => RISKY.test(b) - RISKY.test(a) || a.localeCompare(b))
}
```
`RISKY` so‘zning **butun bo‘lagini** qidiradi: `latest.app.uz` ichida “test” bor, lekin u sinov sayti emas.
:::
::::

:::: ex o‘rta | Sarlavhalar
Saytning nginx sozlamasiga to‘rt himoyani qo‘shing: HSTS (kamida bir yil, ichki domenlar bilan), `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` va versiyani yashirish (`server_tokens off`). `/.git` va `.env` kabi nuqta bilan boshlanadigan hamma manzil `404` qaytarsin. Sarlavhalar xato sahifalarida ham chiqsin.
::: ans
```nginx
server {
    listen 443 ssl;
    server_name app.uz;
    root /var/www/app;
    server_tokens off;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location ~ /\. { return 404; }
    location / { try_files $uri $uri/ /index.html; }
}
```
`return 404` — `403` emas: `403` “bunday fayl bor, lekin bermayman” degani. Let’s Encrypt uchun `/.well-known/` kerak bo‘lsa, unga alohida `location ^~ /.well-known/` yoziladi, u nuqtali qoidadan ustun turadi.
:::
::::

::: q
1. Hujum yuzasi nima? O‘z loyihangizdan uchta misol ayting.
   = Begona tashqaridan tegishi mumkin bo‘lgan hamma narsa: sayt, API, kirish sahifasi, ochiq port, pochta. [Simulyatsiya](#lab-tashqi-yuza)
2. `ss -tlnp` da `0.0.0.0:6379` ko‘rindi. Bu nima degani?
   = Redis hamma tarmoqlarga javob beryapti. Firewall o‘tkazsa, butun internet ulana oladi. `127.0.0.1` ga bog‘lash yoki portni yopish kerak.
3. Nega `robots.txt` ga maxfiy manzilni yozish yomon?
   = U faqat qidiruv robotlariga iltimos. Hujumchi esa aynan shu fayldan “qiziq” manzillarni oladi.
4. Sertifikatlar jurnali hujumchiga nima beradi va siz undan qanday foydalanasiz?
   = Domeningizning hamma nomlari, jumladan ichki va sinov saytlari. Siz ham oyda bir qarab, ro‘yxatingizda yo‘q nomlarni topasiz.
5. Muammolar ko‘p, vaqt kam. Nimadan boshlaysiz?
   = Internetdan ko‘rinadigan va tayyor usuli bor (KEV ro‘yxatidagi) xatolardan. Ehtimoli va zarari ikkalasi ham katta bo‘lgani birinchi.
6. Docker’da `ports: "5432:5432"` nega xavfli?
   = Portni hamma manzilga ochadi va `ufw` qoidasini chetlab o‘tadi. `127.0.0.1:` qo‘shiladi yoki `ports` olib tashlanadi.
:::

::: src
- [OWASP: Attack Surface Analysis](https://cheatsheetseries.owasp.org/cheatsheets/Attack_Surface_Analysis_Cheat_Sheet.html)
- [crt.sh — sertifikatlar jurnalidan qidirish](https://crt.sh)
- [CISA: Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [Automox: BOD 26-04 va uch kunlik muddat](https://www.automox.com/blog/cisa-bod-26-04-three-day-clock)
- [MDN: HTTP security headers](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides)
- [Docker: Packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
:::
