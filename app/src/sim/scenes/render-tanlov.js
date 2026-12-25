export default {
  kind: 'choose', title: 'Bu sahifa uchun qaysi rendering?', root: 'a',
  intro: 'Savol butun sayt uchun emas, **sahifalar guruhi** uchun: landing bir xil, dashboard boshqacha javob beradi.',
  tree: {
    a: { s: 'Qidiruv?', q: 'Sahifa Google’da chiqishi yoki havola ulashilganda ko‘rinishi kerakmi?', o: [['Ha, ommaviy sahifa', 'b'], ['Yo‘q, login ortida', 'c']] },
    b: { s: 'Yangilik?', q: 'Ma’lumot qanchalik tez eskiradi?', o: [['Faqat kod o‘zgarganda', 'ssg'], ['Daqiqalar yoki soatlarda', 'isr'], ['Har so‘rovda, shaxsiy qismi bor', 'ssr']] },
    c: { s: 'Birinchi ko‘rinish?', q: 'Birinchi ochilishda bo‘sh ekran va aylanma chiziq qabul qilinadimi?', o: [['Ha, ichki vosita', 'csr'], ['Yo‘q, mijozlar kabineti', 'ssr2']] },
    ssg: { r: 'SSG', c: 'green', t: 'SSG — build paytida bir marta', d: 'HTML oldindan tayyor va CDN’da. Eng tez va eng arzon. Landing, hujjatlar, qo‘llanma.', kv: [['Nuxt', "`'/': { prerender: true }`"], ['Narxi', 'yangilash = qayta build']] },
    isr: { r: 'ISR / SWR', c: 'teal', t: 'ISR / SWR — keshdan, fonda yangilanadi', d: 'Birinchi odam uchun chiziladi, keyingilar keshdan oladi. Muddat o‘tsa, fonda yangisi tayyorlanadi.', kv: [['Nuxt', "`'/blog/**': { swr: 600 }`"], ['Narxi', 'bir necha daqiqa eski ma’lumot']] },
    ssr: { r: 'SSR', c: 'blue', t: 'SSR — har so‘rovda serverda', d: 'Tayyor HTML, yangi ma’lumot, qidiruvda ko‘rinadi. Katalog, profil, narxlar.', kv: [['Nuxt', 'standart holat'], ['Narxi', 'server ishlaydi, keyin hydration JS’i']] },
    csr: { r: 'CSR', c: 'amber', t: 'CSR — hammasi brauzerda', d: 'Bo‘sh HTML va JS. Eng oddiy hosting: statik fayllar. Admin panel, ichki vosita.', kv: [['Nuxt', "`'/admin/**': { ssr: false }`"], ['Narxi', 'JS yuklanguncha oq ekran']] },
    ssr2: { r: 'SSR + sessiya', c: 'violet', t: 'SSR, sessiya cookie’si bilan', d: 'Shaxsiy sahifa ham serverda chiziladi: foydalanuvchi darhol o‘z ma’lumotini ko‘radi. Keshga qo‘yilmaydi.', kv: [['Shart', 'sessiya `HttpOnly` cookie’da'], ['Hech qachon', 'CDN’da umumiy kesh: begona sahifa ochiladi']] },
  },
  note: 'Interaktivlik kam bo‘lsa, istalgan server rejimida **islands** brauzerga ketadigan JS’ni kamaytiradi.',
}
