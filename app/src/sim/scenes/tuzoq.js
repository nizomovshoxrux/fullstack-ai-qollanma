// Honeytoken: hech kim tegmasligi kerak bo‘lgan soxta kalit
const nodes = {
  a: { label: 'Kimdir', sub: 'serverga kirib oldi', icon: 'hood', x: 7, y: 50, mx: 24, my: 9, c: 'coral' },
  f: { label: 'Fayllar', sub: '.env, .env.backup', icon: 'folder', x: 36, y: 18, mx: 74, my: 28, c: 'amber' },
  t: { label: 'Soxta kalit xizmati', sub: 'faqat signal beradi', icon: 'key', x: 64, y: 54, mx: 26, my: 52, c: 'violet' },
  n: { label: 'Navbatchi', sub: 'telefoniga xabar', icon: 'phone', x: 93, y: 24, mx: 74, my: 72, c: 'blue' },
  j: { label: 'Avto-javob', sub: 'serverni ajratadi', icon: 'cog', x: 90, y: 90, mx: 26, my: 90, c: 'green' },
}
const kinds = { x: ['Hujumchi', 'coral'], s: ['Signal', 'amber'], ok: ['Javob', 'green'] }
export default {
  title: 'Tuzoq: hech kim tegmasligi kerak bo‘lgan kalit', nodes, kinds,
  intro: 'Uyda “pul shu yerda” deb yozilgan bo‘sh quti qo‘yib, tagiga qo‘ng‘iroq ulab qo‘ydingiz. O‘zingiz uni hech qachon ochmaysiz. Demak u jiringlasa, **albatta begona**. Dasturda bu **honeytoken** deyiladi: soxta kalit, soxta foydalanuvchi yoki soxta fayl.',
  watch: ['Nega bu signalda yolg‘on ogohlantirish deyarli bo‘lmaydi?', 'AI agent tuzoqni taniy oladimi?'],
  steps: [
    { t: 'Tuzoq qo‘yiladi', d: 'Haqiqiy `.env` yonida `.env.backup` turibdi. Ichida chiroyli nomli bulut kaliti bor. U **hech narsani ochmaydi**, faqat ishlatilganda signal beradi.', hl: ['f', 't'] },
    { t: 'Topdi', d: 'Serverga kirgan hujumchi (yoki AI agent) birinchi bo‘lib kalit qidiradi. `backup` degan nom ayniqsa tortadi. Agent topgan har kalitni darhol sinab ko‘radi: uning ishlash tartibi shunaqa.', m: [{ f: 'a', t: 'f', k: 'x', l: 'Kalit bormi?' }, { f: 'f', t: 'a', k: 'x', l: '.env.backup', i: 'AKIA…TUZOQ' }] },
    { t: 'Sinab ko‘rdi', d: 'Kalit ishlatildi. Javob “ruxsat yo‘q” — hujumchi uchun oddiy holat. Siz uchun esa: kim, qayerdan, qaysi serverdan — **hammasi ma’lum**.', mark: { t: 'bad' }, m: [{ f: 'a', t: 't', k: 'x', l: 'Shu kalit bilan kir' }, { f: 't', t: 'a', k: 'x', l: 'Ruxsat yo‘q' }] },
    { t: 'Signal va javob', d: 'Bu signalga **100 % ishonish** mumkin, shuning uchun unga avtomatik javob ulanadi: server tarmoqdan ajratiladi, haqiqiy kalitlar almashtiriladi, navbatchi uyg‘onadi.', mark: { j: 'ok' }, m: [{ f: 't', t: 'n', k: 's', l: 'API-2 serverida begona' }, { f: 't', t: 'j', k: 's', l: 'Ajrat' }, { f: 'j', t: 'f', k: 'ok', l: 'Server yopildi' }], ask: { q: 'Tuzoqni qayerga qo‘ymaslik kerak?', o: ['Zaxira papkasiga', 'O‘zingizning dasturlaringiz yoki yangi xodim tasodifan ishlatib yuboradigan joyga', 'Serverdagi sozlamalar yoniga'], a: 1, w: 'Tuzoqning kuchi — yolg‘on signal yo‘qligi. O‘zingiz tegib tursangiz, bir haftada hech kim qaramay qo‘yadi. Jamoaga umumiy ayting: “tuzoqlar bor”, joyini esa ikki kishi bilsin.' } },
  ],
  end: { t: 'Eng arzon kuzatuv', d: 'Bitta fayl, bitta jadval qatori yoki `admin2` degan hisob. O‘rnatish — bir soat. AI agentlarga qarshi ayniqsa yaxshi: ular topgan narsasini tekshirmasdan qo‘ymaydi.' },
}
