export default {
  kind: 'stack', title: 'AI bilan dasturlash: nimalarni o‘rganamiz',
  intro: 'Kod agenti yaxshi ishlashi uchun atrofida sakkizta narsa to‘g‘ri bo‘lishi kerak. Har biriga alohida bob bor. Qavatni bosing: u nima va nima uchun kerakligi chiqadi.',
  layers: [
    { id: 'p', l: 'Topshiriq', s: '3-bob', c: 'blue', m: 'chat', d: '**Topshiriq** — agentga nima qilishni aytish: maqsad, chegarasi va qachon “tayyor” bo‘lishi. Aytilmasa, agent buni **o‘zi taxmin qiladi** va ko‘pincha boshqa narsa chiqadi.' },
    { id: 'c', l: 'Kontekst', s: '4-bob', c: 'teal', m: 'book', d: '**Kontekst** — agent loyihangiz haqida biladigan narsalar: qoidalar, buyruqlar (`CLAUDE.md`). Yozib qo‘ymasangiz, har suhbatda qaytadan tushuntirasiz.' },
    { id: 's', l: 'Bilim va tartib', s: '5–6-boblar', c: 'violet', m: 'puzzle', d: '**Skill** — bitta ishni qanday qilish yozilgan yo‘riqnoma. Agent uni faqat kerak bo‘lganda ochadi, shuning uchun joy band qilmaydi.' },
    { id: 'a', l: 'Ijrochilar', s: '7-bob', c: 'cyan', m: 'bot', d: '**Yordamchi agentlar** — ishning bir qismini alohida suhbatda bajaradi va faqat xulosasini qaytaradi. Kodni yozmagan agent xatoni yaxshiroq topadi.' },
    { id: 'h', l: 'Majburiy qoidalar', s: '8- va 10-boblar', c: 'coral', m: 'shield', d: '**Majburiy qoidalar** — hook, taqiq (`deny`), yopiq muhit (sandbox). Matndagi ko‘rsatmani agent unutishi mumkin, bularni esa chetlab o‘ta olmaydi.' },
    { id: 'm', l: 'Tashqi tizimlar', s: '9-bob', c: 'amber', m: 'globe', d: '**MCP** — agentni GitHub, baza yoki brauzerga ulash yo‘li. Har yangi ulanish yangi imkoniyat, lekin yangi xavf ham.' },
    { id: 'g', l: 'Tarqatish', s: '11-bob', c: 'green', m: 'box', d: '**Plugin** — skill, agent va hook’larni bitta paketga yig‘ish. Butun jamoa bitta buyruq bilan bir xil sozlamani oladi.' },
    { id: 'r', l: 'Tekshiruv va CI', s: '12–13-boblar', c: 'blue', m: 'check', d: '**Tekshiruv va CI** — testlar, kodni ko‘rib chiqish, agentning GitHub’da o‘zi ishlashi. Oxirgi qaror sizniki: kodni qo‘shish tugmasini **siz** bosasiz.' },
  ],
  end: { t: 'Pastdan yuqoriga quring', d: 'Pastdan boshlang: avval agent qanday ishlashi va ruxsatlar (1–2-boblar), keyin aniq topshiriq va tekshiruv. Skill, MCP va plugin’ni esa kerakligini sezganingizda qo‘shing, oldindan emas.' },
}
