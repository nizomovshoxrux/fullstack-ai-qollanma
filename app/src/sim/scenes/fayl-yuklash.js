// Presigned URL bilan yuklash
export default {
  title: 'Fayl yuklash: 25 MB API’dan o‘tmaydi',
  intro: 'Foydalanuvchi vazifaga PDF biriktirmoqda. Fayl API orqali ketsa, har yuklash server xotirasi va vaqtini yeydi. **Presigned URL**: API ruxsatnoma (imzolangan havola) beradi, brauzer faylni **to‘g‘ridan-to‘g‘ri** omborga yuklaydi.',
  facts: [['Ombor', 'S3 / MinIO / R2'], ['Havola muddati', '5 daqiqa'], ['Bazada', 'metadata: nom, hajm, kalit, holat']],
  watch: ['Fayl baytlari API’dan o‘tadimi?', 'Kim “yuklandi” deb tasdiqlaydi?', 'Foydalanuvchi hajm haqida aldasa-chi?'],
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
        { t: 'Ruxsat so‘rash', d: 'Brauzer faqat **ma’lumotni** yuboradi: nom, hajm, tur. API tekshiradi: bu vazifaga ruxsati bormi, hajm ≤ 25 MB, tur ruxsat etilganmi.', m: [{ f: 'b', t: 'api', k: 'req', l: '{ nom, 4.2 MB, pdf }' }] },
        { t: 'Imzolangan havola', d: 'API kalitni **o‘zi** yasaydi (`org/42/…/01JF8/hisobot.pdf`), bazaga `PENDING` yozadi va 5 daqiqalik PUT havola beradi.', m: [{ f: 'api', t: 'db', k: 'db', l: 'INSERT PENDING', set: { db: { att_9: 'PENDING' } } }, { f: 'api', t: 'b', k: 'ok', l: 'uploadUrl (5 daq)', p: [['https://files.taskflow.uz/taskflow-files/org/42/…', 'Faqat shu kalitga yozish mumkin'], ['?X-Amz-Expires=300', '5 daqiqadan keyin yaroqsiz'], ['&X-Amz-Signature=9f…', 'O‘zgartirib bo‘lmaydi: bitta belgi o‘zgarsa — 403']] }] },
        { t: 'Fayl to‘g‘ridan-to‘g‘ri omborga', d: '25 MB ham bo‘lsa, API buni sezmaydi. Foydalanuvchi foiz ko‘rsatkichini ko‘radi.', m: [{ f: 'b', t: 's3', k: 'file', l: 'PUT 4.2 MB', i: '██████████ 100%', set: { s3: { obyekt: '4.2 MB' } } }] },
        { t: 'Tasdiq va tekshiruv', d: 'Brauzer “tayyor” deydi — lekin API unga **ishonmaydi**: ombordan `HEAD` bilan so‘raydi — bormi, hajmi va turi va’da qilinganmi?', m: [{ f: 'b', t: 'api', k: 'req', l: 'complete' }, { f: 'api', t: 's3', k: 'req', l: 'HEAD' }, { f: 's3', t: 'api', k: 'ok', l: '4.2 MB, pdf ✓' }, { f: 'api', t: 'db', k: 'db', l: 'READY', set: { db: { att_9: 'READY ✓' } } }] },
      ],
      end: { t: 'API — hisobchi, ombor — ombor', d: 'API ruxsat beradi va hisobini yuritadi, og‘ir baytlar uning yonidan o‘tadi. Yuklab olish ham shunday: 1 daqiqalik GET havola + `Content-Disposition: attachment`.' },
    },
    {
      id: 'cheat', label: 'Hajm haqida aldash', bad: true,
      steps: [
        { t: '“1 MB” deb aytdi', d: 'Foydalanuvchi hajmni 1 MB deb ko‘rsatdi va havola oldi.', m: [{ f: 'b', t: 'api', k: 'req', l: '{ 1 MB }' }, { f: 'api', t: 'b', k: 'ok', l: 'uploadUrl', set: { db: { att_10: 'PENDING · 1 MB' } } }] },
        { t: '2 GB yukladi', d: 'Presigned **PUT** hajmni cheklamaydi — imzoda hajm yo‘q. Ombor qabul qildi.', m: [{ f: 'b', t: 's3', k: 'file', l: 'PUT 2 GB ✗', set: { s3: { obyekt: '2 GB' } } }] },
        { t: 'HEAD ushlab oldi', d: 'API va’da (1 MB) va haqiqat (2 GB) farqini ko‘rdi → obyektni o‘chiradi, `422`.', mark: { s3: 'ok' }, m: [{ f: 'b', t: 'api', k: 'req', l: 'complete' }, { f: 'api', t: 's3', k: 'req', l: 'HEAD → 2 GB!' }, { f: 'api', t: 's3', k: 'bad', l: 'DELETE', set: { s3: { obyekt: null }, db: { att_10: null } } }, { f: 'api', t: 'b', k: 'bad', l: '422' }] },
      ],
      end: { t: 'Mijozga ishonma, tekshir', d: 'Hajmni ombor darajasida cheklash uchun — presigned **POST** va `content-length-range` sharti. Tasdiqlanmagan PENDING fayllarni esa kunlik tozalash ishi o‘chiradi.' },
    },
  ],
}
