export default {
  kind: 'stack', title: 'AI bilan dasturlash: qatlamlar va boblar',
  intro: 'Kod agenti — bitta sehrli tugma emas. Uning ustida sakkiz qavat ish bor, har biriga alohida bob bag‘ishlangan. Qavatni bosing yoki o‘ynating.',
  layers: [
    { id: 'p', l: 'Topshiriq', s: '3-bob', c: 'blue', m: 'chat', d: 'Prompt, `SPEC.md`, reja rejimi. Maqsad, doira va “tayyor” mezoni aytilmagan bo‘lsa, agent ularni **o‘zi taxmin qiladi**.' },
    { id: 'c', l: 'Kontekst', s: '4-bob', c: 'teal', m: 'book', d: '`CLAUDE.md`, qoidalar, avtomatik xotira: har sessiyada yangitdan tushuntirmaslik uchun.' },
    { id: 's', l: 'Bilim va tartib', s: '5–6-boblar', c: 'violet', m: 'puzzle', d: 'Agent Skills: kerak bo‘lganda yuklanadigan yo‘riqnomalar. Kontekstni doim band qilib turmaydi.' },
    { id: 'a', l: 'Ijrochilar', s: '7-bob', c: 'cyan', m: 'bot', d: 'Subagentlar va parallel sessiyalar: shovqinli ishni ajratish, mustaqil ko‘z bilan tekshirish.' },
    { id: 'h', l: 'Majburiy qoidalar', s: '8- va 10-boblar', c: 'coral', m: 'shield', d: 'Hook’lar, `deny`, sandbox. Prompt — iltimos, bular esa — **devor**.' },
    { id: 'm', l: 'Tashqi tizimlar', s: '9-bob', c: 'amber', m: 'globe', d: 'MCP orqali GitHub, baza, brauzer. Har yangi ulanish — yangi imkoniyat va yangi xavf.' },
    { id: 'g', l: 'Tarqatish', s: '11-bob', c: 'green', m: 'box', d: 'Plugin va marketplace: yaxshi sozlangan muhit butun jamoada bir xil bo‘lsin.' },
    { id: 'r', l: 'Tekshiruv va CI', s: '12–13-boblar', c: 'blue', m: 'check', d: 'Testlar, review, `claude -p`, GitHub Actions, Agent SDK. Oxirgi qaror — odamniki: merge’ni **siz** bosasiz.' },
  ],
  end: { t: 'Pastdan yuqoriga quring', d: 'Avval 1–2-boblar: sikl, asboblar, ruxsatlar. Keyin aniq topshiriq va tekshiruv. Skill, MCP va plugin — og‘riq paydo bo‘lganda, oldindan emas.' },
}
