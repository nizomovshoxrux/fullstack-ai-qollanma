---
num: 0
title: Qo‘llanmadan qanday foydalanish
short: Kirish
en: How to use this book
lead: Bu tom roadmapning frontend qismi uchun o‘quv qo‘llanma va mashqlar kitobi. Ishda kerak bo‘ladigan har bir asosiy metod, funksiya va API to‘liq tushuntiriladi: nima qiladi, nima qaytaradi, misol va natijasi, qachon ishlatiladi, tipik xato. Kam ishlatiladigan va ikkinchi darajali narsalar o‘rgatilmaydi — ular faqat “Kamroq kerak bo‘ladi” ro‘yxatida hujjat havolasi bilan qoladi.
---

::: oddiy laptop / Frontend / odam ko‘radigan qism | server / Backend / hisob-kitob | hdd / Baza / xotira
Do‘konda siz faqat peshtaxta va sotuvchini ko‘rasiz, ombor orqada. Saytning peshtaxtasi — frontend: tugmalar, ro‘yxatlar, formalar. Chiroyli bo‘lishi yetmaydi: tez, tushunarli va kassada pul yo‘qolmaydigan bo‘lishi kerak. Bu tom shuni o‘rgatadi.
- Kitobdan qanday foydalanishni bilasiz
- TaskFlow loyihasi bilan tanishasiz
- O‘zingizga mos tezlikni tanlaysiz
:::

## Bu tom kim uchun va nimani beradi

Bu tom frontendni tizimli o‘rganib, Vue 3 va Nuxt’da haqiqiy loyiha qilmoqchi bo‘lgan odam uchun. **Frontend** — saytning foydalanuvchi ko‘radigan va bosadigan qismi, u brauzerda ishlaydi.

Tom ikki narsani beradi. Birinchisi — har kuni ishlatiladigan funksiya va imkoniyatlarning har biri: nima qiladi, nima qaytaradi, natijasi qanday, qayerda xato qilinadi. Ikkinchisi — tanlay olish: qaysi holatda qaysi biri kerak va nega.

Kam ishlatiladigan yoki eskirgan narsalar batafsil o‘tilmaydi. Ular bo‘lim oxiridagi “Kamroq kerak bo‘ladi” ro‘yxatida nomi va hujjat havolasi bilan turadi.

## Har mavzu bitta shablon bo‘yicha yozilgan

Har texnologiya haqida bir xil savollarga javob beriladi. Jadvalni bir marta o‘qib chiqing: keyin bobda kerakli javobni qayerdan qidirishni bilasiz.

| Qism | Nimaga javob beradi |
|---|---|
| **Vazifasi** | Bu texnologiya qaysi muammoni hal qiladi |
| **Qachon va qayerda** | Qaysi holatda ishlatiladi, qaysida kerak emas |
| **Qanday ishlaydi** | Ichki mexanizm — jonli 3D simulyatsiya bilan |
| **API kartalari** | Har asosiy metod va funksiya alohida: vazifasi, parametrlari, nima qaytaradi, misol va natijasi, qachon ishlatiladi va qachon emas, tipik xato |
| **Kamroq kerak bo‘ladi** | Ikkinchi darajali narsalar: faqat nomi, bir jumla va hujjat havolasi |
| **Muqobillar** | Taqqoslash jadvali va tanlov mezoni |
| **Tipik xatolar** | Real loyihalarda tez-tez uchraydigan xatolar |
| **Xavfsizlik** | Shu texnologiyaga xos hujumlar va himoya |
| **Yangi** | 2025–2026-yillardagi muhim relizlar |
| **Mashqlar** | 10+ ta: natijani oldindan aytish, xatoni topish, kod yozish, tanlov qilish |
| **Manbalar** | Rasmiy hujjat va maqolalarga havolalar |

## Belgilar

::: api arr.includes(qiymat) ¦ ES2016
API kartasi: bitta metod yoki funksiya to‘liq. Sarlavhada — chaqirish shakli, o‘ng tomonda — qaysi versiyadan beri mavjudligi yoki muhim belgi.

**Qaytaradi:** `true` yoki `false`.

```js
['todo', 'done'].includes('done')   // true
[NaN].includes(NaN)                 // true  (indexOf bu yerda -1 qaytaradi)
```

**Qachon:** qiymat ro‘yxatda bormi degan savol. **Qachon emas:** obyektni maydon bo‘yicha qidirish — `some()`.

**Tipik xato:** obyektlarni solishtirish: `[{ id: 1 }].includes({ id: 1 })` → `false`, chunki havola boshqa.
:::

::: rare
Kam uchraydigan imkoniyatlar: nomi, bir gaplik izohi va hujjat havolasi. Yodlash shart emas, kerak bo‘lganda shu yerdan topasiz.
:::

::: note Eslatma
Qo‘shimcha kontekst yoki mavzuni boshqa bob bilan bog‘lovchi izoh.
:::

::: tip Maslahat
Amaliy tavsiya: ishda vaqt tejaydigan usul.
:::

::: warn Tipik tuzoq
Ko‘p uchraydigan xato yoki chalg‘ituvchi xatti-harakat.
:::

::: sec Hujum va himoya
Bunday qutida xavfsizlik haqida yoziladi: qanday hujum bo‘lishi mumkin va undan qanday himoyalaniladi. 9-bobda hammasi bir joyga yig‘ilgan.
:::

::: new Yangi relizlar
2025–2026-yillarda chiqqan funksiya. Versiya va sana ko‘rsatiladi.
:::

Kod bloklarida **✕ Noto‘g‘ri** va **✓ To‘g‘ri** belgilari xato va uning tuzatilgan variantini ko‘rsatadi. Mashqlar darajasi: <span class="lvl lvl-o">oson</span> <span class="lvl lvl-m">o‘rta</span> <span class="lvl lvl-h">qiyin</span>. Mashqni yechsangiz, u o‘zi “bajarildi” bo‘lib belgilanadi, progress shu brauzerda saqlanadi.

## Versiyalar holati: 2026-yil dekabr

Qo‘llanma quyidagi barqaror versiyalarga tayanadi. Ular npm reyestri va rasmiy reliz e’lonlaridan tekshirilgan.

| Texnologiya | Barqaror versiya | Muhim eslatma |
|---|---|---|
| Node.js | 26 (Active LTS), 24 va 22 (Maintenance) | Vite 8 uchun kamida 20.19 / 22.12; Vitest 5 uchun 22.12+ |
| ECMAScript | ES2026 (iyun 2026) | Temporal — Stage 4, ES2027 ga kiradi |
| TypeScript | 7.1 (Go’da yozilgan, dekabr 2026) | Vue tooling hali 6.0 da — 3-bobga qarang |
| Vue | 3.5.x | 3.6 — release candidate (Vapor Mode) |
| Vue Router | 5.x | file-based routing yadroga qo‘shildi |
| Pinia | 4.x | faqat ESM |
| VueUse | 15.x | — |
| Nuxt | 4.7 | Nuxt 3 — EOL (2026-yil 31-iyul) |
| Vite | 8.x | Rolldown — yagona bundler |
| Vitest | 5.x | `clearMocks` endi standart holatda yoqilgan |
| Tailwind CSS | 4.3 | CSS-first konfiguratsiya |
| Zod | 4.6 | `z.compile()` — 4.5 dan |
| npm / pnpm | npm 12 · pnpm 12 | install skriptlar standart holatda o‘chirilgan |

## Barcha misollar bitta loyiha haqida

Hamma kod misollari bitta dastur haqida: jamoa uchun vazifalar ro‘yxati. Unda loyihalar, vazifalar va foydalanuvchilar bor. Shuning uchun har misolda yangi mavzuni emas, faqat yangi kodni tushunasiz. Tomning oxirida shu dasturni o‘zingiz yozasiz. Eng ko‘p ishlatiladigan tuzilma — vazifa (`Task`):

```ts [shared/types/task.ts]
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type Priority = 1 | 2 | 3            // 1 — yuqori

export interface Task {
  id: string
  projectId: string
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority
  assigneeId: string | null
  dueDate: string | null                    // ISO sana: "2026-12-15"
  createdAt: string
  version: number                           // optimistic locking uchun
}

export interface Paginated<T> {
  data: T[]
  meta: { nextCursor: string | null; total?: number }
}
```

::: izoh Bu yozuv nimani bildiradi
Bu — TypeScript: qaysi ma’lumotda qanday maydonlar borligini oldindan yozib qo‘yish. Hozir faqat maydonlarning ma’nosini bilib oling, tilning o‘zi 3-bobda.
`TaskStatus` :: Vazifa holati faqat uch qiymatdan biri: qilinadigan, bajarilayotgan, tugagan.
`Priority = 1 | 2 | 3` :: Muhimligi: 1 — eng muhim.
`id: string` :: Vazifaning takrorlanmas belgisi, matn turida.
`description: string | null` :: Tavsif: matn yoki `null` — “yozilmagan”.
`dueDate` :: Muddat, matn ko‘rinishida: `"2026-12-15"`.
`version: number` :: Vazifa necha marta o‘zgarganini sanaydi. Ikki kishi bir vaqtda tahrirlasa, shu son yordamida bilinadi.
`Paginated<T>` :: Uzun ro‘yxatning bitta sahifasi: `data` — elementlar, `nextCursor` — keyingi sahifa qayerdan boshlanishi.
:::

## Qanday o‘qish va mashq qilish kerak

Kitobni boshidan oxirigacha yodlash shart emas. Quyidagi tartib bilan bitta bob ikki-uch kunda o‘zlashadi va esda qoladi.

1. **Birinchi marta tez o‘qing.** Bob boshidagi simulyatsiyani ishga tushiring, sarlavha va jadvallarga qarang. Maqsad — nima haqida ekanini bilish.
2. **Ikkinchi marta kod bilan o‘qing.** Misol ustidagi **▶ Sinab ko‘rish** tugmasini bosing, kodni o‘zgartiring va natija qanday bo‘lishini oldindan ayting. Kod ostidagi “Bu kod nima qiladi” ro‘yxatida qatorni bossangiz, koddagi joyi bo‘yaladi.
3. **Mashqni javobga qaramasdan yeching.** Test o‘tmasa, xabarini o‘qing: unda nima kutilgani va nima chiqqani yozilgan. Javobni eng oxirida oching.
4. **Nazorat savollariga ovoz chiqarib javob bering.** Tutilib qolgan joyingiz — qayta o‘qish kerak bo‘lgan joy.

| Bob | Roadmap haftasi | Capstone’dagi o‘rni |
|---|---|---|
| 1–3 · Veb, JavaScript, TypeScript | 1-hafta | typed API client, xatolarni boshqarish |
| 4–5 · Vue va ekotizim | 2-hafta | komponentlar, composables, Pinia |
| 6 · Nuxt | 2–3-haftalar | SSR, data fetching, BFF |
| 7–8 · Asboblar va arxitektura | 3-hafta | papka tuzilmasi, rendering strategiyasi |
| 9 · Xavfsizlik | 3- va 14-haftalar | CSP, cookie, supply chain |
| 10 · Testlash | 3- va 31-haftalar | Vitest, Playwright |
| 11 · Vue va React | istalgan vaqtda | ish bozori uchun savodxonlik |
| 12 · Dizayn tizimi | 3-hafta, keyin capstone davomida | tokenlar, UI kit, qorong‘i mavzu, vizual testlar |
