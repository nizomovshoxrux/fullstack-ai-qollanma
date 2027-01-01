---
num: 13
title: Case study’lar: oltita tizim noldan
short: Case study’lar
en: Case studies — URL shortener, feed, chat, video, ticketing, SaaS capstone
zone: amber
zonename: Amaliyot
roadmap: System Design: capstone
time: 10–12 soat
versions: 6-tomning hamma boblari
lead: Bobda oltita mashhur tizimni boshidan loyihalaymiz: havola qisqartiruvchi, yangiliklar lentasi, chat, video sayt, chipta sotish va TaskFlow. Har birida bitta qiyin joy bor, butun yechim shu atrofida quriladi. Avval 20 daqiqa o‘zingiz urinib ko‘ring, keyin tahlilni o‘qing, so‘ng mashqda yechimingizni ishlatib tekshiring.
---

::: oddiy hujjat / Masala / bitta qiyin joy | javon / Dizayn / yig‘asiz | protsessor / Sinov / yuk beriladi
Shaxmat qoidalarini bilish bilan o‘ynash bir xil emas. Oltita mashhur “partiya” ni o‘zingiz o‘ynaysiz: qisqa havola, lenta, chat, video, chipta, TaskFlow. Avval 20 daqiqa o‘zingiz urinasiz, keyin usta qanday yurganini ko‘rasiz.
- Har tizimning qiyin joyini topasiz
- Yechimni simulyatorda sinaysiz
- Suhbatda fikringizni tartib bilan aytasiz
:::

## Qanday ishlash kerak

Ishga kirish suhbatida ham, ishda ham vaqt taxminan shunday bo‘linadi (45 daqiqa):

| Vaqt | Nima | Ko‘p uchraydigan xato |
|---|---|---|
| 5 daqiqa | Savol berish: kim uchun, nima, qancha | Darhol chizishni boshlash |
| 5 daqiqa | Hisob: soniyasiga so‘rov, hajm | 15 daqiqa arifmetika |
| 10 daqiqa | Umumiy chizma va ma’lumot yo‘li | Har qutiga mashhur nom yozish |
| 15 daqiqa | **Eng qiyin joyini** chuqur ko‘rish | Hammasiga yuzaki tegish |
| 7 daqiqa | Nima buziladi, xavfsizlik | “Buzilmaydi” deyish |
| 3 daqiqa | Nimani berdik, keyin nima | “Bu ideal yechim” deyish |

Har misolning sarlavhasida o‘sha qiyin joy yozilgan. Uni topa olish eng muhim mahorat.

## 1. URL qisqartirgich — hammasi o‘qish

**Nima quramiz.** Uzun havola o‘rniga qisqasi: `tsk.uz/aB3xK9`. Kuniga 1 mln yangi havola yaratiladi, 500 mln marta bosiladi. 0,1 soniyada ochilsin, 5 yil ishlasin, necha marta bosilgani ko‘rinsin.

**Hisob.** Bosish: 500 mln ÷ 86 400 ≈ 5 800/s, eng band paytda ~12 000. Yaratish: 12/s. Joy: 1 mln × 365 × 5 × 500 B ≈ 0,9 TB. O‘qish yozishdan 500 barobar ko‘p, demak butun e’tibor o‘qishga.

::: sim url-qisqa | Issiq va sovuq havola, keyin kod yasashning ikki yo‘li.
:::

**Qiyin joyi — qisqa kodni yasash.** Uch yo‘l:

| Usul | Yaxshi tomoni | Yomon tomoni |
|---|---|---|
| Havoladan hisoblangan kodning boshi (xesh) | Bir xil havola — bir xil kod | Ikki xil havolada bir xil chiqishi mumkin, tekshirish kerak |
| Tartib raqami → harf va sonlar (base62) | Takrorlanmaydi, eng qisqa | Keyingisini hamma topib oladi |
| Tartib raqami → **aralashtirish** → base62 | Takrorlanmaydi va topib bo‘lmaydi | Biroz matematika (mashqda) |

7 ta belgi: 62⁷ ≈ 3,5 trillion xil kod — yetadi.

**301 yoki 302?** 301 (doimiy) — brauzer manzilni eslab qoladi: serverga yuk tushmaydi, lekin bosishni sanab ham, manzilni o‘zgartirib ham bo‘lmaydi. Statistika kerak bo‘lsa — 302 (vaqtincha).

**Bosishlarni sanash.** Har bosishda bazadagi sonni oshirsangiz, mashhur havolada minglab so‘rov bitta qatorni kutadi. O‘rniga bosishlar navbatga tushadi va fon dasturi 5 soniyada bir marta yig‘ib yozadi. 5 soniyalik kechikishni hech kim sezmaydi.

**Nima buziladi.** Baza o‘chsa, mashhur havolalar keshdan ishlayveradi, yangisi yaratilmaydi. **Xavfsizlik.** Firibgarlar yolg‘on saytlarga havola yasaydi: havolani tekshirish, shikoyat tugmasi, yaratishga chegara kerak.

## 2. Ijtimoiy tarmoq lentasi — bitta post, million obunachi

**Nima quramiz.** Obuna bo‘lgan odamlarning yangi postlari ro‘yxati. Kuniga 10 mln odam, o‘rtacha 200 obunachi, lekin ba’zilarida 5 mln. Lenta 0,2 soniyada ochilsin, yangi post 10 soniyada ko‘rinsa bo‘ladi.

::: sim lenta | “Yulduz post yozdi” qadamigacha boring, keyin gibridga o‘ting.
:::

**Qiyin joyi — postni tarqatish (fan-out).** Post yozilganda har obunachining lentasiga qo‘yib chiqsangiz (push), ochish tez, lekin mashhur odamning bitta posti 5 million yozuv bo‘ladi. Lenta ochilganda yig‘sangiz (pull), yozish oson, lekin 500 kishiga obuna bo‘lgan odamda 500 joydan o‘qiladi.

**Ikkalasi birga** (katta tarmoqlar shunday qiladi): oddiy odamlarning postlari oldindan tarqatiladi, mashhurlarniki (10 000+ obunachi) — lenta ochilganda qo‘shiladi.

**Tafsilotlar.** Lentada postning o‘zi emas, **raqami** saqlanadi (Redis’da oxirgi 800 ta): post o‘zgarsa, bitta joyda o‘zgaradi. 30 kundan beri kirmaganlarga tarqatilmaydi. Keyingi sahifa “oxirgi ko‘rganimdan keyingisi” deb so‘raladi, aks holda yangi post qo‘shilganda takrorlar chiqadi.

**Nimani berdik.** Do‘stimning posti menga 3 soniyada, unga 8 soniyada ko‘rinishi mumkin. O‘z postimni esa darhol ko‘raman.

## 3. Chat — xabar yo‘qolmasin, tartibi buzilmasin

**Nima quramiz.** Ikki kishilik va 500 kishigacha guruh. Xabar 0,5 soniyada yetsin, bir nechta qurilmada ishlasin, internet yo‘q bo‘lsa, qaytganda hammasi kelsin. Kuniga 5 mln odam, har biri 40 ta xabar: ~2 300/s, eng band paytda 7 000.

::: sim chat-seq | Avval “Faqat WebSocket”ni oxirigacha ko‘ring: telefon nechta xabarni yo‘qotdi? Keyin “seq + clientId” xuddi shu uzilishlardan qanday o‘tishini kuzating.
:::

**Qiyin joyi — tartib va yetkazish.**

- Har suhbatda xabarlar raqamlanadi (**`seq`**: 1, 2, 3…). Tartibni soat emas, server beradi.
- Telefon har xabarga o‘z belgisini qo‘yadi (`clientId`). Internet uzilib, qayta yuborsa, server taniydi va takrorlamaydi.
- Qurilma oxirgi ko‘rgan raqamini eslaydi: “41 dan keyingisini ber”. Biror xabar yo‘qolsa, raqamlar orasidagi bo‘shliqdan bilinadi.
- “O‘qildi” uchun har odamga bitta son yetadi: `last_read_seq`. O‘qilmaganlar = `seq − last_read`.

**Qismlar.** Ulanishlarni ushlab turadigan serverlar (gateway, har birida ~50 000 ta), kim qaysi birida ekani Redis’da. Xabarlar suhbat bo‘yicha bo‘lingan, eskilari arzon omborda.

**Nima buziladi.** Gateway o‘chsa, 50 000 kishi 0–10 soniya ichida tasodifiy vaqtda boshqasiga ulanadi va yetishmaganini oladi. **Xavfsizlik.** Odam shu suhbat a’zosimi, har ulanishda tekshiriladi. Xabarlar to‘liq shifrlansinmi — boshida hal qiling: shifrlansa, serverda qidirib bo‘lmaydi.

## 4. Video platforma — API baytlarga tegmasin

**Nima quramiz.** 1 GB gacha video yuklanadi, 5 daqiqada tayyor bo‘ladi, telefonda ham to‘xtamasdan ko‘rinadi. Kuniga 20 000 ta yuklash, 2 mln ta ko‘rish.

::: sim video-yol | Video qanday yuklanadi, bitta bo‘lakda xato chiqsa nima bo‘ladi va qanday tomosha qilinadi.
:::

**Hisob.** Yuklash: 20 000 × 300 MB = 6 TB/kun. Ko‘rish: 2 mln × 60 MB = 120 TB/kun ≈ 11 Gbit/s. Demak eng katta xarajat server emas, **internetga chiqadigan trafik**. CDN narxi hammasini hal qiladi.

**Qiyin joyi — videoni har xil sifatga o‘girish.** 10 daqiqalik video bitta serverda 10 daqiqa oladi. 10 soniyalik bo‘laklarga bo‘lib, birga ishlansa — bir daqiqa. Har bo‘lak alohida vazifa: bittasida xato chiqsa, faqat o‘shasi takrorlanadi. Natijada 360p, 720p, 1080p bo‘ladi, pleyer internet tezligiga qarab tanlaydi.

**Tafsilotlar.** Fayl to‘g‘ridan-to‘g‘ri omborga bo‘laklab yuklanadi; qaysi bosqichda ekani bazada; fon dasturlari navbat uzaysa ko‘payadi; ular arzon “spot” serverlarda ishlaydi, chunki vazifani takrorlash oson. Kam ko‘riladigan videoga 1080p faqat so‘ralganda yasaladi.

**Xavfsizlik.** Fayl turi nomiga emas, ichiga qarab tekshiriladi. O‘girish alohida yopiq muhitda bo‘ladi. Havolalar vaqtinchalik.

## 5. Chipta sotish — bitta o‘rin, minglab xaridor

**Nima quramiz.** 20 000 ta o‘rin, soat 10:00 da 300 000 kishi birdan kiradi. Bitta o‘rin ikki kishiga sotilmasin. To‘lash uchun 10 daqiqa beriladi.

**Qiyin joyi — hamma bitta o‘ringa talashadi.** Ikki himoya:

**A. Kutish xonasi.** 300 000 kishi bazaga birdan kirmaydi: har biriga navbat raqami beriladi va ichkariga bir vaqtda 2 000 kishi kiritiladi. Kutish sahifasi CDN’da, raqam Redis’da.

**B. Vaqtincha band qilish.** O‘rin tanlandi → 10 daqiqaga band (`held`) → to‘landi → sotildi (`sold`). Vaqti o‘tsa, o‘zi bo‘shaydi:

```sql
UPDATE seats SET status = 'held', held_by = $1, held_until = now() + interval '10 minutes'
WHERE id = $2 AND (status = 'free' OR (status = 'held' AND held_until < now()))
RETURNING id;     -- qator qaytmadi → “kimdir sizdan oldin tanladi”
```

::: izoh
`SET status = 'held', held_by = $1` :: O‘rinni shu odamga band qiladi.
`held_until = now() + interval '10 minutes'` :: 10 daqiqaga.
`(status = 'free' OR (status = 'held' AND held_until < now()))` :: Faqat o‘rin bo‘sh bo‘lsa yoki oldingi bandning vaqti o‘tgan bo‘lsa.
`RETURNING id` :: Band bo‘lsa, raqamini qaytaradi. Hech narsa qaytmasa, ulgurmadingiz.
:::

Tekshirish va band qilish bitta buyruqda, orasiga hech kim kira olmaydi. Vaqti o‘tgani ham shu yerda tekshiriladi, shuning uchun tozalovchi dastur kechiksa ham to‘g‘ri ishlaydi.

::: sim chipta | To‘rt usulni ketma-ket bosing va pastdagi to‘rt sonni solishtiring. Keyin “Muddatli band”da muddatni 3 va 20 daqiqa qilib ko‘ring.
:::

**To‘lov** — tashqi va sekin xizmat. Pul o‘tgani haqida xabar 11-daqiqada kelsa-chi? O‘rin hali bo‘sh bo‘lsa, sotiladi, band bo‘lsa, pul o‘zi qaytariladi. Bunday holat **albatta** bo‘ladi, oldindan yozib qo‘ying.

**Nimani berdik.** Aloqa uzilsa, sotishni to‘xtatamiz. Ikki kishiga sotilgan chipta — janjal, 30 soniya kutish — chidasa bo‘ladi. Botlarga qarshi: har hisobga va kartaga chegara.

## 6. TaskFlow + AI — capstone

**Nima quramiz.** 1000 tashkilot, kuniga 20 000 odam. Jonli doska, fayllar, hisobot, AI yordamchi. Vaqtning 99,9 % ida ishlasin, oyiga $500 gacha (AI narxidan tashqari).

Butun kursning yig‘indisi:

1. **Ma’lumot yo‘li.** Nuxt sayti → CDN → so‘rovlarni taqsimlovchi → NestJS (bo‘limlarga ajratilgan bitta dastur) → PostgreSQL. Yozuv va hodisa birga saqlanadi, fon dasturi xabar yuboradi, qidiruvni yangilaydi, hisobot tayyorlaydi. Jonli yangilanish — SSE.
2. **Ma’lumot.** Umumiy jadvallar, har qatorda tashkilot raqami va baza himoyasi (RLS); qidiruv uchun pgvector; loglar oylarga bo‘lingan; fayllar S3 omborida.
3. **Nima buziladi.** Dastur uch data-markazda, bazaning zaxirasi, Redis ikki nusxada. AI o‘chsa, xulosasiz ishlaydi. Data-markaz o‘chsa, 30 soniya faqat o‘qish.
4. **AI.** Bitta bo‘lim, RAG, har tashkilotga pul chegarasi, sifat sinovi ([12-bob](#t6-bob-12)).
5. **Chiqarish.** Bazaga avval qo‘shib, keyin olib tashlash, serverlarni bittadan yangilash, 5 → 50 → 100 % ([11-bob](#t6-bob-11)).
6. **Nima qilinmadi va nega.** Mikroservis, Kafka, sharding, Kubernetes: eng band paytda ham soniyasiga 60 so‘rov, jamoa bitta. Soniyasiga 1 500 so‘rov yoki 15 dasturchi bo‘lsa, qayta ko‘ramiz.

Oxirgi mashqda shu dizaynni to‘rt falokat bilan sinaysiz.

## Yana mashq qilish uchun

Har juma bittasini oling. Qavsda — qiyin joyi:

| Tizim | Qiyin joyi |
|---|---|
| Taksi | Eng yaqin haydovchini topish |
| Onlayn do‘kon savati | Internetsiz qo‘shilganlarini keyin birlashtirish |
| Google Docs | Bir necha kishi bir vaqtda yozadi |
| Rate limiter | Hamma serverlarda umumiy hisob |
| Bildirishnomalar | Tunda bezovta qilmaslik, ikki marta yubormaslik |
| Qidiruvda taklif chiqarish | 0,05 soniyada javob |
| Bank o‘tkazmasi | Pul yo‘qolmasin va ikki marta yechilmasin |
| Log yig‘ish | Yozuv juda ko‘p, saqlash qimmat |
| Kod ishga tushiruvchi sayt | Begona kodni xavfsiz bajarish |
| Ovozli AI yordamchi | 0,8 soniyada javob |

## Mashqlar

:::: ex qiyin | URL qisqartirgich
Havola qisqartiruvchi sayt tizimini yozing. Eng band paytda soniyasiga **12 000** so‘rov, 99,5 % i — havolani bosish.

- CDN `hit` 0.5 dan, kesh `hit` 0.9 dan oshmasin.
- Yo‘naltirish API’da 2 ms oladi: `ms: { api: 2 }`.
- Yo‘llar nomi: `redirect` (bosish), `create` (yangi havola).

Uch sinov: oddiy kun (p95 100 ms gacha, xatosiz), bitta API serveri o‘chdi, bitta kesh nusxasi o‘chdi (ikkalasida xato 1 % gacha). O‘chsa hammasini to‘xtatadigan qism (SPOF) yo‘q. Pul — oyiga **$560** gacha.
::: ans
```yaml
components:
  cdn:   { type: cdn, hit: 0.5 }
  lb:    { type: lb, managed: true }
  api:   { type: service, replicas: 10, size: m, zones: 2 }
  cache: { type: cache, hit: 0.9, replicas: 2 }
  db:    { type: db, size: m, standby: true }

routes:
  redirect: { path: [cdn, lb, api, cache, db], share: 0.995, ms: { api: 2 } }
  create:   { path: [lb, api, db], share: 0.005, write: true }
```
CDN’dan keyin 6 000/s × 2 ms = 12 yadro → 10 ta `m` (20 yadro) — 62 %. Bazaga keshdan keyin ~600 o‘qish va 60 yozish: 1,5 yadro. Kesh bo‘lmaganda baza 12 yadro so‘rardi — oyiga $900 lik server, zaxirasi bilan $1 800.
:::
::::

:::: ex qiyin | Taxmin qilib bo‘lmaydigan qisqa kod
Baza `1, 2, 3…` raqam beradi. Undan 7 belgili kod yasang: ketma-ket raqamlar o‘xshamasin, to‘qnashuv bo‘lmasin, kodni raqamga qaytarish mumkin bo‘lsin.

`encode(id)` va `decode(code)` yozing. `id` — `BigInt`, `0 ≤ id < 62⁷`. Alifbo tartibi: `0-9`, `A-Z`, `a-z`. Usul:

1. `x = (id × K) mod M`, `M = 62⁷`, `K = 1580030173n` (M bilan umumiy bo‘luvchisi yo‘q — shuning uchun har `id` ga alohida `x`);
2. `x` ni 62 lik sanoqda yozib, 7 belgigacha chapdan `0` bilan to‘ldiring.

`decode` uchun `K` ga teskari son kerak: `K × K⁻¹ ≡ 1 (mod M)`. Uni kengaytirilgan Evklid algoritmi bilan toping. Noto‘g‘ri kod (uzunligi boshqa, begona belgi) — `null`.
::: ans
```js
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const M = 62n ** 7n, K = 1580030173n

function inverse(a, m) {                 // kengaytirilgan Evklid
  let [r0, r1, t0, t1] = [m, a % m, 0n, 1n]
  while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1] }
  return ((t0 % m) + m) % m
}
const INV = inverse(K, M)

function encode(id) {
  let x = (id * K) % M, s = ''
  while (x) { s = ABC[Number(x % 62n)] + s; x /= 62n }
  return s.padStart(7, '0')
}
function decode(code) {
  if (typeof code !== 'string' || !/^[0-9A-Za-z]{7}$/.test(code)) return null
  let x = 0n
  for (const c of code) x = x * 62n + BigInt(ABC.indexOf(c))
  return (x * INV) % M
}
```
Bu — yashirish, **shifrlash emas**: K ma’lum bo‘lsa, hammasi ochiladi. Maxfiy havola uchun tasodifiy 128 bitli token va ruxsat tekshiruvi kerak.
:::
::::

:::: ex qiyin | Gibrid lenta
`createFeed({ celebrity })` yozing:

- `follow(user, author)`, `post(author, id, at)`, `feed(user, limit)`;
- post paytida muallifning obunachisi `celebrity` dan **kam** bo‘lsa — har obunachi lentasiga yoziladi (push), aks holda faqat muallif ro‘yxatida qoladi (pull);
- `feed` — tayyor lenta va mashhur obunalar postlarini birlashtirib, yangisidan (`at` kamayish, tengida `id` alifbo bo‘yicha) `limit` ta `id` qaytaradi, takrorsiz;
- `writes` — lentalarga qilingan push yozuvlar soni;
- muallif keyin mashhur bo‘lib ketsa ham eski (push qilingan) postlari yo‘qolmasin va ikki marta chiqmasin. Obunadan **oldingi** postlar push qilinmagan bo‘lsa ko‘rinmasligi mumkin.
::: ans
```js
function createFeed({ celebrity }) {
  const followers = new Map(), follows = new Map(), inbox = new Map(), own = new Map()
  const at = (m, k, make) => { if (!m.has(k)) m.set(k, make()); return m.get(k) }
  const set = () => new Set(), list = () => []
  return {
    writes: 0,
    follow(user, author) { at(followers, author, set).add(user); at(follows, user, set).add(author) },
    post(author, id, time) {
      const p = { id, at: time }
      at(own, author, list).push(p)
      const fans = at(followers, author, set)
      if (fans.size < celebrity) for (const f of fans) { at(inbox, f, list).push(p); this.writes++ }
    },
    feed(user, limit) {
      const seen = new Map(at(inbox, user, list).map(p => [p.id, p]))
      for (const a of at(follows, user, set)) if (at(followers, a, set).size >= celebrity) for (const p of at(own, a, list)) seen.set(p.id, p)
      return [...seen.values()].sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)).slice(0, limit).map(p => p.id)
    },
  }
}
```
Haqiqiy tizimda mashhur muallifning faqat **oxirgi** `limit` ta posti olinadi va Redis `ZSET` lar birlashtiriladi. Chegara (`celebrity`) o‘lchov bilan tanlanadi: push narxi obunachilar soniga, pull narxi — o‘qishlar soniga bog‘liq.
:::
::::

:::: ex o‘rta | Ikki yonma-yon o‘rin
`seats (id, event_id, status, held_by, held_until)`. Aziz 1-tadbirda **12 va 13**-o‘rinlarni birga olmoqchi. Bitta so‘rov yozing: ikkalasi ham bo‘sh bo‘lsa (yoki bandlik muddati o‘tgan) — `held`, `held_by = 'aziz'`, 10 daqiqaga; bittasi ham band bo‘lsa — **hech biri** o‘zgarmasin. Band qilingan `id` larni qaytaring.
::: ans
```sql
WITH free AS (
  SELECT id FROM seats
  WHERE event_id = 1 AND id IN (12, 13)
    AND (status = 'free' OR (status = 'held' AND held_until < now()))
  ORDER BY id
  FOR UPDATE
)
UPDATE seats s
SET status = 'held', held_by = 'aziz', held_until = now() + interval '10 minutes'
FROM free
WHERE s.id = free.id AND (SELECT count(*) FROM free) = 2
RETURNING s.id;
```
`FOR UPDATE` qatorlarni qulflaydi, `ORDER BY id` — hammada bir xil tartib: 12-13 va 13-12 olmoqchi bo‘lgan ikki kishi deadlock bo‘lmaydi. Sonini tekshirish esa “hammasi yoki hech biri”ni beradi.
:::
::::

:::: ex o‘rta | Video quvuri
Video sayt tizimini yozing. Soniyasiga 200 so‘rov: 60 % — video ko‘rish (`watch`, tayyor fayllar), 39 % — sahifalar (`page`), 1 % — “yuklandi” xabari (`uploaded`). Har yuklangan videoni qayta kodlashga **4 soniya** ketadi. CDN `hit` 0.9 dan oshmasin.

- `watch` **API’ga ham, bazaga ham tegmasin**: video to‘g‘ridan-to‘g‘ri CDN va ombordan.
- Kodlash fonda, navbat orqali. Navbat yig‘ilib qolmasin.
- `uploaded` API’da 4 ms, `page` p95 100 ms gacha.
- Pul — **$340** gacha.

Nomlar: `cdn`, `s3` (`storage`), `lb`, `api`, `jobs`, `worker`, `db`.
::: ans
```yaml
components:
  cdn:    { type: cdn, hit: 0.9 }
  s3:     { type: storage }
  lb:     { type: lb, managed: true }
  api:    { type: service, replicas: 3, size: s }
  jobs:   { type: queue }
  worker: { type: worker, replicas: 6, size: m, ms: 4000 }
  db:     { type: db, size: s }

routes:
  watch:    { path: [cdn, s3], share: 0.6 }
  page:     { path: [lb, api, db], share: 0.39 }
  uploaded: { path: [lb, api, jobs, worker, s3], share: 0.01, write: true, ms: { api: 4, worker: 4000 } }
```
2 video/s × 4 s = 8 yadro. 6 ta `m` — 12 yadro, 67 %. Shuncha yuk API’da bo‘lganda sahifalar ham to‘xtardi. Ko‘rish esa server narxiga umuman ta’sir qilmaydi — u faqat trafik puli.
:::
::::

:::: ex o‘rta | Chat: tartib va takror
`createChat()` yozing:

- `send(chat, from, clientId, text)` — `{ seq, from, text }`; `seq` har chatda 1 dan. Bir xil `from + clientId` qayta kelsa (tarmoq uzilgan) — **o‘sha** xabar qaytadi, yangisi yaratilmaydi;
- `sync(chat, after, limit = 50)` — `{ messages, more }`: `seq > after` bo‘lganlar, ko‘pi bilan `limit` ta, `more` — yana bormi;
- `read(user, chat, seq)` — o‘qildi; faqat oldinga siljiydi va oxirgi `seq` dan oshmaydi;
- `unread(user, chat)` — o‘qilmaganlar soni, **o‘zi yuborganlari** hisobga kirmaydi.
::: ans
```js
function createChat() {
  const chats = new Map()
  const at = id => { if (!chats.has(id)) chats.set(id, { log: [], sent: new Map(), read: new Map() }); return chats.get(id) }
  return {
    send(chat, from, clientId, text) {
      const c = at(chat), key = JSON.stringify([from, clientId])
      if (!c.sent.has(key)) {
        const m = { seq: c.log.length + 1, from, text }
        c.log.push(m); c.sent.set(key, m)
      }
      return c.sent.get(key)
    },
    sync(chat, after, limit = 50) {
      const rest = at(chat).log.slice(Math.max(0, after))
      return { messages: rest.slice(0, limit), more: rest.length > limit }
    },
    read(user, chat, seq) {
      const c = at(chat)
      c.read.set(user, Math.max(c.read.get(user) ?? 0, Math.min(seq, c.log.length)))
    },
    unread(user, chat) {
      const c = at(chat)
      return c.log.slice(c.read.get(user) ?? 0).filter(m => m.from !== user).length
    },
  }
}
```
`seq` uzluksiz bo‘lgani uchun `log.slice(after)` — to‘g‘ridan-to‘g‘ri o‘rin. Bazada: `UPDATE chats SET last_seq = last_seq + 1 … RETURNING last_seq` va `INSERT` bitta tranzaksiyada, takror uchun — `UNIQUE (chat_id, sender_id, client_id)`.
:::
::::

:::: ex qiyin | Capstone: to‘rt falokat
TaskFlow’ning to‘liq dizaynini yozing. **300** so‘rov/s: `read` 85 %, `write` 10 %, `report` 2 % (worker’da 500 ms, API’da 4 ms), `ask` 3 % (AI, javob ~2,5 s).

Sinovlar:

1. **Oddiy kun** — `read` p95 200 ms gacha, xatosiz;
2. **Zarba** — 30-soniyada 5 baravar, bir daqiqa: xato 2 % gacha;
3. **AI jim qoldi** (20-s) — umumiy xato 0,5 % gacha;
4. **Zona o‘chdi** (25-s, 120 s sinov) — xato 8 % gacha, uzilish 30 s dan oshmasin.

SPOF yo‘q, byudjet — oyiga **$480**. Chegaralar: CDN `hit` ≤ 0.5, kesh `hit` ≤ 0.8, yangi nusxa ≥ 40 s (`delay`). Nomlar: `cdn`, `lb`, `api`, `cache`, `db`, `jobs`, `worker`, `ai`.
::: ans
```yaml
components:
  cdn:    { type: cdn, hit: 0.5 }
  lb:     { type: lb, managed: true }
  api:    { type: service, size: s, zones: 3, autoscale: { min: 9, max: 16, target: 0.6, delay: 40 } }
  cache:  { type: cache, hit: 0.8, replicas: 2, zones: 2 }
  db:     { type: db, size: m, standby: true }
  jobs:   { type: queue }
  worker: { type: worker, replicas: 6, size: s, ms: 500, zones: 3 }
  ai:     { type: external, latency: 2500, timeout: 8000, breaker: true, fallback: true }

routes:
  read:   { path: [cdn, lb, api, cache, db], share: 0.85 }
  write:  { path: [lb, api, db], share: 0.1, write: true }
  report: { path: [lb, api, jobs, worker, db], share: 0.02, write: true, ms: { api: 4, worker: 500 } }
  ask:    { path: [lb, api, db, ai], share: 0.03 }
```
Odatdagi kunda API atigi 15 % band — isrofmi? Yo‘q: bu — 5 baravar zarbaning birinchi 40 soniyasi uchun to‘langan sug‘urta. Zona o‘chganda xatolarning hammasi bazaning 25 soniyalik almashishidan; o‘qishning 80 % i shu payt ham keshdan ishlaydi.

Dizaynni o‘zgartirib ko‘ring: `standby` ni oling, `fallback` ni o‘chiring, `min: 4` qiling — qaysi sinov birinchi yiqiladi?
:::
::::

::: q
1. Dizayn suhbatida eng ko‘p vaqtni nimaga ajratasiz?
   = Shu tizimning bitta qiyin joyiga: lentada — tarqatish, chatda — tartib, chiptada — bitta qator uchun kurash. Qolgani odatiy qismlar.
2. URL qisqartirgichda hisoblagichni nega bosish paytida yangilamaysiz?
   = Mashhur havolada bitta qator uchun qulf navbati paydo bo‘ladi va yo‘naltirish sekinlashadi. Hodisa navbatga tashlanadi, worker to‘plab yozadi — bir necha soniya kechikish bilinmaydi.
3. Lentada push va pull qachon ishlatiladi?
   = Oddiy muallif — push: obunachi kam, o‘qish bir zumda. Millionlab obunachili — pull: yozish arzon, o‘qishda birlashtiriladi. Haqiqiy tizimlar gibrid.
4. Chatda xabar tartibini nega vaqt emas, `seq` belgilaydi?
   = Soatlar farq qiladi va bir millisoniyada ikki xabar bo‘lishi mumkin. `seq` ni bitta joy beradi, uzluksizligi tufayli yo‘qolgan xabar ham seziladi.
5. Ikki kishi bitta chiptani bir vaqtda bosdi. Nima himoya qiladi?
   = Shartli atomar `UPDATE … WHERE status = 'free'`: birinchisi qatorni o‘zgartiradi, ikkinchisining sharti endi rost emas — 0 qator. Alohida qulf xizmati kerak emas.
6. Video baytlari nega API’dan o‘tmasligi kerak?
   = Gigabaytlab oqim nusxalarning xotira, ulanish va trafigini band qiladi. Presigned URL bilan brauzer to‘g‘ridan-to‘g‘ri omborga yuklaydi, tomosha esa CDN’dan.
7. Capstone dizaynida nega Kubernetes va mikroservis yo‘q?
   = Cho‘qqi 60 so‘rov/s va bitta jamoa — ularning narxi foydasidan katta. Yozib qo‘yilgan shart (1 500 so‘rov/s yoki 15 dasturchi) bajarilsa, qayta ko‘riladi.
:::

::: src
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [ByteByteGo: System design](https://bytebytego.com/)
- [Instagram Engineering: Sharding & IDs](https://instagram-engineering.com/sharding-ids-at-instagram-1cf5a71e5a5c)
- [Discord: How Discord stores trillions of messages](https://discord.com/blog/how-discord-stores-trillions-of-messages)
- [Netflix TechBlog](https://netflixtechblog.com/)
- [Slack: Real-time messaging](https://slack.engineering/real-time-messaging/)
:::
