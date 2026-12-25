// Frontend ma’lumot qatlamlari
const layers = [
  { id: 'k', l: 'Komponent', s: 'chizish, hodisalar', c: 'blue', m: 'browser', d: '' },
  { id: 'c', l: 'Composable', s: 'holat, kesh, optimistic', c: 'teal', m: 'loop', d: '' },
  { id: 'a', l: 'API moduli', s: 'endpoint + Zod', c: 'violet', m: 'braces', d: '' },
  { id: 'h', l: 'HTTP klient', s: 'baseURL, header, 401', c: 'amber', m: 'pipe', d: '' },
  { id: 's', l: 'BFF / API', s: 'ruxsat, biznes qoidalar', c: 'green', m: 'shield', d: '' },
]
export default {
  kind: 'stack', title: 'Bitta bosish besh qatlamdan o‘tadi', layers, intro: 'Har qatlam **bitta** narsani biladi va qolganini bilmaydi. O‘zgarish kelganda bitta fayl tegiladi, o‘ttizta emas.', watch: ['Xato qaysi qatlamda ushlandi?', 'Komponent URL’ni biladimi?'],
  variants: [
    { id: 'ok', label: 'Kartani surish', steps: [
      { t: 'Komponent: “surildi”', on: 'k', d: 'Faqat hodisani aytadi: `moveTask(id, \'done\')`. URL ham, header ham yo‘q.', go: [['top', 'k', 'blue', 'drop']] },
      { t: 'Composable: darhol ko‘rsatadi', on: 'c', d: 'Karta javobni kutmasdan suriladi (optimistic), eski holat esa esda saqlanadi.', go: [['k', 'c', 'teal', 'moveTask()']], s2: { c: 'status: done (kutilmoqda)' } },
      { t: 'API moduli va klient', on: ['a', 'h'], d: 'Modul endpoint’ni biladi: `PATCH /tasks/t_7`. Klient manzil va header’larni qo‘shadi.', go: [['c', 'a', 'violet', 'update(id, patch)'], ['a', 'h', 'amber', 'PATCH /tasks/t_7']] },
      { t: 'Server qaror qiladi', on: 's', d: 'Ruxsat **faqat shu yerda** tekshiriladi. Yuqoridagi to‘rt qatlam foydalanuvchining kompyuterida — ularni istalgancha o‘zgartirsa bo‘ladi.', go: [['h', 's', 'green', 'so‘rov']], x: { s: 'ok' } },
      { t: 'Javob yuqoriga', on: ['a', 'c'], d: 'Zod tekshirdi, composable yangi `version` ni saqladi, komponent hech narsa sezmadi.', go: [['s', 'a', 'green', '200'], ['a', 'c', 'green', 'Task'], ['c', 'k', 'green', 'tayyor']] },
    ], end: { t: 'Test ham osonlashadi', d: 'Komponent testida composable almashtiriladi, composable testida — API moduli. Haqiqiy tarmoq kerak emas.' } },
    { id: 'err', label: '409: kimdir oldinroq', bad: true, steps: [
      { t: 'Server rad etdi', on: 's', d: 'Hamkasb shu kartani oldinroq o‘zgartirgan: versiya eskirgan — `409 Conflict`.', go: [['top', 'k', 'blue', 'drop'], ['k', 'c', 'teal', 'moveTask()'], ['c', 's', 'amber', 'version: 3']], x: { s: 'bad' } },
      { t: 'Klient va modul xatoni tartibga soladi', on: ['h', 'a'], d: 'Har xil ko‘rinishdagi xatolar bitta shaklga keladi: `{ code: "CONFLICT", message }`.', go: [['s', 'h', 'coral', '409'], ['h', 'a', 'coral', 'CONFLICT']] },
      { t: 'Composable orqaga qaytaradi', on: 'c', d: 'Karta eski ustuniga qaytdi, yangi ma’lumot so‘raldi. Bu mantiq **bir joyda**.', go: [['a', 'c', 'coral', 'rollback']], s2: { c: 'status: todo' } },
      { t: 'Komponent faqat xabar ko‘rsatadi', on: 'k', d: '“Karta o‘zgargan, yangiladik”. Nima bo‘lganini tushunish unga kerak emas.', go: [['c', 'k', 'amber', 'xabar']], ask: { q: 'Hamma narsa komponent ichida `$fetch` bilan yozilganda bu nechta joyda takrorlanardi?', o: ['Bitta', 'Kartani o‘zgartiradigan **har** komponentda', 'Serverda'], a: 1, w: 'Va kimdir bittasida orqaga qaytarishni unutadi. Qatlamlar aynan shuning uchun.' } },
    ], end: { t: 'Xato ham qatlamma-qatlam yuradi', d: 'Har qatlam o‘ziga tegishlisini qiladi: tarjima, qaytarish, ko‘rsatish.' } },
  ],
}
