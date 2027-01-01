---
num: 3
title: Tarmoq: IP, DNS, TCP, TLS va HTTP versiyalari
short: Tarmoq
en: Networking — addresses, connections, encryption, diagnostics
zone: teal
zonename: Kompyuter ichida
roadmap: System Design: tarmoq asoslari
time: 5–6 soat
versions: IPv4/IPv6 · TLS 1.3 · HTTP/1.1, 2, 3 (RFC 9110–9114)
lead: Brauzer va server, dastur va baza bir-biri bilan tarmoq orqali gaplashadi. “Kompyuterimda ishlayapti, serverda yo‘q”, “baza ulanmayapti”, “sertifikat xatosi” kabi muammolarning sababi ko‘pincha shu yerda. Bobda ma’lumot serverga qanday yetib borishini va xato matniga qarab sababni topishni o‘rganasiz.
---

::: oddiy telefon / Siz / xat yozasiz | router / Router / yo‘l ko‘rsatadi | globus / DNS / manzilni topadi | server / Server / javob beradi
Xat yuborish uchun manzil (IP), ichida kimga ekanligi (port) va ishonchli konvert (TLS) kerak. Pochta xatni bir necha bo‘limdan o‘tkazadi, yo‘qolsa qayta yuboradi (TCP). Internetda ham shunday, faqat hammasi soniyaning o‘ndan birida bo‘ladi.
- “Ulanmayapti” xatosining sababini topasiz
- IP, port, DNS va sertifikat nima uchun kerakligini aytasiz
- Kompyuterda ishlab, serverda ishlamagan narsani tuzatasiz
:::

## Qatlamlar

**Nima bu.** Tarmoqdagi ish to‘rt qatlamga bo‘lingan. Har qatlam bitta savolga javob beradi va boshqasining ishiga aralashmaydi:

| Qatlam | Qaysi savolga javob beradi | Nima ishlaydi |
|---|---|---|
| Ilova | Nima deymiz? | HTTP, DNS |
| Transport | Qaysi dasturga, hammasi yetib keldimi? | TCP, UDP, port raqami |
| Internet | Qaysi kompyuterga? | IP manzil, routerlar |
| Kanal | Eng yaqin qurilmaga qanday yetkazamiz? | Wi-Fi, kabel |

**Nega kerak.** Xato chiqqanda qaysi qatlamda ekanini bilsangiz, qayerga qarashni ham bilasiz.

::: sim tarmoq-qatlam | “Yuborish” — konvert ichida konvert, “Tashxis” — muammoni pastdan yuqoriga qidirish.
:::

**Xatoni qidirish tartibi — pastdan yuqoriga:** tarmoq bormi → nom manzilga aylanyaptimi → port ochiqmi → shifrlash o‘tyaptimi → dastur nima deb javob beryapti. Har qadam bitta qatlamning joyida ekanini isbotlaydi.

## IP manzil, port va NAT

**Nima bu.** **IP manzil** — tarmoqdagi kompyuterning manzili, uy manzili kabi. **Port** — shu kompyuterdagi qaysi dastur ekanini bildiradigan raqam, kvartira raqami kabi. Ikkalasi birga yoziladi: `203.0.113.10:443`.

- **IPv4** — `192.168.1.23` ko‘rinishidagi manzil. Hammasi bo‘lib 4,3 milliard ta, bu allaqachon yetmaydi.
- **IPv6** — `2001:db8::1` ko‘rinishidagi yangi manzil. Soni amalda cheksiz. Hozir internet trafigining qariyb yarmi shu manzillarda.
- **Port** — 0 dan 65535 gacha son. Ko‘p dasturning odatiy porti bor: 22 — SSH, 80 — HTTP, 443 — HTTPS, 5432 — PostgreSQL, 6379 — Redis, 3000 va 5173 — ishlab chiqish serverlari. 1024 dan kichik portni ochish uchun odatda root ruxsati kerak.

**Bitta portga ko‘p odam qanday ulanadi.** Server har ulanishni to‘rtta raqam bilan ajratadi: mijozning IP manzili va porti, serverning IP manzili va porti. Mijozlar har xil bo‘lgani uchun bitta 443-portda o‘n minglab ulanish bo‘lishi mumkin.

### CIDR: manzillar guruhini yozish

**Nima bu.** Bitta manzilni emas, manzillar guruhini qisqa yozish usuli: `10.0.0.0/16`. `/16` — “boshidagi 16 bit o‘zgarmaydi, qolgani istalgancha”. Ya’ni `10.0.` bilan boshlanadigan hamma manzil. Slashdan keyingi son **prefiks** deyiladi: u qancha katta bo‘lsa, guruh shuncha kichik.

**Qayerda kerak.** Bulutda tarmoq ochishda, firewall’da “kimga ruxsat” deb yozishda, Docker tarmoqlarida.

::: sim cidr | Prefiksni suring: chegara qayerdan o‘tadi va ikki manzil bitta tarmoqdami?
:::

| Yozuv | Nechta manzil | Qayerda uchraydi |
|---|---|---|
| `/32` | 1 | Firewall’da bitta aniq kompyuterga ruxsat berish |
| `/24` | 256 | Uy tarmog‘i: `192.168.1.0` dan `192.168.1.255` gacha |
| `/16` | 65 536 | Bulutdagi butun tarmoq (VPC), Docker |
| `0.0.0.0/0` | hammasi | “Butun internet”. Firewall’da faqat 80 va 443 uchun yoziladi |

**Ichki manzillar.** `10.…`, `172.16.…`–`172.31.…` va `192.168.…` bilan boshlanadigan manzillar faqat ichki tarmoqda ishlaydi, internetda ularga yo‘l yo‘q. Uydagi har qurilma shunday manzil oladi. Internetga esa hammasi routerning bitta ochiq manzili bilan chiqadi — buni **NAT** (manzillarni almashtirish) qiladi.

::: sim nat | Ichkaridan chiqqan so‘rov va tashqaridan kelgan webhook: birida yozuv bor, birida yo‘q.
:::

### 127.0.0.1 va 0.0.0.0

Ko‘p vaqt oladigan xato shu ikki manzil bilan bog‘liq:

- `127.0.0.1` (uning nomi — `localhost`) — **shu kompyuterning o‘zi**. Server shu manzilda kutsa, unga faqat o‘sha kompyuterdan ulanish mumkin.
- `0.0.0.0` — server uchun “hamma tarmoqdan kelgan ulanishni qabul qil” degan ko‘rsatma.

::: sim bind-manzil | Bitta sozlama: ikkala holatda ham log toza, lekin sayt faqat bittasida ochiladi.
:::

**Konteynerda `localhost` boshqa narsani bildiradi.** Har konteyner alohida kompyuterdek ishlaydi: uning ichida `localhost` — o‘sha konteynerning o‘zi. Shuning uchun Docker Compose’da API bazaga `localhost:5432` emas, `db:5432` deb ulanadi: `db` — baza konteynerining nomi.

## DNS

**Nima bu.** DNS — nomni IP manzilga aylantirib beradigan xizmat, internetning telefon daftari. Odam `app.uz` ni eslab qoladi, kompyuterga esa `203.0.113.10` kerak.

**Yozuv nima.** Domen egasi DNS’ga ma’lumot yozib qo‘yadi: “sayt shu manzilda”, “pochta shu serverda”. Har ma’lumot turining nomi bor. Qidiruv qanday ketishini [DNS simulyatsiyasida](#lab-dns) ko‘ring. Kundalik ishda uchraydigan yozuvlar:

| Tur | Vazifasi | Misol |
|---|---|---|
| `A` / `AAAA` | Domenning IPv4 / IPv6 manzili | `app.uz. A 203.0.113.10` |
| `CNAME` | “Bu nom — boshqa nomning taxallusi” | `www.app.uz. CNAME app.uz.` |
| `MX` | Shu domenga kelgan xatlar qaysi serverga borsin | `app.uz. MX 10 mail.app.uz.` |
| `TXT` | Erkin matn: domen sizniki ekanini isbotlash, kim sizning nomingizdan xat yubora olishi (SPF, DKIM) | `"v=spf1 include:_spf.google.com -all"` |
| `NS` | Bu domenning yozuvlari qaysi serverda turadi | `app.uz. NS ns1.dns-provider.net.` |
| `CAA` | Qaysi tashkilot shu domenga sertifikat bera oladi | `app.uz. CAA 0 issue "letsencrypt.org"` |

::: api dig <nom> [tur] +short · /etc/hosts ¦ DNS’ni tekshirish
**Nima bu.** `dig` — DNS’dan yozuvni so‘raydigan buyruq. “Domenim to‘g‘ri sozlanganmi?” degan savolga shu javob beradi.

```bash
dig app.uz +short                # 203.0.113.10
dig app.uz MX +short
dig @1.1.1.1 app.uz +short       # aniq resolver’dan so‘rash (keshni chetlab o‘tish)
dig +trace app.uz                # ildizdan boshlab butun yo‘l
echo "127.0.0.1 app.local" | sudo tee -a /etc/hosts   # mahalliy nom, DNS’dan oldin qaraladi
```

::: izoh
`dig app.uz +short` :: `app.uz` ning IP manzilini so‘raydi. `+short` — faqat javobning o‘zi, ortiqcha ma’lumotsiz.
`dig app.uz MX +short` :: Pochta serverini so‘raydi.
`dig @1.1.1.1 app.uz +short` :: `@` dan keyin — kimdan so‘rash. Shu yo‘l bilan kompyuteringizda saqlangan eski javobni chetlab o‘tasiz.
`dig +trace app.uz` :: Javob qaysi serverlardan o‘tib kelganini boshidan ko‘rsatadi.
`/etc/hosts` :: Shu kompyuterdagi shaxsiy ro‘yxat. U DNS’dan oldin qaraladi: `app.local` deb yozsangiz, o‘z kompyuteringiz ochiladi.
:::

**Ko‘p uchraydigan holat.** Yozuvni o‘zgartirdingiz, lekin hali ham eski server ochilyapti. Sababi — **TTL**: javobni necha soniya saqlab turish mumkinligi. Shu vaqt tugamaguncha kompyuterlar eski javobni ishlatadi. Serverni ko‘chirishdan bir kun oldin TTL’ni 60 soniyaga tushirib qo‘ying.
:::

## TCP va UDP

**Nima bu.** Ma’lumotni bir dasturdan ikkinchisiga yetkazishning ikki usuli. **TCP** — kafolatli: avval ulanish ochadi, bo‘laklarni raqamlaydi, yo‘qolganini qayta yuboradi. **UDP** — kafolatsiz: yuboradi va yetib borganini tekshirmaydi, evaziga tez.

::: sim tcp | To‘rt ssenariy: oddiy ulanish, yo‘qolgan paket, yopiq port, UDP.
:::

| | TCP | UDP |
|---|---|---|
| Boshida tanishuv | Uch xabar (qo‘l siqish), bitta borib-kelish vaqti | Yo‘q, darhol yuboradi |
| Tartib va yo‘qolganini qayta yuborish | Bor | Yo‘q |
| Tarmoq band bo‘lsa | O‘zi sekinlashadi | Dastur o‘zi hal qiladi |
| Qayerda ishlatiladi | HTTP/1.1, HTTP/2, baza, SSH, email | DNS, video qo‘ng‘iroq, o‘yin, HTTP/3 (QUIC orqali) |

**Nega ulanish qayta ishlatiladi.** Paketning borib-kelish vaqti **RTT** deyiladi. Har yangi ulanish kamida bitta RTT, HTTPS bo‘lsa ikkita RTT vaqt oladi. Shuning uchun brauzer ulanishni darhol yopmaydi (keep-alive). Server esa bazaga bir nechta ochiq ulanishni tayyor ushlab turadi — bu **pool** deyiladi: [3-tom, tranzaksiyalar bobi](#t3-bob-5).

## TLS: HTTPS

**Nima bu.** TLS — ulanishni shifrlaydigan qoidalar to‘plami. HTTP ustiga TLS qo‘shilsa, HTTPS bo‘ladi. U uch narsani ta’minlaydi: yo‘ldagi odam ma’lumotni o‘qiy olmaydi, o‘zgartira olmaydi va boshqa server o‘zini sizning saytingiz qilib ko‘rsata olmaydi.

**Sertifikat** — “bu kalit rostdan ham `app.uz` niki” degan hujjat. Uni ishonchli tashkilot (CA) domen egasini tekshirib beradi.

::: sim tls | Kalit tarmoqdan o‘tmasdan qanday kelishiladi? Eskirgan va soxta sertifikat bilan ham sinab ko‘ring.
:::

**Sertifikat qayerdan olinadi.** Let’s Encrypt uni bepul va avtomatik beradi. Buning uchun serverga certbot yoki Caddy o‘rnatiladi, ular sertifikatni o‘zi oladi va yangilaydi. Qo‘lda yangilab bo‘lmaydi, chunki muddat qisqarib boryapti: 2026-yil 15-martdan ko‘pi bilan 200 kun, 2027-yil 15-martdan 100 kun, 2029-yil 15-martdan 47 kun.

::: api openssl s_client · curl -v ¦ sertifikatni tekshirish
**Nima bu.** Serverdagi sertifikat kimga berilgani va qachon tugashini terminaldan ko‘rish.

```bash
curl -vI https://app.uz 2>&1 | grep -E "subject|expire|SSL connection|HTTP/"
echo | openssl s_client -connect app.uz:443 -servername app.uz 2>/dev/null | openssl x509 -noout -dates -issuer
```

::: izoh
`curl -vI https://app.uz` :: `-I` — faqat sarlavhalarni so‘raydi, `-v` — ulanish tafsilotini ko‘rsatadi: sertifikat egasi, muddati.
`grep -E "subject|expire|SSL connection|HTTP/"` :: Uzun natijadan faqat kerakli qatorlarni qoldiradi.
`openssl s_client -connect app.uz:443` :: Serverga ulanib, sertifikatini oladi.
`openssl x509 -noout -dates -issuer` :: Sertifikatni o‘qiydi: `-dates` — qaysi kundan qaysi kungacha, `-issuer` — kim bergan.
:::
:::

## HTTP versiyalari

**Nima bu.** HTTP — brauzer va server gaplashadigan til: `GET /tasks`, javob kodi 200, sarlavhalar ([1-tom](#bob-1)). Uning uch versiyasida ham til bir xil. Farqi — xabarlar tarmoqdan qanday uzatilishida, ya’ni tezlikda.

::: sim http-versiya | Yo‘qotishni 0 dan 3 % ga ko‘taring va HTTP/2 bilan HTTP/3 ni solishtiring.
:::

| Versiya | Qanday ishlaydi | Kamchiligi |
|---|---|---|
| **HTTP/1.1** (1997) | Bitta ulanishda bir vaqtda bitta fayl | Brauzer 6 ta ulanish ochadi, ortiqcha fayllar navbat kutadi |
| **HTTP/2** (2015) | Bitta ulanishda ko‘p fayl birga keladi, sarlavhalar siqiladi | Bitta paket yo‘qolsa, hamma fayl kutadi: bu TCP’ning xususiyati |
| **HTTP/3** (2022) | UDP ustidagi QUIC’da ishlaydi: paket yo‘qolsa, faqat o‘sha fayl kutadi. Wi-Fi’dan mobil internetga o‘tganda ulanish uzilmaydi | Ba’zi ofis tarmoqlari UDP’ni yopadi. Unda brauzer HTTP/2 ga qaytadi |

**Sizdan nima talab qilinadi.** Deyarli hech narsa. HTTP/2 va HTTP/3 ni saytingiz oldida turgan server (Nginx, Caddy yoki CDN) yoqadi. U ichkaridagi Node.js dasturingizga oddiy HTTP/1.1 bilan murojaat qiladi. 2026-yil noyabrida so‘rovlarning taxminan 52 % i HTTP/2, 27 % i HTTP/1.1, 21 % i HTTP/3 orqali ketgan (Cloudflare Radar).

## Diagnostika: xatodan sababga

Terminalda yoki logda chiqqan xato matni muammo qaysi qatlamda ekanini aytadi. Jadvaldan toping va birinchi tekshiruvdan boshlang:

| Xato matni | Nimani bildiradi | Birinchi tekshiruv |
|---|---|---|
| `ENOTFOUND`, `Could not resolve host` | DNS nomni topa olmadi | Nomda imlo xatosi bormi, `dig nom +short` |
| `ECONNREFUSED` | Kompyuter javob berdi, lekin bu portda dastur yo‘q | Dastur ishlayaptimi, port to‘g‘rimi, `127.0.0.1` da kutmayaptimi — `ss -tlnp` |
| `ETIMEDOUT` | Hech qanday javob kelmadi | Firewall qoidalari (bulutda — security group, serverda — `ufw status`), IP to‘g‘rimi |
| `ECONNRESET` | Ulanish bor edi, narigi tomon uzib qo‘ydi | Server yiqilganmi, oradagi proxy kutish vaqti tugaganmi |
| `EADDRINUSE` | O‘z kompyuteringizda port band | `lsof -i :3000` |
| `CERT_HAS_EXPIRED`, `ERR_CERT_AUTHORITY_INVALID` | Sertifikat muddati o‘tgan yoki ishonchli tashkilotniki emas | Sertifikat sanasi, serverdagi soat to‘g‘rimi |
| `502 Bad Gateway` | Oldingi server (Nginx) ishlayapti, orqasidagi dasturingiz javob bermayapti | Dastur ishga tushganmi, uning logi |
| `504 Gateway Timeout` | Dasturingiz javob berishga ulgurmadi | Sekin so‘rov, bazaga ulanishlar tugab qolganmi |

::: api curl -v · curl -w ¦ qaysi bosqich sekin
**Nima bu.** Sayt sekin ochilsa, vaqt qayerga ketayotganini ko‘rsatadigan buyruq: DNS’gami, ulanishgami yoki serverning o‘zigami.

```bash
curl -so /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  ttfb %{time_starttransfer}  jami %{time_total}\n' https://app.uz
# dns 0.012  tcp 0.051  tls 0.093  ttfb 0.310  jami 0.342
```

::: izoh
`-so /dev/null` :: Sahifa matnini ekranga chiqarma, tashlab yubor: bizga faqat vaqtlar kerak.
`-w '…'` :: Oxirida shu qolipda ma’lumot chiqar.
`time_namelookup` :: DNS javob berguncha o‘tgan vaqt.
`time_connect` :: TCP ulanish ochilguncha.
`time_appconnect` :: Shifrlash (TLS) tayyor bo‘lguncha.
`time_starttransfer` :: Javobning birinchi bayti kelguncha (**TTFB**).
`time_total` :: Hammasi tugaguncha.
= Vaqtlar **yig‘ilib boradi**. Shuning uchun ayirish kerak: `ttfb − tls` = 0,310 − 0,093 = 217 ms — server shuncha vaqt javob tayyorlagan. `tcp − dns` katta bo‘lsa, server uzoqda joylashgan.
:::
:::

**Kechikish va o‘tkazuvchanlik — ikki xil narsa.** **Kechikish** (latency) — ma’lumot yetib borish vaqti. **O‘tkazuvchanlik** (bandwidth) — bir soniyada qancha ma’lumot o‘tishi. Internetni “tezlashtirish” ikkinchisini oshiradi, birinchisi esa masofaga bog‘liq: Toshkent–Frankfurt taxminan 90 ms, bitta data-markaz ichida 0,5 ms.

**Bundan chiqadigan xulosa.** Sahifa ketma-ket 5 ta so‘rov yuborsa, 5 × 90 = 450 ms kutiladi, internet qanchalik tez bo‘lmasin. Yechim: so‘rovlarni kamaytirish, bir vaqtda yuborish yoki fayllarni foydalanuvchiga yaqin serverga qo‘yish (**CDN**).

## Tipik xatolar

- **Konteynerdan `localhost` ga ulanish.** Konteyner ichida `localhost` — uning o‘zi. Boshqa konteynerga nomi bilan murojaat qiling: `db:5432`.
- **Server `127.0.0.1` da kutyapti.** Docker’da port ochilgan, lekin javob yo‘q. `HOST=0.0.0.0` yoki `listen(port, '0.0.0.0')` qo‘ying.
- **Baza portlari (5432, 6379) butun internetga ochiq.** Internetni doim tekshirib yuradigan dasturlar ularni bir necha daqiqada topadi. Baza faqat ichki tarmoqdan ochilsin.
- **HTTPS sahifadan `http://` manzilga so‘rov yuborish** (mixed content). Brauzer bunday so‘rovni bloklaydi. Manzilni `https://` qiling.
- **Kutish vaqti belgilanmagan.** Narigi server javob bermasa, dastur cheksiz kutib qolishi mumkin. Chegara qo‘ying: `fetch(url, { signal: AbortSignal.timeout(5000) })` — 5 soniyadan keyin to‘xtaydi.

## Xavfsizlik

::: sec Hujum va himoya
- **SSRF** — hujumchi sizning serveringizni o‘zi xohlagan manzilga so‘rov yuborishga majbur qilishi. Server foydalanuvchi yozgan URL’ni ochsa (masalan, rasm yuklab olish uchun), u `http://localhost:6379` yoki bulutning ichki manzili `http://169.254.169.254/` ni yozadi va ichki ma’lumotni oladi. Himoya: faqat ruxsat berilgan domenlar ro‘yxati va IP manzil ichki emasligini **DNS javobidan keyin** tekshirish. Buni mashqda o‘zingiz yozasiz.
- **Tashlab ketilgan subdomen.** Bulutdagi xizmatni o‘chirdingiz, lekin unga qaragan `CNAME` yozuvi qoldi. Boshqa odam o‘sha nomni olib, sizning subdomeningizda o‘z saytini ochadi. Xizmat bilan birga DNS yozuvini ham o‘chiring.
- **`X-Forwarded-For` sarlavhasiga ishonish.** Unda mijozning IP manzili yoziladi, lekin uni mijozning o‘zi ham yozib yuborishi mumkin. Faqat o‘z proxy serveringiz yozgan qiymatni oling: [3-tom, Nginx](#t3-bob-10).
- **Ochiq Wi-Fi** HTTPS saytlar uchun xavfsiz: ma’lumot shifrlangan. Xavf — sertifikat haqidagi ogohlantirishni o‘qimasdan o‘tkazib yuborishda.
:::

## Mashqlar

:::: ex oson | IP manzilni o‘qish
`parseIp('192.168.1.23')` manzilni 32 bitli songa aylantirsin, noto‘g‘ri manzilda `null` qaytarsin (`256.1.1.1`, `1.2.3`, `01.2.3.4`, `a.b.c.d`). `formatIp(n)` — teskarisi.
::: ans
```js
function parseIp(s) {
  const p = s.split('.')
  if (p.length !== 4) return null
  let n = 0
  for (const x of p) {
    if (!/^(0|[1-9]\d{0,2})$/.test(x) || Number(x) > 255) return null
    n = n * 256 + Number(x)
  }
  return n
}
function formatIp(n) {
  return [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.')
}
```
`n << 8` ishlatilsa, JavaScript bitli amallari **ishorali** 32 bitda bajariladi va `192…` manfiy bo‘lib chiqadi. Boshidagi nol (`01`) ba’zi dasturlarda sakkizlik son deb o‘qiladi — shuning uchun rad etiladi.
:::
::::

:::: ex o‘rta | Bir tarmoqdami?
`inCidr(ip, cidr)` manzil shu blokka kirsa `true` qaytarsin: `inCidr('10.0.3.7', '10.0.0.0/16')` → `true`. `/0` va `/32` ham to‘g‘ri ishlasin. `cidrInfo(cidr)` esa `{ first, last, count }` qaytarsin (`first`, `last` — matn ko‘rinishidagi manzillar).
::: ans
```js
function inCidr(ip, cidr) {
  const [base, p] = cidr.split('/')
  const size = 2 ** (32 - Number(p))
  return Math.floor(parseIp(ip) / size) === Math.floor(parseIp(base) / size)
}
function cidrInfo(cidr) {
  const [base, p] = cidr.split('/')
  const size = 2 ** (32 - Number(p))
  const first = Math.floor(parseIp(base) / size) * size
  return { first: formatIp(first), last: formatIp(first + size - 1), count: size }
}
```
`size` ga bo‘lib butun qismini olish — “birinchi `p` bitni olish” bilan bir xil. Bitli amallardagi ishora muammosi ham yo‘q.
:::
::::

:::: ex qiyin | SSRF himoyasi
Foydalanuvchi rasm URL’ini beradi, server uni yuklab oladi. `safeUrl(url, resolve)` ni yozing. `resolve(host)` — DNS: IP’lar massivini qaytaradigan async funksiya. Ruxsat bo‘lsa `{ ok: true, ip }`, bo‘lmasa `{ ok: false, reason }`:

1. faqat `https:` va standart port (443);
2. URL ichida login/parol bo‘lmasin;
3. nom **qaytargan hamma** IP ochiq bo‘lsin: ichki, loopback, link-local (`169.254.0.0/16`), CGNAT va `0.0.0.0/8` rad etiladi;
4. URL’da to‘g‘ridan-to‘g‘ri IP yozilgan bo‘lsa ham shu qoidalar ishlasin.
::: ans
```js
const BLOCKED = ['0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '192.168.0.0/16', '224.0.0.0/3']

async function safeUrl(url, resolve) {
  let u
  try { u = new URL(url) } catch { return { ok: false, reason: 'URL noto‘g‘ri' } }
  if (u.protocol !== 'https:') return { ok: false, reason: 'faqat https' }
  if (u.port) return { ok: false, reason: 'faqat 443-port' }
  if (u.username || u.password) return { ok: false, reason: 'login/parol mumkin emas' }
  const ips = parseIp(u.hostname) !== null ? [u.hostname] : await resolve(u.hostname)
  if (!ips.length) return { ok: false, reason: 'nom topilmadi' }
  const bad = ips.find(ip => parseIp(ip) === null || BLOCKED.some(c => inCidr(ip, c)))
  if (bad) return { ok: false, reason: `ichki manzil: ${bad}` }
  return { ok: true, ip: ips[0] }
}
```
`new URL` `https://0x7f000001/` kabi yashirin yozuvlarni `127.0.0.1` ga keltiradi. Javobda `ip` bor: keyingi ulanish **aynan shu** manzilga bo‘lishi kerak, aks holda hujumchi tekshiruvdan keyin DNS javobini almashtiradi (DNS rebinding). Yo‘naltirishlar (redirect) ham har safar qayta tekshiriladi.
:::
::::

:::: ex o‘rta | Vaqt qayerga ketdi
`curl -w` natijasidan bosqichlarni ajrating. `phases({ dns, tcp, tls, ttfb, total })` yig‘ilib boradigan soniyalarni oladi va har bosqichning **o‘z** vaqtini millisekundda qaytaradi: `{ dns, tcp, tls, server, download }` hamda eng uzun bosqich nomi `slowest`. HTTP so‘rovda `tls` — `0` bo‘lib keladi: unda TLS bosqichi 0 ms.
::: ans
```js
function phases(t) {
  const ms = x => Math.round(x * 1000)
  const ready = t.tls || t.tcp
  const r = {
    dns: ms(t.dns),
    tcp: ms(t.tcp - t.dns),
    tls: t.tls ? ms(t.tls - t.tcp) : 0,
    server: ms(t.ttfb - ready),
    download: ms(t.total - t.ttfb),
  }
  const slowest = Object.keys(r).reduce((a, b) => (r[b] > r[a] ? b : a))
  return { ...r, slowest }
}
```
`server` bosqichida bitta RTT ham bor: so‘rov borishi va birinchi baytning qaytishi.
:::
::::

:::: ex o‘rta | Xatodan maslahatga
`diagnose(err)` xato obyektidan (`err.code` yoki `err.cause.code`) qatlam va maslahat qaytarsin: `{ layer, hint }`. `ENOTFOUND` → `dns`, `ECONNREFUSED` → `port`, `ETIMEDOUT` va `UND_ERR_CONNECT_TIMEOUT` → `firewall`, `CERT_HAS_EXPIRED` va `DEPTH_ZERO_SELF_SIGNED_CERT` → `tls`, qolgani → `unknown`. Node.js’dagi `fetch` haqiqiy sababni `err.cause` ga yashiradi.
::: ans
```js
const MAP = {
  ENOTFOUND: ['dns', 'Nomni tekshiring: dig <nom> +short'],
  ECONNREFUSED: ['port', 'Dastur ishlayaptimi va qaysi manzilni tinglayapti: ss -tlnp'],
  ETIMEDOUT: ['firewall', 'Security group yoki ufw qoidalarini ko‘ring'],
  UND_ERR_CONNECT_TIMEOUT: ['firewall', 'Security group yoki ufw qoidalarini ko‘ring'],
  CERT_HAS_EXPIRED: ['tls', 'Sertifikatni yangilang'],
  DEPTH_ZERO_SELF_SIGNED_CERT: ['tls', 'Ishonchli CA sertifikati kerak'],
}
function diagnose(err) {
  let e = err
  while (e) {
    if (MAP[e.code]) return { layer: MAP[e.code][0], hint: MAP[e.code][1] }
    e = e.cause
  }
  return { layer: 'unknown', hint: 'Loglarni to‘liq o‘qing: ' + (err?.message ?? '') }
}
```
Sabab zanjiri bir necha qavat bo‘lishi mumkin, shuning uchun sikl.
:::
::::

:::: ex o‘rta | Port ichida nima bor
`~/loyiha` da ishlayapsiz. `api.app.uz` dan javob kelmayapti. Terminalda tekshirib, `javob.txt` ga **uch qator** yozing:

1. `api.app.uz` ning IP manzili
2. shu kompyuterda 3000-portni ushlab turgan jarayonning PID’i
3. `http://localhost:3000/health` qaytargan status kodi
::: ans
```bash
{
  dig api.app.uz +short
  lsof -t -i :3000
  curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/health
} > javob.txt
cat javob.txt
```
`lsof -t` faqat PID’ni chiqaradi, `curl -w '%{http_code}'` — faqat statusni. Uchala buyruqni `{ …; }` bitta oqimga yig‘adi.
:::
::::

:::: ex oson | Qaysi qatlam?
Har bir holatda muammo qaysi qatlamda va birinchi nima qilasiz?

1. Sayt telefonda ochiladi, noutbukda — `ERR_NAME_NOT_RESOLVED`.
2. Docker’dagi API: `docker ps` da `0.0.0.0:3000->3000`, lekin `curl localhost:3000` — `Connection reset by peer`.
3. Production’da baza `ETIMEDOUT`, lokalda esa hammasi joyida.
::: ans
1. **DNS**, faqat shu noutbukda: `dig sayt +short`, `dig @1.1.1.1 sayt +short`. Farq qilsa — noutbukning resolver’i, VPN yoki `/etc/hosts`.
2. Port ochilgan, lekin konteyner ichida server `127.0.0.1` ni tinglayapti. `listen(3000, '0.0.0.0')`.
3. **Firewall**: paket jim tashlanyapti. Baza security group’ida API serverining manzili ruxsat etilganmi, baza ichki tarmoqdami — shuni tekshirasiz. Portni butun internetga ochish — yechim emas.
:::
::::

::: q
1. IP manzil va port vazifasi nima? Ulanish nechta son bilan aniqlanadi?
   = IP — qaysi kompyuter, port — undagi qaysi dastur. Ulanish to‘rtta son bilan: mijoz IP va porti, server IP va porti. Shuning uchun bitta 443-portga minglab mijoz bir vaqtda ulanadi.
2. `10.0.0.0/16` nimani bildiradi va unda nechta manzil bor?
   = Birinchi 16 bit tarmoqniki, qolgan 16 tasi — qurilmalarniki: `10.0.0.0` dan `10.0.255.255` gacha, 2¹⁶ = 65 536 ta manzil. Prefiks qancha katta bo‘lsa, blok shuncha kichik. [Sinab ko‘ring](#lab-cidr)
3. `127.0.0.1` va `0.0.0.0` da tinglash farqi nima?
   = `127.0.0.1` — faqat shu kompyuter ichidan ulanish mumkin. `0.0.0.0` — hamma tarmoq interfeysidan. Konteynerda server `0.0.0.0` ni tinglashi shart, aks holda ochilgan port ham javob bermaydi.
4. TCP qo‘l siqishi nima uchun kerak va qancha vaqt oladi?
   = Ikki tomon boshlang‘ich tartib raqamlarini kelishadi va bir-birini eshitayotganini tasdiqlaydi: SYN → SYN-ACK → ACK. Narxi — bitta RTT. Shuning uchun ulanishlar qayta ishlatiladi: keep-alive, connection pool. [Simulyatsiya](#lab-tcp)
5. `ECONNREFUSED` va `ETIMEDOUT` farqi nima?
   = Refused — paket yetib bordi, lekin portda dastur yo‘q: server darhol RST qaytardi. Dastur va portni tekshirasiz. Timeout — javob umuman kelmadi: firewall jim tashlayapti yoki manzil noto‘g‘ri.
6. TLS nimani himoya qiladi va kuzatuvchi baribir nimani ko‘radi?
   = Maxfiylik, butunlik va serverning haqiqiyligi. Kuzatuvchi domen nomi (SNI), IP, trafik hajmi va vaqtini ko‘radi. Yo‘l, sarlavhalar, cookie va tana shifrlangan.
7. Brauzer sertifikatni qanday tekshiradi?
   = To‘rt shart: nom mos; muddat o‘tmagan; zanjir ishonchli CA’gacha boradi; server suhbatni sertifikatdagi kalitga mos **maxfiy kalit** bilan imzolagan. Oxirgisi tufayli sertifikatni nusxalab olishning foydasi yo‘q.
8. HTTP/2 da “head-of-line blocking” nima va HTTP/3 uni qanday yechadi?
   = HTTP/2 hamma oqimni bitta TCP ulanishda yuboradi. Bitta paket yo‘qolsa, TCP keyingilarini ham ushlab turadi, ya’ni hamma fayl kutadi. HTTP/3 QUIC’da ishlaydi: har oqimning tartibi alohida, faqat o‘shanisi kutadi. [Poyga](#lab-http-versiya)
9. Kechikish va o‘tkazuvchanlik farqi nima? Qaysi birini “tezroq internet” tuzatmaydi?
   = Kechikish — paket borib-kelish vaqti, o‘tkazuvchanlik — soniyada qancha bayt. Keng kanal masofani qisqartirmaydi: ketma-ket 5 so‘rov 90 ms dan baribir 450 ms. Yechim — so‘rovni kamaytirish, parallel qilish, CDN.
10. SSRF nima va himoyasi qanday?
   = Server foydalanuvchi bergan URL’ni ochganda hujumchi ichki manzilni beradi: bulut metadata’si, Redis, ichki API. Himoya: faqat `https`, nomni IP’ga aylantirib hamma manzil ochiqligini tekshirish, aynan shu IP’ga ulanish, har redirect’ni qayta tekshirish.
:::

::: src
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
- [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [High Performance Browser Networking](https://hpbn.co/)
- [Cloudflare Learning Center](https://www.cloudflare.com/learning/)
- [HTTP protokollari ulushi, 2026-yil noyabr](https://technologychecker.io/blog/http-protocol-adoption)
- [DigiCert: sertifikat muddatlari](https://www.digicert.com/faq/tls-ssl-certificate-validity)
- [OWASP: SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
:::
