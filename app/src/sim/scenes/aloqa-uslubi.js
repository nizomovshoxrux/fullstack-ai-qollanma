export default {
  kind: 'choose', title: 'Bu ikki qism qanday gaplashsin?', root: 'a',
  intro: 'Brauzer bilan server yoki ikki dastur bir-biriga ma’lumot beradi. Yo‘li ko‘p. Birinchi savol texnologiya haqida emas: **javob hozir kerakmi?**',
  tree: {
    a: { s: 'Javob hozirmi?', q: 'So‘ragan tomon javobni **kutib turishi** kerakmi?', o: [['Ha, javobsiz davom eta olmaydi', 'b'], ['Yo‘q, “bajarilsin” yetadi', 'c'], ['Yangiliklar o‘zi kelib tursin', 'd']] },
    b: { s: 'Kim chaqiradi?', q: 'Kim so‘rayapti?', o: [['Tashqi hamkor yoki ochiq API', 'rest'], ['Ko‘p xil mijoz, har biriga boshqa maydonlar', 'gql'], ['O‘zimizning ichki servis', 'grpc'], ['Shu repo’dagi TypeScript frontend', 'trpc']] },
    c: { s: 'Kimniki?', q: 'Ishni bajaradigan tomon kimniki?', o: [['O‘zimizniki', 'nav'], ['Boshqa kompaniyaniki', 'hook']] },
    d: { s: 'Ikki tomonlamami?', q: 'Brauzer ham tez-tez xabar yuborib turadimi?', o: [['Yo‘q, faqat serverdan', 'sse'], ['Ha: chat, birga tahrirlash', 'ws']] },
    rest: { r: 'REST', c: 'blue', t: 'REST + OpenAPI', d: 'Manzil va amal bilan so‘raladi: `GET /tasks`. Hamma biladi, javobni eslab qolish oson, brauzerda ham tekshirsa bo‘ladi. Ikkilansangiz — shu.', kv: [['Narxi', 'ortiqcha maydon, ba’zan bir ekranga ko‘p so‘rov']] },
    gql: { r: 'GraphQL', c: 'violet', t: 'GraphQL', d: 'So‘ragan tomon kerakli maydonlarni o‘zi yozadi: sayt 20 ta, soat ilovasi 3 ta so‘raydi. Bitta ekranga juda ko‘p so‘rov ketayotgan bo‘lsa, foydali.', kv: [['Narxi', 'kesh, N+1 va og‘ir so‘rovdan himoya — sizning ishingiz']] },
    grpc: { r: 'gRPC', c: 'teal', t: 'gRPC', d: 'Dasturlar orasida tez va ixcham aloqa, nima yuborilishi oldindan qat’iy yozib qo‘yiladi. Masalan, Python’dagi AI dasturi bilan Node o‘rtasida.', kv: [['Narxi', 'brauzer to‘g‘ridan-to‘g‘ri chaqira olmaydi, ko‘z bilan o‘qib bo‘lmaydi']] },
    trpc: { r: 'tRPC', c: 'cyan', t: 'tRPC yoki server funksiyalari', d: 'Frontend serverdagi funksiyani oddiy funksiyadek chaqiradi, turlar o‘zi mos keladi. Kichik jamoa va bitta loyiha uchun eng tez yo‘l.', kv: [['Narxi', 'faqat TypeScript; tashqi mijoz chiqsa — baribir REST']] },
    nav: { r: 'Navbat', c: 'amber', t: 'Navbat: BullMQ, RabbitMQ, Kafka', d: 'Vazifa ro‘yxatga qo‘yiladi, bajaruvchi navbati kelganda oladi. Bajaruvchi o‘chiq bo‘lsa ham, vazifa yo‘qolmaydi.', kv: [['Shart', 'Shart = bitta vazifa ikki marta bajarilsa ham zarar bo‘lmasin']] },
    hook: { r: 'Webhook', c: 'coral', t: 'Webhook + imzo', d: 'Voqea bo‘lganda hamkorning manziliga xabar yuboriladi: “to‘lov o‘tdi”. Haqiqiyligini bilish uchun imzo bilan.', kv: [['Tekshiruv', 'ular yo‘qotib qo‘ysa — qayta yuborish tugmasi']] },
    sse: { r: 'SSE', c: 'green', t: 'Server-Sent Events', d: 'Server brauzerga xabarlarni bittalab yuborib turadi, uzilsa o‘zi qayta ulanadi. Bildirishnoma, AI javobi.', kv: [['Narxi', 'faqat serverdan mijozga']] },
    ws: { r: 'WebSocket', c: 'violet', t: 'WebSocket', d: 'Doim ochiq ikki tomonlama aloqa. Chat, o‘yin, birga chizish.', kv: [['Narxi', 'qayta ulanish, yo‘qolgan xabarlar, nusxalar orasida tarqatish — hammasi sizda']] },
  },
  note: 'Dasturlar bir-birini kutib tursa, xatolar qo‘shiladi: to‘rttasi ketma-ket, har biri 99,9 % ishlasa, birgalikda **99,6 %**.',
}
