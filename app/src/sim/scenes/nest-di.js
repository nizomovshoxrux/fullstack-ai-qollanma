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
  title: 'NestJS kerakli obyektlarni o‘zi yaratib beradi',
  intro: 'Vazifalar servisi ishlashi uchun unga baza va foydalanuvchilar servisi kerak. Oddiy kodda ularni o‘zingiz `new` bilan yaratasiz. NestJS’da esa konstruktorda “menga bular kerak” deb yozasiz, NestJS ularni **o‘zi yaratib, berib qo‘yadi**.\nBu **dependency injection** (DI), obyektlarni yaratadigan qismi esa **konteyner** deyiladi.',
  facts: [['Token', 'klassning o‘zi yoki `Symbol`'], ['Nusxa', 'odatda ilovaga bitta (singleton)'], ['Xato', 'ishga tushishda, so‘rov kelganda emas']],
  watch: ['Qaysi obyekt birinchi yaratiladi?', 'Boshqa modul tashqariga bermagan servis so‘ralsa, nima bo‘ladi?', 'Testda haqiqiy bazani qanday almashtiramiz?'],
  nodes: N, seq: ['m', 'ct', 'ctl', 'svc', 'repo', 'cfg', 'usr'],
  kinds: { scan: ['O‘qish', 'blue'], need: ['Kerak', 'amber'], made: ['Yaratildi', 'green'], err: ['Xato', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'Ishga tushish',
      steps: [
        { t: 'Modullar o‘qiladi', d: 'Dastur boshlanganda NestJS hamma modulni aylanib chiqadi va **ro‘yxat** tuzadi: nimalar bor va har biri qaysi klassdan yaratiladi. Hali hech narsa yaratilmadi.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'AppModule', set: { ct: { tokenlar: 5, nusxalar: 0 } }, p: [['TasksController', 'klass'], ['TasksService', 'klass'], ['TASKS_REPO', 'useClass: PrismaTasksRepository'], ['UsersService', 'klass · UsersModule eksport qilgan'], ['ConfigService', 'klass · global']] }] },
        { t: 'Controller nimani so‘raydi?', d: '`TasksController` ning konstruktoriga qaradi: unga `TasksService` kerak. U hali yo‘q.', m: [{ f: 'ct', t: 'ctl', k: 'scan', l: 'konstruktor?' }, { f: 'ctl', t: 'svc', k: 'need', l: 'TasksService' }] },
        { t: 'Zanjir pastga tushadi', d: '`TasksService` ga esa yana ikki narsa kerak: baza bilan ishlaydigan qism va foydalanuvchilar servisi. Bazaga — sozlamalar kerak.', m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO' }, { f: 'svc', t: 'usr', k: 'need', l: 'UsersService' }, { f: 'repo', t: 'cfg', k: 'need', l: 'ConfigService' }], ask: { q: 'Qaysi biri birinchi yaratiladi?', o: ['TasksController — u birinchi so‘ralgan', 'ConfigService — unga hech narsa kerak emas'], a: 1, w: 'Obyektni yaratish uchun unga kerakli **hamma narsa** tayyor bo‘lishi kerak. Shuning uchun hech narsaga muhtoj bo‘lmaganidan boshlanadi.' } },
        { t: 'Pastdan yuqoriga yaratiladi', d: 'Avval sozlamalar, keyin baza, keyin servislar, oxirida controller. Har biridan **bitta nusxa** yaratilib, saqlab qo‘yiladi.', m: [{ f: 'cfg', t: 'repo', k: 'made', l: '1', set: { cfg: { nusxa: '✓' } } }, { f: 'repo', t: 'svc', k: 'made', l: '2', set: { repo: { nusxa: '✓' } } }, { f: 'usr', t: 'svc', k: 'made', l: '3', set: { usr: { nusxa: '✓' } } }, { f: 'svc', t: 'ctl', k: 'made', l: '4', set: { svc: { nusxa: '✓' }, ctl: { nusxa: '✓' }, ct: { nusxalar: 5 } } }] },
        { t: 'Port ochiladi', d: 'Hammasi tayyor bo‘lgach, server so‘rovlarni qabul qila boshlaydi.', m: [{ f: 'ct', t: 'm', k: 'made', l: 'listen(3000)' }] },
      ],
      end: { t: 'Bitta nusxa — hamma so‘rovga', d: 'Bitta nusxa hamma foydalanuvchiga xizmat qiladi. Shuning uchun servisda `this.user = …` deb saqlamang: bir odamning ma’lumoti boshqasiga o‘tib qoladi.' },
    },
    {
      id: 'export', label: 'Eksport qilinmagan', bad: true,
      steps: [
        { t: 'UsersModule’da bitta qator yo‘q', d: '`UsersService` o‘z modulida bor, lekin modul uni tashqariga bermagan: `exports` ga yozilmagan.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'AppModule', set: { ct: { tokenlar: 5 } } }, { f: 'ct', t: 'svc', k: 'scan', l: 'konstruktor?' }] },
        { t: 'Topilmadi', d: '`TasksModule` ichida `UsersService` ko‘rinmaydi. Modul — chegara: faqat `exports` dagilari boshqalarga ochiq.', mark: { usr: 'bad' }, m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO ✓' }, { f: 'svc', t: 'usr', k: 'need', l: 'UsersService ?' }, { f: 'usr', t: 'svc', k: 'err', l: 'ko‘rinmaydi' }] },
        { t: 'Ilova ishga tushmadi', d: 'Dastur ishga tushmadi. Xabar uzun, lekin undagi `?` aynan qaysi parametr topilmaganini ko‘rsatadi: ikkinchisi.', mark: { ct: 'bad' }, m: [{ f: 'ct', t: 'm', k: 'err', l: 'can’t resolve dependencies', p: [['Nest can\'t resolve dependencies of the TasksService (TASKS_REPO, ?).', '`?` — topilmagan parametr'], ['…argument UsersService at index [1] is available in the TasksModule context.', 'qaysi modulda qidirgani']] }], ask: { q: 'To‘g‘ri yechim?', o: ['`UsersService` ni `TasksModule` providers’iga ham yozish', '`UsersModule` da `exports: [UsersService]`, `TasksModule` da `imports: [UsersModule]`'], a: 1, w: 'Ikkala modulga ham yozib qo‘ysangiz, **ikkita alohida nusxa** paydo bo‘ladi va ular bir-biridagi ma’lumotni ko‘rmaydi.' } },
      ],
      end: { t: 'Xato erta chiqqani yaxshi', d: 'Bu xato dastur boshlanishidayoq chiqdi. Foydalanuvchi so‘rov yuborganda chiqqanidan ancha yaxshi.' },
    },
    {
      id: 'cycle', label: 'Aylanma bog‘liqlik', bad: true,
      steps: [
        { t: 'Ikki servis bir-birini so‘raydi', d: '`TasksService` ga `UsersService` kerak, `UsersService` ga esa `TasksService`. Ikkisi bir-birini kutyapti.', m: [{ f: 'svc', t: 'usr', k: 'need', l: 'UsersService' }, { f: 'usr', t: 'svc', k: 'need', l: 'TasksService' }] },
        { t: 'Kim birinchi?', d: 'Birinchisini yaratish uchun ikkinchisi tayyor bo‘lishi kerak, ikkinchisi uchun esa birinchisi. Hech biridan boshlab bo‘lmaydi.', mark: { svc: 'bad', usr: 'bad' }, m: [{ f: 'ct', t: 'm', k: 'err', l: 'circular dependency' }], ask: { q: 'Qaysi yechim yaxshiroq?', o: ['Ikkala joyga `forwardRef()` qo‘yish', 'Umumiy qismni uchinchi servisga yoki hodisaga chiqarish'], a: 1, w: '`forwardRef` xatoni yo‘qotadi, lekin ikki servis baribir bir-biriga bog‘lanib qoladi: ularni alohida tekshirib ham, ajratib ham bo‘lmaydi.' } },
        { t: 'Hodisa bilan uzildi', d: 'Yechim: `UsersService` faqat “foydalanuvchi o‘chirildi” deb e’lon qiladi. `TasksService` buni tinglab, o‘z ishini qiladi. Endi bog‘liqlik **bir tomonga** ketadi.', m: [{ f: 'usr', t: 'ct', k: 'made', l: 'emit user.deleted' }, { f: 'ct', t: 'svc', k: 'made', l: '@OnEvent' }] },
      ],
      end: { t: 'Aylana — dizayn signali', d: 'Ikki modul bir-birisiz ishlay olmasa, yo ular aslida bitta modul, yo o‘rtada uchinchi qism bo‘lishi kerak.' },
    },
    {
      id: 'test', label: 'Testda almashtirish',
      steps: [
        { t: 'Xuddi shu graf', d: 'Test ham xuddi shu modulni yig‘adi, faqat bazani boshqasiga almashtiradi: xotirada ishlaydigan oddiy nusxaga.', m: [{ f: 'm', t: 'ct', k: 'scan', l: 'Test.createTestingModule', p: [['.overrideProvider(TASKS_REPO)', 'shu tokenni…'], ['.useValue(new MemoryTasksRepository())', '…xotiradagi nusxaga']], set: { ct: { muhit: 'test' } } }] },
        { t: 'Servis farqni bilmaydi', d: '`TasksService` “menga baza kerak” dedi va berilganini oldi. U haqiqiymi yoki soxtami — bilmaydi ham. Kodi o‘zgarmadi.', m: [{ f: 'svc', t: 'repo', k: 'need', l: 'TASKS_REPO' }, { f: 'repo', t: 'svc', k: 'made', l: 'xotiradagi repo', set: { repo: { nusxa: 'Memory' } } }, { f: 'svc', t: 'ctl', k: 'made', l: 'service' }] },
        { t: 'Tez va aniq test', d: 'Haqiqiy baza ham, tarmoq ham kerak emas: tekshiruv 5 ms da tugaydi.', m: [{ f: 'ctl', t: 'm', k: 'made', l: '✓ 12 test' }] },
      ],
      end: { t: 'DI shu uchun kerak', d: 'DI asosan shu uchun kerak. Servis ichida `new PrismaClient()` yozsangiz, uni testda almashtirib bo‘lmaydi.' },
    },
  ],
}
