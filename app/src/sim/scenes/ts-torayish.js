// TypeScript: tipning satrma-satr torayishi va runtime’dagi haqiqat
import { push, set, log, del } from '../trace.js'
export default {
  kind: 'trace', title: 'TypeScript: tip satrma-satr torayadi',
  panels: [
    { id: 'ts', label: 'TypeScript nima deb biladi', hint: 'yozayotganda', c: 'blue' },
    { id: 'rt', label: 'Brauzerda aslida nima bor', hint: 'ishlayotganda', c: 'teal' },
  ],
  variants: [
    {
      id: 'narrow', label: 'if bilan torayish', file: 'label.ts',
      intro: 'O‘zgaruvchi bitta, tipi esa har qatorda boshqacha. Kompilyator shartlarni o‘qib, imkonsiz variantlarni **chiqarib tashlaydi**.',
      code: `function label(due: string | Date | null) {
  if (due === null) return 'Muddat yo‘q'
  if (typeof due === 'string') return due.trim()
  return due.toLocaleDateString('uz-UZ')
}

label(new Date('2026-12-24'))`,
      steps: [
        { line: 7, t: 'Chaqiruv', d: 'Chap tomonda — kompilyator bilgan narsa, o‘ngda — haqiqiy qiymat. Funksiya ichida TypeScript qaysi qiymat kelganini **bilmaydi**, faqat uchta imkoniyatni biladi.', ops: [push('ts', 'd', 'due: string | Date | null'), push('rt', 'v', 'due = Date(2026-12-24)')] },
        { line: 2, t: 'null chiqib ketdi', d: 'Agar `null` bo‘lsa, funksiya shu yerda qaytadi. Demak, keyingi qatorga yetib kelgan qiymat `null` bo‘lishi **mumkin emas**.', ops: [set('d', 'due: string | Date')], ask: { q: '`return` ni olib tashlasak-chi?', o: ['Baribir torayadi', 'Keyingi qatorda yana `null` bo‘lishi mumkin'], a: 1, w: 'Torayish `if` so‘zidan emas, **oqimdan** keladi: `null` holati shu yerda tugashi kerak.' } },
        { line: 3, t: 'Satr ham chiqdi', d: '`typeof` — JavaScript’ning oddiy tekshiruvi. TypeScript uni ham tushunadi: `if` ichida `due` — `string`, undan keyin — faqat `Date`.', ops: [set('d', 'due: Date', 'teal')] },
        { line: 4, t: 'Endi Date metodi xavfsiz', d: '`toLocaleDateString` faqat `Date` da bor. Birinchi qatorda yozsangiz — xato, bu yerda — ruxsat.', ops: [log('24/12/2026', 'ok')] },
      ],
      end: { t: 'Tekshiruv — tipga aylanadi', d: '`as Date` yozib “aldash” o‘rniga bitta `if` yozing: u ham kompilyatorni, ham runtime’ni ishontiradi.' },
    },
    {
      id: 'union', label: 'Holatlar (union)', file: 'render.ts',
      intro: 'Har variantda bitta umumiy maydon — `state`. Uni tekshirsangiz, qolgan maydonlar o‘zi ochiladi.',
      code: `type Remote =
  | { state: 'loading' }
  | { state: 'error'; error: string }
  | { state: 'success'; data: Task[] }

function view(r: Remote) {
  switch (r.state) {
    case 'loading': return 'Yuklanmoqda…'
    case 'error':   return r.error
    case 'success': return r.data.length + ' ta'
    default: { const _hammasi: never = r }
  }
}`,
      steps: [
        { line: 6, t: 'Uch variantdan biri', d: 'Hozircha `r.data` ga murojaat qilsangiz — xato: u hamma variantda ham bor emas.', ops: [push('ts', 'r', 'r: loading | error | success'), push('ts', 'f', 'r.data → ✗ xato', 'coral'), push('rt', 'v', 'r = { state: "success", data: [3] }')] },
        { line: 8, t: 'case loading', d: 'Bu tarmoqda `r` — faqat `{ state: \'loading\' }`. Boshqa maydon yo‘q.', ops: [set('r', 'r: { state: "loading" }')] },
        { line: 10, t: 'case success', d: '`state` tekshirildi — `data` “ochildi”. Muharrir ham uni avtoto‘ldirishda taklif qiladi.', ops: [set('r', 'r: { state: "success"; data: Task[] }', 'teal'), set('f', 'r.data → Task[] ✓', 'teal'), log('3 ta', 'ok')] },
        { line: 11, t: 'default: never', d: 'Hamma holat ko‘rib chiqilgan bo‘lsa, bu yerga hech narsa yetib kelmaydi — tip `never`.', ops: [set('r', 'r: never')], ask: { q: 'Ertaga `{ state: \'empty\' }` qo‘shildi. Nima bo‘ladi?', o: ['Hech narsa, sahifa bo‘sh chiqadi', '`default` qatori qizaradi: “empty” hisobga olinmagan'], a: 1, w: 'Bitta qator — va unutilgan holat foydalanuvchiga emas, **sizga** ko‘rinadi.' } },
      ],
      end: { t: 'Imkonsiz holat — yozib bo‘lmaydigan holat', d: '`loading: true` va `error` bir vaqtda bo‘la olmaydi. Uchta alohida `boolean` bu xatoga yo‘l qo‘yardi, union — yo‘q.' },
    },
    {
      id: 'as', label: 'as — yolg‘on va’da', bad: true, file: 'api.ts',
      intro: '`as` hech narsani tekshirmaydi: kompilyatorga “menga ishon” deysiz. API esa va’da bermagan.',
      code: `const res = await fetch('/api/tasks')
const tasks = (await res.json()) as Task[]

const first = tasks[0]
console.log(tasks.map(t => t.title))`,
      steps: [
        { line: 1, t: 'So‘rov', d: 'Sessiya tugagan, server xato qaytardi. `fetch` `401` da ham xato **tashlamaydi**.', ops: [push('rt', 'res', 'res.status = 401'), push('ts', 'r', 'res: Response')] },
        { line: 2, t: '“Menga ishon”', d: '`res.json()` ning tipi — `any`. `as Task[]` uni massiv deb e’lon qildi. Aslida esa obyekt keldi.', ops: [push('ts', 't', 'tasks: Task[]', 'blue'), push('rt', 'tv', 'tasks = { title: "Login kerak", status: 401 }', 'coral')] },
        { line: 4, t: 'Hali sezilmadi', d: 'Obyektda `[0]` yo‘q — `undefined`. Xato chiqmadi, muammo yashirindi.', ops: [push('ts', 'fi', 'first: Task'), push('rt', 'fv', 'first = undefined', 'coral')] },
        { line: 5, t: 'Boshqa joyda portladi', d: 'Xabar “map funksiya emas” deydi. Haqiqiy sabab — uch qator yuqorida.', ops: [log('TypeError: tasks.map is not a function', 'err')], ask: { q: 'Qayerda tekshirish kerak edi?', o: ['`map` dan oldin', 'Ma’lumot ilovaga **kirgan** joyda'], a: 1, w: '`z.array(Task).parse(await res.json())` va `res.ok` — chegarada bir marta tekshiriladi, ichkarida esa tipga ishonsa bo‘ladi.' } },
      ],
      end: { t: 'Tiplar runtime’da yo‘q', d: 'Kompilyatsiyadan keyin tiplar o‘chadi. Tashqaridan kelgan narsa (API, `localStorage`, URL) uchun Zod kabi **haqiqiy** tekshiruv kerak.' },
    },
    {
      id: 'zero', label: '0 tuzog‘i', bad: true, file: 'price.ts',
      intro: 'Truthiness ham torayitiradi — lekin `0` va `\'\'` ni ham “yo‘q” deb hisoblaydi.',
      code: `function price(sum?: number) {
  if (!sum) return 'Narx yo‘q'
  return sum + ' so‘m'
}

price(12000)
price(0)`,
      steps: [
        { line: 6, t: 'Oddiy holat', d: '`!sum` dan keyin `undefined` chiqib ketdi, tip `number` ga toraydi.', ops: [push('ts', 's', 'sum: number | undefined'), push('rt', 'v', 'sum = 12000'), set('s', 'sum: number', 'teal'), log('12000 so‘m', 'ok')] },
        { line: 7, t: 'Bepul mahsulot', d: 'Narx — 0 so‘m. Kompilyator xato ko‘rmaydi, tiplar joyida.', ops: [set('v', 'sum = 0', 'coral'), set('s', 'sum: number | undefined', 'blue')], ask: { q: 'Nima chiqadi?', o: ['0 so‘m', 'Narx yo‘q'], a: 1, w: '`!0` — `true`. Tip to‘g‘ri, **mantiq** noto‘g‘ri: TypeScript bunday xatoni ko‘rmaydi.' } },
        { line: 2, t: 'Aniq tekshiruv', d: '`if (sum === undefined)` yoki `sum == null` — faqat “yo‘q” ni ushlaydi, nolni emas.', ops: [log('Narx yo‘q', 'err'), del('v')] },
      ],
      end: { t: 'Son va satrda aniq solishtiring', d: 'Truthiness obyektlar uchun qulay. Son, satr va `boolean` uchun — `=== undefined` yoki `== null`.' },
    },
  ],
}
