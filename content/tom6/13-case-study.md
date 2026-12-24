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
lead: Bilim tarqoq holda foydasiz. Bu bobda oltita taniqli tizimni to‘qqiz qadam bo‘yicha noldan loyihalaymiz. Har birida bitta qiyin joyi bor — butun dizayn aynan o‘sha atrofida quriladi. Avval o‘zingiz 20 daqiqa urinib ko‘ring, keyin tahlilni o‘qing, so‘ng mashqda dizayningizni ishlatib tekshiring.
---

## Qanday ishlash kerak

Suhbatda ham, ishda ham vaqt taqsimoti taxminan shunday (45 daqiqa):

| Vaqt | Nima | Xato |
|---|---|---|
| 5 daq | Savollar: kim, nima, qancha | Darhol chizishni boshlash |
| 5 daq | Hisob: so‘rov/s, hajm | 15 daqiqa arifmetika |
| 10 daq | Umumiy sxema va oqim | Har qutiga mashhur nom yozish |
| 15 daq | **Eng qiyin joyini** chuqur | Hamma narsaga yuzaki tegish |
| 7 daq | Nosozlik, xavfsizlik | “Yiqilmaydi” |
| 3 daq | Trade-off, keyingi qadam | “Ideal yechim” |

Har case’ning sarlavhasida o‘sha qiyin joy yozilgan. Uni topish — dizaynerning asosiy mahorati.

## 1. URL qisqartirgich — hammasi o‘qish

**Talab.** Uzun havola → `tsk.uz/aB3xK9`. Kuniga 1 mln yangi havola, 500 mln o‘tish. Yo‘naltirish p95 < 100 ms. Havola 5 yil yashaydi. Bosishlar soni ko‘rinadi.

**Hisob.** O‘tish: 500 mln ÷ 86 400 ≈ 5 800/s, cho‘qqida ~12 000. Yaratish: 12/s. Hajm: 1 mln × 365 × 5 × 500 B ≈ 0,9 TB. O‘qish yozishdan 500 baravar ko‘p.

::: fig Yo‘naltirish tez yo‘lda, hisoblagich — chetda
<!--dg:case_url-->
:::

**Qiyin joyi — kod yasash.** Uch yo‘l:

| Usul | Yaxshi | Yomon |
|---|---|---|
| URL xeshining boshi | Bir xil URL — bir xil kod | To‘qnashuv: tekshirib, qayta urinish |
| Hisoblagich → base62 | To‘qnashuv yo‘q, eng qisqa | Ketma-ket: boshqalarning havolasini taxmin qilsa bo‘ladi |
| Hisoblagich → **aralashtirish** → base62 | Ikkalasining yaxshisi | Biroz matematika (mashqda) |

7 belgi: 62⁷ ≈ 3,5 trillion — yetadi.

**301 yoki 302?** 301 — brauzer abadiy keshlaydi: serverga yuk yo‘q, lekin bosishni sanay olmaysiz va manzilni o‘zgartira olmaysiz. Statistika kerak — 302 + CDN’da qisqa TTL.

**Hisoblagich.** Har o‘tishda `UPDATE … SET clicks = clicks + 1` — mashhur havolada bitta qator uchun minglab so‘rov navbatda. O‘rniga hodisa navbatga, worker esa 5 soniyada bir yig‘ib yozadi. 5 soniya kechikkan sonni hech kim sezmaydi.

**Nosozlik.** Baza yiqilsa — mashhur havolalar keshdan ishlayveradi, yangisi yaratilmaydi. **Xavfsizlik.** Fishing uchun ishlatishadi: Safe Browsing tekshiruvi, shikoyat tugmasi, yaratishga rate limit.

## 2. Ijtimoiy tarmoq lentasi — bitta post, million obunachi

**Talab.** Obuna bo‘lgan odamlarning postlari yangisidan. 10 mln kunlik foydalanuvchi, o‘rtacha 200 obunachi, lekin ayrimlarida — 5 mln. Lenta p95 < 200 ms, post 10 soniyada ko‘rinsa bo‘ladi.

::: fig Ikki chekka usul
<!--dg:case_feed-->
:::

**Qiyin joyi — tarqatish (fan-out).** Push’da o‘qish bir zumda, lekin mashhur odamning bitta posti — 5 million yozuv. Pull’da yozish arzon, lekin 500 kishiga obuna bo‘lgan odamning lentasi — 500 ta so‘rov.

**Gibrid** (haqiqiy tizimlar shunday): oddiy mualliflar — push, mashhurlar (masalan, 10 000+ obunachi) — pull. Lenta ochilganda tayyor ro‘yxatga 3–5 ta mashhur odamning oxirgi postlari qo‘shib saralanadi.

**Tafsilotlar.** Lentada postning o‘zi emas, **id** saqlanadi (Redis `ZSET`, oxirgi 800 ta): post tahrirlansa — bitta joyda. 30 kundan beri kirmagan odamga push qilinmaydi — qaytsa, lentasi qayta quriladi. Sahifalash — cursor bilan: offset’da yangi post kelsa, takror chiqadi.

**Trade-off.** Izchillik — eventual: do‘stimning posti menga 3 soniyada, unga 8 soniyada ko‘rinishi mumkin. O‘z postimni esa darhol ko‘raman.

## 3. Chat — xabar yo‘qolmasin, tartibi buzilmasin

**Talab.** 1:1 va 500 kishigacha guruh. Yetkazish < 500 ms. Bir nechta qurilma. Oflayn bo‘lsa — qaytganda hammasi. 5 mln kunlik foydalanuvchi, kuniga 40 xabardan: ~2 300 xabar/s, cho‘qqida 7 000.

::: fig Avval saqlash, keyin tarqatish
<!--dg:case_chat-->
:::

::: sim chat-seq | Avval “Faqat WebSocket”ni oxirigacha ko‘ring: telefon nechta xabarni yo‘qotdi? Keyin “seq + clientId” xuddi shu uzilishlardan qanday o‘tishini kuzating.
:::

**Qiyin joyi — tartib va yetkazish.**

- Har chatda o‘suvchi **`seq`** — tartibni soat emas, server beradi. Kalit: `(chat_id, seq)`.
- Yuboruvchi har xabarga `clientId` (UUID) qo‘yadi: tarmoq uzilib, qayta yuborsa — takrorlanmaydi.
- Qurilma oxirgi ko‘rgan `seq` ni eslaydi: “41 dan keyingisini ber”. WebSocket xabari yo‘qolsa ham, bo‘shliq sezilib, to‘ldiriladi.
- “O‘qildi” — har foydalanuvchi uchun bitta son: `last_read_seq`. O‘qilmaganlar = `seq − last_read` (o‘zinikini chiqarib tashlab).

**Komponentlar.** Gateway’lar ulanishlarni ushlaydi (har biri ~50 000), kim qaysi gateway’da — Redis’da. Xabarlar — `chat_id` bo‘yicha shard yoki partition; eski xabarlar arzon saqlashga.

**Nosozlik.** Gateway yiqildi — 50 000 kishi tasodifiy 0–10 s kechikish bilan boshqasiga ulanadi va `seq` bo‘yicha quvib oladi. **Xavfsizlik.** Har `subscribe` da a’zolik tekshiruvi; end-to-end shifrlash kerakmi — boshida hal qilinadi, chunki u serverdagi qidiruvni yo‘q qiladi.

## 4. Video platforma — API baytlarga tegmasin

**Talab.** 1 GB gacha video, 5 daqiqada tayyor, telefonda ham silliq ko‘rilsin. Kuniga 20 000 yuklash, 2 mln ko‘rish.

::: fig Baytlar API’dan o‘tmaydi
<!--dg:case_video-->
:::

**Hisob.** Yuklash: 20 000 × 300 MB = 6 TB/kun. Ko‘rish: 2 mln × 60 MB = 120 TB/kun ≈ 11 Gbit/s o‘rtacha. Demak asosiy xarajat — **chiquvchi trafik**, server emas. CDN tanlovi (egress narxi) butun biznesni belgilaydi.

**Qiyin joyi — qayta kodlash.** 10 daqiqalik video bitta serverda 10 daqiqa. Bo‘laklarga bo‘lib (har biri 10 s) parallel ishlash — bir daqiqa. Har bo‘lak alohida vazifa: bittasi yiqilsa — faqat o‘shasi takrorlanadi. Natija HLS/DASH: 360p, 720p, 1080p — pleyer tarmoqqa qarab tanlaydi.

**Tafsilotlar.** Presigned multipart URL; bosqichlar holati bazada; worker’lar soni **navbat kechikishi** bo‘yicha oshadi; arzon “spot” serverlar — vazifa takrorlansa bo‘ladi. Kam ko‘riladigan videolar uchun 1080p talab bo‘lgandagina yasaladi.

**Xavfsizlik.** Fayl turi haqiqiy tarkibi bo‘yicha, qayta kodlash alohida sandbox’da (ffmpeg zaifliklari), muddatli imzolangan havolalar.

## 5. Chipta sotish — bitta o‘rin, minglab xaridor

**Talab.** 20 000 o‘rin, 10:00 da 300 000 kishi birdan kiradi. Bitta o‘rin ikki kishiga sotilmasin. To‘lovga 10 daqiqa.

**Qiyin joyi — bir qator uchun kurash.** Ikki qatlam:

**A. Kutish xonasi.** 300 000 kishini bazaga qo‘ymaslik: kirishda navbat raqami, tizimga bir vaqtda 2 000 kishi kiritiladi. Sahifa statik (CDN), raqam — Redis `INCR`. Adolatli va baza tinch.

**B. Vaqtincha band qilish.** O‘rin tanlandi → `held`, 10 daqiqa → to‘landi → `sold`. Muddati o‘tsa — o‘z-o‘zidan bo‘sh:

```sql
UPDATE seats SET status = 'held', held_by = $1, held_until = now() + interval '10 minutes'
WHERE id = $2 AND (status = 'free' OR (status = 'held' AND held_until < now()))
RETURNING id;     -- qator qaytmadi → “kimdir sizdan oldin tanladi”
```

Bitta atomar `UPDATE`: qulf, Redis yoki taqsimlangan tranzaksiya kerak emas. “Muddati o‘tgan” sharti so‘rovning o‘zida — tozalovchi vazifa kechiksa ham to‘g‘ri ishlaydi.

::: sim chipta | To‘rt usulni ketma-ket bosing va pastdagi to‘rt sonni solishtiring. Keyin “Muddatli band”da muddatni 3 va 20 daqiqa qilib ko‘ring.
:::

**To‘lov** — tashqi va sekin. Webhook 11-daqiqada kelsa-chi? O‘rin hali bo‘sh bo‘lsa — sotiladi, band bo‘lsa — pul avtomatik qaytadi. Bu holat **albatta** bo‘ladi, dizaynda yozilgan bo‘lsin.

**Trade-off.** CP: tarmoq uzilsa sotmaymiz. Ikki marta sotilgan chipta — janjal, 30 soniyalik to‘xtash — chidasa bo‘ladi. Botlarga qarshi: hisobga limit, qurilma tekshiruvi, karta bo‘yicha cheklov.

## 6. TaskFlow + AI — capstone

**Talab.** 1000 tashkilot, 20 000 kunlik foydalanuvchi. Doska jonli, fayllar, hisobot, AI yordamchi. SLO 99,9 %, oyiga $500 gacha (AI token’larisiz).

Butun roadmap’ning yig‘indisi. Qisqa dizayn:

1. **Oqim.** Nuxt (SSR) → CDN → LB → NestJS modulli monolit → PostgreSQL. Yozuv + outbox bitta tranzaksiyada → worker: xabarnoma, embedding, hisobot. Jonli yangilanish — SSE, nusxalar orasida Redis pub/sub.
2. **Ma’lumot.** Umumiy jadvallar + `tenant_id` + RLS; pgvector; `activity_logs` — oylik bo‘laklar; fayllar — S3, presigned URL.
3. **Nosozlik.** API uch zonada, standby baza, Redis ikki nusxa. AI yo‘q — xulosasiz ishlaydi. Zona o‘chsa — 30 s faqat o‘qish.
4. **AI.** Bitta modul, gibrid RAG, tenant byudjeti, eval darvozasi ([12-bob](#t6-bob-12)).
5. **Reliz.** Expand/contract, rolling, flag bilan 5 → 50 → 100 % ([11-bob](#t6-bob-11)).
6. **Nima qilinmadi va nega.** Mikroservis, Kafka, sharding, Kubernetes: cho‘qqi — 60 so‘rov/s, bitta jamoa. Qayta ko‘rish: 1 500 so‘rov/s yoki 15 dasturchi.

Oxirgi mashqda shu dizaynni to‘rt falokat bilan sinaysiz.

## Yana mashq qilish uchun

Shu ro‘yxatdan har juma bittasini oling. Qavsda — qiyin joyi:

- Taksi (yaqin haydovchini topish: geo-indeks, sekundlik joylashuv) · Onlayn do‘kon savati (oflayn birlashtirish) · Google Docs (birga tahrirlash, CRDT) · Rate limiter xizmati (umumiy hisob) · Bildirishnoma platformasi (kanallar, tinch soatlar, takror) · Qidiruvda avtoto‘ldirish (trie, 50 ms) · Bank o‘tkazmasi (ikki yozuvli buxgalteriya, idempotentlik) · Log yig‘ish (yozish oqimi, saqlash narxi) · Kod sandbox’i (begona kodni xavfsiz bajarish) · Ovozli AI yordamchi (kechikish budjeti 800 ms).

## Mashqlar

:::: ex qiyin | URL qisqartirgich
Cho‘qqi — **12 000** so‘rov/s, 99,5 % i yo‘naltirish. CDN `hit` 0.5 dan, kesh `hit` 0.9 dan oshmasin. Yo‘naltirish API’da 2 ms oladi (`ms: { api: 2 }`). Uch sinov: oddiy kun (p95 100 ms gacha, xatosiz), bitta API nusxasi yiqildi, bitta kesh nusxasi yiqildi (xato 1 % gacha). SPOF yo‘q, byudjet — oyiga **$560**. Yo‘llar nomi: `redirect`, `create`.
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
200 so‘rov/s: 60 % — video bo‘laklarini ko‘rish (`watch`, hammasi statik), 39 % — sahifalar (`page`), 1 % — “yuklandi” xabari (`uploaded`). Qayta kodlash — har videoga **4 soniya** protsessor. CDN `hit` 0.9 dan oshmasin.

Talab: `watch` **API’ga ham, bazaga ham tegmasin**; kodlash navbat orqali fonda; API’da `uploaded` 4 ms; `page` p95 100 ms gacha; navbat o‘smasin. Byudjet — **$340**. Nomlar: `cdn`, `s3` (`storage`), `lb`, `api`, `jobs`, `worker`, `db`.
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
