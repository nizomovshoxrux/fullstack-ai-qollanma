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
  kind: 'stack', title: 'AI servis: bitta chaqiruv atrofidagi olti qavat', layers, intro: '`client.messages.create()` — bir qator. Production’da uning atrofida besh qavat bor: pul, sifat va ishonchlilik shularda.',
  watch: ['Byudjet tugasa, so‘rov qaysi qavatgacha boradi?', 'Claude band bo‘lsa, foydalanuvchi nimani ko‘radi?'],
  variants: [
    { id: 'ok', label: 'Oddiy so‘rov', steps: [
      { t: 'Kim va qancha', on: 'g', d: 'Foydalanuvchining kunlik limiti va tashkilotning oylik byudjeti. Tekshiruv **pul sarflanishidan oldin**.', go: [['top', 'u', 'blue', 'savol'], ['u', 'g', 'amber', 'savol']], s2: { g: '12 / 50 bugun' } },
      { t: 'Prompt yig‘ildi', on: 'p', d: 'Prompt’ning versiyasi bor (`support@v7`): javob yomon chiqsa, qaysi versiya aybdorligi ma’lum. Statik qismi keshdan.', go: [['g', 'p', 'teal', 'support@v7']] },
      { t: 'Qaysi model', on: 'r', d: 'Oddiy savol — Haiku. Ishonchi past yoki murakkab bo‘lsa — Sonnet. O‘rtacha narx bir necha barobar tushadi.', go: [['p', 'r', 'violet', 'Haiku']] },
      { t: 'Chaqiruv va oqim', on: ['f', 'c'], d: 'Javob yozilishi bilan yuqoriga oqadi. Birinchi so‘zgacha bir-ikki soniya.', go: [['r', 'f', 'violet', 'timeout 30 s'], ['f', 'c', 'violet', 'stream'], ['c', 'u', 'green', 'Salom! …']], s2: { g: '1 840 token yozildi' } },
    ], end: { t: 'Har so‘rovdan iz qoladi', d: 'Model, prompt versiyasi, tokenlar, narx, kechikish, `request_id`. Busiz “kecha nega qimmat bo‘ldi?” degan savolga javob yo‘q.' } },
    { id: '529', label: 'Claude band (529)', bad: true, steps: [
      { t: 'overloaded_error', on: 'c', d: 'Vaqtincha band. Bu sizning xatoingiz emas va odatda soniyalarda o‘tadi.', go: [['top', 'u', 'blue', 'savol'], ['u', 'f', 'blue', 'savol'], ['f', 'c', 'violet', '1-urinish']], x: { c: 'bad' } },
      { t: 'Qayta urinish, keyin zaxira', on: 'f', d: 'Ikki marta kutib qayta urinish (SDK o‘zi qiladi). Baribir band — **zaxira model**ga o‘tish.', go: [['c', 'f', 'coral', '529'], ['f', 'c', 'violet', '2-urinish'], ['c', 'f', 'coral', '529'], ['f', 'r', 'green', 'zaxira model']], x: { f: 'ok' } },
      { t: 'U ham ishlamasa', on: 'u', d: 'Ilova yiqilmaydi: “AI hozir javob bera olmayapti” va **qo‘lda** yaratish formasi. Vazifa yaratish AI’siz ham ishlashi kerak.', go: [['r', 'u', 'amber', 'oddiy forma']], ask: { q: 'Oqim **yarmida** uzildi: matnning bir qismi ekranda. Qayta urinish kerakmi?', o: ['Ha, jimgina qaytadan boshlash', 'Yarim matnni ko‘rsatib qoldirib, “Davom ettirish” tugmasini berish', 'Matnni o‘chirib tashlash'], a: 1, w: 'Foydalanuvchi o‘qib bo‘lgan matn ko‘z oldida almashib qolmasin. Asbob chaqirilgan bo‘lsa, takror yozuv xavfi ham bor.' } },
    ], end: { t: 'Kill switch', d: 'Bitta sozlama bilan AI’ni o‘chirish — deploy qilmasdan. Kechasi soat uchda aynan shu kerak bo‘ladi.' } },
    { id: 'bud', label: 'Byudjet tugadi', steps: [
      { t: 'Ikkinchi qavatda to‘xtadi', on: 'g', d: 'Tashkilot oylik limitiga yetdi. So‘rov pastga **tushmadi** — bir tiyin ham sarflanmadi.', go: [['top', 'u', 'blue', 'savol'], ['u', 'g', 'amber', 'savol'], ['g', 'u', 'coral', '429']], x: { g: 'bad', p: 'off', r: 'off', f: 'off', c: 'off' } },
      { t: 'Oldindan ogohlantirilgan', on: 'u', d: '80 % da administratorga xat ketgan. Foydalanuvchiga esa aniq matn: “Oylik AI limiti tugadi, 1-yanvarda yangilanadi”.' },
    ], end: { t: 'Ikki chegara', d: 'Yumshoq (80 % — ogohlantirish) va qattiq (100 % — to‘xtatish). Bitta foydalanuvchi hammaning byudjetini yeb qo‘ymasin.' } },
  ],
}
