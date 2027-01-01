---
num: 5
title: Tarmoq va server: DDoS, mustahkamlash, domen va pochta
short: Tarmoq va server
en: DDoS, server hardening, TLS, DNS takeover, email authentication, segmentation
zone: amber
zonename: Hujumlar
roadmap: Istalgan paytda
time: 3–4 soat
versions: nginx 1.30 · Docker 29 · OpenSSH 10
lead: Kodingiz mukammal bo‘lishi mumkin, lekin u ishlayotgan kompyuter zavoddan chiqqandek qoldirilgan bo‘lsa, hujumchi kodga qaramaydi ham. Bu bobda eshik, devor, yo‘l va nom: server, tarmoq, domen va pochtani tartibga solamiz.
---

::: oddiy globus / Internet / million so‘rov | darvoza / Filtr / elakdan o‘tkazadi | server / Server / faqat keragini ko‘radi
Yangi kvartira oldingiz: quruvchilarda ham kalit nusxasi bor, balkon eshigi ochiq, qo‘ng‘iroq simi tashqarida. Yashash mumkin, lekin avval qulf almashtiriladi. Yangi server ham shunday keladi: “hammasi ochiq, qulay bo‘lsin” deb. Bob uni birma-bir yopadi.
- Serverni ro‘yxat bo‘yicha mustahkamlaysiz
- Ommaviy so‘rovlar saytni yiqitmaydigan qilasiz
- Domeningiz nomidan soxta xat yuborilishini to‘xtatasiz
:::

## DDoS: band qilib qo‘yish

**Bu nima.** Minglab qurilmadan bir vaqtda so‘rov yuborib, saytni band qilib qo‘yish. Hech narsa o‘g‘irlanmaydi, lekin haqiqiy mijoz ham kira olmaydi.

**Misolda.** Do‘kon eshigida ming kishi turibdi. Hech kim hech narsa olmaydi, sotuvchini savolga tutadi, xolos.

::: sim ddos | Birinchi variantda IP bloklash nega yordam bermadi? Ikkinchisida server umuman nimani sezdi?
:::

Ikki xil yuk bor:

- **Hajm bilan:** tarmoqni trafikka to‘ldirish. Buni faqat oldingizdagi katta tarmoq (CDN) yuta oladi.
- **Aql bilan:** kam so‘rov, lekin eng qimmatiga: qidiruv, hisobot, PDF, kirish sahifasi. Bittasi bazani soniyalab band qiladi.

Cloudflare’ning 2026-yil uchinchi chorakdagi hisoboti: 18,2 million hujum, ularning **96 foizi 10 daqiqadan qisqa**. Siz xabarni o‘qib, qo‘lda biror narsa qilguningizcha u tugaydi. Demak himoya **doim yoqiq** va avtomatik bo‘lishi kerak.

Tartib:

1. **CDN oldinda.** Rasm, CSS, tayyor sahifalarni u beradi. Serverning asl manzili hech qayerda ko‘rinmasin va u faqat CDN’dan kelganini qabul qilsin.
2. **Kesh.** Oddiy sahifalar 10 soniya keshlansa ham yuk o‘nlab barobar kamayadi.
3. **Qimmat amallarga chegara.** Qidiruv — daqiqasiga 30, hisobot — navbatga.
4. **Kutish vaqtlari.** Har so‘rovga tugash muddati. Osilib qolgan so‘rov joyni egallab turmasin.
5. **Zaxira sahifa.** Yuk haddan oshsa, oddiy statik sahifa: “Hozir band, 5 daqiqadan keyin”.

```nginx [qimmat amalga chegara]
limit_req_zone $binary_remote_addr zone=qidiruv:10m rate=30r/m;

location /api/search {
    limit_req zone=qidiruv burst=10 nodelay;
    limit_req_status 429;
    proxy_read_timeout 5s;
    proxy_pass http://api;
}
```
::: izoh
`rate=30r/m` :: bir manzildan daqiqasiga 30 ta
`burst=10 nodelay` :: birdan 10 tagacha ruxsat: odam tez bosishi mumkin
`limit_req_status 429;` :: “juda ko‘p so‘radingiz”. Standart `503` chalg‘itadi
`proxy_read_timeout 5s;` :: API 5 soniyada javob bermasa, kutish to‘xtaydi
:::

## Serverni mustahkamlash

**Bu nima.** Zavod sozlamasini ishlatishga tayyor holatga keltirish: keraksizini o‘chirish, qolganini qulflash. Inglizcha *hardening*.

::: sim server-qalqon | Beshta hujum beshta har xil qatlamda to‘xtaydi. Ikkinchi variantda nechta qatlam bor edi?
:::

### SSH

```text [/etc/ssh/sshd_config.d/10-himoya.conf]
PasswordAuthentication no
PermitRootLogin no
AllowUsers aziz deploy
MaxAuthTries 3
```
::: izoh
`PasswordAuthentication no` :: faqat kalit fayl bilan. Parol terish butunlay ma’nosiz bo‘ladi
`PermitRootLogin no` :: “hamma narsaga haqli” hisob bilan to‘g‘ridan kirib bo‘lmaydi
`AllowUsers aziz deploy` :: faqat shu ikki kishi
= O‘zgartirgach, **eski oynani yopmasdan** yangisida kirib ko‘ring. Xato bo‘lsa, o‘zingizni ham tashqarida qoldirasiz
:::

Undan ham yaxshisi — SSH portini internetdan butunlay olib, VPN ichiga qo‘yish.

### Yangilanishlar

Ma’lum xatoni ishlatish — 2026-yilda sizib chiqishlarning **birinchi** yo‘li (Verizon: 31 foiz), parol o‘g‘irlash ikkinchi o‘ringa tushdi. Xato e’lon qilingan kuniyoq uni sinab ko‘radigan dasturlar paydo bo‘ladi. Shu bilan birga kompaniyalar xatoni yopishga o‘rtacha **43 kun** sarflaydi. Bu oraliq — hujumchining vaqti.

- Operatsion tizim: xavfsizlik yangilanishlari avtomatik (`unattended-upgrades`).
- Konteyner asosi (`node:26-alpine`): har hafta qaytadan yig‘ish, hatto kod o‘zgarmasa ham.
- Internetga qaragan narsa (nginx, VPN, panel) — birinchi navbatda, **1–3 kun** ichida.
- Yangilab bo‘lmaydigan eski dastur: internetdan olib tashlang.

### Konteyner

Konteyner — devor emas, pardadan qalinroq narsa. Ichida `root` bo‘lsangiz va yadroda xato topilsa, tashqariga chiqish osonlashadi.

```yaml [compose.yaml]
services:
  api:
    image: ghcr.io/app/api:1.42
    user: "1000:1000"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 512m
    pids_limit: 200
```
::: izoh
`user: "1000:1000"` :: oddiy foydalanuvchi, root emas
`read_only: true` :: disk faqat o‘qiladi: yuklab olingan begona dastur yozib bo‘lmaydi
`cap_drop: [ALL]` :: tizimning maxsus huquqlari olib tashlandi
`no-new-privileges:true` :: dastur o‘z huquqini oshira olmaydi
`mem_limit: 512m` :: bitta konteyner butun serverni yiqitmasin
:::

Hech qachon: `/var/run/docker.sock` ni konteynerga bermang (bu butun serverga root berish bilan teng), `privileged: true` yozmang.

## Tarmoqni bo‘lish

::: sim segmentatsiya | Bitta kompyuter ertami-kechmi buziladi. Undan keyin qancha joyga yetib borish mumkin?
:::

Kichik jamoa uchun ham uch zona yetadi:

| Zona | Kim bor | Qayerga chiqa oladi |
|---|---|---|
| Xodimlar | Noutbuklar | Internet, VPN orqali panellar |
| Dastur | API, fon ishchilari | Baza, Redis, **ro‘yxatdagi** tashqi manzillar |
| Ma’lumot | Baza, zaxira | Hech qayerga |

### Chiqishni ham cheklang

Ko‘pchilik kirishni yopadi, **chiqishni** unutadi. Hujumchi ichkariga kirgach, ikki narsa uchun tashqariga chiqishi kerak: ma’lumotni olib chiqish va buyruq olish. Serveringiz odatda uch-to‘rt manzilga chiqadi: to‘lov tizimi, pochta xizmati, AI API. Shularni ruxsat etib, qolganini yoping. AI agent hujumida bu yanada muhim ([8-bob](#t7-bob-8)).

## HTTPS

HTTPS — sahifa yo‘lda o‘qilmasligi va o‘zgartirilmasligi. Hozir bu bepul va avtomatik (Let’s Encrypt), lekin sozlashda uch narsani tekshiring:

- Faqat **TLS 1.2 va 1.3**. Eskilari o‘chiq.
- `http://` dan `https://` ga 301 va HSTS.
- Sertifikat **o‘zi yangilansin** va tugashiga 14 kun qolganda xabar kelsin. Eng ko‘p uchraydigan nosozlik — muddati o‘tib qolgani.

Sertifikat muddati yildan-yilga qisqaryapti (2026-yil martdan eng ko‘pi 200 kun, 2029-yilda 47 kun), demak qo‘lda yangilash endi ishlamaydi. TLS qanday ishlashi — [0-tom](#lab-tls).

## Domen: egasiz qolgan nom

**Bu nima.** `promo.app.uz` nomi bulutdagi sahifaga qarab turgan edi. Aksiya tugadi, sahifa o‘chirildi, **DNS yozuvi qoldi**. Endi kimdir o‘sha bulutda xuddi shu nomli sahifa ochsa, `promo.app.uz` uning saytini ko‘rsatadi: sizning domeningiz, sizning ishonchingiz bilan. Bu *subdomain takeover* deyiladi.

**Himoya.** Tartibni teskari qiling: avval **DNS yozuvini** o‘chiring, keyin xizmatni. Oyda bir marta hamma CNAME’larni tekshiring: “topilmadi” qaytarayotgani bormi?

Domenning o‘zi uchun: registratorda passkey, **transfer lock**, ikki kishining kirishi bo‘lsin. Domen ketsa, pochta ham, sayt ham, parol tiklash ham ketadi.

## Pochta: sizning nomingizdan kim yozadi?

Hech narsa sozlanmasa, istalgan odam `direktor@app.uz` nomidan xat yubora oladi. Uch yozuv buni to‘xtatadi:

| Yozuv | Savol | Misol |
|---|---|---|
| **SPF** | Bu domendan xatni **qaysi serverlar** yuboradi? | `v=spf1 include:_spf.pochta.uz -all` |
| **DKIM** | Xat **imzolanganmi**, yo‘lda o‘zgarmaganmi? | Kalit DNS’da turadi |
| **DMARC** | Ikkalasi o‘tmasa, xatni **nima qilish** kerak? | `v=DMARC1; p=reject; rua=mailto:d@app.uz` |

Tartib bilan boring: avval `p=none` va hisobotlarni o‘qish (qaysi xizmatlar nomingizdan yozadi?), keyin `p=quarantine`, oxirida `p=reject`. Shoshilsangiz, o‘zingizning hisob-fakturalaringiz ham yetib bormay qoladi.

::: tip Pochta ishlatmaydigan domen ham himoyalansin
`app-promo.uz` dan umuman xat yubormaysizmi? Unga `v=spf1 -all` va `p=reject` yozing. Firibgarlar aynan shunday unutilgan domenlarni qidiradi.
:::

## Tipik xatolar

- **“Firewall bor, demak xavfsiz”.** Ochiq 443-port orqali kelgan hujumni firewall ko‘rmaydi: u eshikni biladi, gapni emas.
- **CDN bor, lekin server manzili ochiq.** Eski DNS yozuvi yoki xat sarlavhasidan topiladi va CDN chetlab o‘tiladi.
- **Hamma joyda bitta administrator paroli.** Bitta kompyuter — butun tarmoq.
- **Himoya qo‘lda qilingan.** Ikkinchi server esdan chiqadi. Hammasi skript yoki Ansible faylida bo‘lsin.
- **`p=reject` birinchi kuni.** Avval kuzating.

## Mashqlar

:::: ex o‘rta | Qimmat amallarga chegara
Saytning nginx sozlamasini to‘ldiring:

- `/api/search` — bitta manzildan daqiqasiga 30 ta, birdan 10 tagacha (kechiktirmasdan), ortig‘iga `429`;
- `/api/login` — daqiqasiga 10 ta, `burst=5`;
- API’ga kutish chegarasi: `proxy_read_timeout` 5 soniyadan oshmasin (ikkalasida ham);
- so‘rov tanasi 1 MB dan oshmasin (butun serverda).
::: ans
```nginx
limit_req_zone $binary_remote_addr zone=qidiruv:10m rate=30r/m;
limit_req_zone $binary_remote_addr zone=kirish:10m rate=10r/m;

server {
    listen 80;
    client_max_body_size 1m;
    limit_req_status 429;
    proxy_read_timeout 5s;

    location /api/search { limit_req zone=qidiruv burst=10 nodelay; proxy_pass http://127.0.0.1:3000; }
    location /api/login  { limit_req zone=kirish burst=5 nodelay;  proxy_pass http://127.0.0.1:3000; }
    location / { proxy_pass http://127.0.0.1:3000; }
}
```
CDN ortida `$binary_remote_addr` — CDN manzili bo‘lib qoladi. Haqiqiy mijozni `real_ip` moduli bilan tiklang ([3-tom, 10-bob](#t3-bob-10)).
:::
::::

:::: ex o‘rta | Konteynerni qulflash
Berilgan `compose.yaml` ishlaydi, lekin juda ochiq. Tuzating: oddiy foydalanuvchi (`1000:1000`), disk faqat o‘qish uchun va `/tmp` xotirada, hamma maxsus huquqlar olingan, `no-new-privileges`, xotira chegarasi bor. Baza porti tashqariga ochilmasin, `docker.sock` va `privileged` olib tashlansin. Bazaning paroli faylda ochiq yozilmasin.
::: ans
```yaml
services:
  api:
    image: ghcr.io/app/api:1.42
    user: "1000:1000"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 512m
    ports: ["127.0.0.1:3000:3000"]
    environment:
      DATABASE_URL: ${DATABASE_URL:?kerak}
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?kerak}
    volumes: ["pgdata:/var/lib/postgresql"]
volumes:
  pgdata:
```
`docker.sock` berilgan konteyner yangi, cheklovsiz konteyner ocha oladi, ya’ni butun serverga egalik qiladi.
:::
::::

:::: ex o‘rta | Xatni kim yubordi?
`dmarc({ from, spf, dkim, policy })` yozing. `from` — xatdagi domen; `spf = { pass, domain }`, `dkim = { pass, domain }` — tekshiruv natijasi va **qaysi domen** uchun; `policy` — DMARC yozuvi matni yoki `null`.

- Xat o‘tadi, agar SPF **yoki** DKIM o‘tgan bo‘lsa **va** o‘sha domen `from` bilan mos kelsa (bir xil yoki uning ichki domeni);
- o‘tsa — `'yetkaz'`;
- o‘tmasa — yozuvdagi `p=`: `none` → `'yetkaz'`, `quarantine` → `'spam'`, `reject` → `'rad'`;
- yozuv yo‘q yoki `p` o‘qib bo‘lmasa — `'yetkaz'`.
::: ans
```js
function dmarc({ from, spf, dkim, policy }) {
  const same = d => !!d && (d === from || d.endsWith('.' + from))
  if ((spf.pass && same(spf.domain)) || (dkim.pass && same(dkim.domain))) return 'yetkaz'
  const p = /(?:^|;)\s*p\s*=\s*(\w+)/i.exec(policy ?? '')?.[1]?.toLowerCase()
  return { quarantine: 'spam', reject: 'rad' }[p] ?? 'yetkaz'
}
```
“Mos kelsa” sharti eng muhimi: firibgar **o‘z** domeni uchun SPF’dan bemalol o‘tadi, lekin u `from` dagi domen emas.
:::
::::

:::: ex oson | Egasiz qolgan nomlar
`dangling(records, live)` yozing. `records` — `{ name, type, target }`, `live` — hozir ishlab turgan manzillar to‘plami (`Set`). Natija: `CNAME` bo‘lib, manzili `live` da yo‘q yozuvlar nomlari. Oxiridagi nuqta (`sahifa.bulut.com.`) va katta harf farq qilmasin.
::: ans
```js
const norm = s => s.toLowerCase().replace(/\.$/, '')
function dangling(records, live) {
  const ok = new Set([...live].map(norm))
  return records.filter(r => r.type === 'CNAME' && !ok.has(norm(r.target))).map(r => r.name)
}
```
Buni har kecha ishga tushirib, natija bo‘sh bo‘lmasa xabar yuboring. Besh qatorlik himoya.
:::
::::

::: q
1. Nega DDoS’ni IP bloklash bilan to‘xtatib bo‘lmaydi?
   = So‘rovlar minglab begona qurilmadan keladi, har biridan bir nechta. Yukni oldindagi katta tarmoq yutadi. [Simulyatsiya](#lab-ddos)
2. Hujum 10 daqiqada tugasa, qaysi himoya foyda beradi?
   = Faqat doim yoqiq va avtomatik himoya. Odam ulgurmaydi.
3. SSH’da parolni o‘chirish nima beradi?
   = Parol terish ma’nosini yo‘qotadi: faqat kalit fayli bor odam kiradi.
4. Serverdan chiqishni cheklash nega kerak?
   = Hujumchi ichkariga kirgan taqdirda ham ma’lumotni olib chiqa olmaydi va buyruq ololmaydi.
5. Konteynerda `root` bo‘lmaslik nega muhim, u baribir ajratilgan-ku?
   = Ajratish mukammal emas. Root bo‘lsa, yadro xatosi yoki noto‘g‘ri sozlama orqali serverga chiqish osonlashadi.
6. Subdomain takeover qanday bo‘ladi va tartib nega muhim?
   = Xizmat o‘chirilgan, DNS yozuvi qolgan. Begona shu nomni egallaydi. Avval DNS, keyin xizmat o‘chiriladi.
7. SPF o‘tdi, lekin xat baribir soxta. Qanday?
   = SPF firibgarning o‘z domeni uchun o‘tgan. DMARC domen `from` bilan mos kelishini tekshiradi.
:::

::: src
- [Cloudflare: DDoS hisoboti, 2026 Q3](https://blog.cloudflare.com/ddos-threat-report-2026-q3/)
- [SecurityWeek: Verizon DBIR 2026](https://www.securityweek.com/verizon-dbir-2026-vulnerability-exploitation-overtakes-credential-theft-as-top-breach-vector/)
- [OWASP: Docker Security](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
- [Mozilla: SSL Configuration Generator](https://ssl-config.mozilla.org/)
- [CA/Browser Forum: sertifikat muddatlari](https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/)
- [RFC 9989: DMARC](https://www.rfc-editor.org/rfc/rfc9989)
- [nginx: limit_req](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)
:::
