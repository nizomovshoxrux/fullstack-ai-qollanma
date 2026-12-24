// NestJS: DI konteyneri ilovani qanday yig‘adi
const N = {
  m: { label: 'main.ts', sub: 'ilova boshi', icon: 'play', x: 7, y: 50, mx: 16, my: 8, c: 'blue' },
  ct: { label: 'DI konteyner', sub: 'token → nusxa', icon: 'box', x: 31, y: 50, mx: 62, my: 8, c: 'violet' },
  ctl: { label: 'TasksController', sub: '(TasksService)', icon: 'router', x: 60, y: 16, mx: 24, my: 36, c: 'teal' },
  svc: { label: 'TasksService', sub: 'repo + users', icon: 'cog', x: 60, y: 50, mx: 24, my: 62, c: 'teal' },
  repo: { label: 'TASKS_REPO', sub: 'Prisma', icon: 'database', x: 88, y: 50, mx: 78, my: 62 },
  usr: { label: 'UsersService', sub: 'UsersModule', icon: 'user', x: 88, y: 84, mx: 78, my: 88, c: 'amber' },
  cfg: { label: 'ConfigService', sub: '.env', icon: 'sliders', x: 88, y: 16, mx: 78, my: 36 },
}
export default {
  title: 'NestJS: “new” ni kim yozadi',
  intro: 'Nest kodida `new TasksService(…)` deyarli uchramaydi. Konstruktorda kerakli narsani **e’lon qilasiz**, konteyner esa ishga tushishda hammasini to‘g‘ri tartibda yaratib, bir-biriga uzatadi.',
  facts: [['Token', 'klassning o‘zi yoki `Symbol`'], ['Nusxa', 'odatda ilovaga bitta (singleton)'], ['Xato', 'ishga tushishda, so‘rov kelganda emas']],
  watch: ['Qaysi obyekt birinchi yaratiladi?', 'Eksport qilinmagan servis nima bo‘ladi?', 'Testda bazani qanday almashtiramiz?'],
  nodes: N, seq: ['m', 'ct', 'ctl', 'svc', 'repo', 'cfg', 'usr'],
  kinds: { scan: ['O‘qish', 'blue'], need: ['Kerak', 'amber'], made: ['Yaratildi', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Ishga tushish',
      steps: [
        { t: 'Modullar o‘qiladi', d: '`AppModule` dan boshlab `imports` bo‘yicha hamma modul aylanib chiqiladi. Hozircha faqat **ro‘yxat** tuziladi: qaysi token qaysi klass bilan yaratiladi.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'AppModule', set: { ct: { tokenlar: 5, nusxalar: 0 } }, p: [['TasksController', 'klass'], ['TasksService', 'klass'], ['TASKS_REPO', 'useClass: PrismaTasksRepository'], ['UsersService', 'klass · UsersModule eksport qilgan'], ['ConfigService', 'klass · global']] }] },
        { t: 'Controller nimani so‘raydi?', d: 'Konstruktor parametrlari TypeScript yozib qoldirgan metadata’dan o‘qiladi: `TasksController` ga `TasksService` kerak. U hali yo‘q.', m: [{ f: 'ct', t: 'ctl', k: 'scan', l: 'konstruktor?' }, { f: 'ctl', t: 'svc', k: 'need', l: 'TasksService' }] },
        { t: 'Zanjir pastga tushadi', d: '`TasksService` ham ikki narsa so‘raydi. Repository esa `ConfigService` ni (baza manzili kerak).', m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO' }, { f: 'svc', t: 'usr', k: 'need', l: 'UsersService' }, { f: 'repo', t: 'cfg', k: 'need', l: 'ConfigService' }], ask: { q: 'Qaysi biri birinchi yaratiladi?', o: ['TasksController — u birinchi so‘ralgan', 'ConfigService — unga hech narsa kerak emas'], a: 1, w: 'Obyektni yaratish uchun uning **hamma** bog‘liqligi tayyor bo‘lishi kerak. Shuning uchun yaratish eng pastdan boshlanadi.' } },
        { t: 'Pastdan yuqoriga yaratiladi', d: 'Avval barglar, keyin ularga tayanganlar. Har biri konteynerga **bitta nusxa** bo‘lib saqlanadi.', m: [{ f: 'cfg', t: 'repo', k: 'made', l: '1', set: { cfg: { nusxa: '✓' } } }, { f: 'repo', t: 'svc', k: 'made', l: '2', set: { repo: { nusxa: '✓' } } }, { f: 'usr', t: 'svc', k: 'made', l: '3', set: { usr: { nusxa: '✓' } } }, { f: 'svc', t: 'ctl', k: 'made', l: '4', set: { svc: { nusxa: '✓' }, ctl: { nusxa: '✓' }, ct: { nusxalar: 5 } } }] },
        { t: 'Port ochiladi', d: 'Hammasi yig‘ilgach `onModuleInit` hook’lari ishlaydi va server tinglay boshlaydi. Birinchi so‘rovgacha obyektlar tayyor.', m: [{ f: 'ct', t: 'm', k: 'made', l: 'listen(3000)' }] },
      ],
      end: { t: 'Bitta nusxa — hamma so‘rovga', d: 'Servis singleton bo‘lgani uchun maydonida foydalanuvchini saqlamang: `this.user = …` ikki so‘rov orasida aralashib ketadi.' },
    },
    {
      id: 'export', label: 'Eksport qilinmagan', bad: true,
      steps: [
        { t: 'UsersModule’da bitta qator yo‘q', d: '`UsersService` o‘z modulining `providers` ida bor, `exports` ida — yo‘q.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'AppModule', set: { ct: { tokenlar: 5 } } }, { f: 'ct', t: 'svc', k: 'scan', l: 'konstruktor?' }] },
        { t: 'Topilmadi', d: '`TasksModule` ichida `UsersService` ko‘rinmaydi: modul — chegara, faqat eksport qilingani tashqariga chiqadi.', mark: { usr: 'bad' }, m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO ✓' }, { f: 'svc', t: 'usr', k: 'need', l: 'UsersService ?' }, { f: 'usr', t: 'svc', k: 'err', l: 'ko‘rinmaydi' }] },
        { t: 'Ilova ishga tushmadi', d: 'Xabar uzun, lekin savol belgisi aniq joyni ko‘rsatadi: birinchi parametr topildi, **ikkinchisi** yo‘q.', mark: { ct: 'bad' }, m: [{ f: 'ct', t: 'm', k: 'err', l: 'can’t resolve dependencies', p: [['Nest can\'t resolve dependencies of the TasksService (TASKS_REPO, ?).', '`?` — topilmagan parametr'], ['…argument UsersService at index [1] is available in the TasksModule context.', 'qaysi modulda qidirgani']] }], ask: { q: 'To‘g‘ri yechim?', o: ['`UsersService` ni `TasksModule` providers’iga ham yozish', '`UsersModule` da `exports: [UsersService]`, `TasksModule` da `imports: [UsersModule]`'], a: 1, w: 'Ikki joyga yozsangiz, **ikkita alohida nusxa** paydo bo‘ladi — kesh va ulanishlar ham ikkilanadi.' } },
      ],
      end: { t: 'Xato erta chiqqani yaxshi', d: 'Bog‘liqlik yo‘qligi deploy paytida, ishga tushishda bilinadi. Foydalanuvchi so‘rov yuborganda emas.' },
    },
    {
      id: 'cycle', label: 'Aylanma bog‘liqlik', bad: true,
      steps: [
        { t: 'Ikki servis bir-birini so‘raydi', d: '`TasksService` ga `UsersService` kerak (ijrochini tekshirish), `UsersService` ga esa `TasksService` (o‘chirilgan odamning vazifalari).', m: [{ f: 'svc', t: 'usr', k: 'need', l: 'UsersService' }, { f: 'usr', t: 'svc', k: 'need', l: 'TasksService' }] },
        { t: 'Kim birinchi?', d: 'Birini yaratish uchun ikkinchisi tayyor bo‘lishi kerak, ikkinchisi uchun — birinchisi. Import paytida bittasi `undefined` bo‘lib qoladi.', mark: { svc: 'bad', usr: 'bad' }, m: [{ f: 'ct', t: 'm', k: 'err', l: 'circular dependency' }], ask: { q: 'Qaysi yechim yaxshiroq?', o: ['Ikkala joyga `forwardRef()` qo‘yish', 'Umumiy qismni uchinchi servisga yoki hodisaga chiqarish'], a: 1, w: '`forwardRef` ishlaydi, lekin aylana qolaveradi: ikki modulni endi alohida sinab ham, ajratib ham bo‘lmaydi.' } },
        { t: 'Hodisa bilan uzildi', d: '`UsersService` endi `user.deleted` hodisasini e’lon qiladi. `TasksService` uni tinglaydi. Strelka **bitta tomonga** qoldi.', m: [{ f: 'usr', t: 'ct', k: 'made', l: 'emit user.deleted' }, { f: 'ct', t: 'svc', k: 'made', l: '@OnEvent' }] },
      ],
      end: { t: 'Aylana — dizayn signali', d: 'Ikki modul bir-birisiz yashay olmasa, yo ular aslida bitta modul, yo o‘rtada uchinchi tushuncha yashiringan.' },
    },
    {
      id: 'test', label: 'Testda almashtirish',
      steps: [
        { t: 'Xuddi shu graf', d: 'Test ham o‘sha modulni yig‘adi — lekin bitta tokenni almashtirib.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'Test.createTestingModule', p: [['.overrideProvider(TASKS_REPO)', 'shu tokenni…'], ['.useValue(new MemoryTasksRepository())', '…xotiradagi nusxaga']], set: { ct: { muhit: 'test' } } }] },
        { t: 'Servis farqni bilmaydi', d: '`TasksService` tokenni so‘radi va unga mos obyekt oldi. Uning kodida bitta harf ham o‘zgarmadi.', m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO' }, { f: 'repo', t: 'svc', k: 'made', l: 'xotiradagi repo', set: { repo: { nusxa: 'Memory' } } }, { f: 'svc', t: 'ctl', k: 'made', l: 'service' }] },
        { t: 'Tez va aniq test', d: 'Baza yo‘q, tarmoq yo‘q — biznes qoidalar 5 ms ichida tekshiriladi.', m: [{ f: 'ctl', t: 'm', k: 'made', l: '✓ 12 test' }] },
      ],
      end: { t: 'DI shu uchun kerak', d: 'Bog‘liqlik tashqaridan berilsa, uni almashtirish mumkin. `new PrismaClient()` ni servis ichida yozsangiz — bu imkoniyat yo‘qoladi.' },
    },
  ],
}
