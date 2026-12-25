---
num: 2
title: Masshtablash: bitta serverdan minglab so‘rovgacha
short: Masshtablash
en: Scaling — vertical, horizontal, load balancing, autoscaling, CDN
zone: blue
zonename: Asoslar
roadmap: System Design: 1–2, 8, 16-haftalar
time: 6–8 soat
versions: Nginx 1.30 · Kubernetes HPA v2 · HTTP/3
lead: Yuklama 10 baravar oshsa nima qilasiz? Katta server olasizmi, ko‘p kichik server qo‘yasizmi yoki oldini kesh bilan yopasizmi? Bu bobda uchalasini simulyatorda sinab ko‘rasiz va eng muhimini his qilasiz — server 90 % band bo‘lganda nima bo‘lishini.
---

## Ikki yo‘l: kattalashtirish va ko‘paytirish

| | Vertikal (scale up) | Gorizontal (scale out) |
|---|---|---|
| Nima | Bitta serverga ko‘proq yadro va RAM | Bir xil nusxalar sonini oshirish |
| Kod o‘zgaradimi | Yo‘q | Ha: servis **holatsiz** bo‘lishi kerak |
| Chegara | Eng katta server (yuzlab yadro) | Amalda yo‘q |
| Bittasi yiqilsa | Hammasi to‘xtaydi | Qolganlari ishlaydi |
| Qayerda birinchi | **Baza** | **API, worker** |

Vertikal yo‘lni kamsitmang: bulutda 5 daqiqalik ish, kod o‘zgarmaydi. Baza uchun u deyarli har doim birinchi qadam. API uchun esa ikkinchi nusxa yuklamadan emas, **ishonchlilikdan** kerak: bitta nusxa — har deploy’da uzilish.

::: sim masshtab-yoli | Bitta serverdan boshlang va tizim har og‘riqdan keyin qanday o‘sishini ko‘ring.
:::

Qadamlarni sakrab o‘tmang. 50 so‘rov/s da sharding qilgan jamoa mahsulot o‘rniga infratuzilma yozadi.

## Holatsiz servis

**Vazifasi.** Istalgan so‘rovga istalgan nusxa javob bera olsin — shunda nusxani qo‘shish, o‘chirish va almashtirish bemalol.

::: sim holatsiz | Sessiya xotirada va Redis’da: ikkinchi so‘rov boshqa nusxaga tushganda nima bo‘ladi.
:::

| Holat | Qayerda bo‘lmasin | Qayerda bo‘lsin |
|---|---|---|
| Sessiya | Server xotirasi (`express-session` standarti) | Redis yoki imzolangan token |
| Yuklangan fayl | `./uploads` | S3 / MinIO ([3-tom, 13-bob](#t3-bob-13)) |
| Kesh | Faqat nusxa xotirasi | Redis; xotiradagi — qisqa TTL bilan |
| Rejalashtirilgan vazifa | `setInterval` har nusxada | BullMQ scheduler — bitta marta |
| WebSocket ulanishi | — (u baribir holat) | Nusxalar o‘zaro Redis pub/sub bilan ([3-bob](#t6-bob-3)) |

Tekshirish oson: istalgan nusxani `kill -9` qiling. Foydalanuvchi buni sezmasa — servis holatsiz.

## Load balancer

**Vazifasi.** So‘rovlarni tirik nusxalarga taqsimlash va kasalini ro‘yxatdan chiqarish.

- **L4** — TCP darajasida, tez, HTTP’ni bilmaydi. **L7** — URL va sarlavhaga qarab yo‘naltiradi, TLS’ni ochadi: Nginx, ALB, Envoy.
- **Algoritm.** Round robin — standart, nusxalar va so‘rovlar bir xil bo‘lsa yaxshi. *Least connections* — so‘rovlar har xil uzunlikda bo‘lsa. *Ikkitadan yaxshisi* (P2C) — tasodifiy ikkitasidan bo‘shrog‘i: hammani bilish shart emas, natija deyarli ideal. Farqini [simulyatsiyada](#lab-load-balancer) ko‘ring.
- **Sog‘liq tekshiruvi.** `/ready` har 5 soniyada; 2–3 marta ketma-ket yiqilsa — chiqariladi. `liveness` va `readiness` farqi — [3-tom, 12-bob](#t3-bob-12).
- **Sticky session** — foydalanuvchini bitta nusxaga bog‘lash. Holatni ko‘chirmaslik uchun yamoq: nusxa yiqilsa, sessiya ham ketadi va yuk notekis bo‘ladi. Faqat WebSocket kabi zarurat bo‘lsa.

Load balancer’ning o‘zi yagona nuqta emasmi? Bulutda u bir nechta zonada takrorlangan xizmat. O‘z serveringizda — ikkita Nginx va suzuvchi IP (keepalived).

## Bandlik va kutish

Bu bobning eng muhim g‘oyasi. Server 80 % band bo‘lsa, “yana 20 % bor” deb o‘ylaysiz. Lekin so‘rovlar bir tekis kelmaydi — va navbat shu notekislikdan tug‘iladi.

::: sim navbat | Bandlikni 70 dan 90 ga suring va navbatga qarang. Keyin “Notekis yuklama”ni o‘chiring — navbat yo‘qoladi.
:::

Bitta ishchi uchun qoida: kutish ÷ xizmat vaqti = ρ ÷ (1 − ρ).

| Bandlik ρ | Kutish | 10 ms lik ish aslida |
|---|---|---|
| 50 % | 1× | 20 ms |
| 70 % | 2,3× | 33 ms |
| 80 % | 4× | 50 ms |
| 90 % | 9× | 100 ms |
| 95 % | 19× | 200 ms |
| 99 % | 99× | 1 soniya |

Amaliy xulosalar:

- Cho‘qqida **60–70 %** ni nishonga oling. Qolgani — isrof emas, zarbani yutadigan joy.
- Bitta nusxa yo‘qolganda ham 80 % dan oshmasin: **N + 1** qoidasi. 3 nusxa × 78 % — bittasi yiqilsa, 117 %.
- Umumiy navbat alohida navbatlardan yaxshi: 4 kassaga bitta navbat 4 ta alohida navbatdan tezroq. Shuning uchun nusxalar ko‘p bo‘lsa, yuqoriroq bandlikda ham barqaror.
- Alertni 100 % ga emas, 75 % ga qo‘ying.

## Simulyator: o‘n voqea

::: sim arxitektura | Har topshiriqda avval “Sinash”ni bosing — qanday yiqilishini ko‘ring. Keyin bittadan o‘zgartiring.
:::

::: tip Maslahat
Yechim topgach, uni **arzonlashtirib** ko‘ring: har topshiriq ostida eng kam narx yozilgan. Ishlaydigan dizaynni topish oson, keragidan ortig‘ini olib tashlash — asl mahorat.
:::

## Avtomasshtablash

**Vazifasi.** Nusxalar sonini yuklamaga qarab o‘zgartirish: kunduzi 10 ta, tunda 2 ta.

Kubernetes’dagi HPA formulasi — boshqa tizimlarda ham shunga o‘xshash:

```text
kerakli nusxa = ⌈ hozirgi nusxa × (hozirgi metrika ÷ nishon) ⌉
4 nusxa, protsessor 90 %, nishon 60 %  →  ⌈4 × 1,5⌉ = 6
```

Uch narsa uni real hayotda qiyinlashtiradi:

1. **Kechikish.** Metrika yig‘ilishi 15–60 s + konteyner ko‘tarilishi 10–60 s + ilova isishi. Bir daqiqada 5 baravar o‘sgan yuklamaga avtomasshtab **ulgurmaydi**.
2. **Tebranish.** Qo‘shdi → bandlik tushdi → olib tashladi → oshdi… Shuning uchun kamaytirish sekin (masalan, oxirgi 5 daqiqaning eng katta qiymati bo‘yicha), oshirish tez.
3. **Keyingi tor joy.** API 5 ta edi, 50 ta bo‘ldi — har biri bazaga 10 ta ulanish ochdi. Baza yiqildi. Avtomasshtab muammoni **ko‘chirdi**.

| Yuklama turi | Yechim |
|---|---|
| Kunlik to‘lqin | Avtomasshtab yoki jadval bo‘yicha |
| Oldindan ma’lum zarba (reklama, bayram) | Bir soat oldin qo‘lda ko‘paytirish |
| Kutilmagan zarba | CDN, kesh, navbat, ortig‘ini rad etish (`429`/`503`) |
| Fon ishlari | Navbat uzunligi yoki kechikishi bo‘yicha (KEDA) |

Metrika tanlash: protsessor — hisoblashga boy servis uchun. Ko‘p kutadigan servis (AI, tashqi API) 5 % protsessor bilan ham to‘lib qolishi mumkin — u yerda **ochiq so‘rovlar soni** yoki navbat kechikishi.

## CDN: so‘rovni umuman yetkazmaslik

**Vazifasi.** Javobni foydalanuvchiga yaqin nuqtadan berish. Tezlik — masofa kamaydi, yuklama — so‘rov serveringizga kelmadi.

Uch xil mazmun, uch xil yondashuv:

| Mazmun | Sarlavha | Izoh |
|---|---|---|
| `app.3f9a1c.js` — nomida xesh | `public, max-age=31536000, immutable` | Bir yil. Yangi versiya — yangi nom |
| Umumiy sahifa, narxlar | `public, s-maxage=60, stale-while-revalidate=300` | CDN 60 s, keyin eskisini berib, fonda yangilaydi |
| Shaxsiy ma’lumot | `private, no-store` | CDN’da **hech qachon** |

Uchinchi qatordagi xato eng qimmati: `/api/me` ga adashib `public` qo‘yilsa, birinchi foydalanuvchining javobi hammaga ko‘rinadi.

CDN dinamik so‘rovga ham foyda beradi: TLS yaqin nuqtada ochiladi, serverga esa oldindan ochiq ulanish boradi. Toshkentdan Frankfurtdagi API’ga yangi ulanish ~250 ms emas, ~100 ms.

## Tipik xatolar

- **Avval o‘lchamaslik.** API sekin — nusxa ko‘paytirildi. Aslida bazada indeks yo‘q edi: 10 nusxa bazani yanada tezroq to‘ldirdi.
- **N ta nusxa “to‘la” ishlayapti.** 3 nusxa × 80 % — zaxira nol.
- **Hamma narsani birdan masshtablash.** Tor joy bitta bo‘ladi. Uni ochsangiz, keyingisi ko‘rinadi.
- **Umumiy kalit.** Hamma so‘rov bitta qatorni yangilaydi (`views = views + 1`) — nusxa qancha ko‘p bo‘lsa, qulf uchun kurash shuncha kuchli.
- **Sovuq start.** Deploy’dan keyin birinchi so‘rovlar sekin: ulanish havzasi bo‘sh, kesh sovuq. `readiness` ilova isigandan keyin yashil bo‘lsin.

## Mashqlar

:::: ex oson | N + 1
Tizimga **800** so‘rov/s keladi, 95 % i o‘qish. 20-soniyada bitta API nusxasi yiqiladi — foydalanuvchi sezmasin. Talab: xato 1 % gacha, p95 250 ms gacha, oyiga **$260** gacha. Hozirgi dizayn yetmaydi — tuzating.
::: ans
```yaml
components:
  lb:  { type: lb, managed: true }
  api: { type: service, replicas: 9, size: s }
  db:  { type: db, size: m }

routes:
  read:  { path: [lb, api, db], share: 0.95 }
  write: { path: [lb, api, db], share: 0.05, write: true }
```
800 × 8 ms = 6,4 yadro. 7 nusxa — 91 % band, bittasi ketsa 107 %. 9 nusxa — 71 %, bittasi ketganda 80 %. Bazaga: 760 × 2 + 40 × 5 = 1 720 ms/s — ikki yadroli `m` uchun 86 %. Ishlaydi, lekin **keyingi tor joy** shu ekanini yozib qo‘ying.
:::
::::

:::: ex o‘rta | Reklama kuni
Odatda 200 so‘rov/s. 30-soniyada yuklama **8 baravar** oshadi va bir daqiqa davom etadi. Yangi nusxa 45 soniyada tayyor bo‘ladi (`delay: 45` — o‘zgartirmang). Sahifalarning ko‘pi hamma uchun bir xil: CDN `hit: 0.7` beradi.

Talab: xato 2 % gacha, p95 800 ms gacha, odatdagi oylik narx **$240** gacha. Yozish (5 %) CDN’dan o‘tmaydi.
::: ans
```yaml
components:
  cdn: { type: cdn, hit: 0.7 }
  lb:  { type: lb, managed: true }
  api: { type: service, size: s, autoscale: { min: 6, max: 16, target: 0.6, delay: 45 } }
  db:  { type: db, size: m }

routes:
  read:  { path: [cdn, lb, api, db], share: 0.95 }
  write: { path: [lb, api, db], share: 0.05, write: true }
```
Zarbada 1 600 so‘rov/s, lekin CDN’dan keyin ~540 tasi qoladi — 4,3 yadro. Avtomasshtab 45 soniya kechikadi, shuning uchun `min: 6` — zarbani o‘zi ko‘taradigan zaxira. CDN’siz 13 ta doimiy nusxa kerak bo‘lardi.
:::
::::

:::: ex o‘rta | Ikkitadan yaxshisi
`Balancer` sinfini yozing:

- `new Balancer(servers, random)` — `servers`: nomlar massivi, `random` — `Math.random` kabi funksiya;
- `pick()` — sog‘lomlardan **ikkita har xil** tasodifiy serverni tanlab, faol so‘rovi kamini qaytaradi (tengida — birinchisini) va uning faol so‘rovini 1 ga oshiradi. Bitta sog‘lom qolsa — o‘shani, hech biri qolmasa — `null`;
- `done(name, ok)` — so‘rov tugadi: faol sonini kamaytiradi. **3 marta ketma-ket** `ok = false` bo‘lsa, server chiqariladi; bitta muvaffaqiyat hisobni nolga tushiradi;
- `heal(name)` — server qaytadan ro‘yxatga qo‘shiladi.

Ikki indeks tanlash: `i = ⌊random() × n⌋`, `j = ⌊random() × (n − 1)⌋`, `j ≥ i` bo‘lsa `j++`.
::: ans
```js
class Balancer {
  constructor(servers, random = Math.random) {
    this.random = random
    this.s = new Map(servers.map(n => [n, { active: 0, fails: 0, up: true }]))
  }
  pick() {
    const up = [...this.s].filter(([, x]) => x.up)
    if (!up.length) return null
    let chosen = up[0]
    if (up.length > 1) {
      const i = Math.floor(this.random() * up.length)
      let j = Math.floor(this.random() * (up.length - 1))
      if (j >= i) j++
      chosen = up[j][1].active < up[i][1].active ? up[j] : up[i]
    }
    chosen[1].active++
    return chosen[0]
  }
  done(name, ok) {
    const x = this.s.get(name)
    if (!x) return
    x.active = Math.max(0, x.active - 1)
    x.fails = ok ? 0 : x.fails + 1
    if (x.fails >= 3) x.up = false
  }
  heal(name) {
    const x = this.s.get(name)
    if (x) Object.assign(x, { up: true, fails: 0 })
  }
}
```
Bitta tasodifiy tanlovdan ikkitaga o‘tish eng band serverdagi navbatni keskin qisqartiradi; uchinchi va to‘rtinchi nomzod esa deyarli hech narsa qo‘shmaydi. Shuning uchun Envoy va Nginx (`random two least_conn`) aynan ikkitasini oladi.
:::
::::

:::: ex qiyin | Avtomasshtab
Kubernetes HPA’ga o‘xshash `createScaler({ min, max, target, tolerance, stabilize })` yozing. U `scaler(current, metric, now)` funksiyasini qaytaradi: hozirgi nusxalar soni, o‘rtacha bandlik (0…1+) va vaqt (soniya) bo‘yicha **yangi nusxalar sonini** beradi.

1. `ratio = metric / target`. `|ratio − 1| ≤ tolerance` bo‘lsa — tavsiya hozirgi son.
2. Aks holda tavsiya `⌈current × ratio⌉`, `min…max` orasida.
3. **Oshirish** darhol. **Kamaytirish** — oxirgi `stabilize` soniyadagi hamma tavsiyalarning (hozirgisi bilan) **eng kattasi**gacha: bir lahzalik pasayish nusxalarni o‘chirmasin.
4. Metrika `null` yoki `NaN` bo‘lsa (monitoring ishlamadi) — hozirgi son saqlanadi.
::: ans
```js
function createScaler({ min, max, target, tolerance = 0.1, stabilize = 300 }) {
  let history = []
  return function scaler(current, metric, now) {
    if (metric === null || !Number.isFinite(metric)) return current
    const ratio = metric / target
    const raw = Math.abs(ratio - 1) <= tolerance ? current : Math.ceil(current * ratio)
    const want = Math.min(max, Math.max(min, raw))
    history = [...history.filter(h => now - h.t < stabilize), { t: now, n: want }]
    if (want >= current) return want
    return Math.min(current, Math.max(...history.map(h => h.n)))
  }
}
```
Metrika yo‘qolganda kamaytirish — eng xavfli holat: monitoring yiqilgan paytda tizimni ham o‘chirib qo‘yasiz. Haqiqiy HPA ham metrika bo‘lmasa hech narsa qilmaydi.
:::
::::

:::: ex qiyin | Uch qavatli dizayn
Noldan yozing: **5 000** so‘rov/s, 96 % i o‘qish. CDN `hit: 0.6`, kesh `hit: 0.85` dan oshmaydi. Tekshiruvchi uch sinov o‘tkazadi:

1. oddiy yuklama — p95 150 ms gacha, xatosiz;
2. 20-soniyada bitta API nusxasi yiqiladi — xato 1 % gacha;
3. 20-soniyada kesh nusxasi yiqiladi — xato 1 % gacha.

Yagona nuqta (SPOF) bo‘lmasin. Byudjet — oyiga **$1 000**. Nomlar: `cdn`, `lb`, `api`, `cache`, `db`; yo‘llar: `read`, `write`.
::: ans
```yaml
components:
  cdn:   { type: cdn, hit: 0.6 }
  lb:    { type: lb, managed: true }
  api:   { type: service, replicas: 14, size: m, zones: 2 }
  cache: { type: cache, hit: 0.85, size: s, replicas: 2 }
  db:    { type: db, size: l, standby: true, pooler: true }

routes:
  read:  { path: [cdn, lb, api, cache, db], share: 0.96 }
  write: { path: [lb, api, db], share: 0.04, write: true }
```
CDN’dan keyin 1 920 o‘qish + 200 yozish = 2 120 so‘rov/s → 17 yadro. 14 × 2 = 28 yadro, 61 % band. Bazaga: 288 o‘qish + 200 yozish ≈ 1,6 yadro. `standby` — SPOF’ni yopadi va narxni ikki baravar qiladi: ishonchlilikning haqiqiy bahosi shu.
:::
::::

::: q
1. Vertikal va gorizontal masshtablash: qaysi biri bazaga, qaysi biri API’ga birinchi qo‘llanadi va nega?
   = Bazaga — vertikal: ma’lumotni bo‘lish qiyin, kattaroq server esa kodni o‘zgartirmaydi. API’ga — gorizontal: holatsiz nusxalarni qo‘shish oson va u ishonchlilikni ham beradi.
2. “Holatsiz” servis nimani anglatadi? Qanday tekshirasiz?
   = So‘rovlar orasida server ichida hech narsa saqlanmaydi: sessiya Redis’da, fayl S3’da. Tekshiruv: istalgan nusxani o‘chirib qo‘ying — foydalanuvchi hech narsa sezmasligi kerak.
3. Nega server 90 % band bo‘lganda kutish vaqti 70 % dagidan bir necha baravar katta?
   = So‘rovlar notekis keladi. Bandlik oshgani sari bo‘sh lahzalar yo‘qoladi va har zarba navbatda qolib ketadi: ρ ÷ (1 − ρ) formulasi bo‘yicha 70 % da 2,3×, 90 % da 9×. [Ko‘ring](#lab-navbat)
4. N + 1 qoidasi nima?
   = Bitta nusxa yo‘qolganda ham qolganlari yuklamani 80 % dan oshmay ko‘tarsin. Nusxalar soni shu holat uchun hisoblanadi, odatdagi yuklama uchun emas.
5. Avtomasshtab yoqilgan, lekin reklama paytida sayt yiqildi. Nega?
   = Metrika yig‘ilishi va nusxa ko‘tarilishi bir daqiqacha oladi, zarba esa bir soniyada keldi. Zarbaga CDN, isitilgan zaxira, navbat va ortiqchasini rad etish javob beradi.
6. API nusxalari 5 tadan 50 taga chiqdi va baza “too many connections” deya boshladi. Yechim?
   = Har nusxaning pool’ini kichraytirish yoki PgBouncer qo‘yish: yuzlab mijoz ulanishini o‘ntalab haqiqiysiga jamlaydi. Avtomasshtab chegarasini ham baza sig‘imiga qarab qo‘yasiz.
7. Qaysi javobga hech qachon `Cache-Control: public` qo‘yilmaydi?
   = Foydalanuvchiga bog‘liq javobga: `/api/me`, savat, bildirishnomalar. CDN birinchi odamning javobini keyingilarga beradi. Bunday joyda `private, no-store`.
:::

::: src
- [samwho: Load Balancing](https://samwho.dev/load-balancing/)
- [Kubernetes: Horizontal Pod Autoscaling](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
- [Mitzenmacher: The Power of Two Choices](https://www.eecs.harvard.edu/~michaelm/postscripts/handbook2001.pdf)
- [Nginx: random two least_conn](https://nginx.org/en/docs/http/ngx_http_upstream_module.html#random)
- [MDN: Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
- [PgBouncer](https://www.pgbouncer.org/)
:::
