export default {
  kind: 'choose', title: 'Yangi komponentni umumiy kutubxonaga qo‘shish kerakmi?', root: 'a',
  intro: 'Umumiy kutubxonaga komponent **qo‘shish** oson, undan **olib tashlash** qiyin: uni kimdir yillab tuzatib yurishi kerak. Oxirgi g‘oyangizni shu savollardan o‘tkazing.',
  tree: {
    a: { s: 'Bori yetadimi?', q: 'Bor komponentlarni birlashtirib yoki `slot` bilan qilsa bo‘ladimi?', o: [['Ha', 'comp'], ['Yo‘q', 'b']] },
    b: { s: 'Kimga kerak?', q: 'U hozir kamida ikki jamoaga yoki uch joyga kerakmi? “Balki keyin” hisobga kirmaydi.', o: [['Faqat bizga', 'local'], ['Ha, isboti bor', 'c']] },
    c: { s: 'Domen bilimi?', q: 'Ichida loyihangizga xos qoida bormi: “sprint”, “tarif”, “ruxsat”?', o: [['Bor', 'pat'], ['Yo‘q, umumiy', 'd']] },
    d: { s: 'Kim parvarishlaydi?', q: 'Dizayni, hujjati, testi va mas’ul odami bormi?', o: [['Hali yo‘q', 'back'], ['Bor', 'rfc']] },
    comp: { r: 'Yozilmaydi', c: 'green', t: 'Yangi komponent kerak emas', d: 'Hujjatga **misol** qo‘shing: “bunday holatda mana bunday yig‘iladi”. Eng arzon komponent — yozilmagani.' },
    local: { r: 'Mahsulotda qoladi', c: 'blue', t: 'Mahsulot kodida qoladi', d: 'Bor ranglar va komponentlardan yig‘ib, o‘z papkangizda saqlang. Ikkinchi jamoa ham so‘rasa, qaytib ko‘rasiz.' },
    pat: { r: 'Naqsh', c: 'amber', t: 'Kutubxonaga emas, naqshlar bo‘limiga', d: 'Umumiy qismini komponentga ajrating, loyihaga xos qoidani o‘z joyida qoldiring. Hujjatga qanday yig‘ilishini misol bilan yozing.' },
    back: { r: 'Navbatga', c: 'coral', t: 'Navbatga: egasi topilgach', d: 'Mas’uli yo‘q komponent yarim yilda eskiradi va hammaga xalaqit beradi. Talabni yozib qo‘ying va egasi topilishini kuting.' },
    rfc: { r: 'RFC, keyin beta', c: 'violet', t: 'RFC → beta → barqaror', d: 'Bir sahifalik taklif yozing (**RFC**): qaysi muammo, qanday ishlatiladi, boshqa yo‘llari qanday. Avval ikki jamoa sinab ko‘radi, keyin hammaga chiqadi.', kv: [['Tayyor degani', 'token, holatlar, klaviatura, hujjat, vizual test']] },
  },
  note: 'Javob “yo‘q” bo‘lsa ham, sababini yozib qo‘ying: yarim yildan keyin yana shu savol beriladi.',
}
