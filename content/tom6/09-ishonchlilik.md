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
lead: Hamma narsa bir kun ishlamay qoladi: disk, zona, DNS, AI provayder, sizning oxirgi deploy’ingiz. Ishonchli tizim — yiqilmaydigan tizim emas, balki yiqilganini foydalanuvchi deyarli sezmaydigan tizim. Bu bobda qancha ishonchlilik yetarli ekanini hisoblaysiz va eng katta kompaniyalar 2025–2026-yillarda nimadan yiqilganini ko‘rasiz.
---

## Qancha “to‘qqiz” kerak

**Vazifasi.** Mavjudlikni kelishilgan songa aylantirish — ortig‘i ham isrof.

| Mavjudlik | Oyiga ishlamaydi | Yiliga | Nima kerak |
|---|---|---|---|
| 99 % | 7,2 soat | 3,7 kun | Bitta server, kunduzi kimdir qaraydi |
| 99,9 % | 43 daqiqa | 8,8 soat | N + 1, standby, alert, tez rollback |
| 99,95 % | 22 daqiqa | 4,4 soat | Bir nechta zona, avtomatik failover |
| 99,99 % | 4,3 daqiqa | 53 daqiqa | Odam ulgurmaydi: hammasi avtomatik, bir nechta region |

Har qo‘shimcha to‘qqiz — taxminan 10 baravar qimmat. Foydalanuvchining Wi-Fi’si esa 99,5 % ishlaydi: undan ancha yuqorisini u baribir sezmaydi.

::: sim mavjudlik | Avval umumiy raqamga qarang. So‘ng API’ni ikkilantiring va email bilan AI’ni “shart emas” qiling — qaysi biri ko‘proq foyda berdi?
:::

Ikki formula, xolos:

- **Ketma-ket** (hammasi kerak): ko‘paytma. 99,9 % × 5 ta qism = 99,5 %.
- **Parallel** (bittasi yetadi): `1 − (1 − a)ⁿ`. Ikkita 99 % = 99,99 % — agar ular **mustaqil** yiqilsa. Bir xil kod, bir xil konfiguratsiya, bitta zona — mustaqil emas.

Shuning uchun eng arzon yo‘l ko‘pincha takrorlash emas, **zanjirni qisqartirish**: AI yo‘q bo‘lsa ham vazifa ochilsin.

### SLI, SLO, SLA va xato budjeti

- **SLI** — o‘lchov: muvaffaqiyatli va 300 ms dan tez so‘rovlar ulushi.
- **SLO** — ichki maqsad: 30 kunda 99,9 %.
- **SLA** — mijoz bilan shartnoma, buzilsa pul qaytariladi. SLO’dan bo‘shroq qo‘yiladi.
- **Xato budjeti** — `100 % − SLO`. Oyiga 43 daqiqa — sarflash mumkin bo‘lgan pul. Bor bo‘lsa — tez-tez deploy, tajriba. Tugasa — yangi funksiya to‘xtaydi, ishonchlilik ustida ishlanadi. Bu dasturchi va biznes o‘rtasidagi bahsni raqamga aylantiradi.

Burn rate va alertlar — [3-tom, 12-bob](#t3-bob-12).

## Nosozlik qanday tarqaladi

Eng xavfli hodisa — kichik xatoning zanjirli ko‘payishi:

1. AI provayder sekinlashdi: 2 s o‘rniga 30 s.
2. API’da ochiq so‘rovlar yig‘ildi, sig‘im tugadi.
3. AI’ga aloqasi yo‘q so‘rovlar ham rad etila boshladi.
4. Sog‘liq tekshiruvi javob olmadi → nusxalar “kasal” deb o‘chirildi.
5. Qolgan nusxalarga yuk ko‘paydi → ular ham yiqildi.
6. Hamma mijoz bir vaqtda qayta urinmoqda (**thundering herd** — “poda bosib kelishi”) → tiklangan nusxa ham darhol cho‘kadi.

Bu **kaskadli yiqilish**. [Simulyatorning 9-topshirig‘ida](#lab-arxitektura) uni o‘zingiz yaratib, to‘xtatasiz.

::: sim himoya-zanjiri | Uch vaziyat: bir lahzalik xato, yiqilgan va sekinlashgan hamkor — har birini boshqa qavat ushlaydi.
:::

Har birining kodi — [2-tom, 11-bob](#t2-bob-11). Bu yerda dizayn qoidalari:

- **Timeout zanjirda kamayib boradi.** Mijoz 10 s, API 8 s, baza 3 s. Teskari bo‘lsa, mijoz ketib bo‘lgan so‘rov ustida ishlayverasiz.
- **Retry faqat bitta qatlamda.** Uch qatlam 3 martadan urinsa — 27 baravar yuk.
- **Retry budjeti.** Qayta urinishlar jami so‘rovning 10 % idan oshmasin.
- **Rad etish — ham xizmat.** To‘lib ketganda `503 + Retry-After` darhol qaytarish 30 soniya kuttirib, baribir yiqitishdan yaxshi. Muhim so‘rovlar oxirida rad etiladi (**load shedding**, mashqda).

## Chiroyli degradatsiya

**Vazifasi.** Qism yo‘qolganda ishni to‘xtatmasdan, sifatni pasaytirish.

| Yo‘qoldi | Foydalanuvchi ko‘radi |
|---|---|
| AI provayder | “Xulosa hozir mavjud emas” + matnning birinchi jumlalari. Vazifalar ishlaydi |
| Qidiruv | Oddiy `ILIKE` qidiruv yoki oxirgi ochilganlar |
| Redis | Sekinroq; rate limit xotirada |
| Email xizmati | “Xat biroz kechikadi”, navbatda turadi |
| Asosiy baza (failover) | 30 soniya faqat o‘qish: “O‘zgarishlar vaqtincha saqlanmaydi” |

Har qator uchun oldindan javob bo‘lsin va **sinab ko‘rilgan** bo‘lsin. Sinalmagan fallback — ikkinchi xato manbai.

## Falokatdan tiklanish (DR)

::: sim tiklanish | Strategiyani almashtiring, baza hajmini suring va “mashq qilinadi” belgisini olib tashlab ko‘ring.
:::

| Strategiya | RPO | RTO | Narx | Nima |
|---|---|---|---|---|
| Backup va tiklash | soatlar (WAL bilan — daqiqalar) | soatlar | past | Nusxalar boshqa regionda, server yo‘q |
| Pilot light | daqiqalar | 10–60 daq | o‘rta | Baza replikasi yoniq, qolgani o‘chiq |
| Warm standby | soniyalar | daqiqalar | yuqori | Kichraytirilgan to‘liq nusxa ishlab turadi |
| Active-active | ~0 | ~0 | eng yuqori | Ikki region birga xizmat qiladi — izchillik muammosi bilan |

Ko‘pchilik mahsulotga birinchisi yetadi, lekin **to‘g‘ri** bajarilsa:

```bash
# PostgreSQL: har kecha to‘liq nusxa + uzluksiz WAL arxivi = istalgan soniyaga qaytish (PITR)
pgbackrest --stanza=main --type=full backup
pgbackrest --stanza=main --type=time --target="2026-12-24 13:59:00+05" restore
```

**Tiklab ko‘rilmagan backup — backup emas.** Har oy avtomatik: oxirgi nusxani bo‘sh serverga tiklash, qatorlar sonini solishtirish, ketgan vaqtni yozish. Shu vaqt — sizning haqiqiy RTO’ngiz.

Yana ikki narsa unutiladi: **sirlar va sozlamalar** (baza tiklandi, lekin shifrlash kaliti yo‘q) va **kirish huquqi** (hamma parollar yiqilgan tizimning o‘zida).

## Haqiqiy hodisalar

Hammasi rasmiy tahlillardan. O‘ng ustun — o‘zingiznikidan tekshiradigan narsa.

| Hodisa | Nima bo‘ldi | Dars |
|---|---|---|
| **AWS us-east-1**, 2025-oktabr | DNS avtomatikasidagi poyga holati DynamoDB manzilini **bo‘sh** qoldirdi. EC2, Lambda, NLB ham zanjir bo‘lib yiqildi; ayrim mijozlarda 15 soatgacha | Avtomatika ham chegaralansin: “hamma yozuvni o‘chirish”ni rad etsin |
| **Cloudflare**, 2025-noyabr | Baza ruxsatlari o‘zgardi → so‘rov takroriy qatorlar qaytardi → sozlama fayli ikki baravar kattalashdi va 200 talik limitdan oshdi → proksi yiqildi. Asosiy ta’sir ~3 soat | Ichki faylni ham foydalanuvchi kiritgandek tekshiring. Yiqilish o‘rniga — oxirgi yaxshi nusxa |
| **Azure East US**, 2026-aprel | Bitta zonada qulf uchun kurash; failover oxirigacha bormadi, qo‘lda qilingani ham. 12+ soat | Failover sinalmagan bo‘lsa — yo‘q deb hisoblang |
| **GitHub**, 2026-aprel | Bitta repo’ni tuzatish skripti himoya bayroqlarisiz ishga tushdi va qidiruv indeksidan ~1,8 mlrd hujjatni o‘chirdi | Xavfli skript: standart holatda `--dry-run`, tegadigan qatorlar chegarasi |
| **Railway**, 2026-may | Bulut provayderi hisobni ogohlantirishsiz to‘xtatdi — ~8 soat | Provayder hisobining o‘zi ham yagona nuqta. Backup boshqa joyda |

Umumiy naqsh: disk yonishi emas, **o‘zgarish** — deploy, sozlama, skript. Shuning uchun eng foydali sarmoya: bosqichma-bosqich chiqarish va tez orqaga qaytish ([11-bob](#t6-bob-11)).

### Hodisadan keyin

Postmortem — aybdorni emas, **sababni** qidiradi: vaqt chizig‘i, ta’sir, nega sezilmadi, nega uzoq davom etdi, 3–5 ta aniq vazifa (egasi va muddati bilan). “Ehtiyotroq bo‘lamiz” — vazifa emas. “Skript 1 000 qatordan ko‘pini o‘zgartirsa, tasdiq so‘raydi” — vazifa.

## Ataylab buzish

Falokatni kutmang — ish kunida, nazorat ostida yarating: bitta nusxani o‘chiring, Redis’ni to‘xtating, bazaga 200 ms kechikish qo‘shing, AI kalitini noto‘g‘ri qiling. Boshlashdan oldin taxminni yozing: “hech kim sezmaydi”. Ko‘pincha taxmin noto‘g‘ri chiqadi — aynan shu foydasi.

## Tipik xatolar

- **`/health` hamma bog‘liqlikni tekshiradi.** Email xizmati yiqildi → hamma nusxa “kasal” → butun sayt o‘chdi. Liveness — faqat jarayonning o‘zi.
- **Zaxira bitta zonada.** Uch nusxa, bitta javonda.
- **Backup o‘sha hisobda.** Hujumchi yoki adashgan admin ikkalasini birga o‘chiradi.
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
300 so‘rov/s, 90 % i o‘qish. Uch sinov:

1. oddiy kun — p95 150 ms gacha, xatosiz;
2. 25-soniyada butun **zona** o‘chadi (nusxalar va baza) — 120 soniyalik sinovda xato 10 % dan, uzilish 30 soniyadan oshmasin;
3. 25-soniyada bitta API nusxasi yiqiladi — xato 1 % gacha.

SPOF yo‘q, byudjet — oyiga **$215**. Nomlar: `lb`, `api`, `cache`, `db`; kesh `hit` 0.8 dan oshmasin.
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
