// Dialogning ko‘rinmaydigan yarmi: fokus, klaviatura, ekran o‘quvchi
export default {
  title: 'Dialogning ko‘rinmaydigan yarmi', intro: 'Oynani chizish oson. Qiyini — klaviatura va ekran o‘quvchi bilan ishlaydigan odam uchun **xulqi**.',
  watch: ['Fokus hozir qayerda?', 'Esc bosilsa nima bo‘ladi?'],
  nodes: {
    u: { label: 'Klaviatura', sub: 'Tab, Enter, Esc', icon: 'user', x: 12, y: 30, mx: 18, my: 14, c: 'blue' }, r: { label: 'Ekran o‘quvchi', sub: 'NVDA, VoiceOver', icon: 'chat', x: 12, y: 74, mx: 82, my: 14, c: 'cyan' },
    t: { label: 'Ochuvchi tugma', sub: '“O‘chirish”', icon: 'toggle', x: 44, y: 24, mx: 24, my: 48, c: 'green' }, d: { label: 'Dialog', sub: 'ikki tugmali oyna', icon: 'browser', x: 82, y: 30, mx: 76, my: 48, c: 'violet' }, b: { label: 'Orqadagi sahifa', sub: 'ro‘yxat, havolalar', icon: 'layers', x: 62, y: 78, mx: 50, my: 84, c: 'amber' },
  },
  kinds: { k: ['klavish', 'blue'], f: ['fokus', 'green'], s: ['ovoz', 'violet'], x: ['muammo', 'coral'] },
  variants: [
    { id: 'div', label: 'Qo‘lbola <div>', bad: true, steps: [
      { t: 'Oyna ochildi', d: '`<div v-if="open" class="modal">`. Ko‘zga hammasi joyida ko‘rinadi.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'k', l: 'open = true' }], hl: ['d'] },
      { t: 'Fokus orqada qoldi', d: 'Fokus hali ham ochgan tugmada. Tab bosilsa, u dialogga emas, **orqadagi** ro‘yxatga yuradi.', m: [{ f: 'u', t: 'b', k: 'x', l: 'Tab → orqa sahifa' }], mark: { b: 'bad' } },
      { t: 'Ekran o‘quvchi jim', d: '`role="dialog"` ham, nomi ham yo‘q. Ko‘rmaydigan odam nimadir ochilganini bilmaydi.', m: [{ f: 'd', t: 'r', k: 'x', l: 'hech narsa' }], mark: { r: 'bad' } },
      { t: 'Esc ishlamaydi', d: 'Yopish uchun oynadagi ✕ ga yetib borish kerak, unga esa fokus tushmaydi.', m: [{ f: 'u', t: 'd', k: 'x', l: 'Esc' }], mark: { d: 'bad' } },
    ], end: { t: 'Faqat sichqoncha uchun', d: 'Ko‘rinish tayyor, xulq yo‘q. Yetishmayotgani: rol, nom, fokusni ko‘chirish, ushlab turish, qaytarish, Esc va orqa fonni o‘chirish.' } },
    { id: 'lib', label: 'Headless kutubxona', steps: [
      { t: 'Ochildi va fokus ichkariga o‘tdi', d: 'Reka UI’dagi `DialogContent` ochilishi bilan fokusni ichkariga ko‘chiradi. Uslub esa butunlay sizniki.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'f', l: 'fokus' }], mark: { d: 'ok' } },
      { t: 'Nomi aytildi', d: '`DialogTitle` va `DialogDescription` oynaga `aria-labelledby` va `aria-describedby` bo‘lib ulanadi.', m: [{ f: 'd', t: 'r', k: 's', l: '“Loyihani o‘chirish, dialog”' }], mark: { r: 'ok' } },
      { t: 'Tab oyna ichida aylanadi', d: 'Oxirgi tugmadan keyin birinchisiga qaytadi. Orqadagi sahifa fokus ham, bosish ham qabul qilmaydi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Tab, Tab, Tab' }], mark: { b: 'off' } },
      { t: 'Esc yopadi, fokus qaytadi', d: 'Fokus aynan ochgan tugmaga qaytadi: odam ishini to‘xtagan joyidan davom ettiradi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Esc' }, { f: 'd', t: 't', k: 'f', l: 'fokus' }], mark: { t: 'ok', d: 'off' }, ask: { q: 'Fokus qaytmasa, klaviatura foydalanuvchisi qayerga tushadi?', o: ['Dialogga', 'Sahifaning boshiga', 'Oxirgi havolaga'], a: 1, w: 'Fokuslangan element yo‘qolsa, brauzer uni sahifa boshiga qaytaradi. 40-qatordagi vazifani o‘chirgan odam yana 40 marta Tab bosadi.' } },
    ], end: { t: 'Xulq tayyor, ko‘rinish sizniki', d: 'Shu sababli “headless” kutubxona dizayn tizimining poydevoriga yaraydi: brendga xalaqit bermaydi.' } },
    { id: 'nat', label: 'Brauzerning <dialog>', steps: [
      { t: '`showModal()`', d: 'Hech qanday kutubxonasiz: oyna eng ustki qavatda (top layer) ochiladi, `z-index` kurashi yo‘q.', m: [{ f: 'u', t: 't', k: 'k', l: 'Enter' }, { f: 't', t: 'd', k: 'f', l: 'showModal()' }], mark: { d: 'ok' } },
      { t: 'Orqa fon o‘zi o‘chadi', d: 'Modal ochiq paytda sahifaning qolgani `inert`: bosilmaydi, fokus olmaydi, ekran o‘quvchi ham ko‘rmaydi.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Tab' }], mark: { b: 'off' } },
      { t: 'Esc va qaytish — tekin', d: 'Esc yopadi, fokus ochgan elementga qaytadi. Sizdan faqat **nom** kerak: `aria-labelledby`.', m: [{ f: 'u', t: 'd', k: 'k', l: 'Esc' }, { f: 'd', t: 't', k: 'f', l: 'fokus' }], mark: { t: 'ok' } },
    ], end: { t: 'Oddiy oyna uchun yetadi', d: 'Tasdiqlash oynasi va yon panelga shu kifoya. Combobox, menyu, sana tanlagich kabi murakkabroqlariga — headless kutubxona.' } },
  ],
}
