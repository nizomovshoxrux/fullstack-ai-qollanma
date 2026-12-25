// Nuxt loyihasi: qaysi papka qayerda ishlaydi
const layers = [
  { id: 'b', l: 'Brauzer', s: 'hydration’dan keyin', c: 'blue', m: 'browser', d: '' },
  { id: 'a', l: 'app/', s: 'pages, components, composables', c: 'green', m: 'tiles', d: '' },
  { id: 'h', l: 'shared/', s: 'Zod sxemalar, tiplar', c: 'amber', m: 'braces', d: '' },
  { id: 's', l: 'server/ — Nitro', s: 'api, middleware, utils', c: 'teal', m: 'server', d: '' },
  { id: 'd', l: 'Tashqi xizmatlar', s: 'NestJS API, baza, kesh', c: 'violet', m: 'database', d: '' },
]
export default {
  kind: 'stack', title: 'Nuxt papkalari: qaysi kod qayerda ishlaydi', layers, intro: 'Nuxt loyihasida bitta papkada ham sayt, ham server kodi turadi. Qaysi fayl brauzerga borishini **papka** belgilaydi:\n**app/:** serverda ham, brauzerda ham ishlaydi, demak hamma ko‘ra oladi.\n**server/:** faqat serverda, brauzerga hech qachon bormaydi.',
  watch: ['Maxfiy kalitni qaysi papkada ishlatish mumkin?', 'Ikkinchi sahifa ochilganda ham HTML serverda tayyorlanadimi?'],
  variants: [
    { id: 'page', label: 'Birinchi kirish', steps: [
      { t: 'So‘rov Nitro’ga keladi', on: 's', d: '`GET /tasks` so‘rovi keldi. Uni **Nitro** qabul qiladi — Nuxt ichidagi server. Avval `server/middleware` dagi umumiy kod ishlaydi.', go: [['b', 's', 'blue', 'GET /tasks']] },
      { t: 'Sahifa serverda chiziladi', on: ['a', 's'], d: 'Sahifa (`app/pages/tasks.vue`) **serverda** ishga tushdi. Unga ma’lumot kerak, lekin Nitro o‘ziga tarmoq orqali emas, to‘g‘ridan-to‘g‘ri murojaat qiladi — tez.', go: [['s', 'a', 'green', 'render'], ['a', 's', 'green', '/api/tasks'], ['s', 'd', 'violet', 'SELECT …']] },
      { t: 'Bir xil sxema ikki tomonda', on: 'h', d: '`shared/` dagi `TaskSchema` — vazifa qanday bo‘lishi kerakligi haqidagi qoida. Serverda kelgan ma’lumotni, brauzerda formani shu bitta qoida tekshiradi.', go: [['d', 'h', 'amber', 'TaskSchema']] },
      { t: 'HTML + payload brauzerga', on: 'b', d: 'Brauzerga tayyor HTML va uning ma’lumoti birga keldi. Qayta so‘rash shart emas, faqat tugmalarga kod ulanadi.', go: [['h', 'b', 'blue', 'HTML + payload']], x: { b: 'ok' } },
    ], end: { t: 'Keyingi sahifalar — SPA', d: 'Endi `<NuxtLink>` bosilsa, HTML so‘ralmaydi: yangi sahifani brauzerning o‘zi chizadi va faqat `/api/…` dan ma’lumot oladi.' } },
    { id: 'secret', label: 'Kalit sizib chiqdi', bad: true, steps: [
      { t: 'Kalit app/ ichida ishlatildi', on: 'a', d: 'Xat yuborish kaliti `app/composables/useMail.ts` ichida yozilgan. Serverda ishlagani uchun hammasi joyidadek ko‘rinadi.', x: { a: 'bad' } },
      { t: 'O‘sha kod brauzerga ham ketdi', on: 'b', d: '`app/` dagi kod brauzerga ham boradi. Kalit JavaScript faylining ichida ketdi, uni istalgan odam ochib ko‘radi.', go: [['a', 'b', 'coral', 'MAIL_API_KEY']], x: { b: 'bad' }, ask: { q: '`runtimeConfig.public` ga qo‘yilgan qiymat-chi?', o: ['Faqat serverda ko‘rinadi', 'Brauzerga ham boradi — nomi shuning uchun `public`', 'Shifrlanadi'], a: 1, w: 'Maxfiy qiymatlar `runtimeConfig` ning o‘ziga (`public` dan tashqariga) yoziladi va faqat `server/` da o‘qiladi.' } },
      { t: 'To‘g‘ri joyi', on: 's', d: 'To‘g‘ri yo‘l: kalit `server/api/mail.post.ts` da ishlatiladi. Brauzer faqat “xat yubor” deb `/api/mail` ni chaqiradi, kalitni ko‘rmaydi.', go: [['b', 's', 'green', 'POST /api/mail'], ['s', 'd', 'green', 'kalit bilan']], x: { s: 'ok', a: 'ok', b: 'ok' } },
    ], end: { t: 'Bitta savol', d: 'Har faylda o‘zingizdan so‘rang: “Bu brauzerga boradimi?” `app/` va `shared/` — ha, `server/` — yo‘q.' } },
  ],
}
