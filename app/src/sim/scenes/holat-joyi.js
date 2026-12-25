export default {
  kind: 'choose', title: 'Bu holat qayerda yashashi kerak?', root: 'a',
  intro: 'Bitta holatni o‘ylang — ochiq modal, filtr, vazifalar ro‘yxati — va savollarga javob bering.',
  tree: {
    a: { s: 'Egasi kim?', q: 'Bu ma’lumotning asl nusxasi **serverda**mi?', d: 'Vazifalar, izohlar, foydalanuvchilar — ha. Ochiq menyu — yo‘q.', o: [['Ha, bazada', 'srv'], ['Yo‘q, faqat interfeysniki', 'b']] },
    b: { s: 'Havola?', q: 'Havolani hamkasbga yuborsangiz, u ham **xuddi shuni** ko‘rishi kerakmi?', o: [['Ha: filtr, sahifa, ochiq tab', 'url'], ['Yo‘q', 'c']] },
    c: { s: 'Forma?', q: 'Bu hali yuborilmagan forma ma’lumotimi?', o: [['Ha: qoralama, xatolar', 'form'], ['Yo‘q', 'd']] },
    d: { s: 'Kimlarga?', q: 'Bir-biriga aloqasi yo‘q komponentlarga ham kerakmi?', o: [['Ha: joriy foydalanuvchi, mavzu', 'pin'], ['Yo‘q, shu komponentning o‘ziga', 'loc']] },
    srv: { r: 'Server holati', c: 'teal', t: 'useFetch yoki Pinia Colada', d: 'Sizdagi nusxa — **kesh**: eskirishi, qayta so‘ralishi, xato berishi mumkin. Uni oddiy `ref` da saqlasangiz, hammasini qo‘lda yozasiz.', kv: [['Nuxt', '`useFetch`, `useAsyncData`'], ['Vue SPA', 'Pinia Colada yoki TanStack Query']] },
    url: { r: 'URL', c: 'blue', t: 'route.query', d: 'Sahifa yangilansa saqlanadi, havolani ulashsa bo‘ladi, “orqaga” tugmasi ishlaydi. Eng kam baholangan holat ombori.', kv: [['Misol', '`/tasks?status=done&page=2`'], ['Ehtiyot', 'qiymat matn: Zod bilan tekshiring']] },
    form: { r: 'Forma holati', c: 'amber', t: 'Komponent yoki forma composable’i', d: 'Qoralama serverdagi nusxadan **alohida** tursin: “bekor qilish” va “o‘zgardi” belgisi shundan chiqadi.', kv: [['Yuborilgach', 'server holati yangilanadi, qoralama tozalanadi']] },
    pin: { r: 'Pinia', c: 'violet', t: 'Pinia store', d: 'Ilova bo‘ylab umumiy va serverniki bo‘lmagan holat: tanlangan tashkilot, mavzu, yon panel ochiqmi.', kv: [['SSR', 'modul darajasidagi `ref` emas: so‘rovlar aralashadi']] },
    loc: { r: 'Lokal ref', c: 'green', t: 'Komponent ichidagi ref', d: 'Eng yaxshi joy — eng yaqin joy. Komponent ketsa, holat ham ketadi — aynan kerakli narsa.', kv: [['Misol', 'modal ochiqmi, hover, dropdown']] },
  },
}
