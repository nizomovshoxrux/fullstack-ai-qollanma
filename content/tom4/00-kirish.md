---
num: 0
title: 4-tom haqida: AI Engineering
short: Kirish
en: How this volume works
zone: blue
zonename: Kirish
roadmap: 15–25-haftalar
time: 30 daqiqa
versions: Claude API 2026-10-21 · @anthropic-ai/sdk 1.25 · MCP 2026-07-28 · pgvector 0.8
lead: Bu tomda TaskFlow’ga **sun’iy intellekt** qo‘shiladi: matndan vazifa yaratish, xatlarni saralash, hujjatlardan javob topish, buyruqni bajaradigan yordamchi. Siz model qurmaysiz, tayyor modelga koddan so‘rov yuborasiz. Bob-bob o‘rganasiz: model qanday ishlaydi va qayerda adashadi, unga qanday so‘rov yoziladi, javobi qanday tekshiriladi, narxi qanday hisoblanadi. Hamma mashq shu sahifada, brauzerda bajariladi.
---

::: oddiy telefon / Foydalanuvchi / oddiy gap yozadi | ai / Model / tushunadi | server / Kodingiz / bajaradi
Yangi stajyor keldi: juda o‘qimishli, tez yozadi, lekin kompaniyangizni bilmaydi va ba’zan bilmaganini ham ishonch bilan aytadi. Unga aniq topshiriq, kerakli hujjat va tekshiruv kerak. AI bilan ishlash — shunday stajyorni boshqarish.
- AI nimaga yarashini va yaramasligini bilasiz
- Tomning tartibini ko‘rasiz
- Mashqlar qanday ishlashini bilasiz
:::

## Bu tom nimani beradi

**AI engineer** — bu yerda model o‘qitadigan olim emas, tayyor modelni **dasturga ulaydigan** dasturchi.

Buning qiyin joyi nimada? Oddiy funksiya har safar bir xil javob beradi. Model esa boshqacha: javobi har safar biroz farq qiladi, ba’zan xato bo‘ladi, bir necha soniya kutiladi va har so‘rovi pullik. Shuning uchun u bilan **ishonchsiz, qimmat va sekin tashqi xizmat** kabi ishlanadi: nima yuborilgani tayyorlanadi, nima kelgani tekshiriladi, narxi kuzatiladi.

Tomni tugatgach, bularni qila olasiz:

- Model nima qila olishi va qayerda adashishini tushuntirish, mosini tanlash, narxini hisoblash.
- Claude’ga koddan so‘rov yuborish, javobni oqim qilib ko‘rsatish, xatolarni ushlash.
- Barqaror ko‘rsatma (**prompt**) yozish va javobni aniq shakldagi **JSON** qilib olish.
- Modelga funksiyalaringizni ishlatishga ruxsat berish (**tool calling**) va xavfli amallarda odamdan tasdiq so‘rash.
- Ma’no bo‘yicha qidirish (**embedding**) va hujjatlaringizdan manbasi bilan javob topish (**RAG**).
- Bir necha qadamli ishni o‘zi bajaradigan **agent** yozish va uni cheklash.
- **MCP** server yozib, TaskFlow’ni Claude’ga ulash.
- Sifatni o‘lchash, aldashdan himoyalash, narxni kamaytirish.

## Loyiha: TaskFlow AI

TaskFlow’ning tuzilishi o‘zgarmaydi: sayt → API → baza. AI — **serverdagi yana bitta xizmat** (`AiService`). Brauzer modelga to‘g‘ridan-to‘g‘ri murojaat qilmaydi, chunki unda maxfiy kalit hammaga ko‘rinib qoladi.

| Imkoniyat | Nima qiladi | Qaysi bobda |
|---|---|---|
| Matndan vazifa | “Ertaga soat 10 gacha hisobotni Malikaga ber” → nomi, muddati, kimga | 4 |
| Xatlarni saralash | Yordam xizmatiga kelgan xatga tur va shoshilinchlik belgilaydi | 3, 10 |
| AI yordamchi | “Kechikkan vazifalarimni ko‘rsat va muddatini sur” — o‘zi bajaradi | 5, 8 |
| Savol-javob | Yordam sahifalaringizdan javob topadi va manbasini ko‘rsatadi | 6, 7 |
| MCP server | Claude ilovasidan turib TaskFlow vazifalari bilan ishlash | 9 |
| Haftalik hisobot | Loyihada nima bo‘lganini yig‘ib, qisqa xulosa yozadi | 8, 12 |

Har bobda kod ikki marta uchraydi: **mashqda** qisqa funksiya sifatida va **TaskFlow ichida** qanday turishi. Mashqda haqiqiy model o‘rniga uning o‘quv nusxasi ishlaydi.

## Nega Claude va nega bitta provayder

Misollar **Claude API** da. Bitta xizmatni chuqur o‘rgansangiz, boshqalari (OpenAI, Google Gemini) ham tushunarli bo‘ladi: tushunchalar bir xil, faqat nomlari boshqa. Keyin almashtirish kerak bo‘lsa, o‘rtaga bitta qatlam qo‘yiladi (12-bob).

Ma’no bo‘yicha qidirish uchun **Voyage AI** ishlatiladi: Anthropic’ning o‘zida bunday model yo‘q va hujjatlarida shuni tavsiya qiladi. Natijalar 3-tomdagi **PostgreSQL** da, `pgvector` qo‘shimchasi bilan saqlanadi.

## Har mavzu bitta shablon bo‘yicha

Har mavzu bir xil tartibda: **bu nima**, **nega kerak**, **qanday ishlaydi** (simulyatsiya bilan), kod va uning izohi, **tipik xatolar**, **xavfsizlik**, **mashqlar**. Funksiyalar alohida kartada beriladi. Masalan, butun tomda eng ko‘p ishlatiladigani:

::: api client.messages.create({ model, max_tokens, messages }) ¦ @anthropic-ai/sdk
Modelga bitta so‘rov yuboradi va tayyor javobni qaytaradi. Model oldingi gaplaringizni **eslamaydi**: suhbat bo‘lsa, uning hammasini har safar o‘zingiz yuborasiz.

**Qaytaradi:** javob obyekti. Uning `content` qismi — bo‘laklar ro‘yxati: matn (`text`), modelning o‘ylashi (`thinking`), funksiya chaqirish so‘rovi (`tool_use`). Matnni **turiga qarab** oling, “birinchisi” deb emas.

```ts
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()            // ANTHROPIC_API_KEY muhit o‘zgaruvchisidan
const msg = await client.messages.create({
  model: 'claude-opus-5-6',
  max_tokens: 1024,
  messages: [{ role: 'user', content: 'TaskFlow uchun 3 ta vazifa nomini taklif qil' }],
})
const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('')
console.log(text, msg.stop_reason, msg.usage.output_tokens)
// "1. Login ekranini yangilash …"  end_turn  412
```

::: izoh
`new Anthropic()` :: Claude bilan gaplashadigan obyekt. Maxfiy kalitni o‘zi `ANTHROPIC_API_KEY` dan oladi.
`model: 'claude-opus-5-6'` :: Qaysi model javob beradi.
`max_tokens: 1024` :: Javob ko‘pi bilan qancha uzun bo‘lsin.
`messages: [{ role: 'user', content: … }]` :: Suhbat. `user` — odam yozgani.
`msg.content.filter(b => b.type === 'text')` :: Bo‘laklardan faqat matnlarini ajratib oladi.
`msg.stop_reason` :: Nega to‘xtadi: `end_turn` — gapini tugatdi.
`msg.usage.output_tokens` :: Javob nechta token bo‘ldi (pul shunga to‘lanadi).
:::

**Qachon:** “bitta savol — bitta javob”. Chat uchun javobni yozilayotgan paytida ko‘rsatadigan `messages.stream()` qulayroq (2-bob). **Brauzerdagi kodda ishlatmang** — kalit ochilib qoladi.

**Tipik xato:** `msg.content[0].text`. Birinchi bo‘lak ko‘pincha matn emas, modelning o‘ylashi bo‘ladi va `undefined` chiqadi.
:::

## Mashqlar bu tomda qanday ishlaydi

Haqiqiy model pullik va **har safar boshqacha javob beradi**, shuning uchun uni avtomatik tekshirib bo‘lmaydi. Mashqlarda uning o‘rnida **o‘quv nusxalar** ishlaydi:

- **O‘quv Claude API.** Funksiyalari, xatolari va token hisobi haqiqiysidek. Noto‘g‘ri so‘rov yuborsangiz, xuddi o‘sha `400` xatosi chiqadi. Faqat javobni model emas, mashqning o‘zi beradi: u “Yordamchi kod” bo‘limida ochiq turadi (`llm.respond(...)`, `llm.fail(429)`).
- **O‘quv embedding modeli.** Soddalashtirilgan, lekin “parolni unutdim” va “password reset” yaqin, “to‘lov” va “eksport” uzoq ekanini biladi.
- **MCP** — haqiqiy kutubxona, brauzer ichida ishlaydi.
- **pgvector** — haqiqiy PostgreSQL, u ham brauzer ichida.

::: warn Diqqat
Mashqlar **so‘rov va javob bilan ishlashni** o‘rgatadi. Yozgan ko‘rsatmangiz qanchalik yaxshi ekanini esa faqat haqiqiy model ko‘rsatadi. Shuning uchun har bobda “haqiqiy API bilan sinang” topshirig‘i bor. Unga Claude Console’dan kalit va ozgina balans kerak.
:::

## Ish muhiti

Mashqlar brauzerda, o‘quv modeli bilan ishlaydi: kalit ham, pul ham kerak emas. O‘z loyihangizda davom ettirish uchun quyidagilar kerak bo‘ladi.

| Nima | Versiya | Nima uchun |
|---|---|---|
| Node.js | 26 LTS | Kodni ishga tushirish |
| `@anthropic-ai/sdk` | 1.25 (API versiyasi `2026-10-21`) | Claude’ga so‘rov yuborish |
| Claude Console | — | Kalit olish, xarajat chegarasi, ko‘rsatmani sinash |
| `voyageai` | 0.6 | Ma’no bo‘yicha qidirish (6–7-boblar) |
| PostgreSQL + `pgvector` | 19 + 0.8.7 | Qidiruv ma’lumotini saqlash |
| `@modelcontextprotocol/server`, `client` | 2.6 (spec `2026-07-28`) | MCP (9-bob) |
| `zod` | 4.x | Ma’lumot shaklini tekshirish |
| Claude Code (ixtiyoriy) | — | MCP serveringizni sinash |

Kalitni faqat `.env` da saqlang va git’ga qo‘shmang (2-tom 10-bob). Console’da **oylik xarajat chegarasini** qo‘ying: xato bilan aylanib qolgan kod bir necha daqiqada katta hisob chiqarishi mumkin.

::: tip Maslahat
O‘rganayotganda eng arzon modeldan boshlang: `claude-haiku-5-5` da yuzlab sinov bir necha sent turadi. Javobi yetarli bo‘lmasa, `claude-sonnet-5-6` yoki `claude-opus-5-6` ga o‘ting.
:::

## Bob va hafta xaritasi

Hafta — bobning 32 haftalik umumiy rejadagi o‘rni; sekinroq o‘qisangiz ham tartib o‘zgarmaydi. O‘ng ustunda bobdan keyin TaskFlow’da paydo bo‘ladigan imkoniyat.

| Bob | Roadmap haftasi | TaskFlow’dagi o‘rni |
|---|---|---|
| 1 · LLM asoslari | 15-hafta | model tanlash, narx hisobi |
| 2 · Claude API | 15–16-haftalar | `AiService`, xatolar |
| 3 · Prompt dizayni | 16-hafta | xatlarni saralash |
| 4 · Structured output | 17-hafta | matndan vazifa yaratish |
| 5 · Tool calling | 17–18-haftalar | AI yordamchi |
| 6 · Embeddinglar | 19-hafta | ma’no bo‘yicha qidiruv |
| 7 · RAG | 19–20-haftalar | hujjatlardan javob |
| 8 · Agentlar | 21–22-haftalar | ko‘p qadamli ishlar, haftalik hisobot |
| 9 · MCP | 22–23-haftalar | TaskFlow MCP serveri |
| 10 · Baholash | 23–24-haftalar | sifatni avtomatik o‘lchash |
| 11 · AI xavfsizligi | 24-hafta | aldashdan himoya, chegaralar |
| 12 · Production | 25-hafta | narx, tezlik, kuzatuv |

::: note Eslatma
AI juda tez o‘zgaradi. Model nomlari va narxlar 2026-yil dekabr holatiga ko‘ra yozilgan; yangilarini 13-bobdan va rasmiy hujjatdan tekshiring.
:::

::: src
- [Claude Platform: Models overview](https://platform.claude.com/docs/about-claude/models/overview)
- [Claude API: Versions (2026-10-21)](https://platform.claude.com/docs/en/api/versioning)
- [Anthropic TypeScript SDK](https://github.com/anthropics/anthropic-sdk-typescript)
- [Model Context Protocol: Specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog.md)
- [pgvector](https://github.com/pgvector/pgvector)
- [Claude Platform: Embeddings (Voyage AI)](https://platform.claude.com/docs/en/build-with-claude/embeddings)
:::
