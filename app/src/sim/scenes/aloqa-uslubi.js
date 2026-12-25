export default {
  kind: 'choose', title: 'Bu ikki qism qanday gaplashsin?', root: 'a',
  intro: 'Ikki servis yoki mijoz va serverni o‘ylang. Birinchi savol texnologiya emas: **javob hozir kerakmi?**',
  tree: {
    a: { s: 'Javob hozirmi?', q: 'Chaqirgan tomon javobni **kutib turishi** kerakmi?', o: [['Ha, javobsiz davom eta olmaydi', 'b'], ['Yo‘q, “bajarilsin” yetadi', 'c'], ['Yangiliklar o‘zi kelib tursin', 'd']] },
    b: { s: 'Kim chaqiradi?', q: 'Kim chaqiryapti?', o: [['Tashqi hamkor yoki ochiq API', 'rest'], ['Ko‘p xil mijoz, har biriga boshqa maydonlar', 'gql'], ['O‘zimizning ichki servis', 'grpc'], ['Shu repo’dagi TypeScript frontend', 'trpc']] },
    c: { s: 'Kimniki?', q: 'Bajaradigan tomon kimniki?', o: [['O‘zimizniki', 'nav'], ['Boshqa kompaniyaniki', 'hook']] },
    d: { s: 'Ikki tomonlamami?', q: 'Brauzer ham tez-tez yuborib turadimi?', o: [['Yo‘q, faqat serverdan', 'sse'], ['Ha: chat, birga tahrirlash', 'ws']] },
    rest: { r: 'REST', c: 'blue', t: 'REST + OpenAPI', d: 'Hamma biladi, HTTP keshi ishlaydi, `curl` bilan tekshirsa bo‘ladi. Ikkilansangiz — shu.', kv: [['Narxi', 'ortiqcha maydon, ba’zan bir ekranga ko‘p so‘rov']] },
    gql: { r: 'GraphQL', c: 'violet', t: 'GraphQL', d: 'Mijoz kerakli maydonni o‘zi so‘raydi: web 20 ta, soat ilovasi 3 ta. Aniq og‘riq bo‘lsa: “bitta ekranga 9 ta so‘rov”.', kv: [['Narxi', 'kesh, N+1 va og‘ir so‘rovdan himoya — sizning ishingiz']] },
    grpc: { r: 'gRPC', c: 'teal', t: 'gRPC', d: 'Ixcham, qat’iy sxema, ikki tomonlama oqim. Python AI servisi va Nest o‘rtasida qulay.', kv: [['Narxi', 'brauzer to‘g‘ridan-to‘g‘ri chaqira olmaydi, ko‘z bilan o‘qib bo‘lmaydi']] },
    trpc: { r: 'tRPC', c: 'cyan', t: 'tRPC yoki server funksiyalari', d: 'Alohida sxema yo‘q: tip to‘g‘ridan-to‘g‘ri koddan keladi. Kichik jamoa va monorepo uchun eng tez yo‘l.', kv: [['Narxi', 'faqat TypeScript; tashqi mijoz chiqsa — baribir REST']] },
    nav: { r: 'Navbat', c: 'amber', t: 'Navbat: BullMQ, RabbitMQ, Kafka', d: 'Qabul qiluvchi o‘chiq bo‘lsa ham xabar kutib turadi. Yuklama cho‘qqisi tekislanadi.', kv: [['Shart', 'vazifa takrorga chidasin (idempotent)']] },
    hook: { r: 'Webhook', c: 'coral', t: 'Webhook + imzo', d: 'Hodisa bo‘lganda ularning manziliga POST. Imzo, qayta urinish va hodisa ID’si bilan.', kv: [['Tekshiruv', 'ular yo‘qotib qo‘ysa — qayta yuborish tugmasi']] },
    sse: { r: 'SSE', c: 'green', t: 'Server-Sent Events', d: 'Oddiy HTTP, uzilsa brauzer **o‘zi** qayta ulanadi. Bildirishnoma, progress, AI javobi.', kv: [['Narxi', 'faqat serverdan mijozga']] },
    ws: { r: 'WebSocket', c: 'violet', t: 'WebSocket', d: 'Ikki tomonlama doimiy ulanish. Chat, o‘yin, birga chizish.', kv: [['Narxi', 'qayta ulanish, yo‘qolgan xabarlar, nusxalar orasida tarqatish — hammasi sizda']] },
  },
  note: 'Sinxron zanjirning yashirin narxi: A → B → C → D, har biri 99,9 % ishlasa, birgalikda **99,6 %**.',
}
