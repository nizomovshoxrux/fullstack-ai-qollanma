// Ko‘p mijozli tizim (multi-tenancy): boshqa tashkilot ma’lumoti qanday sizib chiqadi va qaysi qatlam ushlaydi
const nodes = {
  u: { label: 'Anhor xodimi', sub: 'tenant = anhor', icon: 'user', x: 9, y: 50, mx: 50, my: 9, c: 'blue' },
  api: { label: 'API', sub: 'NestJS', icon: 'server', x: 40, y: 50, mx: 50, my: 38, c: 'teal' },
  db: { label: 'PostgreSQL', sub: 'umumiy jadvallar', icon: 'database', x: 74, y: 50, mx: 50, my: 72, c: 'amber' },
}
const kinds = { req: ['So‘rov', 'blue'], sql: ['SQL', 'violet'], res: ['Javob', 'green'], leak: ['Begona ma’lumot', 'coral'], set: ['Kontekst', 'cyan'] }
export default {
  title: 'Begona tashkilotning ma’lumotini ko‘rib qo‘ysa-chi?',
  intro: 'TaskFlow’dan minglab tashkilot foydalanadi, hammasining ma’lumoti **bitta bazada**: har qatorda qaysi tashkilotniki ekani yozilgan (`tenant_id`). Bir xodim manzil satridagi raqamni o‘zgartirdi: `/tasks/77`. Bu boshqa tashkilotning vazifasi. Ko‘ra oladimi?',
  facts: [['Tenant A', 'Anhor'], ['Tenant B', 'Zarafshon'], ['Vazifa 77', 'Zarafshonniki']],
  watch: ['Qaysi tashkilot ekani qayerdan olinyapti: so‘rovdanmi yoki kirish ma’lumotidanmi?', 'Dasturchi bitta joyda shartni unutsa-chi?', 'Oxirgi himoya qayerda?'],
  nodes, kinds,
  variants: [
    {
      id: 'none', label: 'Filtr unutilgan', bad: true,
      steps: [
        { t: 'Begona id so‘raldi', d: 'Xodim tizimga to‘g‘ri kirgan, kimligi ma’lum. Savol boshqa: bu vazifa **unikimi**?', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1' }] },
        { t: 'So‘rov faqat id bo‘yicha', d: 'Shoshilinch yozilgan kod vazifani faqat raqami bo‘yicha qidirdi. “Shu tashkilotniki bo‘lsin” degan shart yo‘q.', m: [{ f: 'api', t: 'db', k: 'sql', l: 'WHERE id = 77', at: '2', p: [['SELECT * FROM tasks', ''], ['WHERE id = 77', 'tenant_id sharti **yo‘q**']] }, { f: 'db', t: 'api', k: 'leak', l: 'Zarafshon vazifasi', at: '3', mark: { api: 'bad' } }] },
        { t: 'Sizib chiqdi', d: 'Begona vazifa chiqib ketdi. Bu API’larda eng ko‘p uchraydigan teshik (BOLA). Yozuvlarda ham xato ko‘rinmaydi: hammasi “muvaffaqiyatli”.', m: [{ f: 'api', t: 'u', k: 'leak', l: '200 + begona ma’lumot', at: '4', set: { u: { 'ko‘rdi': 'Zarafshon rejasi' } } }] },
      ],
      end: { t: 'Bitta unutilgan shart yetadi', d: '200 ta so‘rovning hammasida shartni odam eslab qololmaydi. Himoya **unutib bo‘lmaydigan** joyda turishi kerak.' },
    },
    {
      id: 'app', label: 'Ilova qatlamida',
      steps: [
        { t: 'Tenant sessiyadan', d: 'Tashkilot hech qachon manzildan yoki yuborilgan ma’lumotdan olinmaydi, faqat tekshirilgan kirish ma’lumotidan.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1', set: { api: { tenant: 'anhor' } } }] },
        { t: 'Shart avtomatik qo‘shiladi', d: 'Umumiy kod har so‘rovga tashkilot shartini **o‘zi qo‘shadi**, dasturchi unutolmaydi.', m: [{ f: 'api', t: 'db', k: 'sql', l: '… AND tenant_id', at: '2', p: [['WHERE id = 77', ''], ['  AND tenant_id = \'anhor\'', 'Umumiy qatlam qo‘shdi']] }, { f: 'db', t: 'api', k: 'res', l: '0 qator', at: '3' }, { f: 'api', t: 'u', k: 'res', l: '404', at: '4' }] },
        { t: 'Lekin xom SQL…', d: 'Lekin kimdir hisobot uchun SQL’ni qo‘lda yozdi va umumiy kodni chetlab o‘tdi. Himoya yana bitta odamning e’tiboriga qoldi.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'db', k: 'leak', l: '$queryRaw — filtrsiz', at: '5' }] },
      ],
      end: { t: '403 emas, 404', d: 'Begona vazifa so‘ralsa, “ruxsat yo‘q” emas, “**topilmadi**” (404) deb javob bering. Aks holda uning borligini bildirib qo‘yasiz.' },
    },
    {
      id: 'rls', label: 'RLS bilan',
      steps: [
        { t: 'Tranzaksiya boshida kontekst', d: 'Endi himoya bazaning o‘zida: **RLS** — qatorlarni himoyalash qoidasi. Dastur har safar bazaga kim nomidan ishlayotganini aytadi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1' }, { f: 'api', t: 'db', k: 'set', l: 'SET LOCAL app.tenant', at: '2', p: [['BEGIN;', ''], ['SET LOCAL app.tenant = \'anhor\';', 'COMMIT/ROLLBACK bilan o‘chadi']], set: { db: { tenant: 'anhor' } } }] },
        { t: 'Filtr yana unutilgan', d: 'O‘sha xato yana qilindi: shart yozilmadi. Lekin jadvalda qoida bor va baza uni **o‘zi qo‘llaydi**.', m: [{ f: 'api', t: 'db', k: 'sql', l: 'WHERE id = 77', at: '3', p: [['CREATE POLICY t ON tasks', 'Bir marta, migratsiyada'], ['USING (tenant_id = current_setting(\'app.tenant\'))', ''], ['ALTER TABLE tasks FORCE ROW LEVEL SECURITY;', 'Jadval egasiga ham amal qiladi']] }, { f: 'db', t: 'api', k: 'res', l: '0 qator', at: '4', mark: { db: 'ok' } }] },
        { t: '404', d: 'Javob — “topilmadi”. Dasturchi xato qildi, ma’lumot esa chiqmadi. Kim nomidan ekanini aytish unutilsa ham, hech narsa ko‘rinmaydi.', m: [{ f: 'api', t: 'u', k: 'res', l: '404', at: '5' }] },
      ],
      end: { t: 'Ikki qatlam birga', d: 'Ikkalasi birga ishlaydi: koddagi shart — tezlik uchun, bazadagi qoida — sug‘urta. Dastur bazaga **bosh administrator nomidan ulanmasin**: unga bu qoida ta’sir qilmaydi.' },
    },
  ],
}
