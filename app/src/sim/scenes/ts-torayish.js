// TypeScript: tipning satrma-satr torayishi va runtime’dagi haqiqat
import { push, set, log, del } from '../trace.js'
export default {
  kind: 'trace', title: 'TypeScript tipni qanday aniqlashtiradi',
  panels: [
    { id: 'ts', label: 'TypeScript nima deb biladi', hint: 'yozayotganda', c: 'blue' },
    { id: 'rt', label: 'Brauzerda aslida nima bor', hint: 'ishlayotganda', c: 'teal' },
  ],
  variants: [
    {
      id: 'narrow', label: 'if bilan torayish', file: 'label.ts',
      intro: '`due` uch xil bo‘lishi mumkin: matn, sana yoki `null`. TypeScript shartlarni o‘qib, bo‘lishi mumkin bo‘lmagan variantlarni birma-bir **chiqarib tashlaydi**. Bu **narrowing** (toraytirish) deyiladi.',
      code: `function label(due: string | Date | null) {
  if (due === null) return 'Muddat yo‘q'
  if (typeof due === 'string') return due.trim()
  return due.toLocaleDateString('uz-UZ')
}

label(new Date('2026-12-24'))`,
      steps: [
        { line: 7, t: 'Chaqiruv', d: 'Chapda — TypeScript bilgan narsa, o‘ngda — haqiqiy qiymat. TypeScript qaysi biri kelganini **bilmaydi**, faqat uchta imkoniyat borligini biladi.', ops: [push('ts', 'd', 'due: string | Date | null'), push('rt', 'v', 'due = Date(2026-12-24)')] },
        { line: 2, t: 'null chiqib ketdi', d: '`due` `null` bo‘lsa, funksiya shu qatorda tugaydi. Demak, keyingi qatorga yetib kelgan qiymat `null` bo‘lishi mumkin emas. Ikki variant qoldi.', ops: [set('d', 'due: string | Date')], ask: { q: 'Shu qatordan `return` ni olib tashlasak, nima bo‘ladi?', o: ['Baribir torayadi', 'Keyingi qatorda yana `null` bo‘lishi mumkin'], a: 1, w: 'TypeScript `if` so‘ziga emas, dastur qaysi yo‘ldan ketishiga qaraydi. `return` bo‘lmasa, `null` ham keyingi qatorga o‘tib ketadi.' } },
        { line: 3, t: 'Satr ham chiqdi', d: '`typeof due === \'string\'` — oddiy JavaScript tekshiruvi, TypeScript uni ham tushunadi. Shart ichida `due` — matn, undan keyin esa faqat sana qoldi.', ops: [set('d', 'due: Date', 'teal')] },
        { line: 4, t: 'Endi Date metodi xavfsiz', d: '`toLocaleDateString` faqat sanada bor. Bu yerda `due` aniq sana, shuning uchun ruxsat. Birinchi qatorda yozilsa, xato chiqardi.', ops: [log('24/12/2026', 'ok')] },
      ],
      end: { t: 'Bitta `if` ikki ishni bajaradi', d: '`as Date` deb aldash o‘rniga `if` yozing. U TypeScript’ga ham, ishlayotgan dasturga ham haqiqatan qaysi tur ekanini aniqlab beradi.' },
    },
    {
      id: 'union', label: 'Holatlar (union)', file: 'render.ts',
      intro: 'Ma’lumot yuklanishining uch holati bor: yuklanyapti, xato, tayyor. Har birida `state` maydoni bor, faqat qiymati boshqa. Shu maydonni tekshirsangiz, TypeScript qolgan maydonlarni ham biladi.',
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
        { line: 6, t: 'Uch variantdan biri', d: 'Hozircha qaysi holat ekani noma’lum. `r.data` deb yozsangiz, xato chiqadi: bu maydon faqat bitta holatda bor.', ops: [push('ts', 'r', 'r: loading | error | success'), push('ts', 'f', 'r.data → ✗ xato', 'coral'), push('rt', 'v', 'r = { state: "success", data: [3] }')] },
        { line: 8, t: 'case loading', d: '`case \'loading\'` ichida `r` — faqat yuklanayotgan holat. Unda boshqa maydon yo‘q.', ops: [set('r', 'r: { state: "loading" }')] },
        { line: 10, t: 'case success', d: '`case \'success\'` ichida `data` borligi aniq. Muharrir ham uni yozayotganda taklif qiladi.', ops: [set('r', 'r: { state: "success"; data: Task[] }', 'teal'), set('f', 'r.data → Task[] ✓', 'teal'), log('3 ta', 'ok')] },
        { line: 11, t: 'default: never', d: 'Uchala holat ko‘rib chiqildi, bu yerga hech narsa yetib kelmasligi kerak. Bunday “bo‘lishi mumkin emas” tipi `never` deyiladi.', ops: [set('r', 'r: never')], ask: { q: 'Ertaga yangi holat qo‘shildi: `{ state: \'empty\' }`. Nima bo‘ladi?', o: ['Hech narsa, sahifa bo‘sh chiqadi', '`default` qatori qizaradi: “empty” hisobga olinmagan'], a: 1, w: '`never` qatoriga endi yangi holat yetib keladi va TypeScript xato ko‘rsatadi. Unutilgan holatni foydalanuvchi emas, siz ko‘rasiz.' } },
      ],
      end: { t: 'Bo‘lishi mumkin bo‘lmagan holatni yozib ham bo‘lmaydi', d: 'Uchta alohida `boolean` ishlatilsa, “ham yuklanyapti, ham xato” degan bema’ni holat paydo bo‘lishi mumkin. Bu usulda esa — yo‘q.' },
    },
    {
      id: 'as', label: 'as — yolg‘on va’da', bad: true, file: 'api.ts',
      intro: '`as` hech narsani tekshirmaydi: “men bilaman, ishon” degani. Server esa boshqa narsa yuborishi mumkin.',
      code: `const res = await fetch('/api/tasks')
const tasks = (await res.json()) as Task[]

const first = tasks[0]
console.log(tasks.map(t => t.title))`,
      steps: [
        { line: 1, t: 'So‘rov', d: 'Foydalanuvchining kirish muddati tugagan, server 401 va xato matnini qaytardi. `fetch` bunday javobda xato bermaydi.', ops: [push('rt', 'res', 'res.status = 401'), push('ts', 'r', 'res: Response')] },
        { line: 2, t: '“Menga ishon”', d: '`as Task[]` kelgan narsani vazifalar ro‘yxati deb e’lon qildi. Aslida esa xato haqidagi obyekt keldi.', ops: [push('ts', 't', 'tasks: Task[]', 'blue'), push('rt', 'tv', 'tasks = { title: "Login kerak", status: 401 }', 'coral')] },
        { line: 4, t: 'Hali sezilmadi', d: 'Obyektda birinchi element yo‘q, `undefined` chiqdi. Xato hali ko‘rinmadi, muammo yashirinib qoldi.', ops: [push('ts', 'fi', 'first: Task'), push('rt', 'fv', 'first = undefined', 'coral')] },
        { line: 5, t: 'Boshqa joyda portladi', d: 'Dastur yiqildi: “map funksiya emas”. Haqiqiy sabab esa uch qator yuqorida.', ops: [log('TypeError: tasks.map is not a function', 'err')], ask: { q: 'Qayerda tekshirish kerak edi?', o: ['`map` dan oldin', 'Ma’lumot ilovaga **kirgan** joyda'], a: 1, w: '`res.ok` va `z.array(Task).parse(…)` — ma’lumot kelgan joyda bir marta tekshiriladi. Shundan keyin ichkarida tipga ishonsa bo‘ladi.' } },
      ],
      end: { t: 'Dastur ishlayotganda tiplar yo‘q', d: 'Server javobi, `localStorage` va manzildagi qiymatlar uchun Zod kabi haqiqiy tekshiruv kerak.' },
    },
    {
      id: 'zero', label: '0 tuzog‘i', bad: true, file: 'price.ts',
      intro: '`if (!sum)` “qiymat yo‘q bo‘lsa” degandek ko‘rinadi. Lekin JavaScript’da `0` va bo‘sh matn ham “yo‘q” deb hisoblanadi.',
      code: `function price(sum?: number) {
  if (!sum) return 'Narx yo‘q'
  return sum + ' so‘m'
}

price(12000)
price(0)`,
      steps: [
        { line: 6, t: 'Oddiy holat', d: 'Narx 12 000: shart bajarilmadi, `undefined` chiqarib tashlandi, `sum` — aniq son.', ops: [push('ts', 's', 'sum: number | undefined'), push('rt', 'v', 'sum = 12000'), set('s', 'sum: number', 'teal'), log('12000 so‘m', 'ok')] },
        { line: 7, t: 'Bepul mahsulot', d: 'Narx 0 so‘m, mahsulot bepul. TypeScript xato ko‘rmayapti: tiplar joyida.', ops: [set('v', 'sum = 0', 'coral'), set('s', 'sum: number | undefined', 'blue')], ask: { q: 'Nima chiqadi?', o: ['0 so‘m', 'Narx yo‘q'], a: 1, w: '`!0` — `true`, shuning uchun “Narx yo‘q” chiqdi. Tip to‘g‘ri, fikr noto‘g‘ri: bunday xatoni TypeScript topa olmaydi.' } },
        { line: 2, t: 'Aniq tekshiruv', d: '`if (sum === undefined)` yoki `sum == null` faqat haqiqatan yo‘q qiymatni ushlaydi, nolga tegmaydi.', ops: [log('Narx yo‘q', 'err'), del('v')] },
      ],
      end: { t: 'Son va matnda aniq solishtiring', d: '`if (!x)` obyektlar uchun qulay. Son, matn va `boolean` uchun `=== undefined` yoki `== null` yozing.' },
    },
  ],
}
