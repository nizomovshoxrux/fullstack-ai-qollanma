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
lead: Saytingizga odam 10 barobar ko‘paydi. Kattaroq server olasizmi, ko‘p kichik server qo‘yasizmi yoki so‘rovlarning bir qismini umuman serverga yetkazmaysizmi? Bobda uchalasini sinab ko‘rasiz va eng muhimini his qilasiz: server 90 % band bo‘lganda nega hamma narsa sekinlashadi.
---

::: oddiy odam / Mijozlar / 10 barobar | router / Taqsimlagich / bo‘lib beradi | javon / Serverlar / birga ishlaydi
Bitta kassada navbat uzaydi. Tezroq kassir olasizmi, yana uchta kassa ochasizmi yoki mayda xaridni avtomatga o‘tkazasizmi? Uchalasi ham to‘g‘ri, lekin har xil paytda. Qizig‘i: kassir 90 foiz band bo‘lsa, navbat birdan uzayib ketadi.
- O‘sishning uch yo‘lini tanlay olasiz
- Navbat qachon portlashini his qilasiz
- Serverni istalgan payt almashtirsa bo‘ladigan qilasiz
:::

## Ikki yo‘l: kattalashtirish va ko‘paytirish

**Masshtablash** — tizimni ko‘proq odamga xizmat qila oladigan qilish. Ikki yo‘li bor: bitta serverni kuchaytirish yoki serverlarni ko‘paytirish.

| | Kattalashtirish (vertikal) | Ko‘paytirish (gorizontal) |
|---|---|---|
| Nima qilinadi | Kuchliroq server olinadi | Bir xil serverlar qo‘shiladi |
| Kod o‘zgaradimi | Yo‘q | Ha: server o‘zida hech narsa saqlamasligi kerak (**holatsiz**) |
| Chegarasi | Eng katta server | Amalda yo‘q |
| Bittasi o‘chsa | Hammasi to‘xtaydi | Qolganlari ishlaydi |
| Avval nimaga | **Bazaga** | **API va fon dasturlariga** |

Kattalashtirish — besh daqiqalik ish, kodga tegilmaydi. Baza uchun deyarli har doim birinchi qadam shu. API uchun esa ikkinchi server yuk uchun emas, **ishonchlilik** uchun kerak: bitta bo‘lsa, har yangilashda sayt to‘xtaydi.

::: sim masshtab-yoli | Bitta serverdan boshlang: har qadamda nimadir yetmay qoladi va bitta qism qo‘shiladi.
:::

Qadamlarni sakramang. Soniyasiga 50 ta so‘rovda bazani bir nechta serverga bo‘lgan jamoa mahsulot o‘rniga tizim boqish bilan ovora bo‘ladi.

## Holatsiz servis

**Bu nima.** O‘zida hech narsa eslab qolmaydigan server. Kim kirgani, fayllar — hammasi umumiy joyda. Shunda istalgan so‘rovga istalgan server javob bera oladi va serverlarni bemalol qo‘shib, olib turish mumkin.

::: sim holatsiz | Kim kirgani server xotirasida yoki Redis’da tursa, keyingi so‘rov boshqa serverga tushganda nima bo‘ladi?
:::

| Nima | Serverda turmasin | Qayerda tursin |
|---|---|---|
| Kim kirgani (sessiya) | Server xotirasi | Redis yoki imzolangan token |
| Yuklangan fayl | `./uploads` papkasi | S3 / MinIO ([3-tom, 13-bob](#t3-bob-13)) |
| Tayyor javoblar (kesh) | Faqat server xotirasi | Redis; xotirada — juda qisqa muddatga |
| Jadval bo‘yicha ish | Har serverdagi `setInterval` | Navbat rejalashtiruvchisi, bir marta |
| Doimiy ulanish (WebSocket) | — (baribir serverda) | Serverlar bir-biriga Redis orqali xabar beradi ([3-bob](#t6-bob-3)) |

Tekshirish: istalgan serverni to‘satdan o‘chiring (`kill -9`). Foydalanuvchi sezmasa — to‘g‘ri qilingan.

## Load balancer

**Bu nima.** Oldinda turib, so‘rovlarni serverlar orasida taqsimlaydigan dastur. Ishlamay qolgan serverni o‘zi ro‘yxatdan chiqaradi.

- **Ikki turi.** **L4** — faqat ulanishni uzatadi, tez, ichiga qaramaydi. **L7** — manzil va sarlavhaga qarab yo‘naltiradi: Nginx, ALB, Envoy.
- **Qanday taqsimlaydi.** *Round robin* — navbat bilan, odatda shu yetadi. *Least connections* — eng kam bandiga, so‘rovlar har xil vaqt olsa yaxshi. *P2C* — tasodifiy ikkitasidan bo‘shrog‘iga, oddiy va deyarli ideal. Farqini [simulyatsiyada](#lab-load-balancer) ko‘ring.
- **Ishlayaptimi, deb tekshiradi.** Har 5 soniyada serverning `/ready` manzilini so‘raydi, 2–3 marta javob bo‘lmasa, unga so‘rov yubormaydi ([3-tom, 12-bob](#t3-bob-12)).
- **Sticky session** — odamni doim bitta serverga yuborish. Bu vaqtincha yechim: server o‘chsa, hamma chiqib ketadi. Faqat WebSocket kabi zarur joyda ishlating.

Load balancer’ning o‘zi o‘chsa-chi? Bulutda u bir nechta data-markazda zaxiralangan. O‘z serveringizda ikkita Nginx qo‘yiladi, biri o‘chsa, manzil ikkinchisiga o‘tadi (keepalived).

## Bandlik va kutish

Bobning eng muhim g‘oyasi. Server 80 % band bo‘lsa, “yana 20 % joy bor” deb o‘ylaysiz. Lekin so‘rovlar bir tekis kelmaydi: goh hech kim yo‘q, goh birdan o‘ntasi keladi. Navbat shundan paydo bo‘ladi.

::: sim navbat | Bandlikni 70 dan 90 ga suring va navbatga qarang. Keyin “So‘rovlar notekis keladi” belgisini olib tashlang — navbat yo‘qoladi.
:::

Bitta server uchun hisob: kutish vaqti bajarish vaqtidan ρ ÷ (1 − ρ) barobar uzun, bu yerda ρ — bandlik.

| Bandlik | Kutish bajarishdan | 10 ms lik ish aslida |
|---|---|---|
| 50 % | 1 barobar | 20 ms |
| 70 % | 2,3 barobar | 33 ms |
| 80 % | 4 barobar | 50 ms |
| 90 % | 9 barobar | 100 ms |
| 95 % | 19 barobar | 200 ms |
| 99 % | 99 barobar | 1 soniya |

Xulosalar:

- Eng band paytda **60–70 %** dan oshirmang. Qolgani isrof emas, odam birdan ko‘payganda ishlatiladigan zaxira.
- Bitta server o‘chsa ham, qolganlari 80 % dan oshmasin. Bu **N + 1** qoidasi: kerakligidan bitta ko‘p. 3 ta server 78 % band bo‘lsa, bittasi o‘chganda qolganiga 117 % tushadi.
- Bitta umumiy navbat yaxshiroq: 4 kassaga bitta navbat 4 ta alohida navbatdan tezroq yuradi.
- Ogohlantirishni 100 % ga emas, 75 % ga qo‘ying.

## Simulyator: o‘n voqea

::: sim arxitektura | Har topshiriqda avval “Sinash”ni bosib, qaysi qism to‘lib qolishini ko‘ring. Keyin bittadan o‘zgartiring.
:::

::: tip Maslahat
Yechim topgach, uni **arzonlashtirib** ko‘ring: har topshiriq ostida eng kam narx yozilgan. Ishlaydigan tizimni qurish oson, ortig‘ini olib tashlash qiyinroq.
:::

## Avtomasshtablash

**Bu nima.** Serverlar soni odam ko‘payganda o‘zi oshishi, kamayganda o‘zi kamayishi: kunduzi 10 ta, tunda 2 ta.

Nechta kerakligi shunday hisoblanadi (Kubernetes’da ham):

```text
kerakli nusxa = ⌈ hozirgi nusxa × (hozirgi metrika ÷ nishon) ⌉
4 nusxa, protsessor 90 %, nishon 60 %  →  ⌈4 × 1,5⌉ = 6
```

::: izoh
`hozirgi metrika ÷ nishon` :: Hozir qancha band va qancha bo‘lishini xohlaymiz.
`⌈4 × 1,5⌉ = 6` :: 90 ÷ 60 = 1,5. To‘rtta o‘rniga oltita kerak.
:::

Uch muammo bor:

1. **Kechikadi.** O‘lchash va yangi serverni yoqish 30–120 soniya oladi. Odam bir daqiqada 5 barobar ko‘paysa, **ulgurmaydi**.
2. **Tebranadi.** Qo‘shdi → bandlik tushdi → olib tashladi → yana oshdi. Shuning uchun tez ko‘paytiriladi, sekin kamaytiriladi.
3. **Muammoni ko‘chiradi.** API 5 tadan 50 taga ko‘paydi, har biri bazaga 10 ta ulandi — endi baza to‘xtadi.

| Odam qanday ko‘payadi | Nima yordam beradi |
|---|---|
| Kunduzi ko‘p, tunda kam | O‘zi ko‘payishi yoki jadval bo‘yicha |
| Oldindan ma’lum (reklama, bayram) | Bir soat oldin qo‘lda ko‘paytirish |
| Kutilmaganda | CDN, kesh, navbat, ortig‘ini rad etish (`429`/`503`) |
| Fon ishlari ko‘paysa | Navbat uzunligiga qarab (KEDA) |

**Nimaga qarab ko‘paytirish.** Ko‘p hisoblaydigan serverda — protsessor bandligiga. Ko‘p **kutadigan** serverda (AI, tashqi xizmat) protsessor 5 % bo‘lsa ham joy tugashi mumkin, u yerda bir vaqtda kutayotgan so‘rovlar soniga qarang.

## CDN: so‘rovni umuman yetkazmaslik

**Bu nima.** Fayl va sahifalarning nusxasini dunyo bo‘ylab turli shaharlarda ushlab turadigan tarmoq. Odam eng yaqin joydan oladi: tezroq, serveringizga esa so‘rov umuman kelmaydi.

Uch xil narsa, uch xil sozlama:

| Nima | Sarlavha | Ma’nosi |
|---|---|---|
| `app.3f9a1c.js` — nomida mazmunidan olingan kod bor | `public, max-age=31536000, immutable` | Bir yil saqla. Fayl o‘zgarsa, nomi ham o‘zgaradi |
| Hammaga bir xil sahifa, narxlar | `public, s-maxage=60, stale-while-revalidate=300` | CDN’da 60 soniya, keyin eskisini berib, fonda yangila |
| Shaxsiy ma’lumot | `private, no-store` | CDN’da **hech qachon** saqlama |

Uchinchi qatordagi xato eng xavflisi: `/api/me` ga adashib `public` yozilsa, birinchi odamning ma’lumoti hammaga ko‘rinadi.

CDN saqlab bo‘lmaydigan so‘rovga ham foyda beradi: xavfsiz ulanish yaqin joyda ochiladi. Toshkentdan Frankfurtga yangi ulanish ~250 ms emas, ~100 ms bo‘ladi.

## Tipik xatolar

- **O‘lchamasdan ko‘paytirish.** API sekin edi, server qo‘shildi. Aslida bazada indeks yo‘q ekan: 10 ta server bazani yanada tezroq to‘ldirdi.
- **Hamma server to‘la ishlaydi.** 3 ta server 80 % band — zaxira yo‘q.
- **Hammasini birdan ko‘paytirish.** Odatda bitta qism to‘lib qoladi. Uni hal qilsangiz, keyingisi ko‘rinadi.
- **Hamma bitta qatorni o‘zgartiradi.** Ko‘rishlar sanog‘i (`views = views + 1`): server ko‘paygan sari bitta qator uchun navbat uzayadi.
- **Yangi yoqilgan server sekin.** Kesh bo‘sh, ulanishlar ochilmagan. `readiness` tayyor bo‘lgandan keyingina “ha” desin.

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
Televizorda reklama chiqadi. Odatda soniyasiga 200 ta so‘rov, 30-soniyada u **8 barobar** oshadi va bir daqiqa davom etadi. Yangi server 45 soniyada tayyor bo‘ladi (`delay: 45` — o‘zgartirmang). Sayt chidasin.

- Sahifalarning ko‘pi hammaga bir xil: CDN ularni o‘zi beradi (`hit: 0.7`). Yozish (5 %) CDN’dan o‘tmaydi.
- Xato 2 % gacha, javob vaqti (p95) 800 ms gacha.
- Odatdagi oylik narx **$240** gacha.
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
