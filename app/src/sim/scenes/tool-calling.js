// Tool calling sikli
export default {
  title: 'Tool calling: model so‘raydi, siz bajarasiz',
  intro: 'Model bazangizga **o‘zi kira olmaydi**. U faqat yozib beradi: “`search_tasks` funksiyasini mana shu qiymatlar bilan chaqir”. Uni bajarish, ruxsatni tekshirish va natijani qaytarish — **sizning kodingiz** ishi. Bu model “bo‘ldi” deguncha takrorlanadi va **tool calling** deyiladi.',
  facts: [['Tool’ni kim bajaradi', 'sizning serveringiz'], ['Signal', '`stop_reason: "tool_use"`'], ['Bog‘lovchi', '`tool_use_id`']],
  watch: ['Model haqiqatan bazaga kirdimi?', 'Ruxsat qayerda tekshiriladi?', 'Funksiya xato bersa nima bo‘ladi?'],
  nodes: {
    u: { label: 'Foydalanuvchi', sub: 'chat', icon: 'user', x: 10, y: 48, mx: 15, my: 46, c: 'blue' },
    api: { label: 'Backend', sub: 'agent sikli', icon: 'server', x: 45, y: 48, mx: 50, my: 46, c: 'teal' },
    ai: { label: 'Claude', sub: 'qaror qiladi', icon: 'sparkle', x: 82, y: 18, mx: 82, my: 16, c: 'violet' },
    db: { label: 'Baza', sub: 'tasks', icon: 'database', x: 84, y: 80, mx: 82, my: 80, c: 'amber' },
  },
  kinds: { msg: ['Xabar', 'amber'], use: ['tool_use', 'violet'], res: ['tool_result', 'cyan'], ans: ['Yakuniy javob', 'green'], bad: ['Xato', 'coral'] },
  variants: [
    {
      id: 'one', label: 'Bitta tool',
      steps: [
        { t: 'Savol va tool ta’riflari', d: 'Savol bilan birga funksiyalar ro‘yxati ham yuboriladi: nomi, **qachon ishlatilishi** va qanday qiymat olishi. Model shu izohga qarab tanlaydi, shuning uchun u aniq yozilsin.', m: [{ f: 'u', t: 'api', k: 'msg', l: 'Kechikkan ishlarim?' }, { f: 'api', t: 'ai', k: 'msg', l: '+ tools', p: [['tools: [{ name: "search_tasks",', ''], ['  description: "Joriy foydalanuvchining vazifalarini qidiradi…",', 'Model shuni o‘qib qaror qiladi'], ['  input_schema: { status, dueBefore, limit } }]', 'JSON Schema'], ['messages: [{ role: "user", content: "Kechikkan ishlarim?" }]', '']] }] },
        { t: 'Model tool so‘radi', d: 'Model matn o‘rniga `tool_use` qaytardi: qaysi funksiya, qanday qiymatlar bilan. Bu faqat **iltimos**, hali hech narsa bajarilmadi.', m: [{ f: 'ai', t: 'api', k: 'use', l: 'search_tasks', i: '{"status":"open","dueBefore":"2026-12-24"}', p: [['{ "type": "tool_use",', ''], ['  "id": "toolu_01A…",', 'Natija shu ID bilan qaytariladi'], ['  "name": "search_tasks",', ''], ['  "input": { "status": "open", "dueBefore": "2026-12-24" } }', 'Argumentlarni model o‘ylab topdi — **tekshiring!**']] }] },
        { t: 'Siz bajarasiz', d: 'Kodingiz avval qiymatlarni tekshiradi, keyin so‘rovni **shu odamning huquqi** bilan bajaradi. Model `userId` yozib yuborsa ham ishonmang, kim ekanini kirish ma’lumotidan oling.', m: [{ f: 'api', t: 'db', k: 'msg', l: 'SELECT (u_7 uchun)' }, { f: 'db', t: 'api', k: 'res', l: '3 vazifa' }] },
        { t: 'Natija modelga qaytadi', d: 'Natija modelga `tool_result` bo‘lib qaytadi, xuddi o‘sha raqam (`id`) bilan. Endi u natijani o‘qib, oddiy tilda javob yozadi.', m: [{ f: 'api', t: 'ai', k: 'res', l: 'tool_result (3 ta)' }, { f: 'ai', t: 'api', k: 'ans', l: 'end_turn' }, { f: 'api', t: 'u', k: 'ans', l: '“3 ta kechikkan…”' }] },
      ],
      end: { t: 'Ikki so‘rov, bitta savol', d: 'Bitta savolga ikkita so‘rov ketdi. Har funksiya chaqiruvi — vaqt va pul, shuning uchun uchta mayda funksiya o‘rniga bitta foydalisini bering.' },
    },
    {
      id: 'par', label: 'Parallel',
      steps: [
        { t: 'Ikki narsa kerak', d: '“Ertaga bandmanmi va kechikkan ishlarim bormi?” Bu ikki narsa bir-biriga **bog‘liq emas**.', m: [{ f: 'u', t: 'api', k: 'msg', l: 'Ertaga bandmanmi?' }, { f: 'api', t: 'ai', k: 'msg', l: '+ tools' }] },
        { t: 'Ikki tool_use bitta javobda', d: 'Model ikkalasini birdan so‘radi. Kodingiz ularni bir vaqtda bajaradi (`Promise.all`).', m: [{ f: 'ai', t: 'api', k: 'use', l: 'get_calendar + search_tasks' }, { f: 'api', t: 'db', k: 'msg', l: 'ikkala SELECT' }, { f: 'db', t: 'api', k: 'res', l: 'ikkala natija' }] },
        { t: 'Ikkalasi bitta xabarda', d: '**Har** so‘ralgan funksiyaga natija bo‘lishi shart va hammasi **bitta** xabarda yuboriladi. Bittasi unutilsa, API `400` qaytaradi.', m: [{ f: 'api', t: 'ai', k: 'res', l: '2× tool_result' }, { f: 'ai', t: 'u', via: ['api'], k: 'ans', l: 'umumiy javob' }] },
      ],
      end: { t: 'Uch so‘rov o‘rniga ikkita', d: 'Kutish vaqti qisqardi. Biri ikkinchisiga bog‘liq bo‘lsa (avval raqamini top, keyin o‘qi), model o‘zi navbat bilan so‘raydi.' },
    },
    {
      id: 'err', label: 'Tool xatosi', bad: true,
      steps: [
        { t: 'Model xato argument berdi', d: 'Model sana o‘rniga “kecha” deb yozdi. Tekshiruv buni rad etdi.', m: [{ f: 'ai', t: 'api', k: 'use', l: 'dueBefore: "kecha"' }] },
        { t: 'Xatoni modelga ayting', d: 'Dasturni to‘xtatmang. Xatoni modelga **tushunarli** qilib ayting va `is_error: true` qo‘ying: “`dueBefore` — sana bo‘lishi kerak, masalan 2026-12-23”.', m: [{ f: 'api', t: 'ai', k: 'bad', l: 'is_error: true' }], ask: { q: 'Model xatoni ko‘rib nima qiladi?', o: ['Taslim bo‘ladi', 'To‘g‘ri formatda qayta chaqiradi'], a: 1, w: 'Yaxshi xato xabari — modelga yo‘l-yo‘riq. “Error 500” esa unga hech narsa bermaydi.' } },
        { t: 'Tuzatib qayta chaqirdi', d: 'Model sanani tuzatib, yana so‘radi. Lekin urinishlar soniga **chegara** qo‘ying: cheksiz aylansa, hisob ham cheksiz.', m: [{ f: 'ai', t: 'api', k: 'use', l: '"2026-12-23"' }, { f: 'api', t: 'db', k: 'msg', l: 'SELECT' }, { f: 'db', t: 'api', k: 'res', l: '3 vazifa' }, { f: 'api', t: 'ai', k: 'res', l: 'tool_result' }, { f: 'ai', t: 'u', via: ['api'], k: 'ans', l: 'javob' }] },
      ],
      end: { t: 'Xato — ma’lumot', d: 'Xato ham ma’lumot: model uni tuzatadi yoki odamdan aniqlashtiradi. Baza umuman ishlamayotgan bo‘lsa esa, odamga rostini ayting.' },
    },
  ],
}
