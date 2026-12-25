export default {
  kind: 'time', title: 'Tizimni loyihalash: to‘qqiz qadam', sx: 2.9, cats: { q: ['Savol', 'blue'], d: ['Dizayn', 'teal'], s: ['Sinov', 'coral'], r: ['Qaror', 'green'] },
  intro: '**System design** — kod yozishdan oldin tizim qanday ishlashini o‘ylab chiqish: qanday qismlari bor, ular qanday gaplashadi, biri buzilsa nima bo‘ladi. Misolimiz: “vazifaga izoh yozilsa, ishtirokchilarga xabar borsin”. Shu to‘qqiz qadamdan o‘tamiz.',
  events: [
    { t: 'Tizim nima qiladi', w: '1 · funksional', c: 'q', d: '**Tizim nima qilishi kerak?** Izoh yozilsa, ishtirokchilarga saytda va emailda xabar boradi, email’ni o‘chirib qo‘ysa bo‘ladi. **Nima qilmasligini** ham yozing: SMS yuborilmaydi. Aks holda keyin tortishuv chiqadi.' },
    { t: 'Qanday sharoitda', w: '2 · nofunksional', c: 'q', d: '**Qanchalik katta va tez bo‘lishi kerak?** Sonlar bilan: 20 000 odam, kuniga 15 000 izoh, izoh 0,2 soniyada saqlansin, email 1 daqiqa kechiksa mayli, lekin **yo‘qolmasin**. Hisoblasak, soniyasiga bitta izoh ham emas — demak katta tizim kerak emas.' },
    { t: 'Qaysi qismlar', w: '3 · komponentlar', c: 'd', d: '**Qanday qismlar kerak?** API (so‘rovni qabul qiladi), baza (saqlaydi), navbat va fon dasturi (email yuboradi), email xizmati. Har qism uchun so‘rang: “buni olib tashlasak, nima buziladi?” Hech narsa buzilmasa — u ortiqcha.' },
    { t: 'Ma’lumot yo‘li', w: '4 · oqim', c: 'd', d: '**Ma’lumot qaysi yo‘ldan yuradi?** Izoh bazaga yoziladi va foydalanuvchi darhol “saqlandi” javobini oladi. Email esa **keyin, fonda** yuboriladi — odam uni kutib turmaydi.' },
    { t: 'Nima yiqiladi', w: '5 · nosozlik', c: 's', d: '**Nima buzilishi mumkin?** Email xizmati o‘chsa, xabar navbatda kutib turadi. Bitta xat ikki marta ketmasligi uchun har xabarga takrorlanmas belgi qo‘yiladi. Eng foydali qadam shu: muammoni oldindan topasiz.' },
    { t: 'Kim nimaga ishonadi', w: '6 · xavfsizlik', c: 's', d: '**Kim nimani ko‘ra oladi?** Xabar faqat shu tashkilot odamlariga boradi. Izoh matni emailga qo‘yishdan oldin zararsizlantiriladi, aks holda kimdir xat ichiga o‘z havolasini yashirib yuborishi mumkin.' },
    { t: 'Nimani berdik', w: '7 · trade-off', c: 'r', d: '**Nimani tanladik va nimani berdik?** Email’ni darhol yuborish osonroq edi. Lekin email xizmati jim qolsa, izoh ham saqlanmasdi. Biroz murakkablik evaziga ishonchlilik oldik. Bunday tanlov **trade-off** deyiladi.' },
    { t: 'Uch quti, ikki strelka', w: '8 · diagramma', c: 'r', d: '**Chizma.** Uchta quti va ikkita strelka yetadi. Rasmni oxirida chizing: boshida chizilgan chiroyli rasm javobsiz savollarni yashirib qo‘yadi.' },
    { t: 'Yozib qo‘ying', w: '9 · ADR', c: 'r', d: '**Qarorni yozib qo‘ying.** Nima tanlandi, yana nima bor edi, qachon qayta ko‘ramiz: “kuniga 1 mln xabardan oshsa”. Bu qisqa hujjat **ADR** deyiladi.' },
  ],
  end: { t: 'Bir bet yetadi', d: 'Ko‘p ishga bir bet yetadi. Yozib qo‘yilmagan qaror esa yarim yildan keyin “nega bunday qilgan ekanmiz?” degan savolga aylanadi.' },
}
