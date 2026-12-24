// Ko‘p mijozli tizim (multi-tenancy): boshqa tashkilot ma’lumoti qanday sizib chiqadi va qaysi qatlam ushlaydi
const nodes = {
  u: { label: 'Anhor xodimi', sub: 'tenant = anhor', icon: 'user', x: 9, y: 50, mx: 50, my: 9, c: 'blue' },
  api: { label: 'API', sub: 'NestJS', icon: 'server', x: 40, y: 50, mx: 50, my: 38, c: 'teal' },
  db: { label: 'PostgreSQL', sub: 'umumiy jadvallar', icon: 'database', x: 74, y: 50, mx: 50, my: 72, c: 'amber' },
}
const kinds = { req: ['So‘rov', 'blue'], sql: ['SQL', 'violet'], res: ['Javob', 'green'], leak: ['Begona ma’lumot', 'coral'], set: ['Kontekst', 'cyan'] }
export default {
  title: 'Multi-tenancy: begona tashkilot vazifasi',
  intro: 'TaskFlow’da minglab tashkilot **bitta bazada**: har qatorda `tenant_id`. Anhor xodimi manzil satridagi raqamni o‘zgartirdi: `/tasks/77` — bu Zarafshon tashkilotining vazifasi.',
  facts: [['Tenant A', 'Anhor'], ['Tenant B', 'Zarafshon'], ['Vazifa 77', 'Zarafshonniki']],
  watch: ['Tenant kimligi qayerdan olinyapti: so‘rovdanmi yoki sessiyadan?', 'Dasturchi bitta joyda filtrni unutsa-chi?', 'Oxirgi himoya chizig‘i qayerda?'],
  nodes, kinds,
  variants: [
    {
      id: 'none', label: 'Filtr unutilgan', bad: true,
      steps: [
        { t: 'Begona id so‘raldi', d: 'Xodim tizimga to‘g‘ri kirgan — autentifikatsiya joyida. Savol: bu vazifa **unikimi**?', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1' }] },
        { t: 'So‘rov faqat id bo‘yicha', d: 'Yangi endpoint, shoshilinch deploy. `where: { id }` — tenant sharti yo‘q.', m: [{ f: 'api', t: 'db', k: 'sql', l: 'WHERE id = 77', at: '2', p: [['SELECT * FROM tasks', ''], ['WHERE id = 77', 'tenant_id sharti **yo‘q**']] }, { f: 'db', t: 'api', k: 'leak', l: 'Zarafshon vazifasi', at: '3', mark: { api: 'bad' } }] },
        { t: 'Sizib chiqdi', d: 'OWASP ro‘yxatida bu — BOLA, API’lardagi eng ko‘p uchraydigan teshik. Log’da ham iz yo‘q: hammasi `200`.', m: [{ f: 'api', t: 'u', k: 'leak', l: '200 + begona ma’lumot', at: '4', set: { u: { 'ko‘rdi': 'Zarafshon rejasi' } } }] },
      ],
      end: { t: 'Bitta unutilgan shart yetadi', d: 'Kod review yaxshi, lekin 200 ta so‘rovning hammasini odam eslab qololmaydi. Himoya **unutib bo‘lmaydigan** joyda bo‘lishi kerak.' },
    },
    {
      id: 'app', label: 'Ilova qatlamida',
      steps: [
        { t: 'Tenant sessiyadan', d: 'Tenant hech qachon URL yoki body’dan olinmaydi — faqat tekshirilgan token/sessiyadan.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1', set: { api: { tenant: 'anhor' } } }] },
        { t: 'Shart avtomatik qo‘shiladi', d: 'Prisma kengaytmasi yoki repository har so‘rovga `tenant_id` ni o‘zi qo‘shadi — dasturchi unutolmaydi.', m: [{ f: 'api', t: 'db', k: 'sql', l: '… AND tenant_id', at: '2', p: [['WHERE id = 77', ''], ['  AND tenant_id = \'anhor\'', 'Umumiy qatlam qo‘shdi']] }, { f: 'db', t: 'api', k: 'res', l: '0 qator', at: '3' }, { f: 'api', t: 'u', k: 'res', l: '404', at: '4' }] },
        { t: 'Lekin xom SQL…', d: 'Hisobot uchun kimdir `$queryRaw` yozdi — u kengaytmani chetlab o‘tadi. Himoya yana bitta odamning e’tiboriga bog‘liq.', mark: { api: 'bad' }, m: [{ f: 'api', t: 'db', k: 'leak', l: '$queryRaw — filtrsiz', at: '5' }] },
      ],
      end: { t: '403 emas, 404', d: 'Begona obyekt uchun “ruxsat yo‘q” desangiz, uning **borligini** oshkor qilasiz. Ilova filtri — birinchi qatlam, lekin yagona bo‘lmasin.' },
    },
    {
      id: 'rls', label: 'RLS bilan',
      steps: [
        { t: 'Tranzaksiya boshida kontekst', d: 'API har tranzaksiyada bazaga kim nomidan ishlayotganini aytadi. `SET LOCAL` — faqat shu tranzaksiyaga, pool’dagi keyingi odamga o‘tib ketmaydi.', m: [{ f: 'u', t: 'api', k: 'req', l: 'GET /tasks/77', at: '1' }, { f: 'api', t: 'db', k: 'set', l: 'SET LOCAL app.tenant', at: '2', p: [['BEGIN;', ''], ['SET LOCAL app.tenant = \'anhor\';', 'COMMIT/ROLLBACK bilan o‘chadi']], set: { db: { tenant: 'anhor' } } }] },
        { t: 'Filtr yana unutilgan', d: 'Xuddi o‘sha xato: `WHERE id = 77`. Lekin endi jadvalda **siyosat** bor va baza uni o‘zi qo‘llaydi.', m: [{ f: 'api', t: 'db', k: 'sql', l: 'WHERE id = 77', at: '3', p: [['CREATE POLICY t ON tasks', 'Bir marta, migratsiyada'], ['USING (tenant_id = current_setting(\'app.tenant\'))', ''], ['ALTER TABLE tasks FORCE ROW LEVEL SECURITY;', 'Jadval egasiga ham amal qiladi']] }, { f: 'db', t: 'api', k: 'res', l: '0 qator', at: '4', mark: { db: 'ok' } }] },
        { t: '404', d: 'Dasturchi xato qildi, ma’lumot chiqmadi. Kontekst qo‘yilmagan bo‘lsa ham — 0 qator: “yopiq holatda yiqiladi”.', m: [{ f: 'api', t: 'u', k: 'res', l: '404', at: '5' }] },
      ],
      end: { t: 'Ikki qatlam birga', d: 'Ilova filtri tezlik uchun (indeks: `tenant_id` birinchi ustun), RLS — sug‘urta. Ilova bazaga **superuser bo‘lmagan** rol bilan ulansin: superuser va `BYPASSRLS` siyosatni ko‘rmaydi.' },
    },
  ],
}
