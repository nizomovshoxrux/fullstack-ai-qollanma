// RBAC, ABAC, ReBAC: bir xil savolga uch xil javob yo‘li
const nodes = {
  u: { label: 'Ali', sub: 'member', icon: 'user', x: 6, y: 50, mx: 20, my: 9, c: 'blue' },
  q: { label: 'Qaror', sub: 'ruxsat bormi?', icon: 'scales', x: 38, y: 50, mx: 74, my: 30, c: 'gray' },
  r: { label: 'Rollar', sub: 'rol → ruxsatlar', icon: 'table', x: 70, y: 10, mx: 24, my: 52, c: 'green' },
  p: { label: 'Qoidalar', sub: 'atributlar', icon: 'sliders', x: 92, y: 50, mx: 78, my: 66, c: 'amber' },
  g: { label: 'Munosabatlar', sub: 'graf', icon: 'tree', x: 70, y: 92, mx: 30, my: 86, c: 'violet' },
}
const kinds = { q: ['Savol', 'blue'], ok: ['Ha', 'green'], no: ['Yo‘q', 'coral'], i: ['Ma’lumot', 'amber'] }
export default {
  title: 'Ali t_9 vazifasini o‘zgartira oladimi?', nodes, kinds, intro: 'Bir xil savol, uch xil model. Farq — javob **nimaga qarab** topilishida: rolga, shartga yoki munosabatga.', watch: ['Model “o‘ziniki” degan tushunchani biladimi?', 'Yangi qoida qo‘shish qayerda bo‘ladi?'],
  variants: [
    { id: 'rbac', label: 'RBAC', steps: [
      { t: 'Rolga qaraydi', d: 'Ali — `member`. Jadvaldan qidiradi: `member` da `tasks:update` bormi?', m: [{ f: 'u', t: 'q', k: 'q', l: 'tasks:update' }, { f: 'q', t: 'r', k: 'q', l: 'member?' }] },
      { t: 'Bor yoki yo‘q', d: 'Jadvalda bor desak — Ali **hamma** vazifani o‘zgartira oladi. Yo‘q desak — o‘zinikini ham emas.', mark: { r: 'bad' }, m: [{ f: 'r', t: 'q', k: 'no', l: '“faqat o‘ziniki” yo‘q' }] },
      { t: 'Qayerda juda yaxshi', d: '“Kim a’zo taklif qila oladi”, “kim billing’ni ko‘radi” — obyektga bog‘liq bo‘lmagan amallar. Bitta jadval, audit oson.', mark: { r: 'ok' }, m: [{ f: 'q', t: 'r', k: 'q', l: 'members:invite?' }, { f: 'r', t: 'q', k: 'no', l: 'faqat admin' }] },
    ], end: { t: 'Funksiya darajasi uchun', d: 'Nest’da — `@Roles(\'admin\')` va guard. Obyekt darajasi uchun yetmaydi.' } },
    { id: 'abac', label: 'ABAC', steps: [
      { t: 'Shartga qaraydi', d: 'Foydalanuvchi, vazifa va loyihaning **atributlari** o‘qiladi.', m: [{ f: 'u', t: 'q', k: 'q', l: 'update t_9' }, { f: 'q', t: 'p', k: 'i', l: 'user, task, project', p: [['user', '`{ id: u_1, orgId: o_7, role: member }`'], ['task', '`{ orgId: o_7, assigneeId: u_1 }`'], ['project', '`{ archived: false }`']] }] },
      { t: 'Uch shart birga', d: 'Bir tashkilot **va** (o‘ziga biriktirilgan **yoki** admin) **va** loyiha arxivda emas.', mark: { p: 'ok' }, m: [{ f: 'p', t: 'q', k: 'ok', l: 'uchalasi ham to‘g‘ri' }, { f: 'q', t: 'u', k: 'ok', l: '200' }], ask: { q: 'Vazifa boshqa tashkilotniki bo‘lsa, qaysi status to‘g‘ri?', o: ['403', '404', '401'], a: 1, w: '403 “bunday vazifa bor, lekin sizga mumkin emas” degani — borligini aytib qo‘yadi. 404 hech narsa bermaydi.' } },
    ], end: { t: 'TaskFlow — RBAC + ABAC', d: 'Rol — birinchi to‘siq, shart — ikkinchi. Shartlarni bitta `can(user, action, task)` funksiyasida yig‘ing: tarqoq `if` lar audit qilinmaydi.' } },
    { id: 'rebac', label: 'ReBAC', steps: [
      { t: 'Munosabatni izlaydi', d: 'Savol graf bo‘ylab yo‘lga aylanadi: Ali dan t_9 gacha “o‘zgartira oladi” yo‘li bormi?', m: [{ f: 'u', t: 'q', k: 'q', l: 'update t_9' }, { f: 'q', t: 'g', k: 'q', l: 'yo‘l bormi?' }] },
      { t: 'Yo‘l topildi', d: 'Ali → **a’zo** → dizayn guruhi → **muharrir** → P1 loyihasi → **ota** → t_9. Hech qayerda “Ali t_9 ni o‘zgartira oladi” deb yozilmagan.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'q', k: 'ok', l: 'guruh → loyiha → vazifa' }, { f: 'q', t: 'u', k: 'ok', l: '200' }] },
    ], end: { t: 'Google Docs uslubidagi ulashish', d: '“Papkaga qo‘shildi — ichidagi hammasini ko‘radi”. OpenFGA, SpiceDB — alohida servis. Kichik loyiha uchun ortiqcha yuk.' } },
  ],
}
