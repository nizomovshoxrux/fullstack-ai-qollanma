// Video yuklash va ko‘rish quvuri
const nodes = {
  b: { label: 'Muallif', sub: 'brauzer', icon: 'browser', x: 6, y: 18, mx: 20, my: 8, c: 'blue' },
  a: { label: 'API', sub: 'faqat metadata', icon: 'server', x: 34, y: 14, mx: 78, my: 18, c: 'teal' },
  x: { label: 'S3: xom fayl', sub: '1 GB gacha', icon: 'bucket', x: 20, y: 76, mx: 22, my: 38, c: 'amber' },
  q: { label: 'Navbat', sub: 'bo‘laklar', icon: 'queue', x: 48, y: 62, mx: 78, my: 44, c: 'violet' },
  w: { label: 'Worker’lar', sub: 'qayta kodlash', icon: 'cog', x: 68, y: 22, mx: 24, my: 64, c: 'violet' },
  t: { label: 'S3: tayyor', sub: '360p … 1080p', icon: 'bucket', x: 78, y: 88, mx: 76, my: 72, c: 'green' },
  c: { label: 'CDN', sub: 'tomoshabinga', icon: 'cloud', x: 95, y: 50, mx: 50, my: 92, c: 'cyan' },
}
const kinds = { u: ['Yuklash', 'blue'], m: ['Ma’lumot', 'teal'], j: ['Vazifa', 'violet'], v: ['Video', 'green'], no: ['Xato', 'coral'] }
export default {
  title: 'Video: yuklashdan tomoshabingacha', nodes, kinds, intro: 'Odam 1 GB video yukladi. Ikki muammo bor: katta fayl serverni band qilmasligi va odam 10 daqiqa kutmasligi kerak. Yechimi: faylni **to‘g‘ridan-to‘g‘ri omborga** yuklash va videoni **bo‘laklab** ishlash.', watch: ['1 GB fayl qaysi serverdan o‘tdi?', 'Bitta bo‘lakda xato chiqsa, nima takrorlanadi?'],
  variants: [
    { id: 'up', label: 'Yuklash', steps: [
      { t: 'Ruxsatnoma', d: 'Server faylni olmaydi, faqat **ruxsatnoma** beradi: 15 daqiqa ishlaydigan maxsus manzil (presigned URL).', m: [{ f: 'b', t: 'a', k: 'm', l: 'video.mp4, 800 MB' }, { f: 'a', t: 'b', k: 'm', l: 'presigned URL' }] },
      { t: 'To‘g‘ridan-to‘g‘ri omborga', d: 'Brauzer videoni shu manzilga — to‘g‘ridan-to‘g‘ri omborga yuklaydi, 10 MB dan bo‘lib. Internet uzilsa, faqat oxirgi bo‘lak qayta yuklanadi.', m: [{ f: 'b', t: 'x', k: 'u', l: '80 bo‘lak' }, { f: 'x', t: 'q', k: 'j', l: 'yuklandi' }] },
      { t: 'Bo‘laklab qayta kodlash', d: 'Video har xil sifatga o‘giriladi. 10 daqiqalik video 60 bo‘lakka bo‘linadi, 30 ta dastur bir vaqtda ishlaydi: 10 daqiqa o‘rniga **bir daqiqa**.', m: [{ f: 'q', t: 'w', k: 'j', l: '60 vazifa' }, { f: 'w', t: 't', k: 'v', l: '360p, 720p, 1080p' }, { f: 'w', t: 'a', k: 'm', l: 'holat: tayyor' }] },
    ], end: { t: 'API faqat gapirdi, tashimadi', d: 'Serveringiz faqat boshqardi, faylni tashimadi. Og‘ir ish ombor va fon dasturlarida, ularni alohida ko‘paytirsa bo‘ladi.' } },
    { id: 'fail', label: 'Bo‘lak yiqildi', bad: true, steps: [
      { t: '37-bo‘lakda xato', d: '37-bo‘lakni ishlayotgan server o‘chib qoldi: u arzon server edi, bulut bundaylarni istalgan payt qaytarib oladi.', mark: { w: 'bad' }, m: [{ f: 'q', t: 'w', k: 'j', l: '37-bo‘lak' }, { f: 'w', t: 'q', k: 'no', l: 'server ketdi' }] },
      { t: 'Faqat u takrorlanadi', d: 'Faqat shu bo‘lakni boshqa dastur oldi. Qolgan 59 tasi joyida. Foydalanuvchi 6 soniyalik kechikishni sezmadi.', mark: { w: 'ok' }, m: [{ f: 'q', t: 'w', k: 'j', l: '37-bo‘lak' }, { f: 'w', t: 't', k: 'v', l: 'tayyor' }] },
    ], end: { t: 'Kichik vazifa — arzon xato', d: 'Ish mayda bo‘laklarga bo‘linsa, xato arzonga tushadi va 60–80 % arzon serverlarni ishlatsa bo‘ladi.' } },
    { id: 'see', label: 'Tomosha', steps: [
      { t: 'Pleyer o‘zi tanlaydi', d: 'Tomosha. Pleyer videoni bo‘laklab oladi. Internet sekinlashsa, keyingi bo‘lakni pastroq sifatda so‘raydi: tasvir xiralashadi, lekin **to‘xtamaydi**.', m: [{ f: 'c', t: 't', k: 'm', l: 'birinchi marta' }, { f: 't', t: 'c', k: 'v', l: 'bo‘lak' }, { f: 'c', t: 'c', k: 'v', l: '2 mln tomoshabin' }] },
    ], end: { t: 'Asosiy xarajat — trafik', d: 'Eng katta xarajat — server emas, trafik: kuniga 120 TB. Shuning uchun video CDN’dan beriladi, kam ko‘riladiganining yuqori sifati faqat so‘ralganda tayyorlanadi.' } },
  ],
}
