export default {
  kind: 'choose', title: 'Bu sahifani qayerda tayyorlash kerak?', root: 'a',
  intro: 'Sahifani oldindan, serverda yoki brauzerda tayyorlash mumkin. To‘g‘ri tanlov sahifaning vazifasiga bog‘liq: bosh sahifa bilan admin panel uchun javob har xil. Bitta sahifani o‘ylang va boshlang.',
  tree: {
    a: { s: 'Qidiruv?', q: 'Sahifa Google’da topilishi yoki Telegram’ga tashlanganda chiroyli chiqishi kerakmi?', o: [['Ha, ommaviy sahifa', 'b'], ['Yo‘q, login ortida', 'c']] },
    b: { s: 'Yangilik?', q: 'Sahifadagi ma’lumot qanchalik tez eskiradi?', o: [['Faqat kod o‘zgarganda', 'ssg'], ['Daqiqalar yoki soatlarda', 'isr'], ['Har so‘rovda, shaxsiy qismi bor', 'ssr']] },
    c: { s: 'Birinchi ko‘rinish?', q: 'Sahifa ochilganda bir-ikki soniya bo‘sh ekran ko‘rinsa bo‘ladimi?', o: [['Ha, ichki vosita', 'csr'], ['Yo‘q, mijozlar kabineti', 'ssr2']] },
    ssg: { r: 'SSG', c: 'green', t: 'SSG — build paytida bir marta', d: 'HTML loyiha yig‘ilganda bir marta tayyorlanadi va foydalanuvchiga yaqin serverda (CDN) turadi. Eng tez va eng arzon. Bosh sahifa, hujjatlar uchun.', kv: [['Nuxt', "`'/': { prerender: true }`"], ['Narxi', 'yangilash = qayta build']] },
    isr: { r: 'ISR / SWR', c: 'teal', t: 'ISR / SWR — keshdan, fonda yangilanadi', d: 'Birinchi so‘rovda tayyorlanadi, keyingilar o‘sha saqlangan nusxani oladi. Muddati o‘tsa, orqa fonda yangisi tayyorlanadi.', kv: [['Nuxt', "`'/blog/**': { swr: 600 }`"], ['Narxi', 'bir necha daqiqa eski ma’lumot']] },
    ssr: { r: 'SSR', c: 'blue', t: 'SSR — har so‘rovda serverda', d: 'Server har so‘rovda yangi HTML tayyorlaydi. Ma’lumot doim yangi, Google ham o‘qiydi. Katalog, profil, narxlar uchun.', kv: [['Nuxt', 'standart holat'], ['Narxi', 'server ishlaydi, keyin hydration JS’i']] },
    csr: { r: 'CSR', c: 'amber', t: 'CSR — hammasi brauzerda', d: 'Server bo‘sh sahifa beradi, hammasini brauzer quradi. Serverda faqat tayyor fayllar turadi. Admin panel uchun yetarli.', kv: [['Nuxt', "`'/admin/**': { ssr: false }`"], ['Narxi', 'JS yuklanguncha oq ekran']] },
    ssr2: { r: 'SSR + sessiya', c: 'violet', t: 'SSR, sessiya cookie’si bilan', d: 'Shaxsiy sahifa ham serverda tayyorlanadi: odam darhol o‘z ma’lumotini ko‘radi. Bunday sahifa saqlab qo‘yilmaydi, har safar yangidan yasaladi.', kv: [['Shart', 'sessiya `HttpOnly` cookie’da'], ['Hech qachon', 'CDN’da umumiy kesh: begona sahifa ochiladi']] },
  },
  note: 'Sahifada bosiladigan narsa kam bo‘lsa, **islands** usuli brauzerga ketadigan JavaScript’ni yanada kamaytiradi.',
}
