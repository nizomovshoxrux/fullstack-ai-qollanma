// Tool calling sikli
export default {
  title: 'Tool calling: model so‘raydi, siz bajarasiz',
  intro: 'Model bazangizga **kira olmaydi**. U faqat matn yozadi: “`search_tasks` funksiyasini shu argumentlar bilan chaqir”. Bajarish, ruxsat tekshirish va natijani qaytarish — **sizning kodingizda**. Sikl model “tugadim” deguncha davom etadi.',
  facts: [['Tool’ni kim bajaradi', 'sizning serveringiz'], ['Signal', '`stop_reason: "tool_use"`'], ['Bog‘lovchi', '`tool_use_id`']],
  watch: ['Model haqiqatan ham bazaga kirdimi?', 'Ruxsat qayerda tekshiriladi?', 'Tool xato bersa nima bo‘ladi?'],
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
        { t: 'Savol va tool ta’riflari', d: 'So‘rovga tool’lar ro‘yxati qo‘shiladi: nomi, **qachon ishlatish** tavsifi va kirish sxemasi. Tavsif qanchalik aniq bo‘lsa, model shunchalik to‘g‘ri tanlaydi.', m: [{ f: 'u', t: 'api', k: 'msg', l: 'Kechikkan ishlarim?' }, { f: 'api', t: 'ai', k: 'msg', l: '+ tools', p: [['tools: [{ name: "search_tasks",', ''], ['  description: "Joriy foydalanuvchining vazifalarini qidiradi…",', 'Model shuni o‘qib qaror qiladi'], ['  input_schema: { status, dueBefore, limit } }]', 'JSON Schema'], ['messages: [{ role: "user", content: "Kechikkan ishlarim?" }]', '']] }] },
        { t: 'Model tool so‘radi', d: 'Javob matn emas: `tool_use` bloki va `stop_reason: "tool_use"`. Bu — **iltimos**, bajarish emas.', m: [{ f: 'ai', t: 'api', k: 'use', l: 'search_tasks', i: '{"status":"open","dueBefore":"2026-12-24"}', p: [['{ "type": "tool_use",', ''], ['  "id": "toolu_01A…",', 'Natija shu ID bilan qaytariladi'], ['  "name": "search_tasks",', ''], ['  "input": { "status": "open", "dueBefore": "2026-12-24" } }', 'Argumentlarni model o‘ylab topdi — **tekshiring!**']] }] },
        { t: 'Siz bajarasiz', d: 'Avval argumentlar sxema bo‘yicha tekshiriladi, keyin **joriy foydalanuvchi** huquqi bilan so‘rov yuboriladi. Model `userId` yozsa ham — unga ishonmang, sessiyadan oling.', m: [{ f: 'api', t: 'db', k: 'msg', l: 'SELECT (u_7 uchun)' }, { f: 'db', t: 'api', k: 'res', l: '3 vazifa' }] },
        { t: 'Natija modelga qaytadi', d: '`tool_result` bloki — **`user` roli** bilan, o‘sha `id` bilan. Endi model natijani o‘qib, oddiy tilda javob yozadi.', m: [{ f: 'api', t: 'ai', k: 'res', l: 'tool_result (3 ta)' }, { f: 'ai', t: 'api', k: 'ans', l: 'end_turn' }, { f: 'api', t: 'u', k: 'ans', l: '“3 ta kechikkan…”' }] },
      ],
      end: { t: 'Ikki so‘rov, bitta savol', d: 'Har tool chaqiruvi — yana bir API so‘rovi: vaqt va narx. Shuning uchun tool’lar **natijaga yo‘naltirilgan** bo‘lsin (`get_user`+`get_tasks`+`filter` emas, bitta `search_tasks`).' },
    },
    {
      id: 'par', label: 'Parallel',
      steps: [
        { t: 'Ikki narsa kerak', d: '“Ertaga bandmanmi va kechikkan ishlarim bormi?” — ikkita **mustaqil** ma’lumot.', m: [{ f: 'u', t: 'api', k: 'msg', l: 'Ertaga bandmanmi?' }, { f: 'api', t: 'ai', k: 'msg', l: '+ tools' }] },
        { t: 'Ikki tool_use bitta javobda', d: 'Model ikkalasini birdan so‘radi. Siz ularni `Promise.all` bilan parallel bajarasiz.', m: [{ f: 'ai', t: 'api', k: 'use', l: 'get_calendar + search_tasks' }, { f: 'api', t: 'db', k: 'msg', l: 'ikkala SELECT' }, { f: 'db', t: 'api', k: 'res', l: 'ikkala natija' }] },
        { t: 'Ikkalasi bitta xabarda', d: '**Har** `tool_use` uchun `tool_result` bo‘lishi shart va hammasi **bitta** `user` xabarida. Bittasi unutilsa — API `400` qaytaradi.', m: [{ f: 'api', t: 'ai', k: 'res', l: '2× tool_result' }, { f: 'ai', t: 'u', via: ['api'], k: 'ans', l: 'umumiy javob' }] },
      ],
      end: { t: 'Uch so‘rov o‘rniga ikkita', d: 'Parallel tool’lar kutish vaqtini qisqartiradi. Bir-biriga bog‘liq bo‘lsa (avval ID top, keyin o‘qi) — model o‘zi ketma-ket so‘raydi.' },
    },
    {
      id: 'err', label: 'Tool xatosi', bad: true,
      steps: [
        { t: 'Model xato argument berdi', d: '`dueBefore: "kecha"` — sana emas. Sxema tekshiruvi rad etdi.', m: [{ f: 'ai', t: 'api', k: 'use', l: 'dueBefore: "kecha"' }] },
        { t: 'Xatoni modelga ayting', d: 'So‘rovni yiqitmang! `is_error: true` va **tushunarli** xabar qaytaring: “`dueBefore` — ISO sana, masalan 2026-12-23”.', m: [{ f: 'api', t: 'ai', k: 'bad', l: 'is_error: true' }], ask: { q: 'Model xatoni ko‘rib nima qiladi?', o: ['Taslim bo‘ladi', 'To‘g‘ri formatda qayta chaqiradi'], a: 1, w: 'Yaxshi xato xabari — model uchun yo‘riqnoma. “Error 500” esa unga yordam bermaydi.' } },
        { t: 'Tuzatib qayta chaqirdi', d: 'Model sanani to‘g‘rilab yana so‘radi. Lekin sikl uchun **chegara** kerak: cheksiz urinishlar — cheksiz hisob.', m: [{ f: 'ai', t: 'api', k: 'use', l: '"2026-12-23"' }, { f: 'api', t: 'db', k: 'msg', l: 'SELECT' }, { f: 'db', t: 'api', k: 'res', l: '3 vazifa' }, { f: 'api', t: 'ai', k: 'res', l: 'tool_result' }, { f: 'ai', t: 'u', via: ['api'], k: 'ans', l: 'javob' }] },
      ],
      end: { t: 'Xato — ma’lumot', d: 'Tool xatosi modelni to‘xtatmasin: u tuzatadi yoki foydalanuvchidan so‘raydi. Tizim xatosi (baza o‘lik) esa — foydalanuvchiga halol xabar.' },
    },
  ],
}
