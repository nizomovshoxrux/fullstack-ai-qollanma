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
lead: “Menda ishlayapti, serverda yo‘q”, “baza ulanmayapti”, “sertifikat xatosi” — bularning hammasi tarmoq. Bu bobda paket kompyuteringizdan chiqib serverga yetguncha nima bo‘lishini bosqichma-bosqich ko‘rasiz va xato matniga qarab, muammo qaysi qatlamda ekanini bir daqiqada topishni o‘rganasiz.
---

## Qatlamlar

**Vazifasi.** Murakkab ishni bo‘lish: har qatlam bitta savolga javob beradi va pastdagisining tafsilotini bilmaydi.

::: sim tarmoq-qatlam | “Yuborish” — konvert ichida konvert, “Tashxis” — muammoni pastdan yuqoriga qidirish.
:::

Amaliy foydasi — tashxis. Muammoni **pastdan yuqoriga** tekshirasiz: tarmoq bormi → nom manzilga aylanyaptimi → port ochiqmi → shifrlash o‘tyaptimi → ilova nima deyapti.

## IP manzil, port va NAT

**Vazifasi.** IP — qaysi kompyuter, port — undagi qaysi dastur.

- **IPv4** — 32 bit, `192.168.1.23` ko‘rinishida. Hammasi bo‘lib 4,3 milliard, ya’ni allaqachon yetmaydi.
- **IPv6** — 128 bit, `2001:db8::1`. Bugun internet trafigining qariyb yarmi; bulut va mobil tarmoqlarda odatiy.
- **Port** — 0 dan 65535 gacha son. Bitta kompyuterda ko‘p server: 22 — SSH, 80 — HTTP, 443 — HTTPS, 5432 — PostgreSQL, 6379 — Redis, 3000/5173 — ishlab chiqish serverlari. 1024 dan pastlari odatda root talab qiladi.

Ulanish **to‘rtta** son bilan aniqlanadi: mijoz IP + port, server IP + port. Shuning uchun bitta 443-portga o‘n minglab odam bir vaqtda ulana oladi.

### CIDR: tarmoqni bo‘lish

`10.0.0.0/16` — “birinchi 16 bit bir xil bo‘lgan hamma manzillar”. Bulutda VPC va subnet, firewall qoidasi, Docker tarmog‘i shu bilan yoziladi.

::: sim cidr | Prefiksni suring: chegara qayerdan o‘tadi va ikki manzil bitta tarmoqdami?
:::

| Yozuv | Manzillar | Qayerda uchraydi |
|---|---|---|
| `/32` | 1 | Firewall’da bitta aniq manzil |
| `/24` | 256 | Uy tarmog‘i, bitta subnet |
| `/16` | 65 536 | Bulutdagi VPC, Docker |
| `0.0.0.0/0` | hammasi | “Butun internet” — firewall’da faqat 80 va 443 uchun |

**Ichki manzillar** internetda ishlamaydi: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Uydagi hamma qurilma shulardan oladi va tashqariga bitta ochiq manzil bilan chiqadi — buni **NAT** qiladi.

::: sim nat | Ichkaridan chiqqan so‘rov va tashqaridan kelgan webhook: birida yozuv bor, birida yo‘q.
:::

### 127.0.0.1 va 0.0.0.0

Eng ko‘p vaqt oladigan xatolardan biri. `127.0.0.1` (`localhost`) — **faqat shu kompyuterning o‘zi**. `0.0.0.0` — manzil emas, “hamma interfeysda tingla” degan buyruq.

::: sim bind-manzil | Bitta sozlama: ikkala holatda ham log toza, lekin sayt faqat bittasida ochiladi.
:::

Konteyner ichidagi `localhost` — konteynerning o‘zi, xost emas. Shuning uchun Docker Compose’da API bazaga `localhost:5432` emas, `db:5432` (xizmat nomi) orqali ulanadi.

## DNS

**Vazifasi.** Nomni manzilga aylantirish: `app.uz` → `203.0.113.10`.

Qidiruv qanday ketishi — [DNS simulyatsiyasida](#lab-dns). Kundalik ishda kerak bo‘ladigan yozuvlar:

| Tur | Nima | Misol |
|---|---|---|
| `A` / `AAAA` | IPv4 / IPv6 manzil | `app.uz. A 203.0.113.10` |
| `CNAME` | Boshqa nomga taxallus | `www.app.uz. CNAME app.uz.` |
| `MX` | Pochta serveri | `app.uz. MX 10 mail.app.uz.` |
| `TXT` | Matn: domen egaligi, SPF, DKIM | `"v=spf1 include:_spf.google.com -all"` |
| `NS` | Zona kimda | `app.uz. NS ns1.dns-provider.net.` |
| `CAA` | Qaysi CA sertifikat bera oladi | `app.uz. CAA 0 issue "letsencrypt.org"` |

::: api dig <nom> [tur] +short · /etc/hosts ¦ DNS’ni tekshirish
```bash
dig app.uz +short                # 203.0.113.10
dig app.uz MX +short
dig @1.1.1.1 app.uz +short       # aniq resolver’dan so‘rash (keshni chetlab o‘tish)
dig +trace app.uz                # ildizdan boshlab butun yo‘l
echo "127.0.0.1 app.local" | sudo tee -a /etc/hosts   # mahalliy nom, DNS’dan oldin qaraladi
```

**Tipik xato.** Yozuvni o‘zgartirdingiz, lekin eski server ochilyapti — TTL tugashini kutyapsiz. Ko‘chirishdan bir kun oldin TTL’ni 60 ga tushiring.
:::

## TCP va UDP

**Vazifasi.** TCP — ishonchli, tartibli bayt oqimi. UDP — kafolatsiz alohida paketlar.

::: sim tcp | To‘rt ssenariy: oddiy ulanish, yo‘qolgan paket, yopiq port, UDP.
:::

| | TCP | UDP |
|---|---|---|
| Ulanish | 3 xabarli qo‘l siqish, 1 RTT | yo‘q |
| Tartib va qayta yuborish | bor | yo‘q |
| Tezlikni moslash | o‘zi pasaytiradi | ilova o‘zi hal qiladi |
| Qayerda | HTTP/1.1, HTTP/2, baza, SSH, email | DNS, video qo‘ng‘iroq, o‘yin, QUIC (HTTP/3) |

**Nega ulanishlar qayta ishlatiladi?** Har yangi ulanish — kamida bitta borib-kelish, TLS bilan — ikkita. Shuning uchun `fetch` va brauzer ulanishni ochiq ushlab turadi (keep-alive), API esa bazaga **pool** orqali ulanadi: [3-tom, tranzaksiyalar bobi](#t3-bob-5).

## TLS: HTTPS

**Vazifasi.** Yo‘ldagi hech kim o‘qiy olmasin, o‘zgartira olmasin va o‘zini server qilib ko‘rsata olmasin.

::: sim tls | Kalit tarmoqdan o‘tmasdan qanday kelishiladi? Eskirgan va soxta sertifikat bilan ham sinab ko‘ring.
:::

Sertifikat olish bugun bepul va avtomatik: Let’s Encrypt va ACME protokoli (Caddy, certbot, Nginx’ning ACME moduli). Muddatlar qisqarib boryapti: 2026-yil 15-martdan ko‘pi bilan 200 kun, 2027-yil 15-martdan 100 kun, 2029-yil 15-martdan 47 kun. Qo‘lda yangilash rejasi endi ishlamaydi.

::: api openssl s_client · curl -v ¦ sertifikatni tekshirish
```bash
curl -vI https://app.uz 2>&1 | grep -E "subject|expire|SSL connection|HTTP/"
echo | openssl s_client -connect app.uz:443 -servername app.uz 2>/dev/null | openssl x509 -noout -dates -issuer
```
:::

## HTTP versiyalari

**Vazifasi.** Bitta til, uch xil tashish usuli. Metod, status, sarlavhalar hammasida bir xil ([1-tom](#bob-1)), farq — baytlar qanday uzatilishida.

::: sim http-versiya | Yo‘qotishni 0 dan 3 % ga ko‘taring va HTTP/2 bilan HTTP/3 ni solishtiring.
:::

| Versiya | Asosiy g‘oya | Kuchsiz tomoni |
|---|---|---|
| **HTTP/1.1** (1997) | Matnli, bitta ulanishda navbatma-navbat | Brauzer 6 ta ulanish ochadi, qolgan fayllar kutadi |
| **HTTP/2** (2015) | Ikkilik kadrlar, bitta ulanishda ko‘p oqim, sarlavhalarni siqish | TCP’da bitta yo‘qolgan paket hamma oqimni to‘xtatadi |
| **HTTP/3** (2022) | QUIC: UDP ustida, oqimlar mustaqil, ulanish 1 RTT, Wi-Fi’dan 4G’ga o‘tganda uzilmaydi | Ba’zi korporativ tarmoqlar UDP’ni yopadi — brauzer HTTP/2 ga qaytadi |

2026-yil noyabrida so‘rovlarning taxminan 52 % i HTTP/2, 27 % i HTTP/1.1, 21 % i HTTP/3 orqali ketgan (Cloudflare Radar). Amalda buni **CDN yoki reverse proxy** hal qiladi: tashqarida HTTP/2 va HTTP/3, ichkarida Node.js’gacha oddiy HTTP/1.1.

## Diagnostika: xatodan sababga

| Xato matni | Qatlam | Birinchi tekshiruv |
|---|---|---|
| `ENOTFOUND`, `Could not resolve host` | DNS | Nomda xato bormi, `dig nom +short` |
| `ECONNREFUSED` | Transport | Dastur ishlayaptimi, port to‘g‘rimi, `127.0.0.1` ni tinglamayaptimi — `ss -tlnp` |
| `ETIMEDOUT` | Internet / firewall | Bulutdagi security group, `ufw status`, IP to‘g‘rimi |
| `ECONNRESET` | Transport | Narigi tomon ulanishni uzdi: server yiqildi, proxy vaqti tugadi |
| `EADDRINUSE` | Mahalliy | Port band — `lsof -i :3000` |
| `CERT_HAS_EXPIRED`, `ERR_CERT_AUTHORITY_INVALID` | TLS | Sertifikat muddati, zanjir, server soati |
| `502 Bad Gateway` | Ilova | Proxy ishlayapti, orqasidagi API — yo‘q |
| `504 Gateway Timeout` | Ilova | API javob bermayapti: sekin so‘rov, to‘lgan pool |

::: api curl -v · curl -w ¦ qaysi bosqich sekin
```bash
curl -so /dev/null -w 'dns %{time_namelookup}  tcp %{time_connect}  tls %{time_appconnect}  ttfb %{time_starttransfer}  jami %{time_total}\n' https://app.uz
# dns 0.012  tcp 0.051  tls 0.093  ttfb 0.310  jami 0.342
```

Sonlar **yig‘ilib boradi**: `ttfb − tls` = 217 ms — bu serverning ishi. `tcp − dns` katta bo‘lsa — server uzoqda.
:::

**Kechikish (latency) va o‘tkazuvchanlik (bandwidth)** — har xil narsa. Birinchisi — quvur uzunligi, ikkinchisi — kengligi. Toshkent–Frankfurt taxminan 90 ms, bitta data-markaz ichida — 0,5 ms. Sahifa uchun ketma-ket 5 ta so‘rov kerak bo‘lsa, 1 Gbit/s internet ham 450 ms ni qisqartirmaydi. Yechim — so‘rovlarni kamaytirish, parallel qilish va foydalanuvchiga yaqin joylashtirish (CDN).

## Tipik xatolar

- **Konteynerdan `localhost` ga ulanish.** Konteyner ichida `localhost` — konteynerning o‘zi. Xizmat nomini yozing.
- **Server `127.0.0.1` da tinglayapti**, Docker’da port ochilgan, lekin javob yo‘q. `HOST=0.0.0.0` yoki `listen(port, '0.0.0.0')`.
- **Firewall’da 5432 yoki 6379 butun internetga ochiq.** Botlar bir necha daqiqada topadi. Baza faqat ichki tarmoqda.
- **`http://` va `https://` aralashib ketishi** (mixed content): HTTPS sahifadan HTTP so‘rovni brauzer bloklaydi.
- **Timeout qo‘yilmagan.** Tarmoq so‘rovi cheksiz kutishi mumkin: `fetch(url, { signal: AbortSignal.timeout(5000) })`.

## Xavfsizlik

::: sec Hujum va himoya
- **SSRF.** Server foydalanuvchi bergan URL’ni ochsa, hujumchi `http://169.254.169.254/` (bulut metadata) yoki `http://localhost:6379` ni yozadi. Himoya: ichki diapazonlarni **DNS’dan keyin** tekshirish, ruxsat berilgan domenlar ro‘yxati. Quyidagi mashqda o‘zingiz yozasiz.
- **DNS egallanishi.** O‘chirilgan bulut resursiga qaragan `CNAME` qolsa, uni boshqa odam egallaydi (subdomain takeover). Resursni o‘chirganda yozuvni ham o‘chiring.
- **`X-Forwarded-For` ga ko‘r-ko‘rona ishonish.** Uni mijoz ham yoza oladi. Faqat o‘z proksingizdan kelganini hisobga oling: [3-tom, Nginx](#t3-bob-10).
- **Ochiq Wi-Fi** — HTTPS bilan xavfsiz. Xavf sertifikat ogohlantirishini o‘tkazib yuborishda.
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
`~/loyiha` da ishlayapsiz. `api.app.uz` dan javob kelmayapti. Terminalda tekshirib, `javob.txt` ga **uch qator** yozing: 1) `api.app.uz` ning IP manzili; 2) shu kompyuterda 3000-portni ushlab turgan jarayonning PID’i; 3) `http://localhost:3000/health` qaytargan status kodi.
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
