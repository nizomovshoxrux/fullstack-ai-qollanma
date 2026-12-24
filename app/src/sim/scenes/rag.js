// RAG: indekslash, savol, topilmadi
export default {
  title: 'RAG: model sizning hujjatlaringizdan javob beradi',
  intro: 'Model sizning ichki hujjatlaringizni bilmaydi. RAG ikki bosqich: **oldindan** hujjatlar bo‘laklarga bo‘linib, vektorga aylantiriladi; **savol kelganda** eng mos bo‘laklar topilib, promptga qo‘yiladi. Model esa faqat o‘shalarga tayanadi.',
  facts: [['Embedding', 'matn → 1024 ta son'], ['Baza', 'PostgreSQL + pgvector'], ['Promptga', '3–8 ta eng mos bo‘lak']],
  watch: ['Hujjatlar qachon vektorga aylanadi?', 'Tenant filtri qayerda?', 'Mos hujjat topilmasa model nima deydi?'],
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
        { t: 'Hujjat bo‘laklarga', d: 'Uzun hujjatni butunlay vektorga aylantirib bo‘lmaydi — ma’no “o‘rtacha”lashadi. Sarlavhalar bo‘yicha 300–800 tokenlik bo‘laklar, har biriga hujjat nomi va bo‘lim qo‘shiladi.', m: [{ f: 'doc', t: 'ix', k: 'doc', l: 'Parolni tiklash.md', p: [['# Parolni tiklash', 'Sarlavha bo‘lakka qo‘shiladi — kontekst uchun'], ['1. “Parolni unutdingizmi?” ni bosing…', 'Bo‘lak №1'], ['## 2FA yoqilgan bo‘lsa', 'Yangi bo‘lak shu yerdan']] }] },
        { t: 'Bo‘lak → vektor', d: 'Embedding modeli har bo‘lakni 1024 ta songa aylantiradi. Ma’nosi yaqin matnlar — bir-biriga yaqin vektorlar.', m: [{ f: 'ix', t: 'em', k: 'doc', l: '“Parolni tiklash…”' }, { f: 'em', t: 'ix', k: 'vec', l: '[0.12, −0.04, …]' }] },
        { t: 'Bazaga saqlash', d: 'Vektor, matn, manba va **`org_id`** — bitta qatorda. Hujjat o‘zgarsa, faqat o‘zgargan bo‘laklar qayta indekslanadi (hash bo‘yicha).', m: [{ f: 'ix', t: 'pg', k: 'vec', l: 'INSERT 214 bo‘lak', set: { pg: { 'bo‘laklar': '214' } } }] },
      ],
      end: { t: 'Bir marta, oldindan', d: 'Bu qism fonda (navbatda) ishlaydi. Savol kelganda faqat savolning o‘zi vektorga aylanadi — 50 ms.' },
    },
    {
      id: 'ask', label: '2. Savol-javob',
      steps: [
        { t: 'Savol → vektor', d: '“Hisobimga kira olmayapman” — hujjatda bu so‘zlar **yo‘q**. Shu sababli kalit so‘z qidiruvi yordam bermaydi.', set: { pg: { 'bo‘laklar': '214' } }, m: [{ f: 'u', t: 's', k: 'q', l: 'kira olmayapman' }, { f: 's', t: 'em', k: 'q', l: 'savol' }, { f: 'em', t: 's', k: 'vec', l: 'vektor' }] },
        { t: 'Eng yaqin bo‘laklar', d: '`ORDER BY embedding <=> $1 LIMIT 8` va **`WHERE org_id = …`** — boshqa tashkilot hujjati hech qachon chiqmaydi. “Parolni tiklash” bo‘lagi eng yaqin (0.83).', m: [{ f: 's', t: 'pg', k: 'q', l: 'top-8, org=7' }, { f: 'pg', t: 's', k: 'ctx', l: '0.83 Parolni tiklash…', p: [['0.83  Parolni tiklash', 'So‘zlar boshqa, ma’no bir xil'], ['0.79  2FA yoqilgan bo‘lsa', ''], ['0.41  Rangni o‘zgartirish', 'Ancha uzoq — odatda kesib tashlanadi']] }] },
        { t: 'Prompt yig‘iladi', d: 'Bo‘laklar manbalari bilan promptga qo‘yiladi va qoida: “**faqat shu hujjatlar asosida** javob ber, manbani ko‘rsat, javob bo‘lmasa ayt”.', m: [{ f: 's', t: 'ai', k: 'ctx', l: 'savol + 3 hujjat' }] },
        { t: 'Javob — manba bilan', d: 'Foydalanuvchi javobni va havolani oladi. Havola ishonchni oshiradi va xatoni topishni osonlashtiradi.', m: [{ f: 'ai', t: 's', k: 'ans', l: 'javob [1]' }, { f: 's', t: 'u', k: 'ans', l: 'Parolni tiklash →' }], ask: { q: 'Javob noto‘g‘ri chiqdi. Birinchi nimani tekshirasiz?', o: ['Promptni qayta yozaman', 'Kerakli bo‘lak topilgan 8 ta ichida bormi'], a: 1, w: 'RAG xatolarining ko‘pi **qidiruvda**: kerakli bo‘lak topilmasa, eng yaxshi model ham yordam bera olmaydi.' } },
      ],
      end: { t: 'Model — o‘quvchi, bilim — bazada', d: 'Hujjat o‘zgarsa, modelni qayta o‘qitish shart emas — bo‘lakni yangilash yetadi. Sifatni esa savollar to‘plami bilan o‘lchang (10-bob).' },
    },
    {
      id: 'none', label: 'Javob yo‘q', bad: true,
      steps: [
        { t: 'Hujjatda yo‘q savol', d: '“Mars ofisining manzili qayerda?” — bunday hujjat yo‘q.', m: [{ f: 'u', t: 's', k: 'q', l: 'Mars ofisi?' }, { f: 's', t: 'pg', k: 'q', l: 'top-8' }, { f: 'pg', t: 's', k: 'bad', l: 'eng yaxshi: 0.31', set: { pg: { ball: '0.31 < 0.55' } } }] },
        { t: 'Modelga bormaydi', d: 'Eng yaxshi bo‘lak ham chegaradan past. Modelni chaqirsak, u **o‘ylab topishi** mumkin. Shuning uchun halol javob — modelsiz, darhol va tekin.', mark: { s: 'ok' }, m: [{ f: 's', t: 'u', k: 'ans', l: 'Topilmadi. Yozing: support@…' }] },
      ],
      end: { t: '“Bilmayman” — yaxshi javob', d: 'Gallyutsinatsiyaning eng arzon himoyasi — chegara. Va bunday savollar ro‘yxati — hujjatlarda nima yetishmasligini ko‘rsatadi.' },
    },
  ],
}
