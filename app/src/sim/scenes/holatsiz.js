// Holatsiz servis: sessiya va fayllar tashqarida
const nodes = {
  z: { label: 'Aziz', sub: 'brauzer', icon: 'user', x: 6, y: 50, mx: 22, my: 9, c: 'blue' },
  l: { label: 'Load balancer', sub: '', icon: 'scales', x: 30, y: 50, mx: 74, my: 24, c: 'violet' },
  a: { label: 'API 1', sub: '', icon: 'server', x: 56, y: 16, mx: 24, my: 48, c: 'teal' },
  b: { label: 'API 2', sub: '', icon: 'server', x: 56, y: 86, mx: 76, my: 48, c: 'teal' },
  r: { label: 'Redis', sub: 'sessiyalar', icon: 'zap', x: 92, y: 24, mx: 26, my: 86, c: 'coral' },
  s: { label: 'S3', sub: 'fayllar', icon: 'bucket', x: 92, y: 80, mx: 76, my: 86, c: 'amber' },
}
const kinds = { q: ['So‘rov', 'blue'], w: ['Saqlash', 'amber'], ok: ['Javob', 'green'], no: ['Topilmadi', 'coral'] }
export default {
  title: 'Holatsiz servis: istalgan nusxa javob beradi', nodes, kinds, intro: 'Ikkinchi nusxani qo‘shish — bir daqiqalik ish. Lekin server o‘z xotirasida **nimanidir eslab qolayotgan** bo‘lsa, ikkinchisi buni bilmaydi.', watch: ['Sessiya qayerda yozildi?', 'Nusxa o‘chsa, nima yo‘qoladi?'],
  variants: [
    { id: 'bad', label: 'Xotirada', bad: true, steps: [
      { t: 'Kirish: API 1', d: 'Sessiya serverning **o‘z xotirasida** (`express-session` standarti). Rasm ham `./uploads` papkasida.', m: [{ f: 'z', t: 'l', k: 'q', l: 'POST /login' }, { f: 'l', t: 'a', k: 'q', l: 'login', set: { a: { sessiya: 'Aziz', rasm: 'avatar.png' } } }, { f: 'a', t: 'z', via: ['l'], k: 'ok', l: 'cookie' }] },
      { t: 'Keyingi so‘rov: API 2', d: 'Load balancer navbat bilan taqsimlaydi. API 2 bu cookie’ni birinchi marta ko‘ryapti: “**siz kimsiz?**”', mark: { b: 'bad' }, m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'z', via: ['l'], k: 'no', l: '401' }] },
      { t: 'Vaqtincha yamoq: sticky session', d: '“Azizni doim API 1 ga yubor”. Ishlaydi — API 1 qayta ishga tushguncha. Har deploy’da hamma **chiqib ketadi**.', mark: { a: 'bad' }, m: [{ f: 'l', t: 'a', k: 'q', l: 'doim shu yerga' }, { f: 'a', t: 'z', via: ['l'], k: 'no', l: 'restart: sessiya yo‘q' }] },
    ], end: { t: 'Kundalik alomati', d: '“Goh kiraman, goh chiqib ketaman”, “rasm ba’zan ochilmaydi”. Ikkovi ham ikki nusxa va xotiradagi holat.' } },
    { id: 'ok', label: 'Tashqarida', steps: [
      { t: 'Sessiya Redis’da, fayl S3’da', d: 'Server hech narsani o‘zida qoldirmadi.', m: [{ f: 'z', t: 'l', k: 'q', l: 'POST /login' }, { f: 'l', t: 'a', k: 'q', l: 'login' }, { f: 'a', t: 'r', k: 'w', l: 'sess:k3f9', set: { r: { 'sess:k3f9': 'Aziz' } } }, { f: 'a', t: 's', k: 'w', l: 'avatar.png', set: { s: { fayl: 'avatar.png' } } }] },
      { t: 'Istalgan nusxa', d: 'API 2 ham xuddi shu joydan o‘qidi. Foydalanuvchi farqini sezmadi.', m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'r', k: 'q', l: 'sess:k3f9?' }, { f: 'r', t: 'b', k: 'ok', l: 'Aziz' }, { f: 'b', t: 'z', via: ['l'], k: 'ok', l: '200' }] },
      { t: 'Nusxani o‘chiramiz', d: 'API 1 yo‘q — hech narsa yo‘qolmadi. Endi nusxalarni yuklamaga qarab qo‘shib-olib turish **mumkin**.', mark: { a: 'off' }, m: [{ f: 'z', t: 'l', k: 'q', l: 'GET /tasks' }, { f: 'l', t: 'b', k: 'q', l: 'GET /tasks' }, { f: 'b', t: 'z', via: ['l'], k: 'ok', l: '200' }], ask: { q: '`setInterval` bilan har kecha hisobot yuboriladi. Uch nusxada nima bo‘ladi?', o: ['Bitta xat', '**Uchta** bir xil xat', 'Xat umuman ketmaydi'], a: 1, w: 'Jadval ham — holat. Bitta joyda bo‘lsin: BullMQ scheduler yoki cron vazifasi.' } },
    ], end: { t: 'Tekshirish', d: 'Istalgan nusxani `kill -9` qiling. Hech kim sezmasa — servis holatsiz.' } },
  ],
}
