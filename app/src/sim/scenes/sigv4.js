// SigV4: presigned URL imzosi qanday hosil bo‘ladi
const nodes = {
  q: { label: 'So‘rov', sub: 'PUT /fayl', icon: 'file', x: 6, y: 16, mx: 20, my: 9, c: 'blue' },
  c: { label: 'Kanonik ko‘rinish', sub: 'bir xil tartib', icon: 'list', x: 36, y: 16, mx: 76, my: 24, c: 'teal' },
  s: { label: 'Imzolanadigan satr', sub: 'sana + xesh', icon: 'type', x: 66, y: 16, mx: 24, my: 42, c: 'violet' },
  k: { label: 'Imzo kaliti', sub: '4 marta HMAC', icon: 'key', x: 36, y: 86, mx: 76, my: 60, c: 'amber' },
  h: { label: 'Imzo', sub: 'hex, 64 belgi', icon: 'lock', x: 92, y: 40, mx: 24, my: 78, c: 'green' },
  o: { label: 'Ombor (S3)', sub: 'qayta hisoblaydi', icon: 'bucket', x: 84, y: 90, mx: 76, my: 92, c: 'cyan' },
}
const kinds = { d: ['Ma’lumot', 'blue'], k: ['Kalit', 'amber'], h: ['Xesh', 'violet'], ok: ['Mos', 'green'], no: ['Rad', 'coral'] }
export default {
  title: 'Imzolangan havola ichida nima bor', nodes, kinds, intro: 'Omborning maxfiy kaliti brauzerga berilmaydi. Server shu kalit yordamida **so‘rovning o‘zidan** imzo hisoblaydi va uni havolaga qo‘shadi. Ombor ham xuddi shu hisobni qilib, solishtiradi.', watch: ['Maxfiy kalit internetdan o‘tadimi?', 'Havolada bitta harf o‘zgarsa nima bo‘ladi?'],
  variants: [
    { id: 'sign', label: 'Imzolash', steps: [
      { t: '1. Kanonik so‘rov', d: 'So‘rov bir xil ko‘rinishga keltiriladi: amal, manzil, parametrlar **alifbo tartibida**, sayt nomi. Ikki tomonda ham aynan bir xil matn chiqishi shart.', m: [{ f: 'q', t: 'c', k: 'd', l: 'tartibga keltirish', p: [['', '`PUT`'], ['', '`/taskflow/o_7/hisobot.pdf`'], ['', '`X-Amz-Algorithm=…&X-Amz-Credential=…`'], ['', '`host:files.taskflow.uz`'], ['', '`UNSIGNED-PAYLOAD`']] }] },
      { t: '2. Imzolanadigan satr', d: 'Bu matnning xeshi olinadi va yoniga vaqt, hudud hamda usul nomi yoziladi.', m: [{ f: 'c', t: 's', k: 'h', l: 'SHA-256', p: [['', '`AWS4-HMAC-SHA256`'], ['', '`20261209T100000Z`'], ['', '`20261209/us-east-1/s3/aws4_request`'], ['', '`7344ae5b…`']] }] },
      { t: '3. Imzo kaliti', d: 'Imzo maxfiy kalitning o‘zi bilan emas, undan **yasalgan** bir kunlik kalit bilan qo‘yiladi. Bugungisi ertaga ishlamaydi.', m: [{ f: 'k', t: 's', k: 'k', l: 'HMAC × 4' }] },
      { t: '4. Imzo', d: 'Shu kalit va matndan 64 belgilik imzo chiqadi. U havolaning oxiriga qo‘shiladi.', m: [{ f: 's', t: 'h', k: 'h', l: 'HMAC' }, { f: 'h', t: 'o', k: 'd', l: 'brauzer PUT qiladi' }] },
      { t: 'Ombor takrorlaydi', d: 'Omborda ham o‘sha maxfiy kalit bor. U to‘rt qadamni o‘zi bajardi, imzo bir xil chiqdi — fayl qabul qilindi.', mark: { o: 'ok' }, m: [{ f: 'o', t: 'h', k: 'ok', l: 'bir xil' }] },
    ], end: { t: 'Kalit hech qayerga ketmadi', d: 'Kalit hech qayerga yuborilmadi. Havola esa vaqtinchalik ruxsatnoma: bitta fayl, bitta amal, bir necha daqiqa.' } },
    { id: 'bad', label: 'URL o‘zgartirildi', bad: true, steps: [
      { t: 'Boshqa fayl nomini qo‘ydi', d: 'Hujumchi havoladagi tashkilot raqamini `o_7` dan `o_8` ga almashtirdi. Imzo eski qoldi: yangisini hisoblash uchun kalit kerak.', m: [{ f: 'q', t: 'o', via: ['c', 's', 'h'], k: 'd', l: '/o_8/… + eski imzo' }] },
      { t: '403 SignatureDoesNotMatch', d: 'Ombor hisoblagan imzo boshqacha chiqdi — `403`.', mark: { o: 'bad' }, m: [{ f: 'o', t: 'q', via: ['k'], k: 'no', l: '403' }], ask: { q: 'O‘zingizning URL’ingiz ham shu xatoni beryapti. Birinchi tekshiriladigan narsa?', o: ['Fayl hajmi', 'Host: proxy yoki Docker nomi bilan imzolangan (`minio:9000`), brauzer esa boshqa manzilga boryapti', 'Internet tezligi'], a: 1, w: 'Sayt nomi ham imzoga kiradi. Ikkinchi ko‘p uchraydigan sabab — server soati 15 daqiqadan ko‘proqqa farq qilishi.' } },
    ], end: { t: 'Har belgi imzoda', d: 'Muddat ham imzoda: uni uzaytirib yozsangiz ham, havola ishlamaydi.' } },
  ],
}
