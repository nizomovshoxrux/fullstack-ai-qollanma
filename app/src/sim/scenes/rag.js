// RAG: indekslash, savol, topilmadi
export default {
  title: 'RAG: model sizning hujjatlaringizdan javob beradi',
  intro: 'Model sizning ichki hujjatlaringizni bilmaydi. **RAG** — savolga mos joylarni hujjatlardan **topib**, modelga savol bilan birga berish. Ikki qismdan iborat: hujjatlar **oldindan** tayyorlab qo‘yiladi, **savol kelganda** esa keraklisi topiladi.',
  facts: [['Embedding', 'matn → 1024 ta son'], ['Baza', 'PostgreSQL + pgvector'], ['Promptga', '3–8 ta eng mos bo‘lak']],
  watch: ['Hujjatlar qachon tayyorlanadi?', 'Begona tashkilot hujjati qayerda to‘siladi?', 'Mos hujjat topilmasa, model nima deydi?'],
  nodes: {
    doc: { label: 'Hujjatlar', sub: 'yordam markazi', icon: 'file', x: 10, y: 22, mx: 15, my: 14, c: 'gray' },
    ix: { label: 'Indeksator', sub: 'bo‘laklash', icon: 'cog', x: 38, y: 22, mx: 50, my: 14, c: 'cyan' },
    em: { label: 'Embedding modeli', sub: 'Voyage', icon: 'cpu', x: 65, y: 16, mx: 82, my: 14, c: 'violet' },
    pg: { label: 'pgvector', sub: 'vektorlar', icon: 'database', x: 88, y: 46, mx: 82, my: 46, c: 'amber' },
    u: { label: 'Foydalanuvchi', sub: 'savol', icon: 'user', x: 10, y: 80, mx: 15, my: 80, c: 'blue' },
    s: { label: 'Backend', sub: '', icon: 'server', x: 42, y: 80, mx: 48, my: 80, c: 'teal' },
    ai: { label: 'Claude', sub: '', icon: 'sparkle', x: 74, y: 84, mx: 82, my: 82, c: 'violet' },
  },
  kinds: { doc: ['Bo‘lak', 'cyan'], vec: ['Vektor', 'violet'], q: ['Savol', 'amber'], ctx: ['Kontekst', 'teal'], ans: ['Javob', 'green'], bad: ['Topilmadi', 'coral'] },
  variants: [
    {
      id: 'index', label: '1. Indekslash',
      steps: [
        { t: 'Hujjat bo‘laklarga', d: 'Uzun hujjat **bo‘laklarga** bo‘linadi (300–800 token). Butunligicha olinsa, hamma mavzusi aralashib, hech bir savolga aniq mos kelmaydi. Har bo‘lakka hujjat va bo‘lim nomi qo‘shiladi.', m: [{ f: 'doc', t: 'ix', k: 'doc', l: 'Parolni tiklash.md', p: [['# Parolni tiklash', 'Sarlavha bo‘lakka qo‘shiladi — kontekst uchun'], ['1. “Parolni unutdingizmi?” ni bosing…', 'Bo‘lak №1'], ['## 2FA yoqilgan bo‘lsa', 'Yangi bo‘lak shu yerdan']] }] },
        { t: 'Bo‘lak → vektor', d: 'Maxsus model har bo‘lakni 1024 ta songa — **vektorga** aylantiradi. Ma’nosi yaqin matnlarning sonlari ham yaqin chiqadi.', m: [{ f: 'ix', t: 'em', k: 'doc', l: '“Parolni tiklash…”' }, { f: 'em', t: 'ix', k: 'vec', l: '[0.12, −0.04, …]' }] },
        { t: 'Bazaga saqlash', d: 'Vektor, matn, manzil va **tashkilot raqami** (`org_id`) bitta qatorga yoziladi. Hujjat o‘zgarsa, faqat o‘zgargan bo‘laklari qayta tayyorlanadi.', m: [{ f: 'ix', t: 'pg', k: 'vec', l: 'INSERT 214 bo‘lak', set: { pg: { 'bo‘laklar': '214' } } }] },
      ],
      end: { t: 'Bir marta, oldindan', d: 'Bu ish fonda, oldindan qilinadi. Savol kelganda faqat savolning o‘zi songa aylantiriladi — 50 ms.' },
    },
    {
      id: 'ask', label: '2. Savol-javob',
      steps: [
        { t: 'Savol → vektor', d: '“Hisobimga kira olmayapman”. Kerakli hujjatda bu so‘zlar **yo‘q**, shuning uchun oddiy so‘z qidiruvi topa olmasdi.', set: { pg: { 'bo‘laklar': '214' } }, m: [{ f: 'u', t: 's', k: 'q', l: 'kira olmayapman' }, { f: 's', t: 'em', k: 'q', l: 'savol' }, { f: 'em', t: 's', k: 'vec', l: 'vektor' }] },
        { t: 'Eng yaqin bo‘laklar', d: 'Bazadan ma’nosi eng yaqin 8 ta bo‘lak olinadi. **`WHERE org_id = …`** sababli begona tashkilot hujjati hech qachon chiqmaydi. Eng yaqini — “Parolni tiklash” (0.83).', m: [{ f: 's', t: 'pg', k: 'q', l: 'top-8, org=7' }, { f: 'pg', t: 's', k: 'ctx', l: '0.83 Parolni tiklash…', p: [['0.83  Parolni tiklash', 'So‘zlar boshqa, ma’no bir xil'], ['0.79  2FA yoqilgan bo‘lsa', ''], ['0.41  Rangni o‘zgartirish', 'Ancha uzoq — odatda kesib tashlanadi']] }] },
        { t: 'Prompt yig‘iladi', d: 'Topilgan bo‘laklar savol bilan birga modelga beriladi va qoida qo‘yiladi: “**faqat shu hujjatlarga qarab** javob ber, manbasini ko‘rsat, javob bo‘lmasa, ayt”.', m: [{ f: 's', t: 'ai', k: 'ctx', l: 'savol + 3 hujjat' }] },
        { t: 'Javob — manba bilan', d: 'Odam javobni va hujjatga havolani oladi: xohlasa, ochib tekshiradi.', m: [{ f: 'ai', t: 's', k: 'ans', l: 'javob [1]' }, { f: 's', t: 'u', k: 'ans', l: 'Parolni tiklash →' }], ask: { q: 'Javob noto‘g‘ri chiqdi. Birinchi nimani tekshirasiz?', o: ['Promptni qayta yozaman', 'Kerakli bo‘lak topilgan 8 ta ichida bormi'], a: 1, w: 'RAG’dagi xatolarning ko‘pi **qidiruvda**. Kerakli bo‘lak topilmagan bo‘lsa, eng yaxshi model ham to‘g‘ri javob bera olmaydi.' } },
      ],
      end: { t: 'Model — o‘quvchi, bilim — bazada', d: 'Bilim modelda emas, bazada. Hujjat o‘zgarsa, modelni qayta o‘qitish shart emas, bo‘lakni yangilash yetadi.' },
    },
    {
      id: 'none', label: 'Javob yo‘q', bad: true,
      steps: [
        { t: 'Hujjatda yo‘q savol', d: '“Mars ofisining manzili qayerda?” Bunday hujjat yo‘q.', m: [{ f: 'u', t: 's', k: 'q', l: 'Mars ofisi?' }, { f: 's', t: 'pg', k: 'q', l: 'top-8' }, { f: 'pg', t: 's', k: 'bad', l: 'eng yaxshi: 0.31', set: { pg: { ball: '0.31 < 0.55' } } }] },
        { t: 'Modelga bormaydi', d: 'Eng yaqin topilgani ham yetarlicha yaqin emas. Modeldan so‘rasak, u **to‘qib chiqarishi** mumkin. Shuning uchun undan so‘ramaymiz, darhol “topilmadi” deymiz — tez va tekin.', mark: { s: 'ok' }, m: [{ f: 's', t: 'u', k: 'ans', l: 'Topilmadi. Yozing: support@…' }] },
      ],
      end: { t: '“Bilmayman” — yaxshi javob', d: '“Bilmayman” — yaxshi javob. Bunday savollar ro‘yxati esa hujjatlaringizda nima yetishmasligini ko‘rsatadi.' },
    },
  ],
}
