export default {
  kind: 'choose', title: 'Bu ma’lumotni qayerda saqlash kerak?', root: 'a',
  intro: '**Holat** — dastur eslab turadigan ma’lumot: oyna ochiqmi, qaysi filtr tanlangan, qanday vazifalar bor. Uni noto‘g‘ri joyda saqlasangiz, eskirib qoladi yoki yo‘qoladi. Loyihangizdan bitta misol o‘ylang va savollarga javob bering.',
  tree: {
    a: { s: 'Egasi kim?', q: 'Bu ma’lumotning asli **serverdagi bazada**mi?', d: 'Vazifalar, izohlar, foydalanuvchilar — ha. Menyu ochiqmi yoki yo‘qmi — bazada saqlanmaydi.', o: [['Ha, bazada', 'srv'], ['Yo‘q, faqat interfeysniki', 'b']] },
    b: { s: 'Havola?', q: 'Havolani hamkasbingizga yuborsangiz, u ham **xuddi shuni** ko‘rishi kerakmi?', o: [['Ha: filtr, sahifa, ochiq tab', 'url'], ['Yo‘q', 'c']] },
    c: { s: 'Forma?', q: 'Bu foydalanuvchi to‘ldirayotgan, lekin hali yubormagan formami?', o: [['Ha: qoralama, xatolar', 'form'], ['Yo‘q', 'd']] },
    d: { s: 'Kimlarga?', q: 'Sahifaning boshqa joylaridagi komponentlarga ham kerakmi?', o: [['Ha: joriy foydalanuvchi, mavzu', 'pin'], ['Yo‘q, shu komponentning o‘ziga', 'loc']] },
    srv: { r: 'Server holati', c: 'teal', t: 'useFetch yoki Pinia Colada', d: 'Sizda turgani — serverdagi ma’lumotning **nusxasi**. U eskirishi, qayta so‘ralishi yoki xato bilan kelishi mumkin. `useFetch` va Pinia Colada bularni o‘zi boshqaradi, oddiy `ref` da hammasini o‘zingiz yozasiz.', kv: [['Nuxt', '`useFetch`, `useAsyncData`'], ['Vue SPA', 'Pinia Colada yoki TanStack Query']] },
    url: { r: 'URL', c: 'blue', t: 'route.query', d: 'Manzil qatorida turgan qiymat sahifa yangilansa ham saqlanadi, havola bilan ulashiladi va “orqaga” tugmasi ishlaydi. Filtr va sahifa raqami uchun eng yaxshi joy.', kv: [['Misol', '`/tasks?status=done&page=2`'], ['Ehtiyot', 'qiymat matn: Zod bilan tekshiring']] },
    form: { r: 'Forma holati', c: 'amber', t: 'Komponent yoki forma composable’i', d: 'To‘ldirilayotgan nusxa serverdagi nusxadan **alohida** tursin. Shunda “bekor qilish” oson: qoralamani tashlab, aslini ko‘rsatasiz.', kv: [['Yuborilgach', 'server holati yangilanadi, qoralama tozalanadi']] },
    pin: { r: 'Pinia', c: 'violet', t: 'Pinia store', d: 'Butun saytga kerak va bazadan kelmaydigan ma’lumot: tanlangan tashkilot, mavzu, yon panel ochiqmi. Pinia — shunday umumiy ma’lumot uchun joy.', kv: [['SSR', 'modul darajasidagi `ref` emas: so‘rovlar aralashadi']] },
    loc: { r: 'Lokal ref', c: 'green', t: 'Komponent ichidagi ref', d: 'Ma’lumot qayerda ishlatilsa, o‘sha yerda tursin. Komponent olib tashlansa, u ham yo‘qoladi — bu yerda aynan shu kerak.', kv: [['Misol', 'modal ochiqmi, hover, dropdown']] },
  },
}
