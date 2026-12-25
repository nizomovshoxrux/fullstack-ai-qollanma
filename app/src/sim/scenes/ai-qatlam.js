// Production’dagi AI servis qatlamlari
const layers = [
  { id: 'u', l: 'Vue UI', s: 'oqim, “To‘xtatish” tugmasi', c: 'blue', m: 'browser', d: '' },
  { id: 'g', l: 'Limit va byudjet', s: 'kim, nechta, qancha pul', c: 'amber', m: 'gauge', d: '' },
  { id: 'p', l: 'Prompt va kesh', s: 'versiyalangan, statik qism oldinda', c: 'teal', m: 'zap', d: '' },
  { id: 'r', l: 'Model tanlash', s: 'Haiku → Sonnet', c: 'violet', m: 'road', d: '' },
  { id: 'f', l: 'Chidamlilik', s: 'timeout, qayta urinish, zaxira', c: 'coral', m: 'shield', d: '' },
  { id: 'c', l: 'Claude API', s: 'messages.stream', c: 'violet', m: 'sparkle', d: '' },
]
export default {
  kind: 'stack', title: 'AI servis: bitta chaqiruv atrofidagi olti qavat', layers, intro: 'Claude’dan so‘rash — bir qator kod. Haqiqiy saytda esa so‘rov undan oldin va keyin bir nechta qavatdan o‘tadi: kim va qancha so‘rayapti, qaysi model javob beradi, xato bo‘lsa nima qilinadi.',
  watch: ['Pul chegarasi tugasa, so‘rov qaysi qavatda to‘xtaydi?', 'Claude band bo‘lsa, odam nimani ko‘radi?'],
  variants: [
    { id: 'ok', label: 'Oddiy so‘rov', steps: [
      { t: 'Kim va qancha', on: 'g', d: 'Avval odamning kunlik va tashkilotning oylik chegarasi tekshiriladi — **pul ketishidan oldin**.', go: [['top', 'u', 'blue', 'savol'], ['u', 'g', 'amber', 'savol']], s2: { g: '12 / 50 bugun' } },
      { t: 'Prompt yig‘ildi', on: 'p', d: 'Ko‘rsatma yig‘iladi. Uning versiyasi bor (`support@v7`): javob yomon chiqsa, qaysi versiya aybdorligi bilinadi. O‘zgarmas qismi keshdan arzon o‘qiladi.', go: [['g', 'p', 'teal', 'support@v7']] },
      { t: 'Qaysi model', on: 'r', d: 'Oddiy savolga arzon Haiku javob beradi, qiyinroq bo‘lsa Sonnet. Shuning o‘zi o‘rtacha narxni bir necha barobar tushiradi.', go: [['p', 'r', 'violet', 'Haiku']] },
      { t: 'Chaqiruv va oqim', on: ['f', 'c'], d: 'Javob yozilishi bilan ekranga chiqib boradi. Birinchi so‘zgacha bir-ikki soniya.', go: [['r', 'f', 'violet', 'timeout 30 s'], ['f', 'c', 'violet', 'stream'], ['c', 'u', 'green', 'Salom! …']], s2: { g: '1 840 token yozildi' } },
    ], end: { t: 'Har so‘rovdan iz qoladi', d: 'Har so‘rovda yozib qo‘yiladi: model, ko‘rsatma versiyasi, token, narx, vaqt. Shu bo‘lmasa, “kecha nega qimmat bo‘ldi?” degan savolga javob yo‘q.' } },
    { id: '529', label: 'Claude band (529)', bad: true, steps: [
      { t: 'overloaded_error', on: 'c', d: 'Claude vaqtincha band (`529`). Bu sizning xatoingiz emas, odatda bir necha soniyada o‘tadi.', go: [['top', 'u', 'blue', 'savol'], ['u', 'f', 'blue', 'savol'], ['f', 'c', 'violet', '1-urinish']], x: { c: 'bad' } },
      { t: 'Qayta urinish, keyin zaxira', on: 'f', d: 'Kutubxona o‘zi ikki marta qayta urindi. Baribir band — **zaxira model**ga o‘tiladi.', go: [['c', 'f', 'coral', '529'], ['f', 'c', 'violet', '2-urinish'], ['c', 'f', 'coral', '529'], ['f', 'r', 'green', 'zaxira model']], x: { f: 'ok' } },
      { t: 'U ham ishlamasa', on: 'u', d: 'U ham javob bermadi. Sayt buzilmaydi: “AI hozir javob bera olmayapti” va vazifani **qo‘lda** yozish formasi chiqadi. Asosiy ish AI’siz ham bajarilishi kerak.', go: [['r', 'u', 'amber', 'oddiy forma']], ask: { q: 'Javob **yarmida** uzildi, bir qismi ekranda turibdi. Qaytadan urinish kerakmi?', o: ['Ha, jimgina qaytadan boshlash', 'Yarim matnni ko‘rsatib qoldirib, “Davom ettirish” tugmasini berish', 'Matnni o‘chirib tashlash'], a: 1, w: 'Odam o‘qib bo‘lgan matn ko‘z oldida almashib qolmasin. Biror amal bajarilgan bo‘lsa, u ikki marta bajarilib ketishi ham mumkin.' } },
    ], end: { t: 'Kill switch', d: 'AI’ni bitta tugma bilan, yangi versiya chiqarmasdan o‘chira oling (**kill switch**). Kechasi soat uchda aynan shu kerak bo‘ladi.' } },
    { id: 'bud', label: 'Byudjet tugadi', steps: [
      { t: 'Ikkinchi qavatda to‘xtadi', on: 'g', d: 'Tashkilot oylik chegaraga yetdi. So‘rov ikkinchi qavatda to‘xtadi, Claude’ga **bormadi** — bir tiyin ham ketmadi.', go: [['top', 'u', 'blue', 'savol'], ['u', 'g', 'amber', 'savol'], ['g', 'u', 'coral', '429']], x: { g: 'bad', p: 'off', r: 'off', f: 'off', c: 'off' } },
      { t: 'Oldindan ogohlantirilgan', on: 'u', d: '80 foizda administratorga xat ketgan edi. Odamga esa aniq aytiladi: “Oylik AI limiti tugadi, 1-yanvarda yangilanadi”.' },
    ], end: { t: 'Ikki chegara', d: 'Ikki chegara: 80 foizda ogohlantirish, 100 foizda to‘xtatish. Va bitta odam hammaning ulushini sarflab qo‘ymasin.' } },
  ],
}
