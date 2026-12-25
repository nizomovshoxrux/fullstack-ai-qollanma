// Nuxt loyihasi: qaysi papka qayerda ishlaydi
const layers = [
  { id: 'b', l: 'Brauzer', s: 'hydration’dan keyin', c: 'blue', m: 'browser', d: '' },
  { id: 'a', l: 'app/', s: 'pages, components, composables', c: 'green', m: 'tiles', d: '' },
  { id: 'h', l: 'shared/', s: 'Zod sxemalar, tiplar', c: 'amber', m: 'braces', d: '' },
  { id: 's', l: 'server/ — Nitro', s: 'api, middleware, utils', c: 'teal', m: 'server', d: '' },
  { id: 'd', l: 'Tashqi xizmatlar', s: 'NestJS API, baza, kesh', c: 'violet', m: 'database', d: '' },
]
export default {
  kind: 'stack', title: 'Nuxt: qaysi papka qayerda ishlaydi', layers, intro: 'Bitta loyiha, ikkita muhit. `app/` kodi serverda **ham**, brauzerda **ham** ishlaydi; `server/` kodi brauzerga hech qachon bormaydi.',
  watch: ['Maxfiy kalitni qaysi papkada ishlatsa bo‘ladi?', 'Ikkinchi sahifa ochilganda server HTML chizadimi?'],
  variants: [
    { id: 'page', label: 'Birinchi kirish', steps: [
      { t: 'So‘rov Nitro’ga keladi', on: 's', d: '`GET /tasks`. Nitro — Nuxt ichidagi server. `server/middleware` avval shu yerda ishlaydi.', go: [['b', 's', 'blue', 'GET /tasks']] },
      { t: 'Sahifa serverda chiziladi', on: ['a', 's'], d: '`app/pages/tasks.vue` **serverda** ishladi. `useFetch(\'/api/tasks\')` tarmoqqa chiqmaydi — Nitro o‘zini o‘zi to‘g‘ridan-to‘g‘ri chaqiradi.', go: [['s', 'a', 'green', 'render'], ['a', 's', 'green', '/api/tasks'], ['s', 'd', 'violet', 'SELECT …']] },
      { t: 'Bir xil sxema ikki tomonda', on: 'h', d: '`TaskSchema` serverda kirishni tekshiradi, brauzerda formani. Nusxa ko‘chirish yo‘q.', go: [['d', 'h', 'amber', 'TaskSchema']] },
      { t: 'HTML + payload brauzerga', on: 'b', d: 'Tayyor HTML va uning ma’lumoti (payload) birga keldi: brauzer qayta so‘ramaydi, faqat hodisalarni ulaydi.', go: [['h', 'b', 'blue', 'HTML + payload']], x: { b: 'ok' } },
    ], end: { t: 'Keyingi sahifalar — SPA', d: '`<NuxtLink>` bosilganda HTML so‘ralmaydi: sahifa brauzerda chiziladi, faqat `/api/…` chaqiriladi.' } },
    { id: 'secret', label: 'Kalit sizib chiqdi', bad: true, steps: [
      { t: 'Kalit app/ ichida ishlatildi', on: 'a', d: '`app/composables/useMail.ts` ichida `MAIL_API_KEY`. Serverda ishlagani uchun “joyida”dek ko‘rindi.', x: { a: 'bad' } },
      { t: 'O‘sha kod brauzerga ham ketdi', on: 'b', d: '`app/` — ikkala muhitniki. Kalit JS faylining ichida, hamma ko‘ra oladi.', go: [['a', 'b', 'coral', 'MAIL_API_KEY']], x: { b: 'bad' }, ask: { q: '`runtimeConfig.public` ga qo‘yilgan qiymat-chi?', o: ['Faqat serverda ko‘rinadi', 'Brauzerga ham boradi — nomi shuning uchun `public`', 'Shifrlanadi'], a: 1, w: 'Maxfiylari — `runtimeConfig` ning ildizida va faqat `server/` da o‘qiladi.' } },
      { t: 'To‘g‘ri joyi', on: 's', d: '`server/api/mail.post.ts` kalitni `useRuntimeConfig(event)` dan oladi, brauzer esa faqat `/api/mail` ni chaqiradi.', go: [['b', 's', 'green', 'POST /api/mail'], ['s', 'd', 'green', 'kalit bilan']], x: { s: 'ok', a: 'ok', b: 'ok' } },
    ], end: { t: 'Bitta savol', d: '“Bu fayl brauzerga boradimi?” `app/` va `shared/` — ha, `server/` — yo‘q.' } },
  ],
}
