// JavaScript runtime: stack, Web API, navbatlar va event loop — umumiy manzara
const nodes = {
  s: { label: 'Call stack', sub: 'bitta oqim', icon: 'stack', x: 8, y: 26, mx: 22, my: 9, c: 'blue' },
  w: { label: 'Web API', sub: 'taymer, tarmoq, DOM', icon: 'globe', x: 48, y: 12, mx: 78, my: 26, c: 'cyan' },
  m: { label: 'Microtask', sub: 'Promise, await', icon: 'zap', x: 90, y: 30, mx: 78, my: 58, c: 'violet' },
  t: { label: 'Task navbati', sub: 'setTimeout, click', icon: 'queue', x: 84, y: 88, mx: 72, my: 90, c: 'amber' },
  l: { label: 'Event loop', sub: 'navbatchi', icon: 'loop', x: 46, y: 62, mx: 24, my: 48, c: 'green' },
  r: { label: 'Ekran', sub: 'chizish', icon: 'browser', x: 8, y: 90, mx: 20, my: 86, c: 'teal' },
}
export default {
  title: 'JavaScript bir vaqtda bitta ish bilan qanday ulguradi', intro: 'JavaScript bir paytda faqat **bitta** funksiyani bajaradi. Shunga qaramay, so‘rov javobini kutayotganda sahifa ishlab turadi, chunki kutish bilan u emas, brauzer shug‘ullanadi.\n**Call stack:** hozir bajarilayotgan funksiyalar turadigan joy.\n**Navbat:** tayyor bo‘lgan, lekin hali bajarilmagan funksiyalar kutadigan joy.\n**Event loop:** stack bo‘shaganda navbatdan keyingisini olib beradigan mexanizm.', nodes,
  watch: ['Javob kutilayotganda call stack band bo‘ladimi?', 'Ikki navbatdan qaysi biri oldin bo‘shatiladi?'],
  kinds: { c: ['Topshirish', 'cyan'], q: ['Navbatga', 'amber'], p: ['Navbatdan', 'green'], d: ['Chizish', 'teal'], no: ['To‘siq', 'coral'] },
  variants: [
    { id: 'ok', label: 'Kutish bepul', steps: [
      { t: 'setTimeout va fetch', d: '`setTimeout` va `fetch` ishni brauzerga topshiradi va **darhol** qaytadi. Kod kutmasdan keyingi qatorga o‘tadi.', set: { s: { bajaryapti: 'main()' } }, m: [{ f: 's', t: 'w', k: 'c', l: 'setTimeout(cb, 0)' }, { f: 's', t: 'w', k: 'c', l: 'fetch(/api/tasks)' }] },
      { t: 'Stack bo‘shadi', d: 'Yozilgan kod tugadi, stack bo‘shadi. Endigina event loop navbatlarga qaraydi. Bundan oldin navbatdagi **hech qanday** funksiya ishlamaydi.', set: { s: { bajaryapti: 'bo‘sh' } }, m: [{ f: 'w', t: 't', k: 'q', l: 'taymer tugadi' }, { f: 'w', t: 'm', k: 'q', l: 'javob keldi' }] },
      { t: 'Avval microtask’lar — hammasi', d: 'Birinchi bo‘lib **microtask** navbati bo‘shatiladi: `Promise` va `await` dan keyingi kod shu yerda turadi. Hammasi oxirigacha bajariladi, yo‘l-yo‘lakay qo‘shilganlari ham.', m: [{ f: 'm', t: 'l', k: 'p', l: '.then(…)' }, { f: 'l', t: 's', k: 'p', l: 'bajar', set: { s: { bajaryapti: '.then' } } }] },
      { t: 'Chizish, keyin bitta task', d: 'Keyin brauzer kerak bo‘lsa ekranni yangilaydi va ikkinchi navbatdan (**task**: taymerlar, bosishlar) **bittasini** oladi. Shundan so‘ng hammasi boshidan takrorlanadi.', m: [{ f: 'l', t: 'r', k: 'd', l: 'kadr' }, { f: 't', t: 'l', k: 'p', l: 'cb' }, { f: 'l', t: 's', k: 'p', l: 'bajar', set: { s: { bajaryapti: 'cb()' } } }], ask: { q: '`setTimeout(cb, 0)` yozildi. `cb` 0 millisekunddan keyin ishlaydimi?', o: ['Ha, darhol', 'Yo‘q: stack va hamma microtask’lar tugagandan keyin', 'Kadr chizilmasdan oldin'], a: 1, w: '0 — “kamida shuncha vaqtdan keyin” degani, aniq vaqt emas. Stack band bo‘lsa, funksiya soniyalab kutishi mumkin.' } },
    ], end: { t: 'Kutish sahifani to‘xtatmaydi, hisoblash to‘xtatadi', d: 'Mingta so‘rovning javobini bir vaqtda kutish mumkin. Lekin 300 ms davom etadigan bitta sikl shu vaqt ichida bosishni ham, animatsiyani ham to‘xtatib qo‘yadi.' } },
    { id: 'block', label: 'Og‘ir tsikl', bad: true, steps: [
      { t: '3 soniyalik hisob', d: '`for` sikli 200 000 qatorni saralayapti va 3 soniya davom etadi. Shu vaqt ichida stack **band**.', mark: { s: 'bad' }, set: { s: { bajaryapti: 'sort() · 3 s' } }, m: [{ f: 'w', t: 't', k: 'q', l: 'foydalanuvchi bosdi' }] },
      { t: 'Hamma navbat kutyapti', d: 'Foydalanuvchi tugmani bosdi — bosish navbatda kutyapti. Animatsiya qotdi, yozilgan matn ko‘rinmayapti. Brauzer “sahifa javob bermayapti” deb ogohlantiradi.', mark: { l: 'off', r: 'bad' }, m: [{ f: 't', t: 'l', k: 'no', l: 'navbat yurmayapti' }] },
      { t: 'Yechim: bo‘lish yoki Worker', d: 'Ikki yechim bor. Birinchisi — ishni bo‘laklarga bo‘lib, orada `await scheduler.yield()` bilan brauzerga navbat berish. Ikkinchisi — **Web Worker**: og‘ir ishni alohida oqimda bajarib, natijani xabar qilib olish.', mark: { s: 'ok', l: 'ok', r: 'ok' }, set: { s: { bajaryapti: 'bo‘sh' } }, m: [{ f: 's', t: 'w', k: 'c', l: 'Worker’ga' }, { f: 'l', t: 'r', k: 'd', l: '60 kadr' }] },
    ], end: { t: 'Bitta ish 50 millisekunddan oshmasin', d: 'Bundan uzun ishni brauzer “long task” deb belgilaydi. DevTools → Performance bo‘limida qizil burchak bilan ko‘rinadi.' } },
  ],
}
