export default {
  kind: 'choose', title: 'Komponentlarni o‘zimiz yozamizmi yoki tayyorini olamizmi?', root: 'a',
  intro: 'Tugma, oyna, jadvalni noldan yozish shart emas. Savol — **ko‘rinishini qanchalik o‘zingiz boshqarishingiz kerak** va buni kim parvarishlaydi.',
  tree: {
    a: { s: 'O‘z dizayni?', q: 'Saytingizning o‘ziga xos ko‘rinishi bormi yoki yaqin yilda kerak bo‘ladimi?', o: [['Yo‘q, ichki panel yoki MVP', 'kit'], ['Ha, brend muhim', 'b']] },
    b: { s: 'Bitta framework?', q: 'Hamma saytlaringiz bitta freymvorkda yozilganmi?', o: [['Ha, hammasi Vue', 'c'], ['Yo‘q: Vue, React va eski sayt', 'wc']] },
    c: { s: 'Egasi bormi?', q: 'Komponentlar bilan doimiy shug‘ullanadigan odam bormi, ish vaqtining kamida yarmini ajratib?', o: [['Yo‘q, mahsulot jamoasi o‘zi', 'copy'], ['Ha, dizayner va dasturchi', 'own']] },
    kit: { r: 'Tayyor to‘plam', c: 'green', t: 'Tayyor to‘plam: Nuxt UI, PrimeVue', d: 'Hamma narsa bor va bir-biriga mos. Ranglarini o‘zingiznikiga almashtirasiz, qolganini borligicha ishlatasiz.', kv: [['Birinchi ekran', 'bir kunda'], ['Narxi', 'ko‘rinishi “tanish” bo‘ladi']] },
    copy: { r: 'Kodni nusxalash', c: 'blue', t: 'Kodni nusxalash: shadcn-vue', d: 'Komponent kodi loyihangizga nusxalanadi va uni xohlagancha o‘zgartirasiz. Klaviatura va fokus ishi tayyor.', kv: [['Birinchi ekran', 'bir necha kun'], ['Narxi', 'yangilanish va tuzatishlar endi sizda']] },
    own: { r: 'Headless + o‘z uslubi', c: 'violet', t: 'O‘z kutubxonangiz: Reka UI + tokenlar', d: 'Ishlashini Reka UI’dan olasiz, ko‘rinishini o‘zingiz yozasiz. Alohida paket, versiyalar, hujjat va testlar bilan.', kv: [['Birinchi ekran', 'bir necha hafta'], ['Narxi', 'doimiy egasi bo‘lgan mahsulot']] },
    wc: { r: 'Tokenlar umumiy', c: 'amber', t: 'Avval tokenlar, keyin qolgani', d: 'Ranglar va o‘lchamlar har freymvorkda bir xil ishlaydi, ulardan boshlang. Komponentlarni har birida alohida yoki brauzerning o‘zi tushunadigan **web component** qilib yozasiz.', kv: [['Umumiy', 'CSS o‘zgaruvchilari, ikonkalar, qoidalar'], ['Narxi', 'SSR va formalarda web component’ning o‘z nozikliklari bor']] },
  },
  note: 'Nuxt UI ham, shadcn-vue ham bitta asos — Reka UI ustiga qurilgan. Shuning uchun keyin biridan ikkinchisiga o‘tish ham osonroq.',
}
