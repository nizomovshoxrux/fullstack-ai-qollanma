// Frontend ma’lumot qatlamlari
const layers = [
  { id: 'k', l: 'Komponent', s: 'chizish, hodisalar', c: 'blue', m: 'browser', d: '' },
  { id: 'c', l: 'Composable', s: 'holat, kesh, optimistic', c: 'teal', m: 'loop', d: '' },
  { id: 'a', l: 'API moduli', s: 'endpoint + Zod', c: 'violet', m: 'braces', d: '' },
  { id: 'h', l: 'HTTP klient', s: 'baseURL, header, 401', c: 'amber', m: 'pipe', d: '' },
  { id: 's', l: 'BFF / API', s: 'ruxsat, biznes qoidalar', c: 'green', m: 'shield', d: '' },
]
export default {
  kind: 'stack', title: 'Bitta tugma bosilishi besh qatlamdan o‘tadi', layers, intro: 'Kodni **qatlamlarga** bo‘lish — har biriga bitta ish berish:\n**Komponent:** ekranga chizadi.\n**Composable:** ma’lumotni saqlaydi va o‘zgartiradi.\n**API moduli:** qaysi manzilga so‘rov yuborishni biladi.\n**HTTP klient:** so‘rovni yuboradi.\n**Server:** ruxsatni tekshiradi va qaror qiladi.\nManzil o‘zgarsa, o‘ttizta komponentni emas, bitta faylni tuzatasiz.', watch: ['Xato qaysi qatlamda ushlandi?', 'Komponent API manzilini biladimi?'],
  variants: [
    { id: 'ok', label: 'Kartani surish', steps: [
      { t: 'Komponent: “surildi”', on: 'k', d: 'Komponent faqat “karta ko‘chirildi” deydi: `moveTask(id, \'done\')`. So‘rov qayerga ketishini u bilmaydi.', go: [['top', 'k', 'blue', 'drop']] },
      { t: 'Composable: darhol ko‘rsatadi', on: 'c', d: 'Composable server javobini kutmasdan kartani ko‘chirib ko‘rsatadi (**optimistic update**) va eski holatini eslab qoladi — xato bo‘lsa kerak bo‘ladi.', go: [['k', 'c', 'teal', 'moveTask()']], s2: { c: 'status: done (kutilmoqda)' } },
      { t: 'API moduli va klient', on: ['a', 'h'], d: 'API moduli qaysi manzil kerakligini biladi: `PATCH /tasks/t_7`. HTTP klient unga server nomi va headerlarni qo‘shadi.', go: [['c', 'a', 'violet', 'update(id, patch)'], ['a', 'h', 'amber', 'PATCH /tasks/t_7']] },
      { t: 'Server qaror qiladi', on: 's', d: 'Ruxsat **faqat serverda** tekshiriladi. Oldingi to‘rt qatlam foydalanuvchi kompyuterida ishlaydi, u ularni o‘zgartira oladi.', go: [['h', 's', 'green', 'so‘rov']], x: { s: 'ok' } },
      { t: 'Javob yuqoriga', on: ['a', 'c'], d: 'Javob yuqoriga qaytdi: API moduli uni Zod bilan tekshirdi, composable yangi versiya raqamini saqladi. Komponentda hech narsa o‘zgarmadi.', go: [['s', 'a', 'green', '200'], ['a', 'c', 'green', 'Task'], ['c', 'k', 'green', 'tayyor']] },
    ], end: { t: 'Test ham osonlashadi', d: 'Test yozish ham osonlashadi: komponentni tekshirishda composable o‘rniga, composable’ni tekshirishda API moduli o‘rniga soxtasini qo‘yasiz. Haqiqiy server kerak emas.' } },
    { id: 'err', label: '409: kimdir oldinroq', bad: true, steps: [
      { t: 'Server rad etdi', on: 's', d: 'Hamkasbingiz shu kartani sizdan oldin o‘zgartirgan. Siz eski versiyani yuborganingiz uchun server rad etdi: `409 Conflict`.', go: [['top', 'k', 'blue', 'drop'], ['k', 'c', 'teal', 'moveTask()'], ['c', 's', 'amber', 'version: 3']], x: { s: 'bad' } },
      { t: 'Klient va modul xatoni tartibga soladi', on: ['h', 'a'], d: 'Turli xatolar har xil ko‘rinishda keladi. HTTP klient va API moduli ularni bitta shaklga soladi: `{ code: "CONFLICT", message }`.', go: [['s', 'h', 'coral', '409'], ['h', 'a', 'coral', 'CONFLICT']] },
      { t: 'Composable orqaga qaytaradi', on: 'c', d: 'Composable kartani eski ustuniga qaytardi va yangi ma’lumotni so‘radi. Bu kod loyihada **bitta joyda** yozilgan.', go: [['a', 'c', 'coral', 'rollback']], s2: { c: 'status: todo' } },
      { t: 'Komponent faqat xabar ko‘rsatadi', on: 'k', d: 'Komponent “Karta o‘zgargan, yangiladik” deb yozib qo‘ydi, xolos. Xatoni tahlil qilish uning ishi emas.', go: [['c', 'k', 'amber', 'xabar']], ask: { q: 'Hamma narsa komponent ichida `$fetch` bilan yozilganda bu nechta joyda takrorlanardi?', o: ['Bitta', 'Kartani o‘zgartiradigan **har** komponentda', 'Serverda'], a: 1, w: 'Kimdir ulardan bittasida orqaga qaytarishni unutadi va ekranda yolg‘on holat qoladi. Qatlamlar shuning uchun kerak.' } },
    ], end: { t: 'Xato ham qatlamma-qatlam yuradi', d: 'Har qatlam xatoning o‘ziga tegishli qismini bajaradi: biri tushunarli shaklga soladi, biri orqaga qaytaradi, biri ko‘rsatadi.' } },
  ],
}
