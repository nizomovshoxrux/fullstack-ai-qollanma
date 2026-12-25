---
num: 12
title: AI tizimlari dizayni
short: AI tizimlari
en: Designing AI systems — boundaries, cost, latency, fallback, evaluation
zone: navy
zonename: Qarorlar
roadmap: System Design: 20, 30-haftalar
time: 5–6 soat
versions: Claude Opus 5.6, Sonnet 5.6, Haiku 5.5 · narxlar 2026-dekabr
lead: AI — tizimdagi eng g‘alati komponent: javobi har safar boshqacha, bazadan yuz marta sekin, har so‘rovi pul va istalgan payt limitga urilishi mumkin. Lekin foydasi ham katta. Bu bobda uni “sehrli quti” emas, **ishonchsiz, pullik tashqi xizmat** sifatida loyihalashni o‘rganasiz: narx hisobi, navbat, zaxira va sifat nazorati bilan.
---

## AI nimasi bilan boshqacha

| Xossa | Oddiy servis | LLM | Dizaynga ta’siri |
|---|---|---|---|
| Natija | Bir xil | Ehtimoliy | Sxema tekshiruvi, eval |
| Kechikish | 5–50 ms | 0,5–60 s | Oqim yoki fon |
| Narx | ~0 | Har token — pul | Byudjet, kesh, model tanlash |
| Limit | O‘z serveringiz | Provayder: so‘rov va token/daqiqa | Navbat, ustuvorlik |
| Kiritma | Ma’lumot | Ma’lumot **va** buyruq aralash | Prompt injection himoyasi |
| Yangilanish | O‘zingiz | Model eskiradi, almashadi | Versiya, regressiya testi |

## Bitta eshik: AI modul

**Vazifasi.** Butun ilova AI bilan faqat bitta modul orqali gaplashsin. Kalit, limit, kesh, log — bitta joyda; model almashsa — bitta fayl.

::: sim ai-qatlam | So‘rov qavatma-qavat tushadi. Claude band bo‘lsa va byudjet tugasa, qayerda to‘xtaydi?
:::

Chegaralar qoidasi (roadmap’ning 30-haftalik mashqi):

- Boshqa modullar **vazifa** so‘raydi (`summarize(taskId)`), prompt emas.
- AI modul bazani o‘zgartirmaydi: u **taklif** qaytaradi, yozishni egasi bo‘lgan modul o‘z qoidalari bilan bajaradi.
- Kontekst (RAG) tenant filtri bilan yig‘iladi — promptga “faqat shu tashkilotnikini ayt” deb yozish himoya emas.
- Har chaqiruv: `feature`, `model`, `prompt_version`, `tenant`, tokenlar, narx, vaqt bilan yoziladi.

## Avval: umuman AI kerakmi?

| Vazifa | Kerak bo‘lgan narsa |
|---|---|
| Muddati o‘tgan vazifalarni topish | SQL |
| Email turini 5 toifaga ajratish | Haiku 5.5 yoki oddiy klassifikator |
| 40 ta izohdan xulosa | LLM, bitta chaqiruv |
| Hujjatlar bo‘yicha savol-javob | RAG |
| “Shu xatoni tuzat” | Agent, sandbox bilan |

Qoida: eng oddiy darajadan boshlang va eval “yetmaydi” degandagina yuqoriga chiqing. Agent RAG’dan 5–50 baravar qimmat va sekin ([4-tom, 8-bob](#t4-bob-8)).

### Kontekst: RAG yoki hammasini yuborish

1M tokenlik oyna bor ekan, nega RAG? Hisoblang: 200 sahifalik hujjat ≈ 100 000 token. Sonnet 5.6 da har savol $0,20, prompt kesh bilan $0,01. RAG bilan 5 000 token — $0,01.

- Bitta hujjat, ketma-ket ko‘p savol → **to‘liq matn + prompt kesh**.
- Minglab hujjat, tasodifiy savollar, tenant filtri → **RAG**.
- Aniq kod yoki raqam → oddiy qidiruv ham qo‘shiladi (gibrid).

## Narx

::: sim ai-xarajat | O‘z vaziyatingizni kiriting. Keyin to‘rt usulni bittadan yoqing: qaysi biri sizda eng ko‘p tejaydi?
:::

To‘rtta eng kuchli dastak, tartibi bo‘yicha:

1. **Model.** Tasniflash Haiku’da Opus’dagidan 40 baravar arzon. Marshrutlash: oddiyi — kichik modelga, murakkabi — kattasiga.
2. **Prompt kesh.** O‘zgarmas qism (tizim matni, asboblar, hujjat) — boshida. Keshdan o‘qish kirish narxining 5–10 % i.
3. **Kontekst hajmi.** 10 ta bo‘lak o‘rniga 5 ta yaxshisi: arzonroq va ko‘pincha aniqroq.
4. **Chiqish.** Kirishdan 5 baravar qimmat. “3 gapgacha” va structured output.

Keyin — **byudjet**: tenant va funksiya bo‘yicha kunlik chegara. 80 % da ogohlantirish, 100 % da yumshoq pasayish (kichik model), 120 % da to‘xtatish. Limitsiz AI funksiya — ochiq hamyon: bitta skript bir kechada minglab dollar sarflaydi.

## Kechikish: kutdirmaslik usullari

| Vaziyat | Yechim |
|---|---|
| Suhbat | **Oqim** (SSE): birinchi so‘z 0,5–1 s da |
| Vazifa xulosasi | Oldindan: vazifa o‘zgarganda fonda, natija bazada |
| 50 sahifalik tahlil | **Navbat**: “tayyor bo‘lsa xabar beramiz” |
| Avtoto‘ldirish | Kichik model + 150 ms debounce + bekor qilish |
| Tunda 10 000 hujjat | **Batches API** — yarim narx |

Sinxron zanjirga (`POST /tasks` ichiga) AI chaqiruvini **hech qachon** qo‘ymang.

## Provayder limiti: navbat va ustuvorlik

Limit ikki o‘lchovli: daqiqasiga so‘rov (RPM) va token (TPM). 50 nusxali API har biri o‘zicha yuborsa — birgalikda limitdan oshadi va `429`.

- Limitni **umumiy** joyda hisoblang: Redis’dagi token bucket.
- So‘rovdan oldin token soni noma’lum: taxminni **band qiling**, javobdan keyin haqiqiysiga tuzating (mashqda).
- Ikki navbat: interaktiv (foydalanuvchi kutyapti) va fon. Fon faqat bo‘sh joyni oladi.
- `429` da — `retry-after` ni kutish, darhol qayta urinish emas.

## Yiqilsa nima bo‘ladi

Zanjir: asosiy model → 8 s timeout → bitta qayta urinish → boshqa model → **AI’siz javob**. Oxirgisi majburiy: “Xulosa tayyor emas” va matnning o‘zi, qidiruvda — oddiy natijalar ro‘yxati.

Zaxira modelda prompt boshqacha natija beradi — u ham evaldan o‘tgan bo‘lsin. [Simulyatorning 9-topshirig‘i](#lab-arxitektura): AI jim qolganda qolgan sahifalar yiqilmasin.

## Sifat: eval — AI uchun testlar

**Vazifasi.** “Yaxshiroq bo‘ldi shekilli”ni raqamga aylantirish.

1. **Oltin to‘plam** — 50–200 haqiqiy savol va kutilgan javob, chegaraviy holatlar bilan.
2. **Avtomatik baho**: aniq tekshiruv (sxema, manba bormi), recall@5, LLM-hakam.
3. **Darvoza**: prompt yoki model o‘zgargan PR eval’dan past tushsa — merge bo‘lmaydi.
4. **Production**: 👍/👎, rad etilgan takliflar ulushi, 1 % so‘rovni qo‘lda ko‘rish.

Model almashtirish ham shu orqali: yangi model → eval → 5 % trafik → 100 %. Batafsil — [4-tom, 10-bob](#t4-bob-10).

## Xavfsizlik dizaynda

- **Ikki narsani birga bermang**: ishonchsiz matnni o‘qish **va** xavfli amal qilish huquqi. O‘qiydigan qadam alohida, bajaradigan — alohida va tasdiq bilan.
- Asbob (tool) foydalanuvchining **o‘z** huquqi bilan ishlaydi, servis huquqi bilan emas.
- Kirish va chiqish loglarida shaxsiy ma’lumot yashirilgan, saqlash muddati qisqa.
- Provayderga nima ketishi yozib qo‘yilgan va shartnomada bor ([11-bob](#t6-bob-11)).

## ADR misoli: TaskFlow yordamchisi

> **Kontekst.** 20 000 foydalanuvchi, 5 % i kuniga 5 savol: 5 000 savol/kun. Hujjatlar ~300 000 bo‘lak, tenant bo‘yicha ajratilgan. Oylik byudjet $1 500.
> **Qaror.** Gibrid RAG (pgvector + FTS), Haiku 5.5 marshrutlaydi: oddiy savol — Haiku, qolgani — Sonnet 5.6. Prompt kesh, javobda manba majburiy. Yozish amallari — faqat foydalanuvchi tasdig‘i bilan.
> **Muqobillar.** Hammasi Opus 5.6 — sifat evalda +2 %, narx ~5 baravar. Agent — bir savolga 20+ s, foydasi yo‘q: savollarning 90 % i bitta qidiruv bilan yopiladi.
> **Oqibatlar.** + ~$1 100/oy. − marshrutlash xatosi 3 % savolda sifatni pasaytiradi.
> **Qayta ko‘rish.** Evalda aniqlik 85 % dan tushsa yoki savollar kuniga 30 000 dan oshsa.

## Tipik xatolar

- **Demo ishladi — demak tayyor.** 10 ta savolda ishlagan narsa 10 000 tada 6 % xato beradi. Eval’siz buni mijoz aytadi.
- **AI javobini tekshirmasdan bajarish.** `JSON.parse(javob)` → `db.delete(...)`.
- **Prompt kodga sochilgan.** 14 ta faylda 14 xil prompt, qaysi biri ishlayotgani noma’lum.
- **Har so‘rovga eng katta model.** Va oy oxirida hisob.
- **Fallback yo‘q.** Provayderda 40 daqiqalik uzilish — sizda ham.

## Mashqlar

:::: ex o‘rta | So‘rov va token limiti
Provayder ikki limit qo‘ygan: daqiqasiga `rpm` ta so‘rov va `tpm` ta token (siljuvchi 60 soniya). `createLimiter({ rpm, tpm, now })` yozing (`now()` — ms):

- `reserve(tokens)` — ikkala limit ham yetsa, taxminiy tokenni band qilib `{ ok: true, id }`; yetmasa `{ ok: false, waitMs }` — **shu so‘rov** sig‘adigan eng erta payt;
- `settle(id, actual)` — haqiqiy token soniga tuzatadi (vaqti o‘zgarmaydi);
- `tokens > tpm` — hech qachon sig‘maydi: `{ ok: false, waitMs: Infinity }`;
- yozuv 60 000 ms **to‘lganda** oynadan chiqadi.
::: ans
```js
function createLimiter({ rpm, tpm, now }) {
  let log = [], seq = 0
  return {
    reserve(tokens) {
      const t = now()
      log = log.filter(e => t - e.at < 60_000)
      if (tokens > tpm) return { ok: false, waitMs: Infinity }
      let n = log.length, used = log.reduce((s, e) => s + e.tokens, 0), wait = 0
      for (const e of log) {                       // eng eskisidan boshlab bo‘shatib ko‘ramiz
        if (n < rpm && used + tokens <= tpm) break
        n--; used -= e.tokens
        wait = e.at + 60_000 - t
      }
      if (wait > 0) return { ok: false, waitMs: wait }
      const e = { id: ++seq, at: t, tokens }
      log.push(e)
      return { ok: true, id: e.id }
    },
    settle(id, actual) { const e = log.find(x => x.id === id); if (e) e.tokens = actual },
  }
}
```
`waitMs` bilan so‘rovni **navbatda** ushlab turasiz — `429` olib, qayta urinmasdan. Bir nechta API nusxasi bo‘lsa, bu holat Redis’da (Lua skript bilan atomar) turadi.
:::
::::

:::: ex o‘rta | AI ishlari navbatda
200 so‘rov/s: 97 % — oddiy sahifalar, 3 % — hujjat tahlili. Tahlil AI’da ~4 s oladi, provayder limiti — soniyasiga **8** so‘rov (`limit: 8`, `latency: 4000` — o‘zgarmaydi). Hozir tahlil sinxron: foydalanuvchi kutadi.

Navbat bilan qayta yozing: tahlil yo‘li `lb → api → jobs → worker → db → ai`. Worker bitta ishga 250 ms protsessor sarflaydi. Talab: `read` p95 120 ms gacha, `analyze` javobi (qabul qilindi) 200 ms gacha; navbat o‘smasin; 15-soniyada AI **yiqilganda** ham hamma sahifa xatosiz ishlasin. Byudjet — **$220**.
::: ans
```yaml
components:
  lb:     { type: lb, managed: true }
  api:    { type: service, replicas: 3, size: s }
  jobs:   { type: queue }
  worker: { type: worker, replicas: 3, size: s, ms: 250 }
  db:     { type: db, size: m }
  ai:     { type: external, latency: 4000, limit: 8, timeout: 30000, breaker: true }

routes:
  read:    { path: [lb, api, db], share: 0.97 }
  analyze: { path: [lb, api, jobs, worker, db, ai], share: 0.03, write: true, ms: { api: 4, worker: 250 } }
```
6 tahlil/s × 0,25 s = 1,5 yadro: uch worker — 50 %. AI limiti 8 dan past — sig‘adi. AI yiqilsa, foydalanuvchi baribir “qabul qilindi” javobini oladi, ish navbatda kutadi. Bu yerda `fallback` shart emas: hech kim ekranda kutib turmayapti.
:::
::::

:::: ex qiyin | Semantik kesh
O‘xshash savolga tayyor javob. `SemanticCache` yozing:

- `new SemanticCache({ threshold, max })`;
- `set(scope, vector, answer)`; `get(scope, vector)` — shu `scope` ichida **eng o‘xshash** (kosinus) yozuvning javobi, o‘xshashlik `threshold` dan kam bo‘lsa — `null`;
- `scope` — `{ tenant, version }`: boshqa tashkilot yoki eski hujjat versiyasi javobi **hech qachon** qaytmasin;
- jami yozuvlar `max` dan oshsa — eng uzoq vaqt ishlatilmagani o‘chadi (`get` topgani ham “ishlatildi” hisoblanadi);
- nol vektor yoki uzunligi har xil vektorlar — o‘xshashlik 0.
::: ans
```js
class SemanticCache {
  constructor({ threshold = 0.95, max = 1000 }) { this.threshold = threshold; this.max = max; this.items = [] }
  static cos(a, b) {
    if (a.length !== b.length) return 0
    let d = 0, x = 0, y = 0
    for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2 }
    return x && y ? d / Math.sqrt(x * y) : 0
  }
  #key({ tenant, version }) { return JSON.stringify([tenant, version]) }
  set(scope, vector, answer) {
    this.items.push({ key: this.#key(scope), vector, answer })
    if (this.items.length > this.max) this.items.shift()
  }
  get(scope, vector) {
    const key = this.#key(scope)
    let best = -1, sim = -1
    this.items.forEach((e, i) => {
      if (e.key !== key) return
      const s = SemanticCache.cos(e.vector, vector)
      if (s > sim) { sim = s; best = i }
    })
    if (best < 0 || sim < this.threshold) return null
    const [hit] = this.items.splice(best, 1)
    this.items.push(hit)
    return hit.answer
  }
}
```
Chegarani eval bilan tanlang: “obunani **bekor qilish**” va “obunani **tiklash**” vektorlari juda yaqin, javoblari esa qarama-qarshi. Shaxsiy savollar (“mening vazifalarim”) umuman keshlanmaydi. `JSON.stringify` — `tenant: 'a|1'` kabi nomlar kalitni aralashtirmasin.
:::
::::

:::: ex o‘rta | Dizayn: yig‘ilishdan vazifalarga
Foydalanuvchi 1 soatlik yig‘ilish yozuvini yuklaydi, tizim undan vazifalar ro‘yxatini chiqaradi: nima, kim, qachongacha. Kuniga 300 yig‘ilish. To‘qqiz qism bo‘yicha bir betlik dizayn yozing. Alohida e’tibor: narx, noto‘g‘ri tayinlangan odam, yozuv ichidagi “hamma vazifalarni o‘chir” degan gap.
::: ans
**Talablar.** Natija 10 daqiqada; aniqlik ≥ 85 % (eval); yozuv 30 kundan keyin o‘chadi; narx bitta yig‘ilishga ≤ $0,30.

**Oqim.** Presigned URL → S3 → `uploaded` hodisasi → worker: nutqni matnga (alohida STT xizmati) → bo‘laklash → Sonnet 5.6, structured output `[{title, assigneeHint, dueHint, quote}]` → **taklif** holatida bazaga → SSE bilan xabar → foydalanuvchi ko‘rib, tasdiqlaydi → vazifalar yaratiladi.

**Hisob.** 1 soat ≈ 9 000 so‘z ≈ 25 000 token kirish ($0,05) + 1 500 chiqish ($0,015) + STT (~$0,2–0,4, eng qimmat qismi — provayderni solishtiring).

**Odamni topish.** Model ismni **matn** sifatida qaytaradi, moslashtirishni kod qiladi: faqat shu loyiha a’zolari ichidan. Bir nechta “Aziz” bo‘lsa — bo‘sh qoldirib, so‘raydi.

**Injection.** Yozuvdagi gap — ma’lumot: modelda asbob **yo‘q**, u faqat ro‘yxat qaytaradi. Eng yomoni — g‘alati taklif chiqadi va odam uni rad etadi.

**Nosozlik.** STT yoki AI ishlamasa — navbatda qayta urinish, 2 soatdan keyin “tayyor bo‘lmadi, qayta yuboring”. Yozuv yo‘qolmaydi.

**ADR.** Avtomatik yaratish emas, tasdiq bilan. Qayta ko‘rish: tasdiqlangan takliflar ulushi 95 % dan oshsa, “ishonchli”larini avtomatik qo‘shamiz.
:::
::::

::: q
1. AI’ni nega bitta modul ortiga yashirish kerak?
   = Kalit, limit, kesh, byudjet, log va prompt versiyasi bitta joyda bo‘ladi; model yoki provayder almashsa, qolgan kod o‘zgarmaydi. Boshqa modullar prompt emas, vazifa so‘raydi.
2. AI xarajatini kamaytirishning eng kuchli to‘rt usuli?
   = Mos (kichikroq) model va marshrutlash, prompt kesh, kontekstni ixchamlash, qisqa chiqish. Qaysi biri kuchliroq — token taqsimotiga bog‘liq. [Hisoblang](#lab-ai-xarajat)
3. Nega `POST /tasks` ichida AI chaqirilmaydi?
   = 2–10 soniyalik kechikish va provayder uzilishi vazifa yaratishni ham to‘xtatadi. Vazifa saqlanadi, AI ishi navbatda bajariladi yoki natija oqim bilan keladi.
4. Provayder limitini 50 ta API nusxasi bilan qanday ushlaysiz?
   = Limit umumiy joyda (Redis) hisoblanadi: so‘rovdan oldin taxminiy token band qilinadi, keyin haqiqiysiga tuzatiladi. Fon ishlari alohida, past ustuvorlikdagi navbatda.
5. Semantik keshning asosiy xavfi nima?
   = Ma’nosi yaqin, javobi boshqa savollar: “bekor qilish” va “tiklash”. Yuqori chegara, tenant va hujjat versiyasi kalitda, shaxsiy savollar istisno.
6. Model yangilandi. Qanday o‘tasiz?
   = Oltin to‘plamda eval, prompt moslash, 5 % trafik va solishtirish, keyin 100 %. Eski modelga qaytish yo‘li (konfiguratsiyadagi ID) ochiq turadi.
7. “Ishonchsiz matnni o‘qish” va “xavfli amal” nega ajratiladi?
   = Matn ichida yashirin buyruq bo‘lishi mumkin. O‘qiydigan qadamda asbob bo‘lmasa, injection faqat noto‘g‘ri matn chiqaradi; amalni esa alohida, tasdiq bilan bajaradigan qadam qiladi.
:::

::: src
- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Claude: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Claude: Rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- [Claude: Models overview](https://platform.claude.com/docs/en/models/overview)
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [Simon Willison: The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)
:::
