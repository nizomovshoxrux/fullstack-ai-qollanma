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
  title: 'Nest modullari: kim kimni ko‘radi', nodes, kinds, intro: 'Modul — xona, provider — undagi asbob. Asbob faqat **o‘z xonasida** ko‘rinadi. Boshqa xonaga chiqarish uchun ikki tomon ham harakat qiladi: biri `exports`, ikkinchisi `imports`.', watch: ['Ikki shartdan biri yetishmasa nima bo‘ladi?', '`imports` nimani olib kiradi: servisnimi yoki modulni?'],
  variants: [
    { id: 'ok', label: 'exports + imports', steps: [
      { t: 'UsersModule eksport qiladi', d: '`providers: [UsersService, UsersRepository]`, `exports: [UsersService]`. Repository **ichkarida** qoldi — bu ataylab.', m: [{ f: 'u', t: 'u', k: 'e', l: 'exports: UsersService', set: { u: { exports: 'UsersService' } } }] },
      { t: 'AuthModule import qiladi', d: 'Servisni emas, **modulni**: `imports: [UsersModule]`. Endi `AuthService` konstruktorida `UsersService` ni so‘rasa bo‘ladi.', m: [{ f: 'u', t: 'h', k: 'i', l: 'UsersService', set: { h: { inject: 'UsersService' } } }] },
      { t: 'TasksModule ham', d: 'Ikkalasi ham **bitta** nusxani oladi: modul bir marta yaratiladi (singleton).', m: [{ f: 'u', t: 't', k: 'i', l: 'UsersService', set: { t: { inject: 'UsersService' } } }] },
    ], end: { t: 'exports — modulning ommaviy yuzi', d: 'Qancha kam eksport qilinsa, ichini shuncha erkin o‘zgartirasiz.' } },
    { id: 'no', label: 'exports unutilgan', bad: true, steps: [
      { t: 'Import bor, eksport yo‘q', d: '`AuthModule` `UsersModule` ni import qildi, lekin undan hech narsa chiqmagan.', mark: { u: 'bad' }, m: [{ f: 'h', t: 'u', k: 'i', l: 'UsersService?' }, { f: 'u', t: 'h', k: 'no', l: 'yo‘q' }] },
      { t: 'Ilova ishga tushmadi', d: '`Nest can\'t resolve dependencies of the AuthService (?)`. So‘roq belgisi — **o‘rni**: birinchi parametr topilmadi.', mark: { h: 'bad' }, m: [{ f: 'h', t: 'a', k: 'no', l: 'can’t resolve' }] },
      { t: 'Noto‘g‘ri “tuzatish”', d: '`UsersService` ni `AuthModule` ning `providers` iga ham yozish. Ishladi — lekin endi **ikkita nusxa** bor: kesh va holat ajralib ketdi.', m: [{ f: 'h', t: 'h', k: 'no', l: '2-nusxa', set: { h: { providers: 'UsersService #2' } } }], ask: { q: 'To‘g‘ri tuzatish?', o: ['`UsersModule` ga `exports: [UsersService]`', '`AuthModule` ni global qilish', '`new UsersService()`'], a: 0, w: 'Bitta qator. Nusxa ham bitta qoladi.' } },
    ], end: { t: 'Xatoni o‘qish', d: 'Xabarda uchta narsa bor: qaysi klass, nechanchi parametr, qaysi modul konteksti. Shu uchtasi yetadi.' } },
    { id: 'g', label: '@Global', steps: [
      { t: 'Hammaga kerakli modul', d: '`ConfigModule.forRoot({ isGlobal: true })` — bir marta `AppModule` da, keyin hamma joyda import qilmasdan.', m: [{ f: 'a', t: 'c', k: 'i', l: 'forRoot' }, { f: 'c', t: 'u', k: 'g', l: 'ConfigService' }, { f: 'c', t: 't', k: 'g', l: 'ConfigService' }, { f: 'c', t: 'h', via: ['u'], k: 'g', l: 'ConfigService' }] },
    ], end: { t: 'Ikki-uchtadan oshmasin', d: 'Config, logger, baza ulanishi. Biznes modullarini global qilsangiz, kim kimga bog‘liqligi ko‘rinmay qoladi.' } },
  ],
}
