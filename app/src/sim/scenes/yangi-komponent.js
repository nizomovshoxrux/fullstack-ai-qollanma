export default {
  kind: 'choose', title: 'Yangi komponent kutubxonaga kirsinmi?', root: 'a',
  intro: 'Kutubxonaga **qo‘shish** oson, undan **chiqarish** qiyin: har komponentni kimdir yillab parvarishlaydi.',
  tree: {
    a: { s: 'Bori yetadimi?', q: 'Bor komponentlarni birlashtirib yoki `slot` bilan qilsa bo‘ladimi?', o: [['Ha', 'comp'], ['Yo‘q', 'b']] },
    b: { s: 'Kimga kerak?', q: 'U kamida ikki jamoaga yoki uchta joyga kerakmi — hozir, “balki keyin” emas?', o: [['Faqat bizga', 'local'], ['Ha, isboti bor', 'c']] },
    c: { s: 'Domen bilimi?', q: 'Uning ichida biznes qoidasi bormi: “sprint”, “tarif”, “ruxsat”?', o: [['Bor', 'pat'], ['Yo‘q, umumiy', 'd']] },
    d: { s: 'Kim parvarishlaydi?', q: 'Dizayni, hujjati, testi va egasi bormi?', o: [['Hali yo‘q', 'back'], ['Bor', 'rfc']] },
    comp: { r: 'Yozilmaydi', c: 'green', t: 'Yangi komponent kerak emas', d: 'Hujjatga **misol** qo‘shing: “bunday holatda mana bunday yig‘iladi”. Eng arzon komponent — yozilmagani.' },
    local: { r: 'Mahsulotda qoladi', c: 'blue', t: 'Mahsulot kodida qoladi', d: 'Tokenlar va asosiy komponentlardan yig‘ing, `features/` ichida saqlang. Ikkinchi jamoa so‘raganda qaytamiz.' },
    pat: { r: 'Naqsh', c: 'amber', t: 'Kutubxonaga emas, naqshlar bo‘limiga', d: 'Umumiy qismini komponentga ajrating, biznes qoidasi mahsulotda qolsin. Naqsh — kod emas, retsept va misol.' },
    back: { r: 'Navbatga', c: 'coral', t: 'Navbatga: egasi topilgach', d: 'Egasiz komponent yarim yilda eskiradi va hammaga xalaqit beradi. Issue ochiladi, talab yig‘iladi.' },
    rfc: { r: 'RFC, keyin beta', c: 'violet', t: 'RFC → beta → barqaror', d: 'Bir sahifalik taklif: muammo, API, holatlar, muqobillar. Avval `beta` belgisi bilan ikki jamoa sinaydi, keyin barqaror.', kv: [['Tayyor degani', 'token, holatlar, klaviatura, hujjat, vizual test']] },
  },
  note: 'Javobi “yo‘q” bo‘lsa ham, qayerda va nega ekanini yozib qo‘ying: olti oydan keyin aynan shu savol yana keladi.',
}
