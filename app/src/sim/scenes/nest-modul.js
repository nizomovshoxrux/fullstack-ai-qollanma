// NestJS modullari: imports, providers, exports
const nodes = {
  a: { label: 'AppModule', sub: 'ildiz', icon: 'nested', x: 50, y: 10, mx: 50, my: 7, c: 'coral' },
  c: { label: 'ConfigModule', sub: '@Global', icon: 'sliders', x: 8, y: 48, mx: 20, my: 30, c: 'gray' },
  u: { label: 'UsersModule', sub: 'UsersService', icon: 'user', x: 50, y: 58, mx: 50, my: 54, c: 'blue' },
  t: { label: 'TasksModule', sub: 'TasksService', icon: 'list', x: 24, y: 92, mx: 20, my: 80, c: 'teal' },
  h: { label: 'AuthModule', sub: 'AuthService', icon: 'key', x: 82, y: 88, mx: 80, my: 80, c: 'violet' },
}
const kinds = { i: ['imports', 'blue'], e: ['exports', 'green'], g: ['Global', 'gray'], no: ['Topilmadi', 'coral'] }
export default {
  title: 'NestJS modullari: qaysi servis qayerda ko‘rinadi', nodes, kinds, intro: '**Modul** — bir mavzuga oid kodlar to‘plami: foydalanuvchilar, vazifalar, kirish. Uni xona deb tasavvur qiling, ichidagi servis — asbob. Asbob faqat **o‘z xonasida** ko‘rinadi.\nBoshqa xonada ishlatish uchun ikki ish kerak: biri tashqariga chiqaradi (`exports`), ikkinchisi olib kiradi (`imports`).', watch: ['Ikkisidan biri unutilsa nima bo‘ladi?', '`imports` ga nima yoziladi: servismi yoki modul?'],
  variants: [
    { id: 'ok', label: 'exports + imports', steps: [
      { t: 'UsersModule eksport qiladi', d: 'Foydalanuvchilar moduli `UsersService` ni tashqariga berdi: `exports: [UsersService]`. Baza bilan ishlaydigan qismi esa **ichkarida** qoldi, boshqalar uni ko‘rmaydi.', m: [{ f: 'u', t: 'u', k: 'e', l: 'exports: UsersService', set: { u: { exports: 'UsersService' } } }] },
      { t: 'AuthModule import qiladi', d: 'Kirish moduli uni oldi: `imports: [UsersModule]`. Servisni emas, **modulni** yozasiz. Endi `AuthService` konstruktorida `UsersService` ni so‘rash mumkin.', m: [{ f: 'u', t: 'h', k: 'i', l: 'UsersService', set: { h: { inject: 'UsersService' } } }] },
      { t: 'TasksModule ham', d: 'Vazifalar moduli ham shunday oldi. Ikkalasida ham **bitta va o‘sha** nusxa ishlaydi.', m: [{ f: 'u', t: 't', k: 'i', l: 'UsersService', set: { t: { inject: 'UsersService' } } }] },
    ], end: { t: 'exports — modulning ommaviy yuzi', d: 'Tashqariga qancha kam narsa bersangiz, ichkarini shuncha erkin o‘zgartirasiz.' } },
    { id: 'no', label: 'exports unutilgan', bad: true, steps: [
      { t: 'Import bor, eksport yo‘q', d: 'Kirish moduli foydalanuvchilar modulini oldi, lekin u hech narsa tashqariga bermagan.', mark: { u: 'bad' }, m: [{ f: 'h', t: 'u', k: 'i', l: 'UsersService?' }, { f: 'u', t: 'h', k: 'no', l: 'yo‘q' }] },
      { t: 'Ilova ishga tushmadi', d: 'Dastur ishga tushmadi: `Nest can\'t resolve dependencies of the AuthService (?)`. `?` — qaysi parametr topilmagani: birinchisi.', mark: { h: 'bad' }, m: [{ f: 'h', t: 'a', k: 'no', l: 'can’t resolve' }] },
      { t: 'Noto‘g‘ri “tuzatish”', d: 'Ko‘pchilik `UsersService` ni kirish moduliga ham yozib qo‘yadi. Xato yo‘qoladi, lekin endi **ikkita nusxa** bor va ular bir-birining ma’lumotini ko‘rmaydi.', m: [{ f: 'h', t: 'h', k: 'no', l: '2-nusxa', set: { h: { providers: 'UsersService #2' } } }], ask: { q: 'To‘g‘ri tuzatish?', o: ['`UsersModule` ga `exports: [UsersService]`', '`AuthModule` ni global qilish', '`new UsersService()`'], a: 0, w: 'Atigi bitta qator va nusxa ham bitta qoladi.' } },
    ], end: { t: 'Xatoni o‘qish', d: 'Xabardan uch narsani o‘qing: qaysi klass, nechanchi parametr, qaysi modulda.' } },
    { id: 'g', label: '@Global', steps: [
      { t: 'Hammaga kerakli modul', d: 'Sozlamalar deyarli hamma joyda kerak. Uni bir marta global qilib ulaysiz (`isGlobal: true`), keyin har modulda `imports` ga yozish shart emas.', m: [{ f: 'a', t: 'c', k: 'i', l: 'forRoot' }, { f: 'c', t: 'u', k: 'g', l: 'ConfigService' }, { f: 'c', t: 't', k: 'g', l: 'ConfigService' }, { f: 'c', t: 'h', via: ['u'], k: 'g', l: 'ConfigService' }] },
    ], end: { t: 'Ikki-uchtadan oshmasin', d: 'Faqat sozlama, jurnal va baza uchun shunday qiling. Qolganini ham global qilsangiz, kim kimga bog‘liqligi ko‘rinmay qoladi.' } },
  ],
}
