---
num: 13
title: Yangiliklar: frontend ekotizimi 2026-yil dekabr holatida
short: Yangiliklar
en: What changed in 2025–2026
zone: blue
zonename: Ma’lumotnoma
roadmap: har oy qayta ko‘rib chiqish
time: 2 soat
versions: holat — 2026-yil 25-dekabr
lead: Frontend asboblari tez o‘zgaradi. Bu bobda so‘nggi 15 oyda nima o‘zgargani, hozir qaysi versiya ishlatilishi va sizga nimasi muhimligi bir joyda. Oxirida — yangiliklarni qayerdan va qancha vaqtda bir kuzatish. Versiyalar npm va rasmiy e’lonlar bo‘yicha tekshirilgan.
---

::: oddiy globus / Yangiliklar / har hafta | darvoza / Elak / kerakmi? | laptop / Loyiha / yangilanadi
Dori qutisida yaroqlilik muddati yozilgan. Dasturiy kutubxonada ham shunday: eskisi ishlab turadi-yu, himoyasiz qoladi. Lekin har yangi chiqqanini ichish ham shart emas. Bob nima o‘zgarganini va sizga qaysi biri tegishli ekanini aytadi.
- Hozir qaysi versiya ishlatilishini bilasiz
- Yangilashni shoshmasdan rejalaysiz
- Oyiga yarim soatda yangiliklardan xabardor bo‘lasiz
:::

## 15 oylik xronologiya

::: sim yangilik-frontend | Yigirma voqea: har birida nima o‘zgargani va sizga ta’siri.
:::

## Joriy versiyalar

**Barqaror** — haqiqiy loyihada ishlatsa bo‘ladigan versiya. **LTS** — uzoq vaqt tuzatib turiladigan, **EOL** — endi tuzatilmaydigan versiya.

| Texnologiya | Barqaror (2026-12-25) | Keyingisi | Eslatma |
|---|---|---|---|
| Node.js | 26 (LTS) | — | 24 va 22 ga faqat tuzatishlar chiqadi, 20 — EOL |
| ECMAScript | ES2026 | ES2027: Temporal | JavaScript tilining yillik versiyasi |
| TypeScript | 7.1.2 | — | Vue asboblari hali 6.0 da (`@typescript/typescript6`) |
| Vue | 3.5.48 | 3.6.0-rc.20 | Vapor Mode ixtiyoriy, hali sinovda |
| Vue Router | 5.7 | — | Sahifalarni fayllardan yaratish ichida (`vue-router/vite`) |
| Pinia | 4.1 | — | Faqat ESM |
| VueUse | 15.1 | — | — |
| Nuxt | 4.7.1 | Nuxt 5 (sana yo‘q) | Nuxt 3 — EOL 2026-07-31 |
| Nuxt UI | 4.13 | — | — |
| Vite | 8.4 | — | Node 20.19 yoki 22.12 dan yangisi kerak |
| Vitest | 5.1 | — | Node 22.12 va Vite 6.4 dan yangisi |
| Tailwind CSS | 4.3 | — | Sozlamalar CSS faylida |
| Zod | 4.6 | — | `z.compile()` tekshirishni tezlashtiradi (4.5 dan) |
| npm / pnpm | 12.2 / 12.30 | — | O‘rnatish skriptlari odatda o‘chiq |
| ESLint | 10.17 | — | Faqat `eslint.config.mjs` |
| Playwright | 1.66 | — | Test yozadigan agentlar (1.56 dan) |
| Reka UI | 2.12 | 3.0 (sinovda) | Nuxt UI va shadcn-vue asosi |
| Storybook | 11.1 | — | Yangi story formati (CSF 4) |
| MSW | 3.0 | — | Faqat ESM, Node 22 dan yangisi |
| React | 19.3.1 | — | `<ViewTransition>`, Trusted Types |
| Next.js | 16.5 | — | Turbopack, `'use cache'`, `proxy.ts` |

## Framework’lar

::: new Vue 3.6 — Vapor Mode (sinov versiyasi)
Odatda Vue avval sahifa tavsifini tuzadi, keyin farqini topadi. **Vapor Mode** bu bosqichsiz, sahifani to‘g‘ridan-to‘g‘ri o‘zgartiradi: tezroq va xotira kam ketadi. Alohida komponentda yoqiladi: `<script setup vapor>`. Dekabrda 3.6.0-rc.20 chiqdi, barqaror versiya sanasi aytilmagan. Tavsiya: haqiqiy loyihada 3.5 da qoling, Vapor’ni bitta og‘ir komponentda sinab ko‘ring.
:::

| Yangilik | Nima o‘zgardi | Sizga ta’siri |
|---|---|---|
| **Vue Router 5** (2026-yil yanvar) | Sahifalarni fayllardan yaratish va route tiplari routerning o‘zida | Nuxt’siz ham `pages/` papkasi; v4 dan o‘tish oson |
| **Pinia 4** (2026-yil iyul) | Faqat ESM, `@vue/devtools-api` ni alohida o‘rnatish kerak | Eski `require()` ishlatadigan loyihada moslash kerak |
| **Nuxt 4.5 → 4.7** | Vite 8, `useSession`, `$fetch` tiplari, sozlamalarni tekshirish, WebMCP | Batafsil 6-bobda |
| **Nuxt 3 EOL** (2026-07-31) | Xavfsizlik tuzatishlari to‘xtadi (oxirgisi 3.21.11) | Nuxt 4 ga o‘tish shart |
| **React 19.3** (2026-yil sentyabr) | Sahifa o‘tishini silliq ko‘rsatish, Trusted Types | 11-bob |
| **Next.js 16 → 16.5** | Tezroq yig‘ish, `'use cache'`, `proxy.ts` | 11-bob |

## Til va asboblar

::: new TypeScript 7.0 — 2026-yil 8-iyul
Butunlay Go tilida qayta yozildi: tekshirish va yig‘ish **8–12 baravar** tez, muharrir kamroq xotira oladi. Eski JavaScript API’si yo‘q, shuning uchun Vue’ning asbobi `vue-tsc` hozircha 6.0 bilan ishlaydi (`@typescript/typescript6` paketi). Batafsil 3-bobda.
:::

::: new TypeScript 7.1 — 2026-yil 17-dekabr
**Content mapper** qo‘shildi: `tsc` endi `.vue` kabi fayllarni plagin orqali o‘zi tekshira oladi. Vue plagini (`@vue/content-mapper`) hali sinovda, shuning uchun haqiqiy loyihada `vue-tsc` va 6.0 da qoling. 7.0 dan yana 1,2–2,2 baravar tez.
:::

| Yangilik | Nima beradi |
|---|---|
| **ES2026** (2026-yil iyun) | `Math.sumPrecise` — aniq yig‘indi, `Map.getOrInsert` — bor bo‘lsa ol, bo‘lmasa qo‘sh, `Error.isError`, `Array.fromAsync`, `Uint8Array` uchun base64 |
| **Temporal** (2026-yil mart) | Sana bilan ishlashning yangi usuli, ES2027 ga kiradi. Chrome 144 va Node 26 da bor, Safari’da to‘liq emas |
| **Vite 8** (2026-yil mart) | Bitta tez yig‘uvchi — Rolldown |
| **Vite+ 1.0** (2026-yil sentyabr) | Yig‘ish, test, linter va formatlash bitta asbobda |
| **Vitest 5** (2026-yil sentyabr) | Tezroq; testlar orasida soxta funksiyalar o‘zi tozalanadi |
| **Tailwind CSS 4.3** (2026-yil may) | `scrollbar-*`, `@container-size`, `zoom-*`, `tab-*` klasslari |
| **Zod 4.5** (2026-yil avgust) | `z.compile()` — ma’lumotni tezroq tekshirish |
| **MSW 3** (2026-yil sentyabr) | Sahifa o‘tishi va formalarni ham ushlaydi |
| **DTCG 2025.10** (2025-yil oktabr) | Dizayn tokenlarining umumiy fayl formati ([12-bob](#bob-12)) |
| **Storybook 11** (2026-yil dekabr) | Yangi story formati, AI agentlar uchun ko‘rsatmalar |

## Brauzer platformasi

**Baseline** — imkoniyat hamma asosiy brauzerda (Chrome, Edge, Firefox, Safari) ishlaydi degan belgi.

| Imkoniyat | Qayerda bor | Nima beradi |
|---|---|---|
| **Trusted Types** | Baseline (2026-yil fevral) | `innerHTML` ga tekshirilmagan matn yozib bo‘lmaydi (9-bob) |
| **`setHTML`** | Firefox 148, Chrome/Edge 146; Safari’da yo‘q | HTML’ni brauzerning o‘zi tozalaydi |
| **Temporal** | Chrome 144, Firefox; Safari’da qisman | Sana va vaqtni xatosiz hisoblash |
| **`contrast-color()`** | Baseline (2026-yil aprel) | Fonga qarab qora yoki oq matnni CSS’ning o‘zi tanlaydi ([12-bob](#bob-12)) |
| **`Map.getOrInsert`** | Baseline (2026-yil fevral) | “Bor bo‘lsa ol, bo‘lmasa qo‘sh” — bitta chaqiruvda |

## Xavfsizlik

| Sana | Nima bo‘ldi | Saboq |
|---|---|---|
| 2025-yil sentyabr–noyabr | O‘zi tarqaladigan zararli npm paketlar: Shai-Hulud va Shai-Hulud 2.0 | O‘rnatish skriptlari va tokenlar — asosiy yo‘l |
| 2025-yil dekabr | React2Shell (CVE-2025-55182): serverda begona kod bajarish, baho 10 | Sahifa serverda tayyorlansa, serverni ham himoyalash kerak |
| 2025-yil dekabr | npm’ning eski turdagi tokenlari bekor qilindi | Paketni CI orqali tokensiz chiqarish |
| 2026-yil aprel–iyul | Bitwarden CLI, SAP CAP, TanStack, @antv, Red Hat, AsyncAPI paketlariga hujum | Yangi versiyani kutib olish, skriptlarni o‘chirish |
| 2026-yil may–noyabr | Nuxt: middleware’ni chetlab o‘tish, serverda kod bajarish, ma’lumot chiqib ketishi | Ruxsatni har server funksiyasida tekshirish, tez yangilash |
| 2026-yil iyul | npm 12 o‘rnatish skriptlarini odatda o‘chirdi | Himoya endi asbobning o‘zida |
| 2026-yil dekabr | Next.js 16.5.2: sakkizta zaiflik | Middleware — ruxsat tekshiradigan joy emas |
| 2027-yil yanvar (reja) | Oddiy npm token bilan paket chiqarib bo‘lmaydi | Paket chiqaradiganlar CI’ga (trusted publishing) o‘tsin |

## Yangiliklarni qanday kuzatish

| Manba | Nima uchun | Qancha vaqtda bir |
|---|---|---|
| GitHub’da Watch → **Releases** va **Security advisories** (`vuejs/core`, `nuxt/nuxt`, `vitejs/vite`) | Yangi versiya va zaifliklar birinchi bo‘lib shu yerda | O‘zi xabar keladi |
| Rasmiy bloglar: blog.vuejs.org, nuxt.com/blog, vite.dev/blog | Katta yangilanish va unga o‘tish qo‘llanmasi | Chiqqanda |
| Dependabot yoki Renovate | Loyihangizdagi eskirgan va xavfli paketlar | Haftada bir |
| web.dev, MDN | Brauzerlarda nima yangi | Oyda bir |
| TC39 | JavaScript tiliga nima qo‘shilyapti | Yilda bir necha marta |
| JavaScript Weekly, Frontend Focus | Umumiy xabarlar | Haftada bir |
| Socket, Snyk, Unit 42 bloglari | Zararli paketlar haqida tez xabar | Voqea bo‘lganda |

::: rule Qachon yangilash kerak
1) **Tuzatish** (3.5.47 → 3.5.48) — testlar o‘tsa, darhol. 2) **Kichik** (4.6 → 4.7) — oyda bir, o‘zgarishlar ro‘yxatini o‘qib. 3) **Katta** (3 → 4) — rejalab: qo‘llanmasi bilan, alohida branch’da. 4) **Xavfsizlik** — eng jiddiysi 1–3 kunda (9-bob). 5) Chiqqan kuni o‘rnatmang, 1–3 kun kuting.
:::

## Mashqlar

:::: ex oson | Versiyani tekshirish
Loyihangizda `vue`, `nuxt`, `vite`, `typescript` ning qaysi versiyalari o‘rnatilganini va eng so‘nggi versiyalarini qanday bilib olasiz? Buyruqlarni yozing.
::: ans
`pnpm list vue nuxt vite typescript` (o‘rnatilgan), `pnpm outdated` (eskirganlar va so‘nggisi), `npm view nuxt version` / `npm view vue dist-tags` (reyestrdagi teglar: `latest`, `rc`, `beta`). `npx nuxt info` — Nuxt muhiti haqida to‘liq ma’lumot.
:::
::::

:::: ex oson | Dist-tag
`npm view vue dist-tags` natijasida `latest: 3.5.48`, `rc: 3.6.0-rc.20` ko‘rinadi. `pnpm add vue` qaysi versiyani o‘rnatadi? 3.6 RC’ni qanday sinab ko‘rasiz va nega production’ga qo‘ymaysiz?
::: ans
`latest` tegidagi 3.5.48. RC: `pnpm add vue@rc` — alohida branch yoki sinov loyihasida. Production’ga emas: API hali o‘zgarishi mumkin, ekotizim (kutubxonalar, tooling) to‘liq moslashmagan, xatolar topilmoqda.
:::
::::

:::: ex o‘rta | Nuxt 3 loyiha
Sizga Nuxt 3.20 dagi loyiha topshirildi. 2026-yil dekabrida qanday xavflar bor va yangilash rejasi qanday?
::: ans
Nuxt 3 — 2026-07-31 dan EOL: yangi zaifliklar tuzatilmaydi; 2026-yil may va iyul advisory’lari faqat 3.21.6 / 3.21.10 da tuzatilgan — 3.20 zaif. Reja: 1) darhol 3.21.11 ga (oxirgi patch); 2) `future.compatibilityVersion: 4` bilan Nuxt 4 xatti-harakatini sinash; 3) `app/` papka tuzilmasi va boshqa o‘zgarishlar uchun codemod (`npx codemod@latest nuxt/4/migration-recipe`); 4) testlar va staging; 5) Nuxt 4.7 ga o‘tish.
:::
::::

:::: ex o‘rta | TypeScript 7 va Vue
Jamoadoshingiz `typescript` ni 7.1 ga yangiladi va `vue-tsc` ishlamay qoldi. Nima sabab va qanday hal qilinadi?
::: ans
Volar va `vue-tsc` eski kompilyatorning JavaScript API’siga tayanadi, TS 7 da esa u yo‘q (7.1 dagi yangi API boshqacha tuzilgan). Yechim: `@typescript/typescript6` ni o‘rnatib, `vue-tsc` uchun 6.0 dan foydalanish; `.ts` fayllar uchun `tsc` 7 tez tip tekshiruvi sifatida qoladi. Kelajakdagi yo‘l — `tsc` 7.1 + `@vue/content-mapper`, lekin u hali alpha.
:::
::::

:::: ex o‘rta | Advisory ta’sirini aniqlash
Nuxt uchun yangi advisory chiqdi: “4.4.0 – 4.6.x versiyalarda server islands yoqilgan bo‘lsa…”. Loyihangiz ta’sirlanganmi — qanday aniqlaysiz?
::: ans
1) O‘rnatilgan aniq versiya: `pnpm why nuxt` yoki lockfile. 2) Shart: `nuxt.config` da `experimental.componentIslands` yoki `.server.vue` komponentlar bormi? 3) Advisory’dagi ta’sirlangan route’lar/headerlar production’da ochiqmi? 4) Ta’sirlangan bo‘lsa — tuzatilgan versiyaga yangilash va log’larda ekspluatatsiya izlarini qidirish; bo‘lmasa ham — rejali yangilash.
:::
::::

:::: ex oson | Renovate sozlamasi
Renovate uchun qoida yozing: patch yangilanishlar avtomatik merge qilinsin, lekin faqat 3 kun o‘tgach; major yangilanishlar alohida PR bo‘lib, avtomatik merge qilinmasin.
::: ans
```json
{
  "extends": ["config:recommended"],
  "minimumReleaseAge": "3 days",
  "packageRules": [
    { "matchUpdateTypes": ["patch"], "automerge": true },
    { "matchUpdateTypes": ["major"], "automerge": false, "dependencyDashboardApproval": true }
  ]
}
```
:::
::::

:::: ex o‘rta | ES2026’dan foydalanish
ES2026 dagi qaysi imkoniyatlar Project Management ilovasida foydali bo‘ladi? Uchta misol keltiring.
::: ans
1) `Map.getOrInsertComputed` — vazifalarni status bo‘yicha guruhlashda: `groups.getOrInsertComputed(t.status, () => []).push(t)`. 2) `Math.sumPrecise` — soatlar yoki narxlar yig‘indisida suzuvchi nuqta xatolarisiz. 3) `Error.isError` — `catch` blokida turli realm’lardan kelgan xatolarni ishonchli aniqlash. 4) `Array.fromAsync` — sahifalangan API’dan async iterator orqali hammasini yig‘ish.
:::
::::

:::: ex o‘rta | Vite 8 ga o‘tish
Vite 6 dagi loyihani Vite 8 ga o‘tkazishda nimalarni tekshirasiz?
::: ans
Node versiyasi (20.19+ / 22.12+); `build.rollupOptions` va `esbuild` sozlamalari (Rolldown/Oxc’ga avtomatik o‘giriladi, lekin maxsus plaginlarni sinash kerak); Rollup plaginlarining mosligi; CommonJS bog‘liqliklar; build natijasi hajmi va chunk’lar; Vitest versiyasi (5.x Vite 6.4+ talab qiladi); Nuxt ishlatilsa — Nuxt 4.5+ Vite 8 bilan keladi.
:::
::::

:::: ex qiyin | Yangiliklar kuzatish tizimi
Jamoangiz uchun “texnologik radar” jarayonini tavsiflang: kim, qaysi manbalarni, qanchalik tez-tez kuzatadi va qarorlar qayerda qayd etiladi.
::: ans
Navbatchi (har hafta almashadi) GitHub releases/advisories, rasmiy bloglar va Socket/Snyk xabarlarini ko‘rib chiqadi; xavfsizlik xabarlari darhol kanalga. Oyiga bir marta 30 daqiqalik uchrashuv: har texnologiya uchun “qo‘llash / sinash / kutish / to‘xtatish” bahosi. Qarorlar ADR sifatida `docs/adr/` da (8-bob), yangilash vazifalari backlog’da. Renovate PR’lari bilan avtomatik qism ishlaydi.
:::
::::

:::: ex oson | Manbani tekshirish
Blogda “Vue 3.6 iyulda chiqdi” deb yozilgan. Bu da’voni qanday tekshirasiz va nega muhim?
::: ans
Birlamchi manbalar: `npm view vue dist-tags` (`latest` qaysi versiya), github.com/vuejs/core/releases, blog.vuejs.org. Dekabr holatida `latest` — 3.5.48, 3.6 — RC: da’vo noto‘g‘ri. Ikkilamchi maqolalar ko‘pincha beta/RC’ni “reliz” deb yozadi; noto‘g‘ri ma’lumot asosida production’ga RC qo‘yish xatoga olib keladi.
:::
::::

::: q
1. TypeScript 7 nega Vue loyihalarida darhol to‘liq ishlatilmaydi?
   = Kompilyator Go’da qayta yozildi va eski JavaScript API’si qolmadi. Volar va `vue-tsc` aynan shu API’ga tayanadi, shuning uchun ular hozircha 6.0 da ishlaydi (`@typescript/typescript6`). Amalda: `.ts` fayllar uchun `tsc` 7.1, `.vue` uchun `vue-tsc` 6.0 bilan. 7.1 dagi content mapper `.vue` ni `tsc` ning o‘ziga o‘qitadi, lekin Vue mapper’i hali alpha.
2. Vite 8 dagi asosiy arxitektura o‘zgarishi nima?
   = esbuild va Rollup o‘rniga bitta Rust asosidagi bundler — **Rolldown** (yonida Oxc). Ilgari dev va build ikki xil asbobda edi va ba’zan har xil natija berardi; endi bitta yadro — build ancha tez va xatti-harakat bir xil.
3. Nuxt 3 EOL loyihangiz uchun nimani anglatadi?
   = 2026-yil 31-iyuldan keyin Nuxt 3 ga xavfsizlik tuzatishlari chiqmaydi (oxirgisi — 3.21.11). Yangi topilgan zaiflik loyihangizda ochiq qoladi, shuning uchun Nuxt 4 ga o‘tish — majburiy ish, xohish emas. Asosiy o‘zgarishlar: `app/` papkasi va `useFetch` dagi `shallowRef` hamda `undefined` standart qiymatlari.
4. 2025–2026-yillardagi supply chain hujumlaridan keyin npm va pnpm qanday standart sozlamalarni o‘zgartirdi?
   = npm 12 da bog‘liqliklarning install skriptlari, git va URL bog‘liqliklari standart holatda o‘chiq; faqat aniq ruxsat berilgan paketlar istisno. pnpm’da skriptlar `allowBuilds` ro‘yxati bilan ochiladi, `minimumReleaseAge` esa standart 1440 daqiqa: yangi chiqqan versiya bir kun kutadi.
5. Versiya haqidagi da’voni qaysi birlamchi manbalar orqali tekshirasiz?
   = Rasmiy bloglar (blog.vuejs.org, nuxt.com/blog, vite.dev/blog, TypeScript blogi), GitHub’dagi **Releases** va **Security advisories** hamda npm sahifasi yoki `npm view <paket> time`. Maqola yoki AI javobi — faqat yo‘llanma: sanani va o‘zgarishni changelog’dan tasdiqlang.
:::

::: src
- [Vue core releases (GitHub)](https://github.com/vuejs/core/releases)
- [Nuxt releases (GitHub)](https://github.com/nuxt/nuxt/releases)
- [Announcing Vite 8](https://vite.dev/blog/announcing-vite8)
- [Announcing TypeScript 7.0 (2026-07-08)](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)
- [Announcing TypeScript 7.1 (2026-12-17)](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
- [InfoWorld: ECMAScript 2026 specification approved (2026-07)](https://www.infoworld.com/article/4193461/ecmascript-2026-specification-approved.html)
- [Igalia: Temporal reaches Stage 4 (2026-03)](https://www.igalia.com/chats/temporal-stage-4)
- [Vue Router: Migrating from v4 to v5](https://router.vuejs.org/guide/migration/v4-to-v5)
- [Vitest 5 announcement (2026-09)](https://v5.cn.vitest.dev/blog/vitest-5)
- [Tailwind CSS v4.3](https://tailwindcss.com/blog/tailwindcss-v4-3)
- [Zod 4.5: schema compilation (2026-08)](https://zod.dev/blog/zod-4-5)
- [web.dev: Baseline digest — February 2026](https://web.dev/blog/baseline-digest-feb-2026)
- [The Hacker News: npm 12 disables install scripts by default (2026-07)](https://thehackernews.com/2026/07/npm-12-disables-install-scripts-by.html)
- [Unit 42: Monitoring npm supply chain attacks (2026-07)](https://unit42.paloaltonetworks.com/monitoring-npm-supply-chain-attacks/)
- [Next.js 16](https://nextjs.org/blog/next-16)
- [Next.js 16.5 (2026-12-02)](https://nextjs.org/blog/next-16-5)
- [Next.js: December 2026 Security Release](https://nextjs.org/blog/december-2026-security-release)
:::
