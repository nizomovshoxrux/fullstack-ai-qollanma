// Dialogning ko‘rinmaydigan yarmi: fokus, klaviatura, ekran o‘quvchi
export default {
  title: 'Oyna ochilganda ko‘rinmaydigan ishlar', intro: 'Oyna (dialog) chizish oson. Qiyini — sichqonchasiz ishlaydigan odam uchun to‘g‘ri **ishlashi**.\n**Fokus** — klaviatura hozir qaysi elementga tegishli ekani. **Ekran o‘qigich** — sahifani ovoz chiqarib o‘qiydigan dastur, uni ko‘rmaydigan odamlar ishlatadi.',
  watch: ['Fokus hozir qayerda?', 'Esc bosilsa nima bo‘ladi?'],
  nodes: {
    u: { label: 'Klaviatura', sub: 'Tab, Enter, Esc', icon: 'user', x: 12, y: 30, mx: 18, my: 14, c: 'blue' }, r: { label: 'Ekran o‘quvchi', sub: 'NVDA, VoiceOver', icon: 'chat', x: 12, y: 74, mx: 82, my: 14, c: 'cyan' },
    t: { label: 'Ochuvchi tugma', sub: '“O‘chirish”', icon: 'toggle', x: 44, y: 24, mx: 24, my: 48, c: 'green' }, d: { label: 'Dialog', sub: 'ikki tugmali oyna', icon: 'browser', x: 82, y: 30, mx: 76, my: 48, c: 'violet' }, b: { label: 'Orqadagi sahifa', sub: 'ro‘yxat, havolalar', icon: 'layers', x: 62, y: 78, mx: 50, my: 84, c: 'amber' },
  },
  kinds: { k: ['klavish', 'blue'], f: ['fokus', 'green'], s: ['ovoz', 'violet'], x: ['muammo', 'coral'] },
  variants: [
    { id: 'div', label: 'Qo‘lbola <div>', bad: true, steps: [
      { t: 'Oyna ochildi', d: 'Oyna oddiy `<div v-if="open">` bilan yasalgan. Ko‘zga hammasi joyida.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'k', l: 'open = true' }], hl: ['d'] },
      { t: 'Fokus orqada qoldi', d: 'Lekin fokus hali ham oynani ochgan tugmada. Tab bosilsa, u oynaga emas, **orqadagi** sahifaga o‘tadi.', m: [{ f: 'u', t: 'b', k: 'x', l: 'Tab → orqa sahifa' }], mark: { b: 'bad' } },
      { t: 'Ekran o‘quvchi jim', d: 'Bu `div` oyna ekani hech qayerda yozilmagan (`role="dialog"` ham, nomi ham yo‘q). Ko‘rmaydigan odam nimadir ochilganini bilmaydi.', m: [{ f: 'd', t: 'r', k: 'x', l: 'hech narsa' }], mark: { r: 'bad' } },
      { t: 'Esc ishlamaydi', d: 'Esc hech narsa qilmaydi. Yopish uchun ✕ tugmasiga borish kerak, klaviatura esa u yerga yetib bormaydi.', m: [{ f: 'u', t: 'd', k: 'x', l: 'Esc' }], mark: { d: 'bad' } },
    ], end: { t: 'Faqat sichqoncha uchun', d: 'Ko‘rinishi tayyor, ishlashi yo‘q. Yetishmaydi: nomi va turi, fokusni ichkariga o‘tkazish va qaytarish, Esc, orqa sahifani to‘sish.' } },
    { id: 'lib', label: 'Headless kutubxona', steps: [
      { t: 'Ochildi va fokus ichkariga o‘tdi', d: 'Tayyor kutubxona: Reka UI. Oyna ochilishi bilan fokusni o‘zi ichkariga o‘tkazdi. Ko‘rinishi esa butunlay sizniki — shuning uchun u **headless**, ya’ni uslubsiz deyiladi.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'f', l: 'fokus' }], mark: { d: 'ok' } },
      { t: 'Nomi aytildi', d: '`DialogTitle` yozilgan sarlavha oynaning nomiga aylanadi: ekran o‘qigich “O‘chirishni tasdiqlang, oyna” deydi.', m: [{ f: 'd', t: 'r', k: 's', l: '“Loyihani o‘chirish, dialog”' }], mark: { r: 'ok' } },
      { t: 'Tab oyna ichida aylanadi', d: 'Tab oyna ichida aylanadi: oxirgi tugmadan keyin birinchisiga qaytadi. Orqadagi sahifani bosib bo‘lmaydi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Tab, Tab, Tab' }], mark: { b: 'off' } },
      { t: 'Esc yopadi, fokus qaytadi', d: 'Esc oynani yopadi va fokus uni ochgan tugmaga qaytadi. Odam ishini to‘xtagan joyidan davom ettiradi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Esc' }, { f: 'd', t: 't', k: 'f', l: 'fokus' }], mark: { t: 'ok', d: 'off' }, ask: { q: 'Fokus qaytmasa, klaviatura foydalanuvchisi qayerga tushadi?', o: ['Dialogga', 'Sahifaning boshiga', 'Oxirgi havolaga'], a: 1, w: 'Fokusli element yo‘qolsa, brauzer sahifa boshidan boshlaydi. 40-qatordagi vazifani o‘chirgan odam yana 40 marta Tab bosishi kerak bo‘ladi.' } },
    ], end: { t: 'Xulq tayyor, ko‘rinish sizniki', d: 'Shuning uchun dizayn tizimi ko‘pincha uslubsiz kutubxona ustiga quriladi: ishlashi tayyor, ko‘rinishiga xalaqit bermaydi.' } },
    { id: 'nat', label: 'Brauzerning <dialog>', steps: [
      { t: '`showModal()`', d: 'Brauzerning o‘zida ham `<dialog>` elementi bor. `showModal()` bilan ochilsa, u hamma narsaning ustida turadi, `z-index` yozish shart emas.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'f', l: 'showModal()' }], mark: { d: 'ok' } },
      { t: 'Orqa fon o‘zi o‘chadi', d: 'Oyna ochiqligida sahifaning qolgani o‘chib turadi (`inert`): bosilmaydi va fokus olmaydi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Tab' }], mark: { b: 'off' } },
      { t: 'Esc va qaytish — tekin', d: 'Esc yopadi, fokus joyiga qaytadi — bular tayyor. Sizdan faqat oynaning **nomi** kerak: `aria-labelledby`.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Esc' }, { f: 'd', t: 't', k: 'f', l: 'fokus' }], mark: { t: 'ok' } },
    ], end: { t: 'Oddiy oyna uchun yetadi', d: 'Tasdiqlash oynasi va yon panelga shu yetadi. Qidiriladigan ro‘yxat, menyu, sana tanlagich kabi murakkablariga kutubxona oling.' } },
  ],
}
