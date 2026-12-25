// Presigned URL bilan yuklash
export default {
  title: 'Vazifaga fayl biriktirish: fayl qaysi yo‘ldan boradi?',
  intro: 'Odam vazifaga PDF biriktirmoqda. Fayl server orqali o‘tsa, uning xotirasi va vaqtini band qiladi. Shuning uchun server faqat **ruxsatnoma** — imzolangan havola beradi, brauzer esa faylni **to‘g‘ridan-to‘g‘ri** fayl omboriga yuklaydi. Bunday havola **presigned URL** deyiladi.',
  facts: [['Ombor', 'S3 / MinIO / R2'], ['Havola muddati', '5 daqiqa'], ['Bazada', 'metadata: nom, hajm, kalit, holat']],
  watch: ['Faylning o‘zi serverdan o‘tadimi?', 'Fayl yuklanganini kim tasdiqlaydi?', 'Odam fayl hajmini yolg‘on aytsa-chi?'],
  nodes: {
    b: { label: 'Brauzer', sub: 'hisobot.pdf', icon: 'browser', x: 12, y: 44, mx: 18, my: 42, c: 'blue' },
    api: { label: 'TaskFlow API', sub: '', icon: 'server', x: 47, y: 20, mx: 58, my: 16, c: 'teal' },
    db: { label: 'PostgreSQL', sub: 'attachments', icon: 'database', x: 88, y: 20, mx: 82, my: 44, c: 'amber' },
    s3: { label: 'Obyekt ombori', sub: 'S3 / MinIO', icon: 'bucket', x: 62, y: 80, mx: 60, my: 82, c: 'coral' },
  },
  kinds: { req: ['API so‘rovi', 'amber'], db: ['Baza', 'violet'], file: ['Fayl', 'coral'], ok: ['Javob', 'green'], bad: ['Rad', 'coral'] },
  variants: [
    {
      id: 'ok', label: 'To‘liq oqim',
      steps: [
        { t: 'Ruxsat so‘rash', d: 'Brauzer faylning o‘zini emas, faqat **ma’lumotini** yubordi: nomi, hajmi, turi. Server ruxsatni va hajm 25 MB dan oshmasligini tekshiradi.', m: [{ f: 'b', t: 'api', k: 'req', l: '{ nom, 4.2 MB, pdf }' }] },
        { t: 'Imzolangan havola', d: 'Server fayl manzilini **o‘zi** o‘ylab topdi, bazaga “kutilmoqda” deb yozdi va 5 daqiqa ishlaydigan havola berdi.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT PENDING', set: { db: { att_9: 'PENDING' } } }, { f: 'api', t: 'b', k: 'ok', l: 'uploadUrl (5 daq)', p: [['https://files.taskflow.uz/taskflow-files/org/42/…', 'Faqat shu kalitga yozish mumkin'], ['?X-Amz-Expires=300', '5 daqiqadan keyin yaroqsiz'], ['&X-Amz-Signature=9f…', 'O‘zgartirib bo‘lmaydi: bitta belgi o‘zgarsa — 403']] }] },
        { t: 'Fayl to‘g‘ridan-to‘g‘ri omborga', d: 'Brauzer faylni shu havolaga yukladi. Server buni sezmadi ham, hatto 25 MB bo‘lsa ham.', m: [{ f: 'b', t: 's3', k: 'file', l: 'PUT 4.2 MB', i: '██████████ 100%', set: { s3: { obyekt: '4.2 MB' } } }] },
        { t: 'Tasdiq va tekshiruv', d: 'Brauzer “yukladim” dedi. Server unga **ishonmaydi** va ombordan so‘raydi: fayl bormi, hajmi va turi aytilgandagidekmi?', m: [{ f: 'b', t: 'api', k: 'req', l: 'complete' }, { f: 'api', t: 's3', k: 'req', l: 'HEAD' }, { f: 's3', t: 'api', k: 'ok', l: '4.2 MB, pdf ✓' }, { f: 'api', t: 'db', k: 'db', l: 'READY', set: { db: { att_9: 'READY ✓' } } }] },
      ],
      end: { t: 'API — hisobchi, ombor — ombor', d: 'Server ruxsat beradi va hisobini yuritadi, og‘ir fayl esa uning yonidan o‘tadi. Yuklab olish ham shunday: 1 daqiqalik havola.' },
    },
    {
      id: 'cheat', label: 'Hajm haqida aldash', bad: true,
      steps: [
        { t: '“1 MB” deb aytdi', d: 'Odam “fayl 1 MB” deb yozdi va havola oldi.', m: [{ f: 'b', t: 'api', k: 'req', l: '{ 1 MB }' }, { f: 'api', t: 'b', k: 'ok', l: 'uploadUrl', set: { db: { att_10: 'PENDING · 1 MB' } } }] },
        { t: '2 GB yukladi', d: 'Keyin shu havolaga 2 GB yukladi. Havolada hajm yozilmagan, ombor qabul qildi.', m: [{ f: 'b', t: 's3', k: 'file', l: 'PUT 2 GB ✗', set: { s3: { obyekt: '2 GB' } } }] },
        { t: 'HEAD ushlab oldi', d: 'Server ombordan so‘raganda farqni ko‘rdi: 1 MB deyilgan, aslida 2 GB. Faylni o‘chirdi va `422` qaytardi.', mark: { s3: 'ok' }, m: [{ f: 'b', t: 'api', k: 'req', l: 'complete' }, { f: 'api', t: 's3', k: 'req', l: 'HEAD → 2 GB!' }, { f: 'api', t: 's3', k: 'bad', l: 'DELETE', set: { s3: { obyekt: null }, db: { att_10: null } } }, { f: 'api', t: 'b', k: 'bad', l: '422' }] },
      ],
      end: { t: 'Mijozga ishonma, tekshir', d: 'Hajmni omborning o‘zi cheklashi uchun boshqa turdagi havola bor — presigned **POST**. Tasdiqlanmay qolgan fayllarni har kecha tozalovchi vazifa o‘chiradi.' },
    },
  ],
}
