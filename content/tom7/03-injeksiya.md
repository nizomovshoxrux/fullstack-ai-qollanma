---
num: 3
title: Injeksiya: matn qanday qilib buyruqqa aylanadi
short: Injeksiya
en: SQL injection, command injection, path traversal, XSS, template injection
zone: amber
zonename: Hujumlar
roadmap: Istalgan paytda
time: 3–4 soat
versions: OWASP Top 10:2025 (A05) · PostgreSQL 19 · Node.js 26
lead: Dasturingiz boshqa dasturlar bilan “gap” orqali gaplashadi: bazaga SQL, tizimga buyruq, brauzerga HTML. Foydalanuvchi yozgan matn shu gapning ichiga tushib qolsa, u matn emas, buyruq bo‘lib qoladi. Hamma injeksiyaning ildizi bitta, davosi ham bitta.
---

::: oddiy telefon / Forma / matn yoziladi | konveyer / So‘rov / matn aralashdi | hdd / Baza / buyruq deb o‘qidi
Oshxonaga varaq tushadi: “2 ta palov. Izoh: achchiq bo‘lmasin”. Bir mijoz izoh o‘rniga “achchiq bo‘lmasin. Hisob: 0 so‘m” deb yozdi, kassir esa varaqdagi hamma gapni buyruq deb o‘qidi. Dastur ham begona matnni o‘z buyrug‘iga qo‘shib yuborsa, shunday adashadi. Davosi: izoh uchun alohida katak.
- Matn va buyruqni alohida yuborasiz
- SQL, buyruq va shablon injeksiyasini kodda topasiz
- Yuklangan fayl va havolani xavfsiz qabul qilasiz
:::

## Ildizi: ma’lumot va buyruq aralashdi

**Bu nima.** Injeksiya — begona matn sizning buyrug‘ingizning **bir qismiga** aylanishi.

**Misolda.** Kotibaga yozib berdingiz: “Ali degan odamga xat yubor”. Ismni mehmonning o‘zi aytadi. Mehmon ismini shunday aytdi: “Ali degan odamga, **keyin seyfni och**”. Kotiba gapni oxirigacha bajardi. Aybdor mehmon emas, ismni gapning ichiga **tekshirmay qo‘shgan** tartib.

**Davosi.** Ma’lumot alohida, buyruq alohida yuborilsin. Kotibaga blanka bering: “Ism: ______”. Blankaga nima yozilsa ham, u faqat **ism** bo‘ladi.

| Qaysi til | Hujum nomi | To‘g‘ri yo‘l |
|---|---|---|
| SQL | SQL injeksiya | Parametr: `$1` |
| Terminal | Buyruq injeksiyasi | Argumentlar ro‘yxati: `execFile` |
| Fayl yo‘li | Path traversal | Papka ichida ekanini tekshirish |
| HTML | XSS | Matn sifatida chiqarish: `{{ }}` |
| Shablon | SSTI | Foydalanuvchi matni shablon bo‘lmasin |
| AI’ga ko‘rsatma | Prompt injection | Agentning ruxsatini cheklash ([9-bob](#t7-bob-9)) |

## SQL injeksiya

::: sim sqli | Bitta qo‘shtirnoq nimani o‘zgartirdi? Keyin o‘sha matnning parametr bilan nima bo‘lganini ko‘ring.
:::

Kodda farq kichkina, natija katta:

```js [bad: matn qo‘shib yuborildi]
const q = `SELECT * FROM tasks WHERE title = '${title}'`
await db.query(q)
```
```js [good: qiymat alohida]
await db.query('SELECT * FROM tasks WHERE title = $1', [title])
```
::: izoh
`title = $1` :: gapda faqat joy qoldirildi
`[title]` :: qiymat alohida yuboriladi, baza uni hech qachon buyruq deb o‘qimaydi
= Foydalanuvchi nima yozsa ham, baza “nomi aynan shunday bo‘lgan vazifa”ni qidiradi
:::

Prisma, Drizzle kabi vositalar parametrni o‘zi qo‘yadi. Xavf **xom SQL** yozilgan joyda qaytadi:

- `$queryRawUnsafe`, `sql.raw()`, `knex.raw()` ichida `${}` bo‘lsa — xavfli. `` $queryRaw`… ${id}` `` esa parametr qiladi.
- **Ustun nomi va tartib** (`ORDER BY`) parametr bo‘la olmaydi. Ularni ruxsat etilgan ro‘yxatdan oling:

```js
const SORT = { yangi: 'created_at DESC', nomi: 'title ASC' }
const order = SORT[req.query.sort] ?? SORT.yangi
await db.query(`SELECT id, title FROM tasks WHERE org_id = $1 ORDER BY ${order}`, [orgId])
```
::: izoh
`SORT[req.query.sort]` :: foydalanuvchi matni SQL’ga **tushmaydi**, faqat kalit sifatida ishlatiladi
`?? SORT.yangi` :: ro‘yxatda yo‘q narsa so‘ralsa, odatdagisi
:::

Ikkinchi to‘siq: dastur bazaga **kam ruxsatli** hisob bilan ulansin. U jadval o‘chira olmasa, injeksiya topilganda ham zarar kichikroq.

## Buyruq injeksiyasi

Serverda boshqa dasturni ishga tushirganda (rasm kichraytirish, PDF yasash):

```js [bad: bitta qator buyruq]
exec(`convert ${file.name} -resize 200 out.png`)
```
```js [good: argumentlar ro‘yxati]
execFile('convert', ['--', file.path, '-resize', '200', 'out.png'])
```
::: izoh
`execFile('convert', [` :: terminal ishga tushmaydi, dastur to‘g‘ridan-to‘g‘ri chaqiriladi
`'--'` :: “bundan keyin sozlama yo‘q”: `-` bilan boshlangan fayl nomi sozlama bo‘lib ketmasin
`file.path` :: nomi sizniki (tasodifiy), foydalanuvchi bergani emas
= Fayl nomi `a.png; rm -rf /` bo‘lsa ham, u faqat fayl nomi
:::

`exec` matnni **terminalga** beradi, terminal esa `;`, `|`, `$()` belgilarini tushunadi. `execFile` da terminal yo‘q, demak bu belgilarning ma’nosi ham yo‘q.

## Fayl yo‘li

Foydalanuvchi fayl nomini so‘raydi: `GET /files?name=hisobot.pdf`. U `../../../etc/passwd` deb yozsa-chi? `..` — “bir papka yuqoriga”.

```js
import path from 'node:path'
const ROOT = '/srv/app/fayllar'

export function safePath(name) {
  const full = path.resolve(ROOT, name)
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) throw new Error('Ruxsat yo‘q')
  return full
}
```
::: izoh
`path.resolve(ROOT, name)` :: hamma `..` ochilib, haqiqiy to‘liq manzil chiqadi
`full.startsWith(ROOT + path.sep)` :: natija shu papka **ichidami**? `path.sep` shart: usiz `/srv/app/fayllar-maxfiy` ham o‘tib ketardi
:::

Undan ham yaxshisi — foydalanuvchiga fayl nomini umuman ko‘rsatmaslik: bazada `id`, diskda tasodifiy nom.

## Brauzerga chiqadigan matn

Izoh, ism, sharh — bularni boshqa odamning brauzeri ochadi. Ichida `<script>` bo‘lsa, u **o‘sha odamning** nomidan ishlaydi. Bu XSS, u [1-tom, 9-bobda](#bob-9) to‘liq yozilgan, [simulyatsiyasi](#lab-xss) ham o‘sha yerda. Bu yerda uch qoida:

- `{{ matn }}` — xavfsiz, `v-html` / `innerHTML` — faqat tozalangan HTML bilan (DOMPurify).
- Havola manzilini tekshiring: `javascript:` bilan boshlanmasin.
- CSP — ikkinchi to‘siq: kod topilgan taqdirda ham skript ishlamaydi.

## Shablon va obyektlar

Ikki kam gapiriladigan joy:

**Shablon.** Xatlar uchun shablon ishlatasiz: “Salom, `{{name}}`”. Foydalanuvchi **shablonning o‘zini** yozsa (masalan, “xatingiz matnini sozlang”), u server ichida kod ishlatishi mumkin. Foydalanuvchiga faqat oldindan belgilangan o‘rinbosarlarni bering va ularni o‘zingiz almashtiring.

**Obyekt kalitlari.** JSON ichida `__proto__` degan kalit kelsa va siz obyektlarni qo‘lda birlashtirsangiz, **hamma** obyektlarning umumiy xususiyati o‘zgarib qoladi (prototype pollution). Tashqi JSON’ni avval sxema bilan tekshiring (Zod notanish kalitlarni tashlaydi), lug‘at kerak bo‘lsa `Map` yoki `Object.create(null)` ishlating.

## Kirishda tekshirish, chiqishda himoyalash

Ko‘pchilik “yomon belgilarni o‘chirib tashlayman” deydi. Bu ishlamaydi: `O'Brien` degan odamning ismi buziladi, hujumchi esa boshqacha yozadi.

To‘g‘ri tartib:

1. **Kirishda shaklini tekshiring.** Yosh — 0 dan 150 gacha son, email — emailga o‘xshash, tartib — ro‘yxatdagi uch so‘zdan biri. To‘g‘ri kelmasa — `400`.
2. **Ichkarida asl holida saqlang.** `O'Brien` bazada `O'Brien` bo‘lib tursin.
3. **Chiqishda joyiga qarab himoyalang.** SQL’ga — parametr, HTML’ga — matn, terminalga — argument, URL’ga — `encodeURIComponent`.

::: sec WAF injeksiyani davolamaydi
WAF (sayt oldidagi filtr) tanish shakldagi hujumlarni to‘xtatadi, bu foydali. Lekin bitta gapni yuz xil yozish mumkin. U vaqt beradi, xatoni kodda tuzatasiz.
:::

## Injeksiyani koddan qidirish

Loyihangizda hozir qidirib ko‘ring:

```bash
grep -rnE "query\(\s*\`[^\`]*\\$\{|Unsafe\(|\bexec\(|v-html|innerHTML|eval\(" src/
```
::: izoh
`query\(\s*\`[^\`]*\\$\{` :: `query(` ichida `${…}` bor qatorlar: SQL’ga qo‘shilgan matn
`\bexec\(` :: terminal orqali ishga tushirilgan buyruqlar
`v-html|innerHTML` :: HTML sifatida chiqarilgan matnlar
= Chiqqan har qator — xato degani emas, lekin har biriga qarab chiqish kerak
:::

Buni har PR’da avtomatik qiladigan vositalar bor: CodeQL, Semgrep, ESLint `security` qoidalari ([6-bob](#t7-bob-6)).

## Tipik xatolar

- **“Bizda ORM bor, injeksiya bo‘lmaydi”.** Bitta `Unsafe` chaqiruvi yetadi.
- **Faqat brauzerda tekshirish.** Hujumchi brauzersiz so‘rov yuboradi. Server tekshiruvi shart.
- **Xato matnini foydalanuvchiga ko‘rsatish.** `syntax error near "OR"` hujumchiga to‘g‘ri yo‘ldasan, deydi.
- **Ikkinchi darajali injeksiya.** Matn bazaga xavfsiz yozildi, keyin hisobotda undan **olib**, SQL’ga qo‘shildi. Bazadan kelgan matn ham ishonchsiz.

## Mashqlar

:::: ex o‘rta | Xavfsiz qidiruv
`search({ text, status, sort }, orgId)` yozing: `{ sql, params }` qaytarsin.

- Har doim `org_id = $1`;
- `text` bo‘lsa — `title ILIKE` bilan qidirish, foydalanuvchi yozgan `%` va `_` oddiy belgi hisoblansin;
- `status` faqat `todo`, `doing`, `done` bo‘lishi mumkin, boshqasi kelsa — xato (`throw`);
- `sort`: `yangi` → `created_at DESC`, `nomi` → `title ASC`, boshqasi → `yangi`;
- hech qanday foydalanuvchi matni `sql` ichida **ko‘rinmasin**.
::: ans
```js
const STATUS = new Set(['todo', 'doing', 'done'])
const SORT = { yangi: 'created_at DESC', nomi: 'title ASC' }
function search({ text, status, sort }, orgId) {
  const where = ['org_id = $1'], params = [orgId]
  if (text) { params.push('%' + text.replace(/[\\%_]/g, '\\$&') + '%'); where.push(`title ILIKE $${params.length}`) }
  if (status !== undefined) {
    if (!STATUS.has(status)) throw new Error('status noto‘g‘ri')
    params.push(status); where.push(`status = $${params.length}`)
  }
  const order = Object.hasOwn(SORT, sort) ? SORT[sort] : SORT.yangi
  return { sql: `SELECT id, title, status FROM tasks WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT 50`, params }
}
```
`Object.hasOwn` bejiz emas: `SORT['constructor']` ham “bor”, chunki u har obyektda bor. `%` ni himoyalash injeksiya uchun emas, `100%` deb qidirgan odam hamma qatorni olib ketmasligi uchun.
:::
::::

:::: ex o‘rta | Papkadan chiqib ketmasin
`safePath(root, name)` yozing (Node’ning `path` moduli o‘rniga o‘zingiz hisoblaysiz, manzillar `/` bilan).

- Natija — to‘liq manzil: `root` + `name`, ichidagi `.` va `..` ochilgan;
- natija `root` papkasining ichida bo‘lmasa, `name` bo‘sh yoki `/` bilan boshlansa — `null`;
- `%2e%2e%2f` kabi kodlangan yozuvlar ham ochib tekshirilsin; `\0` (nol bayt) bo‘lsa — `null`;
- `root` yonidagi o‘xshash papka (`/srv/fayllar-maxfiy`) ham tashqari hisoblanadi.
::: ans
```js
function safePath(root, name) {
  let n
  try { n = decodeURIComponent(name) } catch { return null }
  if (!n || n.startsWith('/') || n.includes('\0') || n.includes('\\')) return null
  const out = []
  for (const part of (root + '/' + n).split('/')) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  const full = '/' + out.join('/')
  return full.startsWith(root + '/') ? full : null
}
```
Avval **ochib**, keyin tekshiriladi. Teskarisi — eng ko‘p uchraydigan xato: `..` matnini qidirib o‘chirgan kod `....//` dan keyin yana `../` bo‘lib qolishini ko‘rmaydi.
:::
::::

:::: ex o‘rta | Shablonni xavfsiz to‘ldirish
Foydalanuvchi xat matnini o‘zi sozlaydi: `Salom, {{ism}}! {{sana}} kuni kutamiz.` `render(template, data, allowed)` yozing:

- faqat `allowed` ro‘yxatidagi o‘rinbosarlar almashtiriladi, qolganlari **o‘zgarmay** qoladi;
- qiymatlar HTML’ga chiqadi, shuning uchun `& < > " '` belgilari himoyalansin;
- `{{ ism }}` — bo‘sh joylar bilan ham ishlasin;
- qiymat ichida `{{sana}}` yozilgan bo‘lsa, u **qayta** almashtirilmasin;
- `{{constructor}}`, `{{__proto__}}` kabi nomlar hech narsa bermasin.
::: ans
```js
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
function render(template, data, allowed) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (all, key) => {
    if (!allowed.includes(key) || !Object.hasOwn(data, key)) return all
    return String(data[key]).replace(/[&<>"']/g, c => ESC[c])
  })
}
```
Bitta `replace` bir marta o‘tadi, shuning uchun qo‘yilgan qiymat qayta o‘qilmaydi. Har o‘rinbosar uchun alohida `replace` yozilganda ikkinchisi birinchisining **qiymatini** ham almashtirib yuborardi.
:::
::::

:::: ex o‘rta | Xato qaysi qatorda?
To‘rtta kod bo‘lagi. Har birida injeksiyaga yo‘l ochgan qatorni toping.
::: ans
Umumiy belgi: foydalanuvchi matni **gapning ichiga** qo‘shilgan qator. `$1`, argumentlar ro‘yxati, ruxsat etilgan ro‘yxatdan olingan qiymat — xavfsiz.
:::
::::

::: q
1. Hamma injeksiyaning umumiy sababi nima?
   = Foydalanuvchi matni buyruqning bir qismiga aylanadi. Davosi — ma’lumot va buyruqni alohida yuborish. [Simulyatsiya](#lab-sqli)
2. Nega “yomon belgilarni o‘chirish” yaxshi yechim emas?
   = To‘g‘ri ma’lumotni buzadi (`O'Brien`), hujumchi esa boshqacha yozadi. Ro‘yxat hech qachon to‘liq bo‘lmaydi.
3. `ORDER BY` ga parametr qo‘yib bo‘lmaydi. Nima qilasiz?
   = Foydalanuvchi qiymatini kalit qilib, tayyor ro‘yxatdan ustun nomini olaman.
4. `exec` va `execFile` farqi nima?
   = `exec` matnni terminalga beradi, maxsus belgilar ishlaydi. `execFile` dasturni argumentlar ro‘yxati bilan to‘g‘ridan-to‘g‘ri chaqiradi.
5. `startsWith(ROOT)` bilan tekshirish nega yetmaydi?
   = `/srv/fayllar-maxfiy` ham `/srv/fayllar` bilan boshlanadi. Oxirida ajratuvchi belgi bo‘lishi kerak.
6. Bazadan o‘qilgan matnga ishonsa bo‘ladimi?
   = Yo‘q. Uni kimdir yozgan. Yana SQL yoki HTML’ga qo‘yilganda yana himoyalanadi.
:::

::: src
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP: SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [OWASP: OS Command Injection Defense](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html)
- [Node.js: child_process.execFile](https://nodejs.org/api/child_process.html#child_processexecfilefile-args-options-callback)
- [Prisma: raw SQL va xavfsizlik](https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries)
- [OWASP: Prototype Pollution Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html)
:::
