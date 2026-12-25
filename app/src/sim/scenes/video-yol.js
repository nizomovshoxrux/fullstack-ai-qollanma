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
  title: 'Video: yuklashdan tomoshabingacha', nodes, kinds, intro: '1 GB fayl API orqali o‘tmasligi kerak, foydalanuvchi esa 10 daqiqa kutmasligi kerak. Ikki muammo — ikki yechim: **to‘g‘ridan-to‘g‘ri** yuklash va **bo‘laklab** ishlash.', watch: ['1 GB fayl qaysi serverdan o‘tdi?', 'Bitta bo‘lak yiqilsa, nima takrorlanadi?'],
  variants: [
    { id: 'up', label: 'Yuklash', steps: [
      { t: 'Ruxsatnoma', d: 'API faylni emas, **manzilni** beradi: 15 daqiqalik imzolangan URL. Bazada qator: holati `kutilmoqda`.', m: [{ f: 'b', t: 'a', k: 'm', l: 'video.mp4, 800 MB' }, { f: 'a', t: 'b', k: 'm', l: 'presigned URL' }] },
      { t: 'To‘g‘ridan-to‘g‘ri omborga', d: '10 MB dan bo‘lib, parallel. Internet uzilsa — faqat oxirgi bo‘lak qaytadan. API bu paytda bo‘sh.', m: [{ f: 'b', t: 'x', k: 'u', l: '80 bo‘lak' }, { f: 'x', t: 'q', k: 'j', l: 'yuklandi' }] },
      { t: 'Bo‘laklab qayta kodlash', d: '10 daqiqalik video — 60 ta 10 soniyalik bo‘lak. 30 worker parallel: 10 daqiqa o‘rniga **bir daqiqa**.', m: [{ f: 'q', t: 'w', k: 'j', l: '60 vazifa' }, { f: 'w', t: 't', k: 'v', l: '360p, 720p, 1080p' }, { f: 'w', t: 'a', k: 'm', l: 'holat: tayyor' }] },
    ], end: { t: 'API faqat gapirdi, tashimadi', d: 'Eng og‘ir ish — omborda va worker’larda. Ular arzon va alohida kengayadi.' } },
    { id: 'fail', label: 'Bo‘lak yiqildi', bad: true, steps: [
      { t: '37-bo‘lakda xato', d: 'Worker arzon “spot” serverda edi — bulut uni qaytarib oldi.', mark: { w: 'bad' }, m: [{ f: 'q', t: 'w', k: 'j', l: '37-bo‘lak' }, { f: 'w', t: 'q', k: 'no', l: 'server ketdi' }] },
      { t: 'Faqat u takrorlanadi', d: 'Boshqa worker oldi. Qolgan 59 tasiga **tegilmadi**. Foydalanuvchi 6 soniya kechikishni sezmadi.', mark: { w: 'ok' }, m: [{ f: 'q', t: 'w', k: 'j', l: '37-bo‘lak' }, { f: 'w', t: 't', k: 'v', l: 'tayyor' }] },
    ], end: { t: 'Kichik vazifa — arzon xato', d: 'Va arzon server: istalgan payt olib qo‘yilishi mumkin bo‘lgan mashinalar 60–80 % arzon.' } },
    { id: 'see', label: 'Tomosha', steps: [
      { t: 'Pleyer o‘zi tanlaydi', d: 'Avval ro‘yxat (`.m3u8`), keyin bo‘laklar. Internet sekinlashsa — keyingi bo‘lakni 360p da so‘raydi: tasvir xiralashadi, lekin **to‘xtamaydi**.', m: [{ f: 'c', t: 't', k: 'm', l: 'birinchi marta' }, { f: 't', t: 'c', k: 'v', l: 'bo‘lak' }, { f: 'c', t: 'c', k: 'v', l: '2 mln tomoshabin' }] },
    ], end: { t: 'Asosiy xarajat — trafik', d: 'Kuniga 120 TB chiqadi. Server emas, **CDN narxi** butun biznesni belgilaydi. Shuning uchun kam ko‘riladigan videolarga 1080p faqat so‘ralganda yasaladi.' } },
  ],
}
