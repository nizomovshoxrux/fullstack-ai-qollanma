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
lead: AI — tizimdagi eng g‘alati qism: javobi har safar boshqacha, bazadan yuz marta sekin, har so‘rovi pullik va istalgan payt “limit tugadi” deyishi mumkin. Shuning uchun uni sehrli quti emas, **ishonib bo‘lmaydigan, pullik tashqi xizmat** deb loyihalash kerak. Bobda narxni hisoblash, navbat, o‘chib qolganda nima qilish va sifatini tekshirish tushuntiriladi.
---

::: oddiy telefon / Foydalanuvchi / so‘raydi | konveyer / Navbat va chegara / tartibga soladi | ai / AI / sekin, pullik | server / Zaxira yo‘l / AI’siz ham ishlaydi
Tashqaridan mashhur oshpaz chaqirdingiz: zo‘r pishiradi, lekin qimmat, sekin va ba’zan kelmaydi. Butun menyuni faqat unga bog‘lamaysiz. AI ham tizimda shunday: foydali, lekin u yo‘q payt ham oshxona ishlashi kerak.
- AI xarajatini oldindan hisoblaysiz
- Chegara, navbat va zaxira yo‘lni qo‘yasiz
- Sifatini muntazam o‘lchaysiz
:::

## AI nimasi bilan boshqacha

Tizimga AI qo‘shsangiz, u oddiy xizmatga o‘xshamaydi: sekin, pullik va har safar biroz boshqacha javob beradi. Loyihani shunga moslash kerak.

| Nimasi | Oddiy xizmat | AI | Shuning uchun |
|---|---|---|---|
| Javobi | Doim bir xil | Har safar biroz boshqa | Shaklini tekshirish, sifatini sinash |
| Tezligi | 5–50 ms | 0,5–60 soniya | Bo‘lak-bo‘lak ko‘rsatish yoki fonda bajarish |
| Narxi | Deyarli tekin | Har bo‘lak matn pullik | Pul chegarasi, tayyor javoblar, model tanlash |
| Chegarasi | O‘z serveringizga bog‘liq | Kompaniya cheklaydi: daqiqasiga shuncha | Navbat, muhimini oldin yuborish |
| Kiradigan matn | Faqat ma’lumot | Ma’lumot **va** buyruq aralash | Yashirin buyruqlardan himoya |
| Yangilanishi | O‘zingiz hal qilasiz | Model eskiradi va almashadi | Versiyani yozib qo‘yish, qayta sinash |

## Bitta eshik: AI modul

**Bu nima.** Butun dastur AI bilan faqat bitta bo‘lim orqali gaplashadi. Kalit, chegara, tayyor javoblar, yozuvlar — hammasi shu yerda. Model almashsa, bitta fayl o‘zgaradi.

::: sim ai-qatlam | So‘rov qavatma-qavat tushadi. Claude band bo‘lsa va byudjet tugasa, qayerda to‘xtaydi?
:::

Qoidalar:

- Boshqa bo‘limlar undan **ish** so‘raydi: `summarize(taskId)`. Prompt matnini ular yozmaydi.
- AI bo‘limi bazani o‘zgartirmaydi, faqat **taklif** beradi. Yozishni o‘sha ma’lumotning egasi o‘z qoidalari bilan bajaradi.
- AI’ga beriladigan hujjatlar oldindan tashkilot bo‘yicha ajratib olinadi. Promptga “faqat shu tashkilotnikini ayt” deb yozish himoya emas.
- Har so‘rov yozib boriladi: qaysi imkoniyat, model, prompt versiyasi, tashkilot, token, narx, vaqt.

## Avval: umuman AI kerakmi?

Eng arzon AI so‘rovi — yuborilmagani. Ko‘p vazifani oddiy so‘rov yoki bitta shart hal qiladi.

| Vazifa | Nima yetadi |
|---|---|
| Muddati o‘tgan vazifalarni topish | Oddiy SQL, AI kerak emas |
| Email’larni 5 turga ajratish | Haiku 5.5 — kichik va arzon model |
| 40 ta izohdan xulosa | Bitta so‘rov |
| Hujjatlar bo‘yicha savol-javob | RAG: avval kerakli joyni topib, keyin so‘rash |
| “Shu xatoni tuzat” | Agent, yopiq muhitda |

Qoida: eng oddiyidan boshlang va sinov “yetmaydi” degandagina murakkabrog‘iga o‘ting. Agent RAG’dan 5–50 barobar qimmat va sekin ([4-tom, 8-bob](#t4-bob-8)).

### Kontekst: RAG yoki hammasini yuborish

Model 1 million token matn o‘qiy oladi-ku, nega kerakli joyini qidirish kerak? Hisoblaylik: 200 sahifalik hujjat ≈ 100 000 token. Sonnet 5.6 da har savol $0,20, keshlansa $0,01. RAG bilan faqat 5 000 token yuboriladi — $0,01.

- Bitta hujjat, unga ketma-ket ko‘p savol → **to‘liq matn va kesh**.
- Minglab hujjat, har xil savollar, tashkilotlar ajratilgan → **RAG**.
- Aniq kod yoki raqam qidirilsa, so‘z bo‘yicha qidiruv ham qo‘shiladi.

## Narx

::: sim ai-xarajat | O‘z vaziyatingizni kiriting. Keyin to‘rt usulni bittadan yoqing: qaysi biri sizda eng ko‘p tejaydi?
:::

Narxni tushiradigan to‘rt usul, eng kuchlisidan boshlab:

1. **Model tanlash.** Saralash ishi Haiku’da Opus’dagidan 40 barobar arzon. Oddiy savolni kichik modelga, murakkabini kattasiga yuboring.
2. **Prompt kesh.** O‘zgarmaydigan qismni (ko‘rsatma, hujjat) boshiga qo‘ying. Qayta o‘qilganda narxining 5–10 foizi olinadi.
3. **Kamroq matn.** 10 ta parcha o‘rniga eng mos 5 tasi: arzonroq va ko‘pincha aniqroq.
4. **Qisqaroq javob.** Model yozgan matn siz yuborganidan 5 barobar qimmat. “3 gapdan oshmasin” deng.

Keyin **pul chegarasi**: har tashkilot va imkoniyatga kunlik miqdor. 80 % da ogohlantirish, 100 % da arzonroq modelga o‘tish, 120 % da to‘xtatish. Chegarasiz qoldirsangiz, bitta skript bir kechada minglab dollar sarflab yuboradi.

## Kechikish: kutdirmaslik usullari

Model bir necha soniya o‘ylaydi. Odam esa ikki soniyadan keyin “qotib qoldi” deb o‘ylaydi. Shu oraliqni yopish usullari:

| Vaziyat | Nima qilinadi |
|---|---|
| Chat | Javobni **yozilgan sari** ko‘rsatish: birinchi so‘z 0,5–1 soniyada |
| Vazifa xulosasi | Oldindan: vazifa o‘zgarganda fonda yoziladi, tayyori bazada turadi |
| 50 sahifalik tahlil | **Navbat**: “tayyor bo‘lsa, xabar beramiz” |
| Yozayotganda taklif berish | Kichik model, 150 ms kutib so‘rash, eskisini bekor qilish |
| Tunda 10 000 hujjat | **Batches API** — yarim narx |

Oddiy so‘rov ichida (`POST /tasks`) AI javobini **hech qachon** kutmang.

## Provayder limiti: navbat va ustuvorlik

AI kompaniyasi ikki narsani cheklaydi: daqiqasiga nechta so‘rov (RPM) va nechta token (TPM). 50 ta serveringiz bir-biridan bexabar yuborsa, birgalikda chegaradan oshadi va `429` keladi.

- Hisobni **umumiy** joyda yuriting: Redis’da.
- So‘rovdan oldin nechta token ketishi noma’lum. Taxminiy miqdorni **band qiling**, javob kelgach, haqiqiysiga to‘g‘rilang (mashqda).
- Ikkita navbat: foydalanuvchi kutayotganlar va fon ishlari. Fon faqat bo‘sh joyni oladi.
- `429` kelsa, qancha kutish kerakligi yozilgan (`retry-after`). Darhol qayta urinmang.

## Yiqilsa nima bo‘ladi

Tartibi: asosiy model → 8 soniya kutish → bir marta qayta urinish → boshqa model → **AI’siz javob**. Oxirgisi shart: “Xulosa tayyor emas” va matnning o‘zi, qidiruvda oddiy ro‘yxat.

Boshqa model o‘sha ko‘rsatmaga boshqacha javob beradi, uni ham oldindan sinab qo‘ying. [Simulyatorning 9-topshirig‘i](#lab-arxitektura): AI jim qolganda qolgan sahifalar to‘xtamasin.

## Sifat: eval — AI uchun testlar

**Bu nima.** **Eval** — tayyor savollar to‘plami bilan AI sifatini o‘lchash. “Yaxshiroq bo‘ldi shekilli” degan gap raqamga aylanadi.

1. **Savollar to‘plami**: 50–200 ta haqiqiy savol va kutilgan javob, qiyin holatlar bilan.
2. **Avtomatik baho**: shakli to‘g‘rimi, manba ko‘rsatilganmi, kerakli hujjat topildimi, boshqa model bahosi.
3. **To‘siq**: prompt yoki model o‘zgarganda ball tushsa, o‘zgarish qabul qilinmaydi.
4. **Haqiqiy hayotda**: 👍/👎, rad etilgan takliflar soni, 1 % so‘rovni qo‘lda ko‘rish.

Modelni ham shunday almashtiring: yangi model → sinov → 5 % odam → 100 %. Batafsil — [4-tom, 10-bob](#t4-bob-10).

## Xavfsizlik dizaynda

- **Ikki narsani birga bermang**: begona matnni o‘qish **va** xavfli ish qilish huquqi. O‘qiydigan qism alohida, bajaradigani alohida va odam tasdig‘i bilan.
- AI chaqirgan funksiya **foydalanuvchining** huquqi bilan ishlasin, dasturnikida emas.
- Yozuvlarda shaxsiy ma’lumot yashirilsin va uzoq saqlanmasin.
- AI kompaniyasiga nima yuborilishi yozib qo‘yilgan va shartnomada bo‘lsin ([11-bob](#t6-bob-11)).

## ADR misoli: TaskFlow yordamchisi

> **Vaziyat.** 20 000 foydalanuvchi, 5 % i kuniga 5 ta savol beradi: 5 000 savol. Hujjatlar ~300 000 parcha, tashkilotlar bo‘yicha ajratilgan. Oyiga $1 500 gacha.
> **Qaror.** RAG, qidiruv ham so‘z, ham ma’no bo‘yicha. Haiku 5.5 savolni saralaydi: oddiyiga o‘zi javob beradi, qolganini Sonnet 5.6 ga yuboradi. Prompt kesh yoqilgan, javobda manba shart. Biror narsani o‘zgartirish faqat foydalanuvchi tasdig‘i bilan.
> **Yana nima bor edi.** Hammasi Opus 5.6 — sinovda +2 % sifat, narxi ~5 barobar. Agent — bitta savolga 20+ soniya, keragi yo‘q: savollarning 90 % iga bitta qidiruv yetadi.
> **Natija.** + ~$1 100/oy. − saralashdagi xato 3 % savolda sifatni tushiradi.
> **Qayta ko‘rish.** Sinovda aniqlik 85 % dan tushsa yoki kuniga 30 000 savoldan oshsa.

## Tipik xatolar

- **Namunada ishladi — demak tayyor.** 10 ta savolda ishlagan narsa 10 000 tasida 6 % xato beradi. Sinamasangiz, buni mijoz aytadi.
- **AI javobini tekshirmasdan bajarish.** `JSON.parse(javob)` → `db.delete(...)`.
- **Promptlar kodga sochilgan.** 14 ta faylda 14 xil matn, qaysi biri ishlayotgani noma’lum.
- **Hamma so‘rovga eng katta model.** Oy oxirida katta hisob keladi.
- **Zaxira yo‘l yo‘q.** AI kompaniyasi 40 daqiqa o‘chsa, siz ham o‘chasiz.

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
Soniyasiga 200 so‘rov: 97 % — oddiy sahifalar, 3 % — hujjatni AI bilan tahlil qilish. Tahlil ~4 soniya oladi, AI kompaniyasi soniyasiga ko‘pi bilan **8** so‘rovga ruxsat beradi (`limit: 8`, `latency: 4000` — o‘zgarmaydi). Hozir foydalanuvchi javobni kutib turadi. Navbat bilan qayta yozing.

- Tahlil yo‘li: `lb → api → jobs → worker → db → ai`. Worker bitta ishga 250 ms sarflaydi.
- `read` p95 120 ms gacha, `analyze` (“qabul qilindi” javobi) 200 ms gacha.
- Navbat yig‘ilib qolmasin.
- 15-soniyada AI **o‘chsa** ham, hamma sahifa xatosiz ishlasin.
- Pul — **$220** gacha.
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
