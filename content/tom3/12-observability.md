---
num: 12
title: Kuzatuv: loglar, metrikalar, treyslar, alertlar va SLO
short: Kuzatuv
en: Observability: logs, metrics, traces, alerting and SLOs
zone: amber
zonename: DevOps
roadmap: 31-hafta · capstone
time: 8–10 soat
versions: OpenTelemetry JS 3 · Prometheus 3.16 · Grafana 13 · pino 10 · Sentry 11
lead: Sayt ishlayapti. Dushanba ertalab kimdir “sekin” deb yozdi. Qaysi sahifa? Hammada shundaymi yoki bitta tashkilotdami? Bazami yoki boshqa saytmi? **Kuzatuv** bo‘lmasa, javob — taxmin. Bobda server o‘zi haqida qoldiradigan uch xil iz tushuntiriladi: **jurnal** (nima bo‘ldi), **sonlar** (qancha va qanchalik tez) va **so‘rov yo‘li** (vaqt qayerga ketdi). Keyin xatolarni yig‘ish, ogohlantirish va “qancha xatoga chidasa bo‘ladi” degan hisob.
---

::: oddiy server / Server / iz qoldiradi | protsessor / Kuzatuv / o‘lchaydi | telefon / Siz / xabar olasiz
Mashinada spidometr, yoqilg‘i ko‘rsatkichi va qizil chiroq bor. Ularsiz ham yursa bo‘ladi, faqat qachon to‘xtashini bilmaysiz. Saytning asboblari: jurnal (nima bo‘ldi), sonlar (qancha) va yo‘l (qayerda sekinlashdi). Qizil chiroq esa kechasi uyg‘otadi.
- “Sekin” degan shikoyatning sababini topasiz
- Kerakli xabar keladigan, keraksizi kelmaydigan qilasiz
- Qancha xatoga chidasa bo‘lishini hisoblaysiz
:::

## Monitoring va kuzatuv

::: sim kuzatuv | “Tungi qo‘ng‘iroq”ni tanlab, ogohlantirishdan sababigacha to‘rt qadam yuring.
:::

**Monitoring** — oldindan ma’lum savollar: “sayt ochilyaptimi?”, “xotira to‘lmadimi?”. **Kuzatuv** — kutilmagan savolga ham javob topa olish: “nega faqat 42-tashkilotda, faqat soat 9 dan keyin sekin?”. Buning uchun har yozuvda qaysi so‘rov, qaysi tashkilot va qaysi versiya ekani yozilgan bo‘lsin.

| Iz | Qaysi savolga javob beradi | Ko‘rinishi | Asboblar |
|---|---|---|---|
| **Log** (jurnal) | Aynan nima bo‘ldi? | JSON qator | pino → Loki |
| **Metrika** (son) | Qancha, qanchalik tez? | Vaqt bo‘yicha sonlar | prom-client → Prometheus |
| **Trace** (so‘rov yo‘li) | Vaqt qayerga ketdi? | Ketma-ket qadamlar | OpenTelemetry → Tempo |
| **Xato** | Qaysi xato, nechta odamda? | Xato matni va joyi | Sentry |
| **Profil** | Qaysi funksiya ko‘p protsessor oladi? | Olov grafigi | Pyroscope (kam kerak) |

## Strukturali loglar

**Nega JSON.** `console.log('user 5 created task')` dan keyin qidirib, sanab bo‘lmaydi. JSON qatorda esa har narsa o‘z nomi bilan: `{"msg":"vazifa yaratildi","taskId":"…","orgId":"42"}`. “42-tashkilotdagi hamma xatolar” degan savolga bir soniyada javob topasiz.

::: api pino({ level, redact, base }) · logger.child(bindings) ¦ pino 10
Tez jurnal kutubxonasi. `level` — qanchalik mayda narsalarni yozish, `redact` — maxfiy maydonlarni yashirish. NestJS uchun `nestjs-pino` har so‘rovni o‘zi yozadi.

```ts
// app.module.ts
LoggerModule.forRoot({
  pinoHttp: {
    level: env.LOG_LEVEL ?? 'info',
    genReqId: req => req.headers['x-request-id'] ?? randomUUID(),     // nginx’dan (10-bob) yoki yangi
    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token', '*.refreshToken'],
      censor: '[REDACTED]',
    },
    customProps: req => ({ orgId: req.user?.orgId, userId: req.user?.sub }),
    autoLogging: { ignore: req => req.url?.startsWith('/api/health') },  // health check shovqini yo‘q
  },
})

// servis ichida
this.logger.info({ taskId: task.id, projectId }, 'vazifa yaratildi')
this.logger.error({ err, jobId: job.id }, 'eksport muvaffaqiyatsiz')     // err — stack bilan seriyalanadi
```

::: izoh
`genReqId: req => …` :: So‘rov raqami: nginx berganini oladi yoki yangisini yasaydi.
`redact: {` :: Token, cookie va parol o‘rniga `[REDACTED]` yoziladi.
`customProps: req => (` :: Har qatorga tashkilot va foydalanuvchi raqamini qo‘shadi.
`autoLogging: { ignore:…` :: “Tirikmisan?” so‘rovlari yozilmaydi, ular juda ko‘p.
`this.logger.error({ err, jobId: job.id },…` :: Xatoning o‘zi obyekt bo‘lib beriladi, shunda qaysi qatorda chiqqani ham saqlanadi.
:::

**Darajalar:** `error` — kimdir qarashi kerak; `warn` — g‘alati, lekin ishlayapti; `info` — muhim voqealar; `debug` — faqat xato qidirganda.

**Tipik xato:** xatoni matnga qo‘shish (`'xato: ' + err`) — joyi yo‘qoladi; jurnalni faylga yozish — konteynerda faqat ekranga (stdout).
:::

**Raqam bilan bog‘lash.** Nginx so‘rovga raqam beradi → API uni jurnalga yozadi → navbatdagi vazifaga ham qo‘shadi → ishchining jurnalida ham shu raqam. Bitta raqam bo‘yicha butun yo‘lni topasiz.

## Metrikalar

**Bu nima.** Vaqt o‘tishi bilan o‘zgaradigan son: soniyadagi so‘rovlar, xatolar, javob vaqti, navbat uzunligi. Matn emas, son bo‘lgani uchun arzon va uzoq saqlanadi. Grafik va ogohlantirishlar shundan quriladi.

**Nimani o‘lchash kerak:**

- **Har xizmatda (RED):** nechta so‘rov, necha foizi xato, qancha vaqt oladi.
- **Har resursda (USE):** qancha band, navbat bormi, xato bormi — protsessor, xotira, ulanishlar.
- **Biznesda:** nechta ro‘yxatdan o‘tish, nechta vazifa. Server “yashil”, lekin ro‘yxatdan o‘tish nolga tushgan bo‘lishi mumkin.
- **Biznes metrikalari:** yaratilgan vazifalar, faol tashkilotlar, eksportlar — texnik grafik “yashil”, lekin ro‘yxatdan o‘tish nolga tushgan bo‘lishi mumkin.

| Turi | Nima | Misol | Qanday o‘qiladi |
|---|---|---|---|
| **Counter** | Faqat o‘sadigan son | Jami so‘rovlar | `rate(x[5m])` — soniyada qancha |
| **Gauge** | Ko‘tarilib-tushadigan son | Navbatda nechta turibdi | O‘zi |
| **Histogram** | Qiymatlar oraliqlarga bo‘lib sanalgan | Javob vaqti | `histogram_quantile(0.95, …)` |

::: api new Histogram({ name, help, labelNames, buckets }) ¦ prom-client 15
Javob vaqtini oraliqlarga bo‘lib sanaydi: 50 ms gacha nechta, 100 ms gacha nechta… Nega o‘rtachasi emas? 99 ta so‘rov 50 ms, bittasi 10 soniya bo‘lsa, o‘rtacha 150 ms — yaxshi ko‘rinadi, lekin bitta odam 10 soniya kutgan. **p95** — 100 ta so‘rovdan 95 tasi shundan tez.

```ts
const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP so‘rovlar davomiyligi',
  labelNames: ['method', 'route', 'status_class'],
  buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
})
const end = httpDuration.startTimer({ method: req.method, route: req.route?.path ?? 'unknown' })
res.on('finish', () => end({ status_class: `${String(res.statusCode)[0]}xx` }))
```

```promql
# p95 kechikish, route bo‘yicha, oxirgi 5 daqiqa
histogram_quantile(0.95, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))

# 5xx ulushi
sum(rate(http_requests_total{status_class="5xx"}[5m])) / sum(rate(http_requests_total[5m]))
```

::: izoh
`labelNames: ['method', 'route', 'status_class']` :: Alohida-alohida sanash uchun belgilar: qaysi metod, manzil va natija.
`buckets: [0.025, 0.05,…` :: Oraliqlar, soniyada.
`httpDuration.startTimer(` :: Vaqt o‘lchashni boshlaydi, so‘rov tugagach `end()` to‘xtatadi.
`rate(http_requests_total{status_class="5xx"}[5m])` :: Oxirgi 5 daqiqada soniyasiga nechta server xatosi.
:::

**Belgilar soniga ehtiyot bo‘ling.** Har yangi qiymat — alohida qator. Manzil **andozasini** yozing (`/api/tasks/:id`), haqiqiy manzil yoki foydalanuvchi raqamini emas: aks holda millionlab qator paydo bo‘lib, xotira tugaydi.

**Tipik xato:** `/metrics` sahifasini internetga ochiq qoldirish.
:::

## Treyslar: OpenTelemetry

**Bu nima.** **Trace** — bitta so‘rovning butun yo‘li: tekshirish → baza → Redis → tashqi sayt. Har qadam **span** deyiladi, uning boshlanishi va davomiyligi yozilgan. Yonma-yon qo‘yilsa, vaqt qayerga ketgani darhol ko‘rinadi.

**OpenTelemetry** — buning umumiy standarti: kodni bir marta sozlaysiz, natijani istalgan dasturga (Tempo, Jaeger, Datadog) yuborasiz.

```ts
// telemetry.mjs — ilovadan OLDIN yuklanadi: node --import ./telemetry.mjs dist/main.js
import { startNodeSdk } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'

const sdk = startNodeSdk({
  resourceAttributes: {
    'service.name': 'taskflow-api',
    'service.version': process.env.GIT_SHA ?? 'dev',
    'deployment.environment.name': process.env.APP_ENV ?? 'local',
  },
  instrumentations: getNodeAutoInstrumentations({
    '@opentelemetry/instrumentation-fs': { enabled: false },   // shovqinli
  }),
})
process.on('SIGTERM', () => sdk.shutdown())
```

```bash
# eksport manzili va namunalash — env bilan
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1          # so‘rovlarning 10% i
```

::: izoh
`node --import ./telemetry.mjs dist/main.js` :: Bu fayl dasturdan **oldin** yuklanishi shart.
`'service.version': process.env.GIT_SHA…` :: Qaysi versiya: “sekinlashish yangi versiyadan keyin boshlandimi?” degan savol uchun.
`getNodeAutoInstrumentations({` :: HTTP, baza va Redis chaqiruvlarini o‘zi o‘lchaydi.
`OTEL_TRACES_SAMPLER_ARG=0.1` :: So‘rovlarning 10 foizi saqlanadi.
:::

- **O‘z qadamingizni qo‘shish** ham mumkin: `tracer.startActiveSpan('export.render', …)`.
- **Hammasini saqlash qimmat.** Boshida tanlasangiz — 10 foizi. Oxirida tanlasangiz (Collector’da) — xato va sekinlarning hammasi, qolganining 5 foizi.
- **Collector** — oradagi dastur: qabul qiladi, maxfiy narsalarni o‘chiradi va kerakli joyga yuboradi.

::: sim sharshara | Sekin so‘rov: qaysi bo‘lak aybdor? Tuzatishni yoqib, taxminingizni tekshiring.
:::

## Sog‘liq tekshiruvlari

Docker yoki taqsimlagich har necha soniyada dasturdan “tirikmisan?” deb so‘rab turadi. Savol ikki xil va ularni adashtirish qimmatga tushadi: birida javob bo‘lmasa dastur **qayta yoqiladi**, ikkinchisida unga shunchaki **so‘rov yuborilmay turadi**.

| | **Liveness** (`/health/live`) | **Readiness** (`/health/ready`) |
|---|---|---|
| Savol | Dastur tirikmi? | Hozir so‘rov qabul qila oladimi? |
| Nimani tekshiradi | Faqat o‘zini | Baza va Redis’ni ham |
| Javob yomon bo‘lsa | **Qayta ishga tushiriladi** | So‘rov **yuborilmay turadi** |
| Ko‘p uchraydigan xato | Bazani ham tekshirish: baza bir daqiqa ishlamasa, hamma server qayta ishga tushadi | Umuman bo‘lmasligi: tayyor bo‘lmagan serverga so‘rov ketadi |

NestJS’da buning uchun `@nestjs/terminus` bor. Har tekshiruvga kutish chegarasi qo‘ying. Docker (9-bob) va chiqarish skripti (11-bob) aynan shu javobga qaraydi.

## Xatolarni kuzatish: Sentry

**Sentry** — dasturdagi xatolarni yig‘adigan xizmat. Bir xil xatolarni bittaga to‘playdi va qaysi versiyada, nechta odamda chiqqanini ko‘rsatadi:

```ts
// instrument.ts — main.ts’da birinchi import
import * as Sentry from '@sentry/nestjs'
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.APP_ENV,
  release: process.env.GIT_SHA,                 // qaysi deploy’da paydo bo‘ldi
  tracesSampleRate: 0.1,
  sendDefaultPii: false,                         // IP, cookie, foydalanuvchi ma’lumoti yuborilmaydi
})

// app.module.ts
imports: [SentryModule.forRoot(), …]             // '@sentry/nestjs/setup'
providers: [{ provide: APP_FILTER, useClass: SentryGlobalFilter }]
```

Saytning o‘zida ham ishlaydi (`@sentry/vue`). Noto‘g‘ri kiritilgan forma yoki “ruxsat yo‘q” (4xx) — xato emas, ularni yubormang. `sendDefaultPii: false` — shaxsiy ma’lumot ketmasin.

## Alertlar va SLO

**Alert** — ogohlantirish. Qachon kechasi uyg‘otish kerak, qachon ertalabgacha kutsa bo‘ladi? Buni hisoblash uchun uch tushuncha:

- **SLI** — nimani o‘lchaymiz: “xatosiz va 500 ms dan tez javoblar foizi”.
- **SLO** — maqsad: “30 kunda 99,5 foiz”.
- **Xato byudjeti** — qolgan 0,5 foiz: shuncha xatoga chidasa bo‘ladi. Byudjet bor ekan — yangi narsa chiqaraveramiz, tugasa — ishonchlilikka e’tibor beramiz.

::: sim xato-byudjeti | Nosozlik kattaligini o‘zgartiring: byudjet qachon tugaydi va kechasi kimni uyg‘otish kerak?
:::

**Burn rate** — byudjet qanchalik tez sarflanayotgani. 1 bo‘lsa, aynan 30 kunga yetadi; 14,4 bo‘lsa, 2 kunda tugaydi. Google tavsiyasi: 1 soat **va** 5 daqiqa ichida 14,4 dan oshsa — darhol uyg‘oting; 6 soat va 30 daqiqada 6 dan oshsa — ertalab qarang.

```yaml
# prometheus/alerts.yml
groups:
  - name: taskflow-api
    rules:
      - alert: ApiHighErrorRate
        expr: |
          sum(rate(http_requests_total{status_class="5xx"}[5m]))
            / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels: { severity: page }
        annotations:
          summary: "API xatolari 5% dan yuqori ({{ $value | humanizePercentage }})"
          runbook_url: https://wiki.taskflow.uz/runbooks/api-errors
      - alert: ExportQueueStuck
        expr: bullmq_queue_oldest_waiting_seconds{queue="exports"} > 600
        for: 10m
        labels: { severity: ticket }
```

::: izoh
`expr: |` :: Shart: oxirgi 5 daqiqada xatolar 5 foizdan oshgan.
`for: 5m` :: Va bu 5 daqiqa davom etgan. Bir lahzalik sakrashga xabar kelmaydi.
`labels: { severity: page }` :: `page` — hozir uyg‘ot, `ticket` — ish vaqtida qarasa bo‘ladi.
`runbook_url:…` :: “Nima qilish kerak” yozilgan sahifa havolasi.
:::

**Yaxshi ogohlantirish qoidalari:**

- Odamlar **sezadigan** narsaga: xato, sekinlik, navbat to‘xtagani. Protsessor 80 foiz bo‘lgani o‘zi muammo emas.
- Har biri **biror ish qilishni** talab qilsin va nima qilish yozilgan bo‘lsin.
- Har kuni bekorga kelsa, hech kim qaramay qo‘yadi.
- Sayt butunlay o‘chsa, ichki kuzatuv ham jim bo‘ladi: **tashqaridan** ham tekshiring. Sertifikat muddati, disk va zaxira nusxani ham.

## TaskFlow uchun kuzatuv tizimi

Hamma asbobni birdan o‘rnatish shart emas. Kichigidan boshlang, sayt o‘sgani sari qo‘shib borasiz.

| Yo‘l | Nima kerak | Qachon |
|---|---|---|
| **Eng oddiysi** | Jurnal ekranga, bitta Grafana, Sentry, tashqi tekshiruv | Boshlanishida |
| **Tayyor xizmat** | Grafana Cloud, Better Stack, Honeycomb, Datadog | Tez boshlash; hajm o‘ssa, narxi ham |
| **O‘z serveringizda** | Prometheus, Loki, Tempo, Grafana, Alertmanager | Ma’lumot o‘zingizda qolsin desangiz |

Kod uchalasida ham **bir xil**, faqat qayerga yuborish o‘zgaradi.

::: rare
- **Exemplar’lar** — metrikadagi nuqtadan aynan shu so‘rovning treysiga havola.
- **Continuous profiling** (Pyroscope 2.0) — production’da doimiy CPU/xotira profili.
- **eBPF instrumentatsiya** (Grafana Beyla, OTel eBPF) — kodga tegmasdan HTTP/SQL metrikalari.
- **RUM / Web Vitals** — brauzerdagi haqiqiy foydalanuvchi tajribasi (LCP, INP).
- **OTel declarative config** (`OTEL_CONFIG_FILE`) — SDK sozlamalari YAML faylda.
- **Log’dan metrika** (LogQL `rate({app="api"} |= "error" [5m])`) — tez yechim, lekin qimmat.
- **Synthetic monitoring** — muhim oqimlarni (login → vazifa yaratish) har daqiqada robot bilan sinash.
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **Grafana, Loki, Tempo, Prometheus** | Ochiq kodli to‘liq to‘plam |
| **SigNoz, OpenObserve, Uptrace** | Ochiq, hammasi bittada |
| **Elastic / OpenSearch** | Jurnaldan kuchli qidiruv |
| **Datadog, New Relic, Dynatrace** | To‘liq tayyor, qimmat |
| **Honeycomb** | So‘rov yo‘llarini chuqur tahlil |
| **Better Stack, Axiom** | Arzon va sodda |
| **Sentry / GlitchTip** | Xatolarni yig‘ish |

## Tipik xatolar

1. **`console.log`** — keyin qidirib bo‘lmaydi.
2. **Parol va token jurnalda.**
3. **Faqat o‘rtacha vaqtga qarash** — p95 va p99 kerak.
4. **Metrikada foydalanuvchi raqami** — xotira tugaydi.
5. **“Tirikmisan?” da bazani tekshirish.**
6. **Hech narsa qilish shart bo‘lmagan ogohlantirishlar.**
7. **Faqat ichkaridan kuzatish.**
8. **So‘rov yo‘llarining 100 foizini saqlash** — yoki umuman saqlamaslik.
9. **Versiya yozilmagan** — xato qachondan boshlangani noma’lum.
10. **Zaxira nusxa tekshirilmaydi** — kerak bo‘lganda ishlamagani bilinadi.

## Xavfsizlik

- **Jurnalda maxfiy narsa yo‘q:** token, cookie, parol, karta; so‘rovning to‘liq matnini yozmang.
- **Saqlash muddati** (14–30 kun) va faqat kerakli odamlarga ruxsat.
- **`/metrics`, Prometheus, Grafana** ichki tarmoqda yoki parol bilan.
- **So‘rov yo‘lidagi** SQL qiymatlari va headerlar Collector’da o‘chiriladi.
- **Sentry:** `sendDefaultPii: false`; source map’lar ochiq turmasin.
- **Soxta jurnal qatori:** odam yozgan yangi qator belgisi JSON’da zarar qilmaydi.
- **Kim nimani o‘zgartirgani** (audit) oddiy jurnaldan alohida, o‘zgartirib bo‘lmaydigan joyda (5-bob).

::: new Kuzatuv vositalari 2025–2026
- **OpenTelemetry JS 3.0** (2026-noyabr): Node 22.15+, sozlash qisqardi — `startNodeSdk()`.
- **Prometheus 3** (hozir 3.16): yangi ko‘rinish, OpenTelemetry ma’lumotini to‘g‘ridan-to‘g‘ri qabul qiladi.
- **Grafana 13** (2026-aprel): oynalarni Git bilan saqlash, tayyor andozalar.
- **Sentry JS SDK 11** (2026-sentabr), **pino 10** (2025-oktabr), **@nestjs/terminus 12** (2026-avgust).
:::

## Mashqlar

JavaScript mashqlari oddiy funksiyalar — tashqi servis kerak emas; vaqt bilan bog‘liq joylarda testlar `vi.useFakeTimers()` ishlatadi. Oxirgi kod mashqi — Prometheus alert qoidalari (YAML).

:::: ex oson | Maxfiy maydonlarni yashirish
`redact(value, keys = ['password', 'token', 'authorization', 'cookie', 'secret'])` — obyekt/massivning **chuqur nusxasi**, kalit nomida ro‘yxatdagi so‘zlardan biri bo‘lgan (katta-kichik harf farqsiz: `refreshToken`, `X-Api-Secret`) maydonlar qiymati `'[REDACTED]'` bo‘lsin. Asl obyekt o‘zgarmasin; `null`, sanalar va oddiy qiymatlar o‘z holicha.
::: ans
```js
function redact(value, keys = ['password', 'token', 'authorization', 'cookie', 'secret']) {
  const lower = keys.map(k => k.toLowerCase())
  const walk = v => {
    if (Array.isArray(v)) return v.map(walk)
    if (v === null || typeof v !== 'object' || v instanceof Date) return v
    const out = {}
    for (const [k, val] of Object.entries(v)) {
      out[k] = lower.some(s => k.toLowerCase().includes(s)) ? '[REDACTED]' : walk(val)
    }
    return out
  }
  return walk(value)
}
```
:::
::::

:::: ex o‘rta | Gistogrammadan persentil
Prometheus har so‘rovning aniq vaqtini saqlamaydi, faqat “0,1 soniyagacha nechta, 0,5 gacha nechta” deb sanaydi. Shundan p95 ni topadigan `histogramQuantile(q, buckets)` ni yozing (`histogram_quantile` kabi).

- `buckets` — `[{ le, count }]`: `le` gacha bo‘lganlar soni, oldingilari ham qo‘shilgan. `le` o‘sish tartibida, oxirgisi `Infinity`.
- Kerakli o‘rin: `rank = q × jami`. U tushgan oraliqni toping va ichida teng taqsimlangan deb hisoblang (**chiziqli interpolyatsiya**). Oraliq boshi — oldingi `le`, birinchisida 0.
- `Infinity` oralig‘iga tushsa — oxirgi aniq `le`. Hech narsa bo‘lmasa — `NaN`.
::: ans
```js
function histogramQuantile(q, buckets) {
  const total = buckets[buckets.length - 1].count
  if (!total) return NaN
  const rank = q * total
  let prevLe = 0, prevCount = 0
  for (const b of buckets) {
    if (b.count >= rank) {
      if (b.le === Infinity) return prevLe
      const inBucket = b.count - prevCount
      if (inBucket === 0) return b.le
      return prevLe + (b.le - prevLe) * ((rank - prevCount) / inBucket)
    }
    prevLe = b.le
    prevCount = b.count
  }
  return prevLe
}
```
Natija — taxmin: aniqlik savat chegaralariga bog‘liq. Shuning uchun savatlar SLO chegarasi atrofida zichroq tanlanadi (masalan, SLO 500 ms bo‘lsa — 0,25; 0,5; 1).
:::
::::

:::: ex o‘rta | RED metrikalari
Har so‘rovning sonini, xatosini va vaqtini o‘lchaydigan `instrument(route, handler)` ni yozing. U handler’ni o‘rab oladi, har chaqiruvda:

- `requests.inc({ route, status })` — sanaydi;
- `duration.observe({ route }, soniyalar)` — vaqtini yozadi (`Date.now()` bilan).

`handler(req)` `{ status, body }` qaytaradi yoki xato tashlaydi. Xato `status: 500` deb sanaladi va **qayta tashlanadi**. `route` — manzil namunasi (`/tasks/:id`), aniq `req.url` emas: aks holda har vazifaga alohida o‘lchov paydo bo‘ladi.
::: ans
```js
function instrument(route, handler) {
  return async req => {
    const start = Date.now()
    let status = 500
    try {
      const res = await handler(req)
      status = res.status
      return res
    } finally {
      requests.inc({ route, status: String(status) })
      duration.observe({ route }, (Date.now() - start) / 1000)
    }
  }
}
```
`finally` — xato bo‘lsa ham metrika yoziladi; `status` boshlang‘ich qiymati 500 bo‘lgani uchun otilgan xato 500 sifatida sanaladi.
:::
::::

:::: ex o‘rta | Readiness tekshiruvi
“Server tayyormi?” degan savolga javob beradigan `readiness(checks, timeoutMs = 1000)` ni yozing. `checks` — `{ db: async () => …, redis: async () => … }`.

- Hammasi **birga** tekshiriladi. `timeoutMs` ichida tugamasa yoki xato bersa — `'down'`, aks holda `'up'`.
- Natija: `{ status: 'ok' | 'error', httpStatus: 200 | 503, checks: { db: 'up', redis: 'down' } }`.

Yana `liveness()` — “dastur umuman tirikmi?”. U baza yoki Redis’ga qaramaydi: `{ status: 'ok', httpStatus: 200 }`.
::: ans
```js
function withTimeout(promise, ms) {
  let t
  return Promise.race([
    promise.finally(() => clearTimeout(t)),
    new Promise((_, rej) => { t = setTimeout(() => rej(new Error('timeout')), ms) }),
  ])
}

async function readiness(checks, timeoutMs = 1000) {
  const names = Object.keys(checks)
  const results = await Promise.allSettled(names.map(n => withTimeout(Promise.resolve().then(checks[n]), timeoutMs)))
  const out = {}
  names.forEach((n, i) => { out[n] = results[i].status === 'fulfilled' ? 'up' : 'down' })
  const ok = Object.values(out).every(s => s === 'up')
  return { status: ok ? 'ok' : 'error', httpStatus: ok ? 200 : 503, checks: out }
}

function liveness() {
  return { status: 'ok', httpStatus: 200 }
}
```
:::
::::

:::: ex qiyin | Xato byudjeti va burn rate
Oyiga qancha xatoga chidash mumkin va u qanchalik tez sarflanyapti? Uch funksiya yozing (`slo` — maqsad, masalan 0,999):

- `errorBudget(slo, totalRequests)` — ruxsat etilgan yomon so‘rovlar soni (`Math.floor`);
- `burnRate(errors, total, slo)` — necha barobar tez sarflanyapti: `(errors / total) / (1 − slo)`, `total = 0` bo‘lsa 0;
- `shouldPage(windows, slo)` — kimni bezovta qilish kerak. `windows = { '5m': { errors, total }, '1h': …, '30m': …, '6h': … }`. 1 soatlik **va** 5 daqiqalik > 14,4 — `'page'` (darhol uyg‘otish); 6 soatlik **va** 30 daqiqalik > 6 — `'ticket'` (ish vaqtida ko‘rish); aks holda `null`.
::: ans
```js
function errorBudget(slo, totalRequests) {
  return Math.floor(totalRequests * (1 - slo) + 1e-9)
}

function burnRate(errors, total, slo) {
  if (!total) return 0
  return (errors / total) / (1 - slo)
}

function shouldPage(w, slo) {
  const br = k => burnRate(w[k].errors, w[k].total, slo)
  if (br('1h') > 14.4 && br('5m') > 14.4) return 'page'
  if (br('6h') > 6 && br('30m') > 6) return 'ticket'
  return null
}
```
`1e-9` — suzuvchi nuqta xatosi (`1 − 0.999 = 0.0010000000000000009`) sababli `999.9999` bo‘lib qolmasligi uchun.
:::
::::

:::: ex o‘rta | Prometheus alert qoidalari
`alerts.yml`: `taskflow-api` guruhida ikkita qoida. `ApiHighErrorRate` — 5xx so‘rovlar ulushi (`rate(…[5m])` bilan) `0.05` dan katta, `for: 5m`, `severity: page`, `summary` va `runbook_url` annotatsiyalari; `ExportQueueStuck` — `bullmq_queue_oldest_waiting_seconds{queue="exports"} > 600`, `for: 10m`, `severity: ticket`, `summary`.
::: ans
```yaml
groups:
  - name: taskflow-api
    rules:
      - alert: ApiHighErrorRate
        expr: |
          sum(rate(http_requests_total{status_class="5xx"}[5m]))
            / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: page
        annotations:
          summary: "API xatolari 5% dan yuqori"
          runbook_url: https://wiki.taskflow.uz/runbooks/api-errors
      - alert: ExportQueueStuck
        expr: bullmq_queue_oldest_waiting_seconds{queue="exports"} > 600
        for: 10m
        labels:
          severity: ticket
        annotations:
          summary: "Eksport navbatida 10 daqiqadan eski vazifa bor"
```
:::
::::

:::: ex o‘rta | “Sayt sekin”
Dushanba 09:10 dan beri sayt sekin: p95 180 ms dan 2,4 soniyaga chiqdi, xatolar esa ko‘paymagan. Qo‘lingizda bor:

- har manzil bo‘yicha o‘lchovlar (son, xato, vaqt);
- so‘rovning butun yo‘li yozuvlari (treys): 10 foizi, sekinlarining hammasi;
- loglar (`reqId`, `orgId`), Sentry;
- PostgreSQL o‘lchovlari (`pg_stat_statements`), BullMQ navbat o‘lchovlari.

Qaysi tartibda nimaga qaraysiz va qanday taxminlarni tekshirasiz?
::: ans
1) **Qamrov:** p95 ni route bo‘yicha ajratish — hamma endpoint’mi yoki bittasi (`/api/projects/:id/stats`)? Deploy bo‘lganmi (09:00 da `service.version` o‘zgargan)? Faqat bitta tenantmi (loglarda `orgId` bo‘yicha sekin so‘rovlar)? 2) **Treys:** sekin treyslardan birini ochish — vaqt qayerda: bitta uzun SQL span, ko‘plab mayda (N+1, 4-bob), Redis, tashqi API yoki span’lar orasidagi bo‘shliq (event loop bloklangan / ulanishlar pulida kutish). 3) **Baza:** `pg_stat_statements` da 09:00 dan keyin vaqti oshgan so‘rov, `EXPLAIN (ANALYZE, BUFFERS)` — indeks ishlatilmayaptimi (yangi migratsiya, statistika eskirgan), qulf kutish (`pg_stat_activity`, `wait_event`); ulanishlar puli to‘lganmi. 4) **Yuklama:** dushanba ertalab — so‘rovlar soni (R) oshganmi; kesh (7-bob) hit ratio tushganmi (Redis qayta ishga tushgan → stampede). 5) **Fon ishlari:** og‘ir eksport/hisobot worker’i API bilan bir bazada — navbat metrikalari. Natijadan keyin: tuzatish, so‘ng shu holat uchun alert va dashboard paneli, postmortem.
:::
::::

::: q
1. Monitoring va kuzatuv farqi; uchta asosiy signal.
   = Monitoring oldindan ma’lum savollarga javob beradi: “CPU 80% dan oshdimi?”. Kuzatuv esa **kutilmagan** savolga ham: “nega faqat bitta tashkilotda eksport sekin?” — tizimga qo‘shimcha kod chiqarmasdan. Uch signal: **metrika** (nima bo‘lyapti — raqamlar), **log** (aniq voqea tafsiloti), **treys** (so‘rovning servislar bo‘ylab yo‘li).
2. Strukturali logning afzalliklari; nimalarni logga yozmaslik kerak?
   = Har qator — JSON maydonlar: `level`, `requestId`, `userId`, `durationMs`. Matnni regex bilan ajratish o‘rniga maydon bo‘yicha filtrlaysiz: “7-tashkilot, 500, oxirgi soat”. Yozilmaydi: parol, token, cookie, `Authorization`, karta raqami, to‘liq so‘rov tanasi, ortiqcha shaxsiy ma’lumot — `redact` ro‘yxati bilan avtomatik.
3. Counter, gauge, histogram; nega o‘rtacha kechikish yetarli emas?
   = **Counter** — faqat o‘sadi (so‘rovlar soni), tezligi `rate()` bilan. **Gauge** — oshib-tushadi (ochiq ulanishlar). **Histogram** — qiymatlar taqsimoti, undan p95, p99 olinadi. O‘rtacha aldaydi: 99 ta 50 ms va 1 ta 10 s — o‘rtacha 150 ms “yaxshi”, lekin har yuzinchi foydalanuvchi 10 soniya kutadi.
4. Kardinallik nima va u qanday muammo tug‘diradi?
   = Metrikaning label qiymatlari kombinatsiyalari soni. Har kombinatsiya — alohida vaqt qatori: `userId` yoki to‘liq URL’ni label qilsangiz, millionlab qator hosil bo‘ladi, Prometheus xotirasi tugaydi yoki hisob-kitob narxi keskin oshadi. Label’ga faqat cheklangan qiymatlar: metod, **marshrut shabloni** (`/tasks/:id`), status. Foydalanuvchi ID’si — log va treysga.
5. Treys, span va kontekst uzatish; namunalash turlari.
   = **Treys** — bitta so‘rovning butun yo‘li, **span** — undagi bitta qadam (SQL, Redis, tashqi API) vaqti bilan. Servisdan servisga `traceparent` header’i, navbatda esa job ma’lumoti orqali uzatiladi — shunda hammasi bitta daraxt bo‘ladi. **Head sampling** — boshida tasodifiy 10%; **tail sampling** — tugagach qaror: xato va sekinlarning hammasi, qolganidan ozgina saqlanadi.
6. Liveness va readiness farqi; nega liveness bazaga bog‘lanmaydi?
   = **Liveness** — “jarayon osilib qolmaganmi”: yiqilsa konteyner qayta ishga tushadi. **Readiness** — “so‘rov bera olamanmi”: yiqilsa trafik berilmaydi, xolos. Liveness bazaga bog‘lansa, baza 30 soniya uzilganda hamma API nusxasi birdan qayta ishga tushadi: muammo hal bo‘lmaydi, ustiga ulanishlar bo‘roni qo‘shiladi.
7. SLI, SLO, xato byudjeti va burn rate.
   = **SLI** — o‘lchov: 500 ms dan tez va xatosiz javoblar ulushi. **SLO** — maqsad: 30 kunda 99,5%. **Xato byudjeti** — ruxsat etilgan 0,5%: qolgan bo‘lsa tez chiqaramiz, tugasa barqarorlikka ishlaymiz. **Burn rate** — uning sarflanish tezligi: 1 — aynan 30 kunga yetadi, 14,4 — taxminan ikki kunda tugaydi, darhol uyg‘otishga arziydi.
8. Yaxshi alertning belgilari.
   = - Foydalanuvchiga ta’sir qiladigan **belgi** bo‘yicha (xato, sekinlik), sabab bo‘yicha emas (CPU 80%).
   - Darhol odam harakatini talab qiladi — aks holda tiket yoki dashboard.
   - Nima qilish kerakligi yozilgan **runbook** havolasi bor.
   - Qisqa sakrashda jim: ikki oynali burn rate.
   - Kam: har kuni yolg‘on uyg‘otadigan alertga hech kim qaramay qo‘yadi.
9. Kuzatuv tizimida qanday xavfsizlik xavflari bor?
   = Log va treysda token yoki shaxsiy ma’lumot to‘planadi va ularga kirish huquqi odatda kengroq. `/metrics`, Grafana yoki Prometheus internetga ochiq qolsa, ichki tuzilma oshkor bo‘ladi. Foydalanuvchi matni logga ekranlanmasdan tushsa — log injection. Xato xizmatiga (Sentry) ketadigan ma’lumotni tozalash, saqlash muddati va kirishni cheklash kerak.
:::

::: src
- [OpenTelemetry: JavaScript](https://opentelemetry.io/docs/languages/js/)
- [Announcing the OpenTelemetry JavaScript SDK 3.0](https://opentelemetry.io/blog/2026/otel-js-sdk-3-0/)
- [Prometheus: Histograms and summaries](https://prometheus.io/docs/practices/histograms/)
- [Prometheus: Alerting rules](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/)
- [Google SRE Workbook: Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)
- [pino](https://getpino.io/) · [nestjs-pino](https://github.com/iamolegga/nestjs-pino)
- [Sentry for NestJS](https://docs.sentry.io/platforms/javascript/guides/nestjs/)
- [Grafana 13 release](https://grafana.com/blog/grafana-13-release-all-the-latest-features/)
:::
