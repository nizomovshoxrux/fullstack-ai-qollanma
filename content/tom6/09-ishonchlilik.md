---
num: 9
title: Ishonchlilik: SLO, degradatsiya va falokatdan tiklanish
short: Ishonchlilik
en: Reliability — SLOs, graceful degradation, disaster recovery, real outages
zone: coral
zonename: Taqsimlangan tizim
roadmap: System Design: 17, 24–25-haftalar
time: 6–7 soat
versions: PostgreSQL 19 PITR · OpenTelemetry · 2025–2026 hodisalari
lead: Hamma narsa bir kun buziladi: disk, data-markaz, tashqi xizmat, o‘zingiz chiqargan yangi versiya. Ishonchli tizim — hech qachon buzilmaydigan emas, balki buzilganini foydalanuvchi deyarli **sezmaydigan** tizim. Bobda qancha ishonchlilik yetarli ekanini hisoblash, bitta xato butun tizimga tarqalmasligi, ma’lumotni tiklash va katta kompaniyalarda 2025–2026-yillarda bo‘lgan haqiqiy hodisalar tushuntiriladi.
---

::: oddiy server / Nosozlik / bo‘ladi | darvoza / To‘siqlar / tarqatmaydi | javon / Zaxira / o‘rnini bosadi
Shifoxonada chiroq o‘chsa, generator ishga tushadi va bemor sezmaydi. Chiroq hech qachon o‘chmaydi, deb va’da berib bo‘lmaydi. O‘chganini bemor sezmaydigan qilish esa mumkin. Ishonchli tizim — nosozliksiz emas, nosozlikka tayyor tizim.
- Qancha ishonchlilik yetarli — hisoblaysiz
- Bitta xato hammasini yiqitmaydigan qilasiz
- Tiklash rejasini tuzib, mashq qilasiz
:::

## Qancha “to‘qqiz” kerak

**Mavjudlik** — tizim vaqtning necha foizida ishlab turishi. “Uchta to‘qqiz” degani 99,9 %. Kerakli sonni oldindan kelishib olish kerak: ortig‘i ham isrof.

| Mavjudlik | Oyiga ishlamaydi | Yiliga | Buning uchun nima kerak |
|---|---|---|---|
| 99 % | 7,2 soat | 3,7 kun | Bitta server, kunduzi kimdir qaraydi |
| 99,9 % | 43 daqiqa | 8,8 soat | Bitta ortiqcha server, bazaning zaxirasi, ogohlantirish, tez qaytarish |
| 99,95 % | 22 daqiqa | 4,4 soat | Bir nechta data-markaz, zaxiraga o‘zi o‘tish |
| 99,99 % | 4,3 daqiqa | 53 daqiqa | Odam ulgurmaydi: hammasi o‘zi, bir nechta shaharda |

Har qo‘shilgan to‘qqiz taxminan 10 barobar qimmat. Foydalanuvchining uyidagi interneti esa 99,5 % ishlaydi, undan ancha yuqorisini u baribir sezmaydi.

::: sim mavjudlik | Avval umumiy raqamga qarang. So‘ng API’ni ikkita qiling (×2) va email bilan AI’ni “shart emas” qiling — qaysi biri ko‘proq foyda berdi?
:::

Ikkita hisob bor:

- **Ketma-ket** (hammasi kerak): ko‘paytiriladi. Beshta 99,9 % lik qism birgalikda 99,5 %.
- **Yonma-yon** (bittasi yetadi): `1 − (1 − a)ⁿ`. Ikkita 99 % lik server birgalikda 99,99 %, lekin faqat ular **alohida-alohida** o‘chsa. Bitta binoda tursa yoki ikkalasiga bir xil xato kod chiqarilsa, birga o‘chadi.

Shuning uchun eng arzon yo‘l ko‘pincha nusxa qo‘shish emas, **majburiy qismlarni kamaytirish**: AI o‘chsa ham, vazifa ochilsin.

### SLI, SLO, SLA va xato budjeti

- **SLI** — o‘lchov: so‘rovlarning necha foizi muvaffaqiyatli va 0,3 soniyadan tez.
- **SLO** — jamoaning o‘z maqsadi: 30 kunda 99,9 %.
- **SLA** — mijozga shartnomadagi va’da, buzilsa, pul qaytariladi. Odatda SLO’dan pastroq qo‘yiladi.
- **Xato budjeti** — maqsadgacha qolgan qism: oyiga 43 daqiqa to‘xtash mumkin. Budjet bor ekan, yangi narsalarni tez-tez chiqaring. Tugasa, yangi imkoniyatlar kutadi va ishonchlilik ustida ishlanadi. Shunda “tezroq chiqaramiz” va “avval tuzatamiz” degan bahsni raqam hal qiladi.

Burn rate va alertlar — [3-tom, 12-bob](#t3-bob-12).

## Nosozlik qanday tarqaladi

Eng xavflisi — kichik xatoning butun tizimga tarqalishi:

1. AI xizmati sekinlashdi: 2 soniya o‘rniga 30 soniya.
2. Serverda kutayotgan so‘rovlar yig‘ilib, joy tugadi.
3. AI’ga aloqasi yo‘q so‘rovlar ham rad etila boshladi.
4. “Ishlayapsanmi?” degan tekshiruvga ham javob bo‘lmadi va serverlar o‘chirildi.
5. Qolgan serverlarga yuk ko‘payib, ular ham to‘xtadi.
6. Hamma odam bir vaqtda qayta urinmoqda (**thundering herd**), endigina yongan server ham darhol to‘ladi.

Bu **kaskadli yiqilish** deyiladi: domino toshlaridek. [Simulyatorning 9-topshirig‘ida](#lab-arxitektura) uni o‘zingiz ko‘rib, to‘xtatasiz.

::: sim himoya-zanjiri | Uch vaziyat: bir lahzalik xato, yiqilgan va sekinlashgan hamkor — har birini boshqa himoya ushlaydi.
:::

Har birining kodi — [2-tom, 11-bob](#t2-bob-11). Bu yerda qoidalar:

- **Ichkariga qarab kamroq kuting.** Brauzer 10 s, server 8 s, baza 3 s. Teskari bo‘lsa, odam ketib qolgan so‘rov ustida ishlayverasiz.
- **Qayta urinish faqat bitta joyda.** Uch joyda uch martadan qilinsa, 27 barobar ko‘p so‘rov.
- **Qayta urinishlarni cheklang.** Ular hamma so‘rovlarning 10 foizidan oshmasin.
- **Rad etish ham yordam.** Joy qolmasa, darhol `503` va “birozdan keyin urining” deng. 30 soniya kuttirib, keyin xato berishdan yaxshi. Muhim so‘rovlar eng oxirida rad etilsin (**load shedding**, mashqda).

## Chiroyli degradatsiya

**Bu nima.** Bitta qism o‘chganda butun saytni to‘xtatmaslik, shunchaki kamroq imkoniyat bilan ishlab turish.

| Nima o‘chdi | Foydalanuvchi nimani ko‘radi |
|---|---|
| AI xizmati | “Xulosa hozir mavjud emas” va matnning boshi. Vazifalar ishlaydi |
| Qidiruv | Oddiyroq qidiruv yoki oxirgi ochilganlar |
| Redis | Sayt sekinroq |
| Email xizmati | “Xat biroz kechikadi” |
| Asosiy baza (almashayotganda) | 30 soniya faqat o‘qish: “O‘zgarishlar vaqtincha saqlanmaydi” |

Har qator uchun javob oldindan yozilsin va **sinab ko‘rilsin**. Sinalmagan zaxira yo‘l o‘zi yangi xato bo‘ladi.

## Falokatdan tiklanish (DR)

::: sim tiklanish | Zaxira usulini almashtiring, baza hajmini suring va “tiklash har uch oyda sinab ko‘riladi” belgisini olib tashlang.
:::

**RPO** — qancha vaqtlik ma’lumot yo‘qoladi, **RTO** — qancha vaqt ishlamaymiz.

| Usul | RPO | RTO | Narxi | Nima |
|---|---|---|---|---|
| Zaxira nusxadan tiklash | Soatlar (WAL bilan daqiqalar) | Soatlar | Past | Nusxa boshqa shaharda, server yo‘q |
| Pilot light | Daqiqalar | 10–60 daqiqa | O‘rta | Bazaning nusxasi yoniq, qolgani o‘chiq |
| Warm standby | Soniyalar | Daqiqalar | Yuqori | Butun tizimning kichik nusxasi yoniq turadi |
| Active-active | ~0 | ~0 | Eng yuqori | Ikki shahar birga ishlaydi, ma’lumotni bir xil ushlash qiyin |

Ko‘p loyihaga birinchisi yetadi, agar **to‘g‘ri** qilinsa:

```bash
# PostgreSQL: har kecha to‘liq nusxa + uzluksiz WAL arxivi = istalgan soniyaga qaytish (PITR)
pgbackrest --stanza=main --type=full backup
pgbackrest --stanza=main --type=time --target="2026-12-24 13:59:00+05" restore
```

::: izoh
`--type=full backup` :: Bazaning to‘liq nusxasini oladi.
`--type=time --target="2026-12-24 13:59:00+05" restore` :: Bazani aynan shu daqiqadagi holatiga qaytaradi.
:::

**Tiklab ko‘rilmagan nusxa — nusxa emas.** Har oy o‘zi sinasin: oxirgi nusxani bo‘sh serverga tiklash, qatorlar sonini solishtirish, ketgan vaqtni yozish. O‘sha vaqt — sizning haqiqiy RTO’ngiz.

Yana ikki narsa unutiladi: **kalit va sozlamalar** (baza tiklandi, shifrlash kaliti esa yo‘q) va **kirish huquqi** (hamma parollar o‘sha o‘chgan tizimning ichida).

## Haqiqiy hodisalar

Hammasi kompaniyalarning o‘z hisobotlaridan. O‘ng ustunda — o‘zingizda nimani tekshirish kerak.

| Hodisa | Nima bo‘ldi | Nimani o‘rganamiz |
|---|---|---|
| **AWS us-east-1**, 2025-oktabr | Avtomatik dasturdagi xato DynamoDB manzilini **bo‘sh** qoldirdi. Unga bog‘liq boshqa xizmatlar ham to‘xtadi, ba’zi mijozlarda 15 soatgacha | Avtomatik dastur ham cheklansin: “hammasini o‘chir” degan ishni rad etsin |
| **Cloudflare**, 2025-noyabr | Baza ruxsatlari o‘zgardi → so‘rov takroriy qatorlar qaytardi → sozlama fayli ikki barobar kattalashib, chegaradan oshdi → dastur to‘xtadi. ~3 soat | O‘zingiz yasagan faylni ham begonanikidek tekshiring. Xato bo‘lsa, oxirgi yaxshi nusxa bilan ishlang |
| **Azure East US**, 2026-aprel | Bitta data-markazda muammo chiqdi, zaxiraga o‘tish oxirigacha bormadi. 12+ soat | Zaxiraga o‘tish sinalmagan bo‘lsa, yo‘q deb hisoblang |
| **GitHub**, 2026-aprel | Bitta loyihani tuzatish skripti himoyasiz ishga tushdi va qidiruvdan ~1,8 mlrd hujjatni o‘chirdi | Xavfli skript avval nima qilishini ko‘rsatsin (`--dry-run`) va nechta qatorga tegishi cheklansin |
| **Railway**, 2026-may | Bulut kompaniyasi hisobni ogohlantirmasdan to‘xtatdi. ~8 soat | Bulutdagi hisobning o‘zi ham o‘chishi mumkin. Zaxira nusxa boshqa joyda tursin |

Umumiy sabab — disk yonishi emas, **o‘zgarish**: yangi versiya, sozlama, skript. Shuning uchun eng foydalisi — bosqichma-bosqich chiqarish va tez qaytarish ([11-bob](#t6-bob-11)).

### Hodisadan keyin

**Postmortem** — hodisa tahlili. U aybdorni emas, **sababni** qidiradi: nima bo‘ldi, kimga ta’sir qildi, nega kech sezildi, nega uzoq davom etdi va 3–5 ta aniq vazifa (kim va qachongacha). “Ehtiyotroq bo‘lamiz” — vazifa emas. “Skript 1 000 qatordan ko‘pini o‘zgartirsa, tasdiq so‘raydi” — vazifa.

## Ataylab buzish

Falokatni kutmang, ish kunida, nazorat ostida o‘zingiz yarating: bitta serverni o‘chiring, Redis’ni to‘xtating, bazani sekinlashtiring, AI kalitini noto‘g‘ri qiling. Boshlashdan oldin nima bo‘lishini yozib qo‘ying: “hech kim sezmaydi”. Ko‘pincha boshqacha chiqadi, foydasi ham shunda.

## Tipik xatolar

- **“Ishlayapsanmi?” tekshiruvi hamma narsani tekshiradi.** Email xizmati o‘chdi → hamma server “kasal” deb topildi → butun sayt to‘xtadi. Bu tekshiruv faqat dasturning o‘ziga qarasin.
- **Zaxira bitta binoda.** Uchta server bitta chiroqqa bog‘liq.
- **Zaxira nusxa o‘sha hisobda.** Hujumchi yoki adashgan xodim ikkalasini birga o‘chiradi.
- **Maqsad — 100 %.** Unda hech narsani o‘zgartirib bo‘lmaydi.
- **100 % maqsad.** Budjeti nol bo‘lgan jamoa deploy qilmaydi.

## Mashqlar

:::: ex o‘rta | To‘qqizlarni hisoblash
Uch funksiya yozing (mavjudlik — 0…1 oralig‘ida):

- `serial(list)` — hammasi kerak bo‘lgan zanjir;
- `parallel(a, n)` — `n` ta mustaqil nusxadan bittasi yetadi;
- `downtime(a, days)` — shu davrda ishlamagan **daqiqalar**, bitta kasr raqamgacha yaxlitlangan.

So‘ng `system(parts, days)`: `parts` — `{ a, n = 1, optional = false }` massivi. `optional` qismlar zanjirga kirmaydi. Natija: `{ availability, minutes, worst }`, `worst` — majburiy qismlar orasida eng ko‘p vaqt yo‘qotadiganining **indeksi**.
::: ans
```js
const serial = list => list.reduce((p, a) => p * a, 1)
const parallel = (a, n) => 1 - (1 - a) ** n
const downtime = (a, days) => Math.round((1 - a) * days * 1440 * 10) / 10
function system(parts, days) {
  const eff = parts.map(p => (p.optional ? null : parallel(p.a, p.n ?? 1)))
  const need = eff.filter(a => a !== null)
  const availability = serial(need)
  const worst = need.length ? eff.indexOf(Math.min(...need)) : -1
  return { availability, minutes: downtime(availability, days), worst }
}
```
Formula **mustaqil** nosozliklarni faraz qiladi. Noto‘g‘ri migratsiya hamma nusxani birdan yiqitadi — shuning uchun hisoblangan 99,999 % haqiqatda hech qachon chiqmaydi.
:::
::::

:::: ex o‘rta | AI jim qoldi
400 so‘rov/s, 6 % i AI’ga boradi (javob ~2,5 s). 20-soniyada AI provayder **jim** qoladi. API sig‘imi — nusxasiga 100 ta ochiq so‘rov (`inflight: 100`, o‘zgartirmang). Talab:

- oddiy sahifalarda (`read`) xato 0,5 % gacha;
- umumiy xato 1 % gacha: AI’siz ham biror javob qaytsin;
- oxirgi 20 soniyada `ask` yo‘li 2 soniyadan tez javob bersin;
- API 6 nusxadan oshmasin.
::: ans
```yaml
components:
  lb:  { type: lb, managed: true }
  api: { type: service, replicas: 5, size: s, inflight: 100 }
  db:  { type: db, size: m }
  ai:  { type: external, latency: 2500, timeout: 8000, breaker: true, fallback: true }

routes:
  read: { path: [lb, api, db], share: 0.94 }
  ask:  { path: [lb, api, db, ai], share: 0.06 }
```
24 ta AI so‘rovi/s × 30 s (standart kutish) = 720 ochiq so‘rov > 500. `timeout: 8000` bilan — 192. Undan keyin breaker ochiladi va so‘rovlar umuman ketmaydi: javob darhol, o‘rniga zaxira matn. Uchalasi birga kerak: timeout’siz breaker hech narsani sezmaydi, fallback’siz esa foydalanuvchi xato ko‘radi.
:::
::::

:::: ex qiyin | Zona o‘chsa ham
Butun data-markaz o‘chsa ham ishlab turadigan tizim yozing. Soniyasiga 300 so‘rov, 90 % i o‘qish. Uch sinov:

1. oddiy kun — p95 150 ms gacha, xatosiz;
2. 25-soniyada bitta **data-markaz** (zona) o‘chadi, undagi serverlar va baza bilan — 120 soniyalik sinovda xato 10 % dan, to‘xtash 30 soniyadan oshmasin;
3. 25-soniyada bitta API serveri o‘chadi — xato 1 % gacha.

O‘chsa hammasini to‘xtatadigan qism (SPOF) bo‘lmasin. Pul — oyiga **$215** gacha. Nomlar: `lb`, `api`, `cache`, `db`; kesh `hit` 0.8 dan oshmasin.
::: ans
```yaml
components:
  lb:    { type: lb, managed: true }
  api:   { type: service, replicas: 6, size: s, zones: 3 }
  cache: { type: cache, hit: 0.8, replicas: 2, zones: 2 }
  db:    { type: db, size: s, standby: true }

routes:
  read:  { path: [lb, api, cache, db], share: 0.9 }
  write: { path: [lb, api, db], share: 0.1, write: true }
```
6 nusxa uch zonada: bittasi ketsa 4 tasi qoladi — 300 × 8 ms = 2,4 yadro, 60 %. Baza almashguncha ~25 soniya faqat keshdan o‘qish ishlaydi — bu vaqt xatolarning asosiy manbai. RTO’ni qisqartirish uchun keyingi qadam: failover paytida yozishlarni navbatga olish.
:::
::::

:::: ex qiyin | Avval keraksizini rad et
`createShedder({ capacity })` yozing. Tizim bir vaqtda ko‘pi bilan `capacity` ta so‘rovni ko‘taradi. Muhimlik: `critical` (to‘lov, kirish), `normal` (sahifalar), `background` (hisobot, oldindan yuklash).

- `enter(priority)` — qabul qilinsa `{ ok: true, leave }`, rad etilsa `{ ok: false, status: 503, retryAfter }`;
- chegaralar **band joylar ulushi** bo‘yicha: `background` — faqat band joy `capacity` ning 60 % idan **kam** bo‘lsa, `normal` — 85 % idan kam bo‘lsa, `critical` — to‘lguncha;
- `retryAfter` (soniya): `background` — 30, `normal` — 5, `critical` — 1;
- `leave()` joyni bo‘shatadi, ikki marta chaqirilsa ikkinchisi hech narsa qilmaydi;
- `stats()` — `{ active, rejected: { critical, normal, background } }`. Noma’lum muhimlik — `normal` deb olinadi.
::: ans
```js
function createShedder({ capacity }) {
  const LIMIT = { critical: 1, normal: 0.85, background: 0.6 }, WAIT = { critical: 1, normal: 5, background: 30 }
  let active = 0
  const rejected = { critical: 0, normal: 0, background: 0 }
  return {
    enter(priority) {
      const p = Object.hasOwn(LIMIT, priority) ? priority : 'normal'
      if (active >= capacity * LIMIT[p]) { rejected[p]++; return { ok: false, status: 503, retryAfter: WAIT[p] } }
      active++
      let left = false
      return { ok: true, leave() { if (!left) { left = true; active-- } } }
    },
    stats: () => ({ active, rejected: { ...rejected } }),
  }
}
```
To‘lib ketgan tizimda “hammaga teng” — hammaga yomon. 40 % joy to‘lov va kirish uchun doim saqlanadi. `Object.hasOwn` — `enter('constructor')` kabi kirishdan himoya.
:::
::::

:::: ex o‘rta | Tiklash rejasi
Kichik klinika tizimi: bitta server, PostgreSQL, S3’dagi fayllar. Talab: RPO 5 daqiqa, RTO 1 soat, byudjet — oyiga qo‘shimcha $40. Rejani yozing: nima, qayerga, qanchalik tez-tez nusxalanadi, tiklash qadamlari va rejani qanday tekshirasiz.
::: ans
**Nusxalash.** Har kecha to‘liq nusxa + uzluksiz WAL arxivi (`pgBackRest`, `archive_timeout = 60s`) → boshqa provayderdagi S3, alohida hisob, o‘chirishdan himoya (object lock) 30 kun. Fayllar — bucket versiyalash + boshqa regionga replikatsiya. Sozlama va infratuzilma — Git’da (Compose/Terraform), sirlar — parol menejerida, ikki odamda.

**Tiklash.** 1) hodisani e’lon qilish; 2) skript bilan yangi server (10 daq); 3) `pgbackrest restore --type=time` (20 daq, 50 GB); 4) ilovani ishga tushirish, `/ready`; 5) DNS (TTL 60 s); 6) nazorat ro‘yxati: kirish, navbat olish, fayl ochish.

**Tekshirish.** Har oyda avtomatik tiklash: vaqt va qatorlar soni yoziladi, muvaffaqiyatsiz bo‘lsa alert. Yiliga ikki marta — to‘liq mashq, boshqa odam bajaradi. WAL arxivi 10 daqiqa yangilanmasa — alert: aks holda RPO jimgina buziladi.
:::
::::

::: q
1. Beshta 99,9 % lik qism ketma-ket. Umumiy mavjudlik?
   = 0,999⁵ ≈ 99,5 % — oyiga ~3,6 soat. Yaxshilash yo‘li: qismni ikkilantirish yoki uni majburiy zanjirdan chiqarish. [Hisoblang](#lab-mavjudlik)
2. Xato budjeti nima va u jamoaga nima beradi?
   = 100 % − SLO: ruxsat etilgan ishlamaslik. Bor bo‘lsa — tez deploy va tajriba, tugasa — ishonchlilik ishi. Tezlik va barqarorlik bahsini raqam hal qiladi.
3. Kaskadli yiqilish qanday boshlanadi va nima to‘xtatadi?
   = Sekin bog‘liqlik ulanishlarni band qiladi, yuk qolganlarga o‘tadi, qayta urinishlar uni ko‘paytiradi. Timeout, breaker, bulkhead, retry budjeti va load shedding to‘xtatadi.
4. Nega retry faqat bitta qatlamda bo‘lishi kerak?
   = Ko‘payadi: mijoz, gateway va servis 3 martadan urinsa — bitta so‘rov 27 taga aylanadi, aynan tizim qiynalayotgan paytda.
5. RPO 5 daqiqa bo‘lsa, tungi backup yetadimi?
   = Yo‘q: 24 soatgacha yo‘qotish mumkin. Uzluksiz WAL arxivi (PITR) yoki replika kerak — replika esa xato o‘chirishdan himoya qilmaydi.
6. Yirik hodisalarning ko‘pi nimadan boshlanadi?
   = O‘zgarishdan: sozlama, deploy, avtomatika yoki skript. Shuning uchun bosqichma-bosqich chiqarish, tekshiruv va tez rollback zaxira serverdan ko‘proq foyda beradi.
7. Liveness tekshiruviga baza ulanishini qo‘shsangiz nima bo‘ladi?
   = Baza bir lahza uzilsa, hamma nusxa qayta ishga tushiriladi — muammo kattalashadi. Bog‘liqliklar readiness’da (va ehtiyotkorlik bilan), liveness’da — faqat jarayon.
:::

::: src
- [Google SRE Book: Embracing Risk](https://sre.google/sre-book/embracing-risk/)
- [Google SRE Book: Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/)
- [AWS: Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)
- [PostgreSQL: Continuous Archiving and PITR](https://www.postgresql.org/docs/19/continuous-archiving.html)
- [InfoQ: AWS DynamoDB hodisasi tahlili, 2025](https://www.infoq.com/news/2025/11/aws-dynamodb-outage-postmortem)
- [Cloudflare: 2025-yil 18-noyabr hodisasi](https://blog.cloudflare.com/18-november-2025-outage/)
- [IncidentHub: 2026-yil birinchi yarmi hisoboti](https://blog.incidenthub.cloud/h1-2026-cloud-saas-reliability-report)
:::
