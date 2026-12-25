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
  title: 'JavaScript bitta oqimda qanday “hammasini” ulguradi', intro: 'Engine bir paytda faqat **bitta** funksiyani bajaradi. Kutish esa uning ishi emas: taymer va tarmoqni brauzer kuzatadi, natijani navbatga qo‘yadi.', nodes,
  watch: ['Kutish paytida call stack bandmi?', 'Qaysi navbat birinchi bo‘shatiladi?'],
  kinds: { c: ['Topshirish', 'cyan'], q: ['Navbatga', 'amber'], p: ['Navbatdan', 'green'], d: ['Chizish', 'teal'], no: ['To‘siq', 'coral'] },
  variants: [
    { id: 'ok', label: 'Kutish bepul', steps: [
      { t: 'setTimeout va fetch', d: 'Ikkala chaqiruv ham **darhol** qaytadi: ishni brauzerga topshirdi. Keyingi qator kutmasdan bajariladi.', set: { s: { bajaryapti: 'main()' } }, m: [{ f: 's', t: 'w', k: 'c', l: 'setTimeout(cb, 0)' }, { f: 's', t: 'w', k: 'c', l: 'fetch(/api/tasks)' }] },
      { t: 'Stack bo‘shadi', d: 'Kod tugadi. Endigina event loop navbatlarga qaraydi — bundan oldin **hech qanday** callback ishlamaydi.', set: { s: { bajaryapti: 'bo‘sh' } }, m: [{ f: 'w', t: 't', k: 'q', l: 'taymer tugadi' }, { f: 'w', t: 'm', k: 'q', l: 'javob keldi' }] },
      { t: 'Avval microtask’lar — hammasi', d: 'Promise davomlari **oxirgisigacha** bajariladi, yo‘lda qo‘shilganlari ham.', m: [{ f: 'm', t: 'l', k: 'p', l: '.then(…)' }, { f: 'l', t: 's', k: 'p', l: 'bajar', set: { s: { bajaryapti: '.then' } } }] },
      { t: 'Chizish, keyin bitta task', d: 'Brauzer kerak bo‘lsa sahifani yangilaydi va navbatdan **bitta** vazifa oladi. Keyin yana microtask’lar… aylana.', m: [{ f: 'l', t: 'r', k: 'd', l: 'kadr' }, { f: 't', t: 'l', k: 'p', l: 'cb' }, { f: 'l', t: 's', k: 'p', l: 'bajar', set: { s: { bajaryapti: 'cb()' } } }], ask: { q: '`setTimeout(cb, 0)` — callback 0 ms dan keyin ishlaydimi?', o: ['Ha, darhol', 'Yo‘q: stack va hamma microtask’lar tugagandan keyin', 'Kadr chizilmasdan oldin'], a: 1, w: '0 — “kamida shuncha”, kafolat emas. Stack band bo‘lsa, soniyalab kutishi mumkin.' } },
    ], end: { t: 'Kutish emas, hisob to‘sadi', d: 'Mingta so‘rovni bir vaqtda kutsa bo‘ladi. Bitta 300 ms lik tsikl esa hammasini to‘xtatadi.' } },
    { id: 'block', label: 'Og‘ir tsikl', bad: true, steps: [
      { t: '3 soniyalik hisob', d: '`for` tsikli 200 000 qatorni saralayapti. Stack **band**.', mark: { s: 'bad' }, set: { s: { bajaryapti: 'sort() · 3 s' } }, m: [{ f: 'w', t: 't', k: 'q', l: 'foydalanuvchi bosdi' }] },
      { t: 'Hamma navbat kutyapti', d: 'Bosish navbatda, animatsiya qotgan, matn yozilmayapti. Brauzer “sahifa javob bermayapti” deydi.', mark: { l: 'off', r: 'bad' }, m: [{ f: 't', t: 'l', k: 'no', l: 'navbat yurmayapti' }] },
      { t: 'Yechim: bo‘lish yoki Worker', d: 'Ishni bo‘laklab, orada `await scheduler.yield()`; yoki butunlay **Web Worker**ga: u alohida oqim, natijani xabar qilib yuboradi.', mark: { s: 'ok', l: 'ok', r: 'ok' }, set: { s: { bajaryapti: 'bo‘sh' } }, m: [{ f: 's', t: 'w', k: 'c', l: 'Worker’ga' }, { f: 'l', t: 'r', k: 'd', l: '60 kadr' }] },
    ], end: { t: '50 ms qoidasi', d: 'Bitta vazifa 50 ms dan oshsa, brauzer uni “long task” deb belgilaydi. DevTools → Performance’da qizil burchak bilan ko‘rinadi.' } },
  ],
}
