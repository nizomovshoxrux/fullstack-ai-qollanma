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
  title: 'Ruxsatni nimaga qarab beramiz: RBAC, ABAC, ReBAC', nodes, kinds, intro: 'Savol bitta: **Ali t_9 vazifasini o‘zgartira oladimi?** Javobni uch xil topsa bo‘ladi: uning **roliga** qarab (RBAC), vazifa va odam haqidagi **shartlarga** qarab (ABAC) yoki ular orasidagi **bog‘lanishga** qarab (ReBAC).', watch: ['Qaysi usul “o‘zining vazifasi” degan tushunchani biladi?', 'Yangi qoida qo‘shish uchun nimani o‘zgartirish kerak?'],
  variants: [
    { id: 'rbac', label: 'RBAC', steps: [
      { t: 'Rolga qaraydi', d: '**RBAC — rolga qarab.** Alining roli `member`. Jadvaldan qaraladi: `member` vazifani o‘zgartira oladimi?', m: [{ f: 'u', t: 'q', k: 'q', l: 'tasks:update' }, { f: 'q', t: 'r', k: 'q', l: 'member?' }] },
      { t: 'Bor yoki yo‘q', d: 'Javob faqat “ha” yoki “yo‘q”. “Ha” bo‘lsa, Ali **hamma** vazifani o‘zgartiradi. “Yo‘q” bo‘lsa — o‘zinikini ham o‘zgartira olmaydi.', mark: { r: 'bad' }, m: [{ f: 'r', t: 'q', k: 'no', l: '“faqat o‘ziniki” yo‘q' }] },
      { t: 'Qayerda juda yaxshi', d: 'Aniq bir vazifaga bog‘liq bo‘lmagan ishlar uchun juda qulay: “kim odam taklif qiladi”, “kim to‘lovlarni ko‘radi”. Bitta jadvalga qarab hammasini bilasiz.', mark: { r: 'ok' }, m: [{ f: 'q', t: 'r', k: 'q', l: 'members:invite?' }, { f: 'r', t: 'q', k: 'no', l: 'faqat admin' }] },
    ], end: { t: 'Funksiya darajasi uchun', d: 'Rol “bu ishni qilsa bo‘ladimi?” degan savolga javob beradi. “Aynan shu vazifani-chi?” degan savolga yetmaydi.' } },
    { id: 'abac', label: 'ABAC', steps: [
      { t: 'Shartga qaraydi', d: '**ABAC — shartga qarab.** Odam, vazifa va loyiha haqidagi ma’lumot o‘qiladi: Ali qaysi tashkilotdan, vazifa kimga berilgan, loyiha yopilganmi.', m: [{ f: 'u', t: 'q', k: 'q', l: 'update t_9' }, { f: 'q', t: 'p', k: 'i', l: 'user, task, project', p: [['user', '`{ id: u_1, orgId: o_7, role: member }`'], ['task', '`{ orgId: o_7, assigneeId: u_1 }`'], ['project', '`{ archived: false }`']] }] },
      { t: 'Uch shart birga', d: 'Hammasi birga tekshiriladi: tashkilot bir xilmi, vazifa o‘zinikimi (yoki u admin), loyiha yopilmaganmi.', mark: { p: 'ok' }, m: [{ f: 'p', t: 'q', k: 'ok', l: 'uchalasi ham to‘g‘ri' }, { f: 'q', t: 'u', k: 'ok', l: '200' }], ask: { q: 'Vazifa boshqa tashkilotniki bo‘lsa, qaysi status to‘g‘ri?', o: ['403', '404', '401'], a: 1, w: '403 “bunday vazifa bor, lekin sizga mumkin emas” degani — borligini aytib qo‘yadi. 404 esa hech narsa bildirmaydi.' } },
    ], end: { t: 'TaskFlow — RBAC + ABAC', d: 'TaskFlow ikkalasini ishlatadi: avval rol, keyin shart. Shartlarni bitta funksiyaga yig‘ing, kod bo‘ylab sochilgan `if` larni tekshirib bo‘lmaydi.' } },
    { id: 'rebac', label: 'ReBAC', steps: [
      { t: 'Munosabatni izlaydi', d: '**ReBAC — bog‘lanishga qarab.** Savol yo‘l qidirishga aylanadi: Alidan shu vazifagacha bog‘lanishlar zanjiri bormi?', m: [{ f: 'u', t: 'q', k: 'q', l: 'update t_9' }, { f: 'q', t: 'g', k: 'q', l: 'yo‘l bormi?' }] },
      { t: 'Yo‘l topildi', d: 'Bor: Ali → dizayn guruhi a’zosi → guruh P1 loyihasini tahrirlaydi → vazifa P1 ichida. “Ali t_9 ni o‘zgartira oladi” deb hech qayerda yozilmagan, u zanjirdan kelib chiqdi.', mark: { g: 'ok' }, m: [{ f: 'g', t: 'q', k: 'ok', l: 'guruh → loyiha → vazifa' }, { f: 'q', t: 'u', k: 'ok', l: '200' }] },
    ], end: { t: 'Google Docs uslubidagi ulashish', d: 'Google Docs shunday ishlaydi: papkaga qo‘shilgan odam ichidagi hamma faylni ko‘radi. Buning uchun alohida xizmat kerak, kichik loyihaga ortiqcha.' } },
  ],
}
