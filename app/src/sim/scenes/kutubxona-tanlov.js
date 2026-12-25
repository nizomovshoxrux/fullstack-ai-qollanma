export default {
  kind: 'choose', title: 'Komponentlarni qayerdan olamiz?', root: 'a',
  intro: 'Savol “qaysi kutubxona zo‘r” emas, **“ko‘rinishga qancha egalik qilishimiz kerak”**.',
  tree: {
    a: { s: 'O‘z dizayni?', q: 'Mahsulotning o‘z vizual tili bormi yoki u yaqin yilda kerak bo‘ladimi?', o: [['Yo‘q, ichki panel yoki MVP', 'kit'], ['Ha, brend muhim', 'b']] },
    b: { s: 'Bitta framework?', q: 'Hamma ilova bitta framework’dami?', o: [['Ha, hammasi Vue', 'c'], ['Yo‘q: Vue, React va eski sayt', 'wc']] },
    c: { s: 'Egasi bormi?', q: 'Komponentlarni doimiy parvarishlaydigan odam bormi — kamida yarim stavka?', o: [['Yo‘q, mahsulot jamoasi o‘zi', 'copy'], ['Ha, dizayner va dasturchi', 'own']] },
    kit: { r: 'Tayyor to‘plam', c: 'green', t: 'Tayyor to‘plam: Nuxt UI, PrimeVue', d: 'Hamma narsa bor va bir-biriga mos. Ranglarini tokenlar orqali o‘zingizga moslaysiz, qolganini shundayligicha olasiz.', kv: [['Birinchi ekran', 'bir kunda'], ['Narxi', 'ko‘rinishi “tanish” bo‘ladi']] },
    copy: { r: 'Kodni nusxalash', c: 'blue', t: 'Kodni nusxalash: shadcn-vue', d: 'Komponent kodi loyihangizga tushadi: xohlagancha o‘zgartirasiz. Ostida — Reka UI, xulqi tayyor.', kv: [['Birinchi ekran', 'bir necha kun'], ['Narxi', 'yangilanish va tuzatishlar endi sizda']] },
    own: { r: 'Headless + o‘z uslubi', c: 'violet', t: 'O‘z kutubxonangiz: Reka UI + tokenlar', d: 'Xulqni Reka UI’dan olasiz, ko‘rinish va API butunlay sizniki. Alohida paket, versiya, hujjat va test bilan.', kv: [['Birinchi ekran', 'bir necha hafta'], ['Narxi', 'doimiy egasi bo‘lgan mahsulot']] },
    wc: { r: 'Tokenlar umumiy', c: 'amber', t: 'Avval tokenlar, keyin qolgani', d: 'Tokenlar har framework’da bir xil ishlaydi. Komponentlarni esa har birida alohida yoki **web component** qilib yozasiz.', kv: [['Umumiy', 'CSS o‘zgaruvchilari, ikonkalar, qoidalar'], ['Narxi', 'SSR va formalarda web component’ning o‘z nozikliklari bor']] },
  },
  note: 'Uchala Vue yo‘li ostida bitta poydevor turadi: Nuxt UI ham, shadcn-vue ham Reka UI ustiga qurilgan. Demak keyin ko‘chish ham osonroq.',
}
